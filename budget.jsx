// Budget page — edit per-category budgets inline, see actuals.

function BudgetPage({ state, setState, tweaks }) {
  const { CATEGORIES, TX, catBy } = window.PAISA;
  const [editing, setEditing] = React.useState(null); // category id being edited

  const mayTx = state.tx.filter(t => t.date.startsWith('2026-05'));
  const catSpend = {};
  mayTx.forEach(t => { catSpend[t.cat] = (catSpend[t.cat] || 0) + t.amt; });

  const updateBudget = (id, v) => {
    setState(s => ({ ...s, budgets: { ...s.budgets, [id]: v } }));
  };

  const totalBudget = CATEGORIES.reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0);
  const totalSpent = mayTx.reduce((s, t) => s + t.amt, 0);

  return (
    <div>
      <div className="page-head">
        <div className="page-title-block">
          <div className="page-eyebrow">May 2026 · {CATEGORIES.length} categories</div>
          <h1 className="page-title">Monthly <em>budget</em></h1>
        </div>
      </div>

      <div className="kpis" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <KPI tint="purple" label="Total budget" value={fmtINR(totalBudget)} deltaPip="May" />
        <KPI tint="mint" label="Spent so far" value={fmtINR(totalSpent)} deltaPip={`${Math.round((totalSpent / totalBudget) * 100)}% used`} />
        <KPI tint="yellow" label="Headroom left" value={fmtINR(totalBudget - totalSpent)} deltaPip="20 days remaining" />
      </div>

      <div className="card">
        <div className="card-h">
          <div>
            <div className="card-title">Category budgets</div>
            <div className="card-sub">Click any number to adjust · changes apply instantly</div>
          </div>
          <div className="card-sub mono">{fmtINR(totalBudget)} / month</div>
        </div>

        <div>
          {CATEGORIES.map(c => {
            const budget = state.budgets[c.id] ?? c.budget;
            const spent = catSpend[c.id] || 0;
            const pct = Math.min(100, (spent / budget) * 100);
            const over = pct > 100 || spent > budget;
            const high = pct > 85;
            const isEdit = editing === c.id;
            return (
              <div key={c.id} className="cat-row" style={{ gridTemplateColumns: '1fr auto auto', padding: '14px 0' }}>
                <div className="cat-info">
                  <CatIcon cat={c} />
                  <div>
                    <div className="cat-name">{c.name}</div>
                    <div className="cat-meta">{spent > 0 ? `${fmtINR(spent)} spent this month` : 'No spend yet'}</div>
                  </div>
                </div>
                <div className="cat-amt" style={{ minWidth: 80 }}>
                  <span style={{ color: over ? 'var(--danger)' : high ? '#B07A0E' : 'var(--ink)' }}>
                    {Math.round(pct)}%
                  </span>
                  <small>{over ? 'over budget' : high ? 'watch it' : 'on track'}</small>
                </div>
                <div className="cat-amt" style={{ minWidth: 140 }}>
                  {isEdit ? (
                    <input className="input mono" type="number" autoFocus
                           value={budget}
                           onChange={e => updateBudget(c.id, Number(e.target.value))}
                           onBlur={() => setEditing(null)}
                           onKeyDown={e => { if (e.key === 'Enter') setEditing(null); }}
                           style={{ height: 36, width: 130, fontSize: 14, textAlign: 'right' }} />
                  ) : (
                    <button onClick={() => setEditing(c.id)}
                            style={{ background: 'transparent', border: '1px dashed transparent', borderRadius: 8, padding: '4px 8px', font: 'inherit', cursor: 'pointer' }}
                            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--line-strong)'}
                            onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}>
                      <span className="mono">{fmtINR(budget)}</span>
                      <small>budget</small>
                    </button>
                  )}
                </div>
                <div className="cat-bar-wrap">
                  <div className={over ? 'bar danger' : high ? 'bar yellow' : 'bar mint'}>
                    <i style={{ width: pct + '%' }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { BudgetPage });
