// Expenses page — filterable, searchable list + Add Expense modal.

function ExpensesPage({ state, setState, tweaks, openAdd }) {
  const { CATEGORIES, FAMILY, catBy } = window.PAISA;
  const [query, setQuery] = React.useState('');
  const [activeCats, setActiveCats] = React.useState([]);  // empty = all
  const [byWho, setByWho] = React.useState('all');
  const [range, setRange] = React.useState('30d');

  const toggle = (id) => setActiveCats(L => L.includes(id) ? L.filter(x => x !== id) : [...L, id]);

  const filtered = state.tx.filter(t => {
    if (query && !t.name.toLowerCase().includes(query.toLowerCase())) return false;
    if (activeCats.length && !activeCats.includes(t.cat)) return false;
    if (byWho !== 'all' && t.by !== byWho) return false;
    const today = new Date('2026-05-11');
    const d = new Date(t.date);
    const days = (today - d) / 86400000;
    if (range === '7d' && days > 7) return false;
    if (range === '30d' && days > 30) return false;
    return true;
  });

  const total = filtered.reduce((s, t) => s + t.amt, 0);
  const avg = filtered.length ? total / filtered.length : 0;

  // Chart that responds to filters
  const catSpend = {};
  filtered.forEach(t => { catSpend[t.cat] = (catSpend[t.cat] || 0) + t.amt; });
  const donutTints = ['#6B4EE6', '#F2A7C3', '#B8E0C9', '#F5D976', '#F4B58A', '#A8D4F0', '#E26565'];
  const chartData = Object.entries(catSpend)
    .map(([id, v], i) => ({ name: catBy(id).name, value: v, color: donutTints[i % donutTints.length], label: catBy(id).name.slice(0, 4) }))
    .sort((a, b) => b.value - a.value);

  const onDelete = (id) => {
    setState(s => ({ ...s, tx: s.tx.filter(t => t.id !== id) }));
  };

  return (
    <div>
      <div className="page-head">
        <div className="page-title-block">
          <div className="page-eyebrow">{filtered.length} of {state.tx.length} · {range === '30d' ? 'Last 30 days' : range === '7d' ? 'Last 7 days' : 'All time'}</div>
          <h1 className="page-title">Expense <em>tracker</em></h1>
        </div>
        <div className="page-actions">
          <button className="btn primary" onClick={openAdd}>
            <Icon name="plus" size={16} /> Add expense
          </button>
        </div>
      </div>

      <div className="kpis" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <KPI tint="purple" label="Total in view" value={fmtINR(total)} deltaPip={`${filtered.length} txns`} />
        <KPI tint="mint" label="Average txn" value={fmtINR(avg)} deltaPip="this filter" />
        <KPI tint="yellow" label="Biggest line" value={filtered.length ? fmtINR(Math.max(...filtered.map(t => t.amt))) : '—'} deltaPip={filtered.length ? filtered.sort((a,b)=>b.amt-a.amt)[0].name : ''} />
      </div>

      <div className="filters">
        <div className="search">
          <Icon name="search" size={16} stroke={1.8} />
          <input placeholder="Search transactions…" value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <div className="seg">
          {['7d', '30d', 'all'].map(r => (
            <button key={r} className={range === r ? 'active' : ''} onClick={() => setRange(r)}>
              {r === '7d' ? '7 days' : r === '30d' ? '30 days' : 'All'}
            </button>
          ))}
        </div>
        <select className="select" style={{ height: 36 }} value={byWho} onChange={e => setByWho(e.target.value)}>
          <option value="all">Anyone in family</option>
          {FAMILY.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
        </select>
      </div>

      <div className="filters" style={{ marginTop: -10 }}>
        <div className="chip-group">
          <button className={`chip ${activeCats.length === 0 ? 'active' : ''}`} onClick={() => setActiveCats([])}>
            All categories
          </button>
          {CATEGORIES.map(c => (
            <button key={c.id} className={`chip ${activeCats.includes(c.id) ? 'active' : ''}`}
                    onClick={() => toggle(c.id)}>
              <span>{c.em}</span> {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-12">
        <div className="card span-8">
          <div className="card-h">
            <div className="card-title">Transactions</div>
            <div className="card-sub mono">{fmtINR(total)}</div>
          </div>
          {filtered.length === 0 ? (
            <div className="empty">
              <div className="em">🔍</div>
              Nothing matches these filters.
            </div>
          ) : (
            <div className="tx-list">
              {filtered.map(t => (
                <TxRow2 key={t.id} tx={t} onDelete={() => onDelete(t.id)} />
              ))}
            </div>
          )}
        </div>

        <div className="card span-4">
          <div className="card-h">
            <div>
              <div className="card-title">By category</div>
              <div className="card-sub">responds to filters</div>
            </div>
          </div>
          {chartData.length === 0 ? (
            <div className="empty"><div className="em">📊</div>No data</div>
          ) : tweaks.chartStyle === 'bar' ? (
            <BarChart data={chartData.slice(0, 6)} accent="var(--accent)" />
          ) : tweaks.chartStyle === 'line' ? (
            <BarChart data={chartData.slice(0, 6)} accent="var(--accent)" />
          ) : (
            <>
              <DonutChart data={chartData} size={200} thickness={28}
                          centerLabel="In view" centerValue={fmtINR(total, { compact: true })} />
              <div className="legend" style={{ marginTop: 18 }}>
                {chartData.slice(0, 6).map((d, i) => (
                  <div key={i} className="lg-row">
                    <i style={{ background: d.color }} />
                    <span className="nm">{d.name}</span>
                    <span className="vl">{fmtINR(d.value, { compact: true })}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function TxRow2({ tx, onDelete }) {
  const cat = window.PAISA.catBy(tx.cat);
  const [hover, setHover] = React.useState(false);
  return (
    <div className="tx" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <CatIcon cat={cat} />
      <div>
        <div className="tx-name">{tx.name}</div>
        <div className="tx-meta">
          <span>{cat.name}</span>
          <span>·</span>
          <span>by {tx.by}</span>
        </div>
      </div>
      <div className="tx-amt expense">−{fmtINR(tx.amt)}</div>
      {hover ? (
        <button className="btn ghost sm" style={{ height: 28, padding: '0 10px' }}
                onClick={onDelete}>Delete</button>
      ) : (
        <div className="tx-date">{fmtDate(tx.date)}</div>
      )}
    </div>
  );
}

// ── Add expense modal ─────────────────────────────────────────────────
function AddExpenseModal({ onClose, onSave }) {
  const { CATEGORIES, FAMILY } = window.PAISA;
  const [name, setName] = React.useState('');
  const [amt, setAmt] = React.useState('');
  const [cat, setCat] = React.useState('groceries');
  const [by, setBy] = React.useState('Yogesh');
  const [date, setDate] = React.useState('2026-05-11');
  const [shake, setShake] = React.useState(false);

  const valid = name.trim() && Number(amt) > 0;

  const submit = () => {
    if (!valid) { setShake(true); setTimeout(() => setShake(false), 400); return; }
    onSave({
      id: Date.now(),
      name: name.trim(),
      amt: Number(amt),
      cat,
      by,
      date,
    });
  };

  return (
    <div className="modal-bg" onMouseDown={onClose}>
      <div className="modal" onMouseDown={e => e.stopPropagation()}
           style={{ animation: shake ? 'pop .25s, shake .35s' : undefined }}>
        <div className="row-between">
          <div>
            <h3>Add expense</h3>
            <div className="sub">Quick log — categorize it later if needed.</div>
          </div>
          <button className="btn ghost sm" onClick={onClose} aria-label="Close">
            <Icon name="close" size={14} />
          </button>
        </div>

        <div className="field">
          <label>What was it?</label>
          <input className="input" placeholder="e.g. Big Bazaar groceries"
                 value={name} onChange={e => setName(e.target.value)} autoFocus />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="field">
            <label>Amount (₹)</label>
            <input className="input mono" type="number" placeholder="0" inputMode="numeric"
                   value={amt} onChange={e => setAmt(e.target.value)} />
          </div>
          <div className="field">
            <label>Date</label>
            <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label>Category</label>
          <div className="cat-picker">
            {CATEGORIES.map(c => (
              <button key={c.id} type="button"
                      className={`cat-pick ${cat === c.id ? 'active' : ''}`}
                      onClick={() => setCat(c.id)}>
                <span className="em">{c.em}</span>
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Paid by</label>
          <div className="chip-group">
            {FAMILY.map(p => (
              <button key={p.id} type="button"
                      className={`chip ${by === p.name ? 'active' : ''}`}
                      onClick={() => setBy(p.name)}>
                <Avatar person={p} size={20} /> {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="actions">
          <button className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" onClick={submit}>Add expense</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ExpensesPage, AddExpenseModal });
