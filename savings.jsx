// Savings page — goals, SIP progress, add-goal flow.

function SavingsPage({ state, setState, tweaks }) {
  const goals = state.savings;
  const [showAdd, setShowAdd] = React.useState(false);

  const total = goals.reduce((s, g) => s + g.current, 0);
  const invested = goals.reduce((s, g) => s + g.invested, 0);
  const gains = total - invested;

  // Pie of allocation
  const tints = ['#F2A7C3', '#B8E0C9', '#A8D4F0', '#F5D976', '#F4B58A'];
  const donut = goals.map((g, i) => ({ name: g.name, value: g.current, color: tints[i % tints.length] }));

  const onSaveGoal = (g) => {
    setState(s => ({ ...s, savings: [...s.savings, g] }));
    setShowAdd(false);
  };
  const onContribute = (id, amt) => {
    setState(s => ({
      ...s,
      savings: s.savings.map(g => g.id === id ? { ...g, current: g.current + amt, invested: g.invested + amt } : g),
    }));
  };

  return (
    <div>
      <div className="page-head">
        <div className="page-title-block">
          <div className="page-eyebrow">{goals.length} active goals · ₹{(invested / 1000).toFixed(0)}k invested</div>
          <h1 className="page-title"><em>Savings</em> & goals</h1>
        </div>
        <div className="page-actions">
          <button className="btn primary" onClick={() => setShowAdd(true)}>
            <Icon name="plus" size={16} /> New goal
          </button>
        </div>
      </div>

      <div className="kpis" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <KPI tint="purple" label="Total saved" value={fmtINR(total, { compact: true })} deltaPip={`across ${goals.length} goals`} />
        <KPI tint="mint" label="Unrealised gains" value={fmtINR(gains, { compact: true })} deltaPip={`+${((gains / invested) * 100).toFixed(0)}% on ${fmtINR(invested, { compact: true })}`} />
        <KPI tint="yellow" label="Monthly SIPs" value={fmtINR(goals.reduce((s, g) => s + g.monthly, 0))} deltaPip="auto-debited" />
      </div>

      <div className="grid-12">
        <div className="span-8">
          <div className="goal-grid">
            {goals.map(g => <GoalBig key={g.id} g={g} onContribute={(amt) => onContribute(g.id, amt)} />)}
          </div>
        </div>

        <div className="card span-4">
          <div className="card-h">
            <div className="card-title">Allocation</div>
            <div className="card-sub">where it's parked</div>
          </div>
          <DonutChart data={donut} size={200} thickness={28}
                      centerLabel="Total saved" centerValue={fmtINR(total, { compact: true })} />
          <div className="legend" style={{ marginTop: 18 }}>
            {donut.map((d, i) => (
              <div key={i} className="lg-row">
                <i style={{ background: d.color }} />
                <span className="nm">{d.name}</span>
                <span className="vl">{fmtINR(d.value, { compact: true })}</span>
              </div>
            ))}
          </div>

          <div className="divider" />
          <div style={{ fontSize: 13, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
            <b>Maa &amp; Papa funds:</b> ₹1,000/mo each since Jan 2020 at an assumed 25% return →
            today each fund sits at <span className="mono">₹1,85,860</span>. Total invested
            so far: <span className="mono">₹76,000</span> each.
          </div>
        </div>
      </div>

      {showAdd && <AddGoalModal onClose={() => setShowAdd(false)} onSave={onSaveGoal} />}
    </div>
  );
}

function GoalBig({ g, onContribute }) {
  const pct = Math.min(100, (g.current / g.target) * 100);
  const bgMap = { mint: 'var(--mint)', pink: 'var(--pink)', yellow: 'var(--yellow)', sky: 'var(--sky)', peach: 'var(--peach)' };
  const inkMap = { mint: 'var(--mint-ink)', pink: 'var(--pink-ink)', yellow: 'var(--yellow-ink)', sky: 'var(--sky-ink)', peach: 'var(--peach-ink)' };
  const [bursting, setBursting] = React.useState(false);

  const handle = () => {
    onContribute(g.monthly);
    setBursting(true);
    setTimeout(() => setBursting(false), 600);
  };

  return (
    <div className="goal-card" style={{ background: bgMap[g.tint], color: inkMap[g.tint], minHeight: 280 }}>
      <div className="goal-head">
        <div className="goal-icon">{g.icon}</div>
        <span className="tag" style={{ background: 'rgba(0,0,0,.08)', borderColor: 'transparent', color: 'inherit' }}>{g.type} · ₹{g.monthly}/mo</span>
      </div>
      <div className="goal-name">{g.name}</div>
      <div className="goal-meta">{g.note}</div>

      <div style={{ marginTop: 'auto', paddingTop: 18 }}>
        <div className="row-between" style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>
          <span>{Math.round(pct)}% of {fmtINR(g.target, { compact: true })}</span>
          <span className="mono">+{fmtINR(g.current - g.invested, { compact: true })} gains</span>
        </div>
        <div className="goal-amt" style={{ marginTop: 0, paddingTop: 0 }}>
          {fmtINR(g.current)}
          {bursting && <span style={{ marginLeft: 8, fontSize: 14, opacity: 0.85 }}>+{fmtINR(g.monthly)}</span>}
        </div>
        <div className="goal-bar" style={{ marginTop: 10 }}><i style={{ width: pct + '%' }} /></div>

        <button className="btn ghost sm" onClick={handle}
                style={{ marginTop: 14, background: 'rgba(0,0,0,.08)', borderColor: 'transparent', color: 'inherit' }}>
          <Icon name="plus" size={14} /> Contribute ₹{g.monthly}
        </button>
      </div>
    </div>
  );
}

function AddGoalModal({ onClose, onSave }) {
  const [name, setName] = React.useState('');
  const [target, setTarget] = React.useState('');
  const [monthly, setMonthly] = React.useState('');
  const [icon, setIcon] = React.useState('🎯');
  const [tint, setTint] = React.useState('sky');
  const [shake, setShake] = React.useState(false);

  const tints = ['pink', 'mint', 'sky', 'yellow', 'peach'];
  const icons = ['🎯', '🏝️', '🎓', '🏠', '💍', '🚗', '🌸', '🎁'];

  const valid = name.trim() && Number(target) > 0 && Number(monthly) > 0;

  const submit = () => {
    if (!valid) { setShake(true); setTimeout(() => setShake(false), 400); return; }
    onSave({
      id: 'g' + Date.now(),
      name: name.trim(),
      icon, tint,
      type: 'RD',
      monthly: Number(monthly),
      since: '2026-05-01',
      assumedReturn: 0.07,
      invested: 0,
      current: 0,
      target: Number(target),
      note: 'New goal · created today',
    });
  };

  return (
    <div className="modal-bg" onMouseDown={onClose}>
      <div className="modal" onMouseDown={e => e.stopPropagation()}>
        <h3>New savings goal</h3>
        <div className="sub">Set a target and a monthly contribution. We'll do the rest.</div>

        <div className="field">
          <label>Name</label>
          <input className="input" placeholder="e.g. Muskan — laptop"
                 value={name} onChange={e => setName(e.target.value)} autoFocus />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="field">
            <label>Target (₹)</label>
            <input className="input mono" type="number" placeholder="0"
                   value={target} onChange={e => setTarget(e.target.value)} />
          </div>
          <div className="field">
            <label>Monthly (₹)</label>
            <input className="input mono" type="number" placeholder="0"
                   value={monthly} onChange={e => setMonthly(e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label>Icon</label>
          <div className="chip-group">
            {icons.map(em => (
              <button key={em} type="button"
                      className={`chip ${icon === em ? 'active' : ''}`}
                      style={{ width: 40, padding: 0, justifyContent: 'center', fontSize: 18 }}
                      onClick={() => setIcon(em)}>{em}</button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Color</label>
          <div className="chip-group">
            {tints.map(t => {
              const bgMap = { mint: 'var(--mint)', pink: 'var(--pink)', yellow: 'var(--yellow)', sky: 'var(--sky)', peach: 'var(--peach)' };
              return (
                <button key={t} type="button" onClick={() => setTint(t)}
                        className={`chip ${tint === t ? 'active' : ''}`}
                        style={{ width: 44, padding: 0, background: tint === t ? bgMap[t] : 'transparent', borderColor: tint === t ? 'transparent' : 'var(--line-strong)' }}>
                  <span style={{ display: 'inline-block', width: 16, height: 16, borderRadius: 6, background: bgMap[t] }} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="actions">
          <button className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" onClick={submit}>Create goal</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { SavingsPage, GoalBig, AddGoalModal });
