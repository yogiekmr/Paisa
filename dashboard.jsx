// Dashboard — at-a-glance home for the family.

function Dashboard({ state, tweaks, onAddExpense, onNav }) {
  const { TX, CATEGORIES, EMIS, SAVINGS, NOTIFS, MONTHLY, catBy } = window.PAISA;

  // ── KPIs ──
  const mayTx = TX.filter(t => t.date.startsWith('2026-05'));
  const monthSpend = mayTx.reduce((s, t) => s + t.amt, 0);
  const totalBudget = CATEGORIES.reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0);
  const totalSavings = SAVINGS.reduce((s, g) => s + g.current, 0);
  const activeEMIs = EMIS.reduce((s, e) => s + e.monthly, 0);

  // ── Category spend this month ──
  const catSpend = {};
  mayTx.forEach(t => { catSpend[t.cat] = (catSpend[t.cat] || 0) + t.amt; });
  const topCats = CATEGORIES
    .map(c => ({ ...c, spent: catSpend[c.id] || 0, budget: state.budgets[c.id] ?? c.budget }))
    .filter(c => c.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 6);

  // ── Trend data: ₹k per month, current month "active" ──
  const trend = MONTHLY.map((m, i) => ({
    label: m.m, value: m.v, active: i === MONTHLY.length - 1,
  }));

  // ── Donut data: by category, top 5 + Other ──
  const donutTints = ['#6B4EE6', '#F2A7C3', '#B8E0C9', '#F5D976', '#F4B58A', '#A8D4F0'];
  const donutData = topCats.slice(0, 5).map((c, i) => ({
    name: c.name, value: c.spent, color: donutTints[i],
  }));
  const otherVal = topCats.slice(5).reduce((s, c) => s + c.spent, 0);
  if (otherVal > 0) donutData.push({ name: 'Other', value: otherVal, color: donutTints[5] });

  // ── Recent (4) ──
  const recent = [...TX].slice(0, 5);

  // ── Layout variants ──
  const layout = tweaks.layout || 'split';

  return (
    <div>
      <div className="page-head">
        <div className="page-title-block">
          <div className="page-eyebrow">May 2026 · Yogesh · Sole earner</div>
          <h1 className="page-title">Good morning, <em>Yogesh</em></h1>
        </div>
        <div className="page-actions">
          <button className="btn ghost"><Icon name="cal" size={16} /> May 2026</button>
          <button className="btn primary" onClick={onAddExpense}>
            <Icon name="plus" size={16} /> Add expense
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="kpis">
        <KPI tint="purple" label="Spent this month"
             value={fmtINR(monthSpend)} deltaPip="-12% vs Apr" />
        <KPI tint="mint" label="Budget remaining"
             value={fmtINR(totalBudget - monthSpend)}
             deltaPip={`${Math.round((monthSpend / totalBudget) * 100)}% used`} />
        <KPI tint="yellow" label="Total savings"
             value={fmtINR(totalSavings, { compact: true })}
             deltaPip={`+${fmtINR(165720, { compact: true })} gains`} />
        <KPI tint="peach" label="EMIs this month"
             value={fmtINR(activeEMIs)} deltaPip="2 active · 1 due soon" />
      </div>

      {/* Main grid: variants */}
      {layout === 'split' && (
        <div className="grid-12">
          <div className="card span-8">
            <div className="card-h">
              <div>
                <div className="card-title">Spending trend</div>
                <div className="card-sub">₹ in thousands · last 6 months</div>
              </div>
              <div className="seg">
                {['6M', '1Y', 'All'].map((k, i) => (
                  <button key={k} className={i === 0 ? 'active' : ''}>{k}</button>
                ))}
              </div>
            </div>
            <TrendChart style={tweaks.chartStyle} data={trend} />
          </div>

          <div className="card span-4">
            <div className="card-h">
              <div>
                <div className="card-title">Where it went</div>
                <div className="card-sub">May breakdown</div>
              </div>
            </div>
            <DonutChart data={donutData} centerLabel="Total spent"
                        centerValue={fmtINR(monthSpend, { compact: true })} />
            <div className="legend" style={{ marginTop: 18 }}>
              {donutData.map((d, i) => (
                <div key={i} className="lg-row">
                  <i style={{ background: d.color }} />
                  <span className="nm">{d.name}</span>
                  <span className="vl">{fmtINR(d.value, { compact: true })}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card span-7">
            <div className="card-h">
              <div className="card-title">Recent transactions</div>
              <button className="btn ghost sm" onClick={() => onNav('expenses')}>
                See all <Icon name="arrow_right" size={14} />
              </button>
            </div>
            <div className="tx-list">
              {recent.map(t => <TxRow key={t.id} tx={t} />)}
            </div>
          </div>

          <div className="card span-5">
            <div className="card-h">
              <div className="card-title">Budget pulse</div>
              <button className="btn ghost sm" onClick={() => onNav('budget')}>
                Adjust <Icon name="arrow_right" size={14} />
              </button>
            </div>
            <div>
              {topCats.slice(0, 5).map(c => {
                const pct = Math.min(100, (c.spent / c.budget) * 100);
                const over = pct > 85;
                return (
                  <div key={c.id} className="cat-row" style={{ gridTemplateColumns: '1fr auto' }}>
                    <div className="cat-info">
                      <CatIcon cat={c} />
                      <div>
                        <div className="cat-name">{c.name}</div>
                        <div className="cat-meta">{fmtINR(c.spent)} of {fmtINR(c.budget)}</div>
                      </div>
                    </div>
                    <div className="cat-amt">
                      <span style={{ color: over ? 'var(--danger)' : 'var(--ink)' }}>{Math.round(pct)}%</span>
                    </div>
                    <div className="cat-bar-wrap">
                      <div className={over ? 'bar danger' : 'bar'}>
                        <i style={{ width: pct + '%' }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card span-7">
            <div className="card-h">
              <div className="card-title">Savings goals</div>
              <button className="btn ghost sm" onClick={() => onNav('savings')}>
                View all <Icon name="arrow_right" size={14} />
              </button>
            </div>
            <div className="goal-grid">
              {SAVINGS.slice(0, 2).map(g => <GoalMini key={g.id} g={g} />)}
            </div>
          </div>

          <div className="card span-5">
            <div className="card-h">
              <div className="card-title">Nudges & reminders</div>
              <Icon name="bell" size={16} />
            </div>
            <NotifList items={NOTIFS} />
          </div>
        </div>
      )}

      {layout === 'focus' && (
        <div className="grid-12">
          <div className="card span-12" style={{ background: 'var(--ink)', color: 'var(--bg)' }}>
            <div className="row-between" style={{ marginBottom: 8 }}>
              <div className="card-sub" style={{ color: 'rgba(255,255,255,.6)' }}>May 2026 spend</div>
              <div className="card-sub" style={{ color: 'rgba(255,255,255,.6)' }}>
                ₹{(monthSpend / 1000).toFixed(1)}k of ₹{(totalBudget / 1000).toFixed(0)}k
              </div>
            </div>
            <div className="kpi-value" style={{ fontSize: 56, marginTop: 4 }}>
              <span className="ccy">₹</span>
              <span>{(monthSpend).toLocaleString('en-IN')}</span>
            </div>
            <div className="bar thick" style={{ marginTop: 18, background: 'rgba(255,255,255,.1)' }}>
              <i style={{ width: Math.min(100, (monthSpend / totalBudget) * 100) + '%', background: 'var(--accent)' }} />
            </div>
          </div>
          <div className="card span-8">
            <div className="card-h">
              <div className="card-title">Trend</div>
              <div className="card-sub">₹k · 6 months</div>
            </div>
            <TrendChart style={tweaks.chartStyle} data={trend} />
          </div>
          <div className="card span-4">
            <div className="card-h"><div className="card-title">Top categories</div></div>
            <DonutChart data={donutData} size={180} thickness={26}
                        centerLabel="May spend" centerValue={fmtINR(monthSpend, { compact: true })} />
          </div>
          <div className="card span-12">
            <div className="card-h">
              <div className="card-title">Recent transactions</div>
              <button className="btn ghost sm" onClick={() => onNav('expenses')}>See all</button>
            </div>
            <div className="tx-list">
              {recent.map(t => <TxRow key={t.id} tx={t} />)}
            </div>
          </div>
        </div>
      )}

      {layout === 'stacked' && (
        <div className="grid-12">
          <div className="card span-12">
            <div className="card-h">
              <div className="card-title">Spending trend</div>
              <div className="card-sub">₹k · last 6 months</div>
            </div>
            <TrendChart style={tweaks.chartStyle} data={trend} />
          </div>
          <div className="card span-6">
            <div className="card-h"><div className="card-title">Budget pulse</div></div>
            <div>
              {topCats.slice(0, 4).map(c => {
                const pct = Math.min(100, (c.spent / c.budget) * 100);
                return (
                  <div key={c.id} className="cat-row" style={{ gridTemplateColumns: '1fr auto' }}>
                    <div className="cat-info">
                      <CatIcon cat={c} />
                      <div>
                        <div className="cat-name">{c.name}</div>
                        <div className="cat-meta">{fmtINR(c.spent)} of {fmtINR(c.budget)}</div>
                      </div>
                    </div>
                    <div className="cat-amt">{Math.round(pct)}%</div>
                    <div className="cat-bar-wrap"><div className={pct > 85 ? 'bar danger' : 'bar'}><i style={{ width: pct + '%' }} /></div></div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="card span-6">
            <div className="card-h"><div className="card-title">Nudges</div></div>
            <NotifList items={NOTIFS} />
          </div>
          <div className="card span-12">
            <div className="card-h">
              <div className="card-title">Recent</div>
              <button className="btn ghost sm" onClick={() => onNav('expenses')}>See all</button>
            </div>
            <div className="tx-list">{recent.map(t => <TxRow key={t.id} tx={t} />)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function KPI({ tint, label, value, deltaPip }) {
  return (
    <div className={`kpi tint-${tint}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value"><span>{value}</span></div>
      <div className="kpi-delta"><span className="pip">{deltaPip}</span></div>
      <div className="kpi-decor" />
    </div>
  );
}

function TxRow({ tx }) {
  const cat = window.PAISA.catBy(tx.cat);
  return (
    <div className="tx">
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
      <div className="tx-date">{fmtDate(tx.date)}</div>
    </div>
  );
}

function GoalMini({ g }) {
  const pct = Math.min(100, (g.current / g.target) * 100);
  const bgMap = { mint: 'var(--mint)', pink: 'var(--pink)', yellow: 'var(--yellow)', sky: 'var(--sky)', peach: 'var(--peach)' };
  const inkMap = { mint: 'var(--mint-ink)', pink: 'var(--pink-ink)', yellow: 'var(--yellow-ink)', sky: 'var(--sky-ink)', peach: 'var(--peach-ink)' };
  return (
    <div className="goal-card" style={{ background: bgMap[g.tint], color: inkMap[g.tint] }}>
      <div className="goal-head">
        <div className="goal-icon">{g.icon}</div>
        <span className="tag" style={{ background: 'rgba(0,0,0,.08)', borderColor: 'transparent', color: 'inherit' }}>{g.type}</span>
      </div>
      <div className="goal-name">{g.name}</div>
      <div className="goal-meta">Target {fmtINR(g.target, { compact: true })} · {Math.round(pct)}% there</div>
      <div className="goal-amt">{fmtINR(g.current)}</div>
      <div className="goal-bar"><i style={{ width: pct + '%' }} /></div>
    </div>
  );
}

function NotifList({ items }) {
  const kindBg = { due: 'var(--accent-soft)', warn: '#FBE4D2', good: 'var(--mint)', tip: 'var(--yellow)' };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {items.map(n => (
        <div key={n.id} style={{ display: 'grid', gridTemplateColumns: '36px 1fr auto', gap: 12, alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
          <div style={{ width: 36, height: 36, borderRadius: 12, background: kindBg[n.kind], display: 'grid', placeItems: 'center', fontSize: 18 }}>{n.em}</div>
          <div style={{ fontSize: 13.5, fontWeight: 500, lineHeight: 1.3 }}>{n.text}</div>
          <div style={{ fontSize: 11, color: 'var(--muted)' }}>{n.when}</div>
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { Dashboard, KPI, TxRow, GoalMini, NotifList });
