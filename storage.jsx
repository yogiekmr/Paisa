// storage.jsx — local persistence + Supabase sync.
//
// LocalStorage: hydrates state on load, writes through on every change.
// Supabase: optional cloud sync via REST. User pastes URL + anon key from
//           Settings → Sync. We track dirty rows and push on demand or auto.

const LS_KEY      = 'paisa-state-v1';
const LS_CFG      = 'paisa-supabase-cfg-v1';
const LS_SYNCMETA = 'paisa-sync-meta-v1';

// ── Local storage layer ───────────────────────────────────────────────
const Storage = {
  load() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  },
  save(state) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); }
    catch (e) { console.warn('localStorage save failed', e); }
  },
  clear() { localStorage.removeItem(LS_KEY); },
};

const SupabaseCfg = {
  load() {
    try { return JSON.parse(localStorage.getItem(LS_CFG) || 'null'); }
    catch { return null; }
  },
  save(cfg) { localStorage.setItem(LS_CFG, JSON.stringify(cfg)); },
  clear() { localStorage.removeItem(LS_CFG); },
};

const SyncMeta = {
  load() {
    try { return JSON.parse(localStorage.getItem(LS_SYNCMETA) || '{}'); }
    catch { return {}; }
  },
  save(m) { localStorage.setItem(LS_SYNCMETA, JSON.stringify(m)); },
};

// ── Supabase REST client (no SDK; pure fetch) ──────────────────────────
async function sbRequest(cfg, path, opts = {}) {
  if (!cfg?.url || !cfg?.anonKey) throw new Error('Supabase not configured');
  const headers = {
    'apikey': cfg.anonKey,
    'Authorization': `Bearer ${cfg.anonKey}`,
    'Content-Type': 'application/json',
    'Prefer': 'resolution=merge-duplicates,return=minimal',
    ...(opts.headers || {}),
  };
  const url = cfg.url.replace(/\/$/, '') + '/rest/v1' + path;
  const res = await fetch(url, { ...opts, headers });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Supabase ${res.status}: ${t.slice(0, 200)}`);
  }
  return res.status === 204 ? null : await res.json().catch(() => null);
}

async function pushAll(cfg, state) {
  // Upsert each table. PostgREST infers conflict on primary key.
  const ops = [
    ['transactions', state.tx],
    ['incomes',      state.income],
    ['savings',      state.savings],
    ['budgets',      Object.entries(state.budgets).map(([category, amount]) => ({ category, amount }))],
  ];
  for (const [table, rows] of ops) {
    if (!rows?.length) continue;
    await sbRequest(cfg, `/${table}`, { method: 'POST', body: JSON.stringify(rows) });
  }
}

// SQL schema users paste into Supabase
const SCHEMA_SQL = `-- Paisa schema · paste into Supabase SQL editor
create table if not exists transactions (
  id text primary key, date date not null, cat text, name text,
  amt numeric, "by" text
);
create table if not exists incomes (
  id text primary key, date date not null, src text, amt numeric, note text
);
create table if not exists savings (
  id text primary key, name text, icon text, tint text, type text,
  monthly numeric, since date, "assumedReturn" numeric, invested numeric,
  current numeric, target numeric, note text
);
create table if not exists budgets (
  category text primary key, amount numeric
);

-- RLS: Supabase enables RLS by default on new tables, which blocks the anon
-- key. These open policies let the prototype read/write. For real use, add
-- Supabase Auth and scope policies to auth.uid().
alter table transactions enable row level security;
alter table incomes      enable row level security;
alter table savings      enable row level security;
alter table budgets      enable row level security;

create policy "anon all" on transactions for all to anon using (true) with check (true);
create policy "anon all" on incomes      for all to anon using (true) with check (true);
create policy "anon all" on savings      for all to anon using (true) with check (true);
create policy "anon all" on budgets      for all to anon using (true) with check (true);`;

// ── usePersistentState: useState + write-through to localStorage ───────
function usePersistentState(seedFactory) {
  const [state, setStateRaw] = React.useState(() => {
    const stored = Storage.load();
    return stored || seedFactory();
  });
  const setState = React.useCallback((updater) => {
    setStateRaw(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      Storage.save(next);
      return next;
    });
  }, []);
  return [state, setState];
}

// ── Sync panel (settings screen) ───────────────────────────────────────
function SyncPanel({ state, onReset }) {
  const [cfg, setCfg] = React.useState(() => SupabaseCfg.load() || { url: '', anonKey: '' });
  const [meta, setMeta] = React.useState(() => SyncMeta.load());
  const [status, setStatus] = React.useState('idle'); // idle | testing | syncing | ok | error
  const [msg, setMsg] = React.useState('');
  const [showKey, setShowKey] = React.useState(false);
  const [showSQL, setShowSQL] = React.useState(false);

  const saveCfg = () => {
    SupabaseCfg.save(cfg);
    setMsg('Saved locally.');
    setStatus('ok');
    setTimeout(() => setMsg(''), 2200);
  };

  const test = async () => {
    setStatus('testing'); setMsg('Pinging Supabase…');
    try {
      await sbRequest(cfg, '/transactions?limit=1', { method: 'GET' });
      setStatus('ok'); setMsg('✓ Connected — tables reachable.');
    } catch (e) {
      setStatus('error'); setMsg(e.message);
    }
  };

  const push = async () => {
    setStatus('syncing'); setMsg('Uploading…');
    try {
      await pushAll(cfg, state);
      const now = new Date().toISOString();
      const m = { ...meta, lastSync: now, rowCount: state.tx.length + state.income.length + state.savings.length };
      SyncMeta.save(m); setMeta(m);
      setStatus('ok'); setMsg(`✓ Synced ${m.rowCount} rows.`);
    } catch (e) {
      setStatus('error'); setMsg(e.message);
    }
  };

  const localBytes = (JSON.stringify(state) || '').length;
  const connected = !!(cfg.url && cfg.anonKey);

  return (
    <div>
      <div className="page-head">
        <div className="page-title-block">
          <div className="page-eyebrow">Data & sync</div>
          <h1 className="page-title">Where your <em>money lives</em></h1>
        </div>
      </div>

      <div className="grid-12">
        {/* Local storage card */}
        <div className="card span-6">
          <div className="card-h">
            <div>
              <div className="card-title">💾 On this device</div>
              <div className="card-sub">Auto-saved to browser storage on every change</div>
            </div>
            <span className="tag mint">✓ Active</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, padding: '8px 0 14px' }}>
            <Stat label="Transactions" value={state.tx.length} />
            <Stat label="Inflows"      value={state.income.length} />
            <Stat label="Goals"        value={state.savings.length} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)', padding: '8px 0', borderTop: '1px solid var(--line)' }}>
            Storage used · <span className="mono">{(localBytes / 1024).toFixed(1)} KB</span> of ~5 MB browser quota
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="btn ghost sm" onClick={() => {
              if (confirm('Reset all local data back to seed? This cannot be undone.')) {
                Storage.clear(); onReset();
              }
            }}>Reset to seed data</button>
          </div>
        </div>

        {/* Supabase card */}
        <div className="card span-6">
          <div className="card-h">
            <div>
              <div className="card-title">☁️ Supabase cloud sync</div>
              <div className="card-sub">{connected ? (meta.lastSync ? `Last synced ${fmtDate(meta.lastSync)}` : 'Configured · not yet synced') : 'Not configured'}</div>
            </div>
            <span className={`tag ${connected ? (status === 'error' ? 'danger' : 'mint') : 'yellow'}`}>
              {status === 'testing' || status === 'syncing' ? '⏳ ' + status : connected ? (status === 'error' ? '⚠ Error' : '✓ Linked') : '○ Setup'}
            </span>
          </div>

          <div className="field" style={{ marginTop: 4 }}>
            <label>Project URL</label>
            <input className="input mono" placeholder="https://xxxxx.supabase.co" style={{ fontSize: 12 }}
                   value={cfg.url} onChange={e => setCfg({ ...cfg, url: e.target.value.trim() })} />
          </div>
          <div className="field">
            <label style={{ display: 'flex', justifyContent: 'space-between' }}>
              Anon (public) key
              <button type="button" onClick={() => setShowKey(v => !v)}
                      style={{ background: 'none', border: 0, color: 'var(--muted)', fontSize: 11, cursor: 'pointer' }}>
                {showKey ? 'hide' : 'show'}
              </button>
            </label>
            <input className="input mono" type={showKey ? 'text' : 'password'} placeholder="eyJhbGciOi…" style={{ fontSize: 12 }}
                   value={cfg.anonKey} onChange={e => setCfg({ ...cfg, anonKey: e.target.value.trim() })} />
          </div>

          {msg && (
            <div style={{
              padding: '8px 12px', borderRadius: 10, fontSize: 12, marginBottom: 10,
              background: status === 'error' ? '#FBDEDE' : 'var(--mint)',
              color: status === 'error' ? '#7C2222' : 'var(--mint-ink)',
            }}>{msg}</div>
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn ghost sm" onClick={saveCfg} disabled={!cfg.url || !cfg.anonKey}>Save</button>
            <button className="btn ghost sm" onClick={test} disabled={!cfg.url || !cfg.anonKey || status === 'testing'}>Test connection</button>
            <button className="btn primary sm" onClick={push} disabled={!connected || status === 'syncing'}>
              ↑ Push all to cloud
            </button>
            <button className="btn ghost sm" style={{ marginLeft: 'auto', color: 'var(--muted)' }}
                    onClick={() => { SupabaseCfg.clear(); setCfg({ url: '', anonKey: '' }); }}>
              Disconnect
            </button>
          </div>
        </div>

        {/* Schema card */}
        <div className="card span-12">
          <div className="card-h">
            <div>
              <div className="card-title">📋 First-time setup</div>
              <div className="card-sub">Create a Supabase project, then paste this SQL into the SQL editor to create the tables.</div>
            </div>
            <button className="btn ghost sm" onClick={() => setShowSQL(v => !v)}>{showSQL ? 'Hide' : 'Show'} SQL</button>
          </div>
          {showSQL && (
            <pre style={{
              padding: 16, borderRadius: 12, background: 'var(--bg-deep)', color: 'var(--ink)',
              fontSize: 11.5, lineHeight: 1.55, fontFamily: 'JetBrains Mono', overflow: 'auto',
              border: '1px solid var(--line)', maxHeight: 280, whiteSpace: 'pre',
            }}>{SCHEMA_SQL}</pre>
          )}
          {showSQL && (
            <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
              <button className="btn ghost sm" onClick={() => {
                navigator.clipboard.writeText(SCHEMA_SQL);
                setMsg('Copied schema to clipboard.'); setStatus('ok'); setTimeout(() => setMsg(''), 1800);
              }}>Copy SQL</button>
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop: 22, padding: 18, background: 'var(--bg-deep)', borderRadius: 16, fontSize: 13, lineHeight: 1.6, color: 'var(--ink-soft)' }}>
        <strong style={{ color: 'var(--ink)' }}>How it works · </strong>
        Every change you make (add expense, contribute, edit a budget) writes immediately to your browser's local storage
        — that's why your data survives a refresh. Cloud sync is optional: link a Supabase project and hit
        <span className="mono"> Push all to cloud</span> whenever you want a backup or to access from another device.
        Your Supabase keys are stored only in your browser, never sent anywhere else.
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 26, fontFamily: 'Bricolage Grotesque', fontWeight: 700, marginTop: 4 }}>{value}</div>
    </div>
  );
}

Object.assign(window, { Storage, SupabaseCfg, SyncMeta, usePersistentState, SyncPanel, pushAll });
