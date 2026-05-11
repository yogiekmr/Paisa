// income.jsx — Income tracker + Recurring bills + Import statement modal.

// ── Auto-categorize helper ─────────────────────────────────────────────
function autoCategorize(desc) {
  const rules = window.PAISA.RULES;
  const lower = desc.toLowerCase();
  for (const r of rules) {
    if (lower.includes(r.match.toLowerCase())) return r.cat;
  }
  // Fallback heuristics
  if (/petrol|fuel|gas station|bp |shell|hp |iocl/i.test(desc)) return 'petrol';
  if (/grocery|mart|bazaar|basket|bigbasket|fresh/i.test(desc)) return 'groceries';
  if (/swiggy|zomato|restaurant|cafe|dine/i.test(desc))         return 'dining';
  if (/pharma|hospital|clinic|apollo|medplus/i.test(desc))      return 'health';
  if (/electric|gas|water|broadband|fiber|jio|airtel|recharge/i.test(desc)) return 'utilities';
  if (/netflix|spotify|prime|hotstar|bookmyshow/i.test(desc))   return 'entertainment';
  if (/school|tuition|fees|coaching|byju|class/i.test(desc))    return 'education';
  return null; // unknown
}

// ── Forecast helpers ───────────────────────────────────────────────────
function buildForecast(state, scenario = 'base') {
  const sources = window.PAISA.INCOME_SOURCES.filter(s => s.active);
  // Per-stream expected, adjusted by scenario
  const multipliers = { lean: 0.85, base: 1.0, ambitious: 1.18 };
  const k = multipliers[scenario] ?? 1;
  const monthlyTotal = sources.reduce((sum, s) => sum + s.monthly * k, 0);

  // History (actuals) for last 3 months
  const monthsBack = ['2026-02', '2026-03', '2026-04', '2026-05'];
  const actuals = monthsBack.map(m => ({
    label: new Date(m + '-01').toLocaleDateString('en-IN', { month: 'short' }),
    value: state.income.filter(i => i.date.startsWith(m)).reduce((s, i) => s + i.amt, 0),
    kind: m === '2026-05' ? 'current' : 'actual',
  }));

  // Projected next 3 months
  const startDate = new Date('2026-06-01');
  const forecast = [];
  for (let i = 0; i < 3; i++) {
    const d = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
    forecast.push({
      label: d.toLocaleDateString('en-IN', { month: 'short' }),
      value: monthlyTotal,
      kind: 'forecast',
    });
  }
  // Apply a small "june bonus" hint for one scenario
  if (scenario === 'ambitious') forecast[0].value += 35000;

  return { series: [...actuals, ...forecast], monthlyTotal, sources };
}

function ForecastCard({ state }) {
  const [scenario, setScenario] = React.useState('base');
  const { series, monthlyTotal, sources } = buildForecast(state, scenario);
  const max = Math.max(...series.map(s => s.value)) * 1.15;
  const w = 460, h = 150, pad = 8;
  const stepX = (w - pad * 2) / (series.length - 1);

  // Build poly points for actual + forecast as two segments
  const pts = series.map((s, i) => ({ x: pad + i * stepX, y: h - pad - (s.value / max) * (h - pad * 2), ...s }));
  const actualPts = pts.filter(p => p.kind !== 'forecast');
  const forecastPts = [pts[actualPts.length - 1], ...pts.filter(p => p.kind === 'forecast')];

  const projected3 = pts.filter(p => p.kind === 'forecast').reduce((s, p) => s + p.value, 0);
  const lastActual = pts.find(p => p.kind === 'current')?.value || 0;
  const delta = monthlyTotal - lastActual;

  return (
    <div className="card span-12">
      <div className="card-h">
        <div>
          <div className="card-title">Forecast · next 3 months</div>
          <div className="card-sub">Based on {sources.length} active streams · {scenario} scenario</div>
        </div>
        <div style={{ display: 'flex', gap: 4, padding: 3, background: 'var(--bg-deep)', borderRadius: 10 }}>
          {[
            { id: 'lean', label: 'Lean' },
            { id: 'base', label: 'Base' },
            { id: 'ambitious', label: 'Ambitious' },
          ].map(s => (
            <button key={s.id} onClick={() => setScenario(s.id)}
                    style={{
                      padding: '6px 12px', borderRadius: 8, border: 0, cursor: 'pointer',
                      fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
                      background: scenario === s.id ? 'var(--card)' : 'transparent',
                      color: scenario === s.id ? 'var(--ink)' : 'var(--muted)',
                      boxShadow: scenario === s.id ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                    }}>{s.label}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 28, alignItems: 'center' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          <div>
            <div className="kpi-label" style={{ color: 'var(--muted)' }}>Projected monthly</div>
            <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Bricolage Grotesque', marginTop: 4 }}>
              {fmtINR(monthlyTotal, { compact: true })}
            </div>
            <div className="kpi-pip" style={{ marginTop: 4, color: delta >= 0 ? '#2D7A4A' : 'var(--danger)' }}>
              {delta >= 0 ? '▲' : '▼'} {fmtINR(Math.abs(delta), { compact: true })} vs May actual
            </div>
          </div>
          <div>
            <div className="kpi-label" style={{ color: 'var(--muted)' }}>Next 3 months total</div>
            <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Bricolage Grotesque', marginTop: 4 }}>
              {fmtINR(projected3, { compact: true })}
            </div>
            <div className="kpi-pip" style={{ marginTop: 4, color: 'var(--muted)' }}>Jun · Jul · Aug</div>
          </div>
          <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--line)', paddingTop: 12 }}>
            <div className="kpi-label" style={{ color: 'var(--muted)', marginBottom: 8 }}>Stream contribution</div>
            {sources.map((s, i) => {
              const k = { lean: 0.85, base: 1.0, ambitious: 1.18 }[scenario];
              const v = s.monthly * k;
              const pct = (v / monthlyTotal) * 100;
              const palette = ['#6B4EE6', '#E26B9C', '#3A8DC4', '#D6A21A', '#5FBF89'];
              return (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <i style={{ width: 8, height: 8, borderRadius: 2, background: palette[i % palette.length], flexShrink: 0 }} />
                  <span style={{ fontSize: 12, flex: 1, color: 'var(--ink-soft)' }}>{s.name.split('—')[0].trim() || s.name}</span>
                  <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>{Math.round(pct)}%</span>
                  <span className="mono" style={{ fontSize: 12, minWidth: 60, textAlign: 'right' }}>{fmtINR(v, { compact: true })}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ position: 'relative' }}>
          <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
            <defs>
              <linearGradient id="fc-actual" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%"  stopColor="var(--accent)" stopOpacity="0.25" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="fc-fore" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%"  stopColor="#5FBF89" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#5FBF89" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* baseline */}
            <line x1={pad} x2={w - pad} y1={h - pad} y2={h - pad} stroke="var(--line)" strokeWidth="1" />
            {/* actual area */}
            <polygon fill="url(#fc-actual)" points={[
              `${actualPts[0].x},${h - pad}`,
              ...actualPts.map(p => `${p.x},${p.y}`),
              `${actualPts[actualPts.length - 1].x},${h - pad}`,
            ].join(' ')} />
            <polyline fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
                      points={actualPts.map(p => `${p.x},${p.y}`).join(' ')} />
            {/* forecast area */}
            <polygon fill="url(#fc-fore)" points={[
              `${forecastPts[0].x},${h - pad}`,
              ...forecastPts.map(p => `${p.x},${p.y}`),
              `${forecastPts[forecastPts.length - 1].x},${h - pad}`,
            ].join(' ')} />
            <polyline fill="none" stroke="#2D7A4A" strokeWidth="2.5" strokeDasharray="5 4" strokeLinejoin="round" strokeLinecap="round"
                      points={forecastPts.map(p => `${p.x},${p.y}`).join(' ')} />
            {/* dots */}
            {pts.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={p.kind === 'forecast' ? 4 : 3.5}
                      fill={p.kind === 'forecast' ? '#fff' : 'var(--accent)'}
                      stroke={p.kind === 'forecast' ? '#2D7A4A' : 'var(--accent)'} strokeWidth="2" />
            ))}
            {/* labels */}
            {pts.map((p, i) => (
              <text key={i} x={p.x} y={h - 1} textAnchor="middle"
                    style={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: p.kind === 'forecast' ? '#2D7A4A' : 'var(--muted)', fontWeight: p.kind === 'current' ? 700 : 400 }}>
                {p.label}
              </text>
            ))}
            {/* divider between actual and forecast */}
            <line x1={actualPts[actualPts.length - 1].x} x2={actualPts[actualPts.length - 1].x}
                  y1={pad} y2={h - pad - 4}
                  stroke="var(--line-strong)" strokeWidth="1" strokeDasharray="2 3" />
          </svg>
          <div style={{ display: 'flex', gap: 14, marginTop: 6, fontSize: 11, color: 'var(--muted)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <i style={{ width: 14, height: 2, background: 'var(--accent)' }} /> Actual
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <i style={{ width: 14, height: 2, background: 'repeating-linear-gradient(to right, #2D7A4A 0 3px, transparent 3px 6px)' }} /> Forecast
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Income page ────────────────────────────────────────────────────────
function IncomePage({ state, setState, openImport }) {
  const sources = window.PAISA.INCOME_SOURCES;

  const mayInflow = state.income.filter(i => i.date.startsWith('2026-05')).reduce((s, i) => s + i.amt, 0);
  const aprInflow = state.income.filter(i => i.date.startsWith('2026-04')).reduce((s, i) => s + i.amt, 0);
  const mayOutflow = state.tx.filter(t => t.date.startsWith('2026-05')).reduce((s, t) => s + t.amt, 0);
  const surplus = mayInflow - mayOutflow;
  const savingsRate = mayInflow ? (surplus / mayInflow) * 100 : 0;

  // Donut: composition
  const tints = ['#6B4EE6', '#F2A7C3', '#B8E0C9', '#A8D4F0', '#F5D976'];
  const composition = sources.map((s, i) => {
    const incomeForSrc = state.income
      .filter(t => t.date.startsWith('2026-05') && t.src === s.id)
      .reduce((sum, t) => sum + t.amt, 0);
    return { name: s.name.split('—')[0].trim() || s.name, value: incomeForSrc, color: tints[i % tints.length] };
  }).filter(c => c.value > 0);

  return (
    <div>
      <div className="page-head">
        <div className="page-title-block">
          <div className="page-eyebrow">May 2026 · {sources.filter(s => s.active).length} active streams</div>
          <h1 className="page-title">Money <em>coming in</em></h1>
        </div>
        <div className="page-actions">
          <button className="btn ghost" onClick={openImport}>
            <Icon name="arrow_up" size={16} /> Import statement
          </button>
          <button className="btn primary"><Icon name="plus" size={16} /> Log inflow</button>
        </div>
      </div>

      <div className="kpis" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <KPI tint="mint"   label="Inflows this month" value={fmtINR(mayInflow, { compact: true })} deltaPip={`vs ₹${(aprInflow/1000).toFixed(0)}k in Apr`} />
        <KPI tint="purple" label="Net cashflow"       value={fmtINR(surplus, { compact: true })}    deltaPip={surplus >= 0 ? 'saving up' : 'overspending'} />
        <KPI tint="yellow" label="Savings rate"       value={`${savingsRate.toFixed(0)}%`}          deltaPip="of income left over" />
        <KPI tint="sky"    label="Streams"            value={String(sources.filter(s=>s.active).length)} deltaPip={`${sources.filter(s=>s.kind==='salary').length} salary · ${sources.filter(s=>s.kind!=='salary').length} passive`} />
      </div>

      <div className="grid-12">
        <ForecastCard state={state} />

        <div className="card span-7">
          <div className="card-h">
            <div>
              <div className="card-title">Income streams</div>
              <div className="card-sub">Recurring & one-off · this month</div>
            </div>
          </div>
          <div>
            {sources.map(s => {
              const mtd = state.income.filter(i => i.date.startsWith('2026-05') && i.src === s.id).reduce((sum, i) => sum + i.amt, 0);
              const expected = s.monthly;
              const pct = expected ? Math.min(100, (mtd / expected) * 100) : 0;
              const kindBg = { salary: 'var(--accent-soft)', rental: 'var(--mint)', freelance: 'var(--sky)', investment: 'var(--yellow)' };
              const kindInk = { salary: 'var(--accent-ink)', rental: 'var(--mint-ink)', freelance: 'var(--sky-ink)', investment: 'var(--yellow-ink)' };
              return (
                <div key={s.id} className="cat-row" style={{ gridTemplateColumns: '1fr auto auto', padding: '14px 0' }}>
                  <div className="cat-info">
                    <div className="cat-ic" style={{ background: kindBg[s.kind], color: kindInk[s.kind] }}>
                      <span>{s.em}</span>
                    </div>
                    <div>
                      <div className="cat-name">{s.name}</div>
                      <div className="cat-meta">
                        {s.kind === 'salary' && `Salary · ${s.person} · ${s.dayOfMonth}${suffix(s.dayOfMonth)} of month`}
                        {s.kind === 'rental' && `Rental income · monthly`}
                        {s.kind === 'freelance' && `Freelance · variable`}
                        {s.kind === 'investment' && `Investment income · quarterly avg`}
                      </div>
                    </div>
                  </div>
                  <div className="cat-amt" style={{ minWidth: 110 }}>
                    <span className="mono">{fmtINR(mtd)}</span>
                    <small>received in May</small>
                  </div>
                  <div className="cat-amt" style={{ minWidth: 100 }}>
                    <span className="mono" style={{ color: 'var(--muted)' }}>{fmtINR(expected)}</span>
                    <small>typical</small>
                  </div>
                  <div className="cat-bar-wrap">
                    <div className="bar mint"><i style={{ width: pct + '%' }} /></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card span-5">
          <div className="card-h">
            <div className="card-title">Composition</div>
            <div className="card-sub">May breakdown</div>
          </div>
          <DonutChart data={composition} size={200} thickness={28}
                      centerLabel="May inflow" centerValue={fmtINR(mayInflow, { compact: true })} />
          <div className="legend" style={{ marginTop: 18 }}>
            {composition.map((c, i) => (
              <div key={i} className="lg-row">
                <i style={{ background: c.color }} />
                <span className="nm">{c.name}</span>
                <span className="vl">{fmtINR(c.value, { compact: true })}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card span-12">
          <div className="card-h">
            <div>
              <div className="card-title">Recent inflows</div>
              <div className="card-sub">Last 30 days</div>
            </div>
          </div>
          <div className="tx-list">
            {state.income.slice(0, 8).map(i => {
              const s = sources.find(x => x.id === i.src);
              return (
                <div key={i.id} className="tx">
                  <div className="cat-ic" style={{ background: 'var(--mint)', color: 'var(--mint-ink)' }}>
                    <span>{s.em}</span>
                  </div>
                  <div>
                    <div className="tx-name">{i.note}</div>
                    <div className="tx-meta"><span>{s.name}</span><span>·</span><span>{s.person}</span></div>
                  </div>
                  <div className="tx-amt income">+{fmtINR(i.amt)}</div>
                  <div className="tx-date">{fmtDate(i.date)}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function suffix(n) {
  if (!n) return '';
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

// ── Recurring bills page ───────────────────────────────────────────────
function RecurringPage({ state, setState }) {
  const rec = window.PAISA.RECURRING;
  const rules = window.PAISA.RULES;
  const dupesSeed = window.PAISA.RECURRING_DUPES;
  // local resolution state for each dup: null (open) | 'kept-a' | 'kept-b' | 'merged' | 'skipped'
  const [dupResolved, setDupResolved] = React.useState({});
  const openDupes = dupesSeed.filter(d => !dupResolved[d.id]);
  const resolveDup = (id, action) => setDupResolved(s => ({ ...s, [id]: action }));
  const undoDup = (id) => setDupResolved(s => { const n = { ...s }; delete n[id]; return n; });

  const totalMonthly = rec.reduce((s, r) => s + r.amt, 0);
  const upcoming = [...rec]
    .map(r => ({ ...r, daysAway: Math.round((new Date(r.nextDue) - new Date('2026-05-12')) / 86400000) }))
    .sort((a, b) => a.daysAway - b.daysAway);

  return (
    <div>
      <div className="page-head">
        <div className="page-title-block">
          <div className="page-eyebrow">{rec.length} subscriptions detected{openDupes.length ? ` · ${openDupes.length} need review` : ''}</div>
          <h1 className="page-title"><em>Recurring</em> bills</h1>
        </div>
      </div>

      <div className="kpis" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <KPI tint="purple" label="Locked-in monthly" value={fmtINR(totalMonthly)} deltaPip={`${rec.length} bills`} />
        <KPI tint="peach"  label="Next 7 days"       value={fmtINR(upcoming.filter(u => u.daysAway >= 0 && u.daysAway <= 7).reduce((s, u) => s + u.amt, 0))} deltaPip="due soon" />
        <KPI tint="yellow" label="Auto-rules"         value={String(rules.length)} deltaPip="categorizing inflow" />
      </div>

      {dupesSeed.length > 0 && (
        <div className="card" style={{ marginBottom: 22, borderColor: openDupes.length ? 'var(--accent)' : 'var(--line)', borderWidth: openDupes.length ? 1.5 : 1 }}>
          <div className="card-h">
            <div>
              <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                Possible duplicates
                {openDupes.length > 0 && <span className="tag purple" style={{ fontSize: 11 }}>{openDupes.length} to review</span>}
              </div>
              <div className="card-sub">Bills that look like the same subscription charged twice — merge, keep one, or dismiss.</div>
            </div>
            {Object.keys(dupResolved).length > 0 && (
              <button className="btn ghost sm" onClick={() => setDupResolved({})}>Reset all</button>
            )}
          </div>

          {openDupes.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
              ✓ All clear · {dupesSeed.length} pair{dupesSeed.length === 1 ? '' : 's'} reviewed
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {dupesSeed.map(d => {
                const status = dupResolved[d.id];
                if (status) {
                  const verdictLabels = {
                    'kept-a':  { tag: 'mint',   text: `Kept "${d.a.merchant}" · removed the other` },
                    'kept-b':  { tag: 'mint',   text: `Kept "${d.b.merchant}" · removed the other` },
                    'merged':  { tag: 'purple', text: `Merged into "${d.a.merchant}" · ${d.a.cadence}` },
                    'skipped': { tag: 'yellow', text: 'Skipped · we’ll ask again next month' },
                  };
                  const v = verdictLabels[status];
                  return (
                    <div key={d.id} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                      padding: '10px 14px', background: 'var(--bg)', borderRadius: 12, border: '1px solid var(--line)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className={`tag ${v.tag}`}>✓ Done</span>
                        <span style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{v.text}</span>
                      </div>
                      <button className="btn ghost sm" onClick={() => undoDup(d.id)}>Undo</button>
                    </div>
                  );
                }
                return <DupCard key={d.id} dup={d} onResolve={(action) => resolveDup(d.id, action)} />;
              })}
            </div>
          )}
        </div>
      )}

      <div className="grid-12">
        <div className="card span-7">
          <div className="card-h">
            <div>
              <div className="card-title">Detected subscriptions</div>
              <div className="card-sub">From statement patterns</div>
            </div>
            <span className="tag purple"><span>✨</span> Auto</span>
          </div>
          <div>
            {upcoming.map(r => {
              const cat = window.PAISA.catBy(r.cat);
              const overdue = r.daysAway < 0;
              const soon = r.daysAway >= 0 && r.daysAway <= 4;
              return (
                <div key={r.id} className="tx" style={{ gridTemplateColumns: '40px 1fr auto auto auto', gap: 12 }}>
                  <CatIcon cat={cat} />
                  <div>
                    <div className="tx-name">{r.merchant} · {r.label}</div>
                    <div className="tx-meta">
                      <span>{cat.name}</span><span>·</span>
                      <span>{r.cadence}</span><span>·</span>
                      <span style={{ color: r.confidence >= 0.95 ? '#2D7A4A' : 'var(--muted)' }}>
                        {Math.round(r.confidence * 100)}% confident
                      </span>
                    </div>
                  </div>
                  <div className="tx-amt expense">{fmtINR(r.amt)}</div>
                  <div>
                    {overdue ? (
                      <span className="tag danger">overdue {Math.abs(r.daysAway)}d</span>
                    ) : soon ? (
                      <span className="tag yellow">in {r.daysAway}d</span>
                    ) : (
                      <span className="tag">{new Date(r.nextDue).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                    )}
                  </div>
                  <button className="btn ghost sm" style={{ height: 28, padding: '0 10px' }}>Pause</button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card span-5">
          <div className="card-h">
            <div>
              <div className="card-title">Auto-categorize rules</div>
              <div className="card-sub">Match merchant → bucket</div>
            </div>
            <button className="btn ghost sm"><Icon name="plus" size={14} /> Add</button>
          </div>
          <div>
            {rules.map(r => {
              const cat = window.PAISA.catBy(r.cat);
              return (
                <div key={r.id} className="cat-row" style={{ gridTemplateColumns: '1fr auto auto', padding: '10px 0' }}>
                  <div className="cat-info">
                    <div style={{ width: 30, height: 30, borderRadius: 10, background: 'var(--bg-deep)', display: 'grid', placeItems: 'center', fontSize: 13, fontFamily: 'JetBrains Mono', color: 'var(--ink-soft)' }}>
                      "{r.match.slice(0, 4)}"
                    </div>
                    <div>
                      <div className="cat-name" style={{ fontSize: 13 }}><span className="mono">"{r.match}"</span></div>
                      <div className="cat-meta">→ {cat.name} · {r.hits} matches</div>
                    </div>
                  </div>
                  <span className="tag dot" style={{ color: 'var(--ink-soft)' }}>{cat.em} {cat.name}</span>
                  <button className="btn ghost sm" style={{ height: 26, padding: '0 8px' }}>Edit</button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Import statement modal ─────────────────────────────────────────────
function ImportStatementModal({ onClose, onCommit }) {
  const importable = window.PAISA.IMPORTABLE;
  // phases: idle → drag (file dragged over) → uploading → review → done
  const [phase, setPhase] = React.useState('idle');
  const [fileName, setFileName] = React.useState(null);
  const [progress, setProgress] = React.useState(0);
  const [rows, setRows] = React.useState([]);
  const [bank, setBank] = React.useState('HDFC Bank');

  React.useEffect(() => {
    if (phase !== 'uploading') return;
    let p = 0;
    const t = setInterval(() => {
      p += 7 + Math.random() * 12;
      setProgress(Math.min(100, p));
      if (p >= 100) {
        clearInterval(t);
        // Categorize rows
        const cats = window.PAISA.CATEGORIES;
        const r = importable.map((tx, i) => {
          const cat = autoCategorize(tx.desc);
          return {
            ...tx,
            id: 'im' + i,
            cat: cat || 'household',
            confidence: cat ? (Math.random() > 0.15 ? 0.96 : 0.72) : 0.45,
            include: true,
            cleanName: cleanDesc(tx.desc),
          };
        });
        setRows(r);
        setTimeout(() => setPhase('review'), 320);
      }
    }, 110);
    return () => clearInterval(t);
  }, [phase]);

  const handleFile = (f) => {
    setFileName(f ? f.name : 'HDFC_May_Statement.pdf');
    setProgress(0);
    setPhase('uploading');
  };

  const onDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    handleFile(f);
  };

  const toggleRow = (id) => setRows(R => R.map(r => r.id === id ? { ...r, include: !r.include } : r));
  const setRowCat = (id, cat) => setRows(R => R.map(r => r.id === id ? { ...r, cat, confidence: 1 } : r));

  const commit = () => {
    const expenses = rows.filter(r => r.include && r.type === 'debit').map(r => ({
      id: r.id, date: r.date, cat: r.cat, name: r.cleanName, amt: r.amt, by: 'Imported',
    }));
    const incomes = rows.filter(r => r.include && r.type === 'credit').map(r => ({
      id: r.id, date: r.date, src: r.cleanName.match(/rent/i) ? 'rent_flat' : (r.cleanName.match(/design|invoice|inv/i) ? 'freelance' : 'salary_yogesh'),
      amt: r.amt, note: r.cleanName,
    }));
    onCommit({ expenses, incomes });
  };

  const counts = {
    debit: rows.filter(r => r.type === 'debit').length,
    credit: rows.filter(r => r.type === 'credit').length,
    selected: rows.filter(r => r.include).length,
    confident: rows.filter(r => r.confidence > 0.9).length,
  };

  return (
    <div className="modal-bg" onMouseDown={onClose}>
      <div className="modal" style={{ width: phase === 'review' ? 'min(820px, 100%)' : 'min(520px, 100%)', maxHeight: 'calc(100vh - 60px)', display: 'flex', flexDirection: 'column' }}
           onMouseDown={e => e.stopPropagation()}>
        <div className="row-between">
          <div>
            <h3>{phase === 'review' ? 'Review & confirm' : 'Import bank statement'}</h3>
            <div className="sub">
              {phase === 'idle' && 'Drag a PDF or Excel export — we’ll categorize each line.'}
              {phase === 'uploading' && `Reading ${fileName}…`}
              {phase === 'review' && `${counts.debit} expenses · ${counts.credit} inflows · ${counts.confident} auto-tagged`}
            </div>
          </div>
          <button className="btn ghost sm" onClick={onClose} aria-label="Close">
            <Icon name="close" size={14} />
          </button>
        </div>

        {phase === 'idle' && (
          <>
            <div className="field" style={{ marginTop: 10 }}>
              <label>Bank</label>
              <select className="select" value={bank} onChange={e => setBank(e.target.value)}>
                <option>HDFC Bank</option><option>ICICI Bank</option><option>SBI</option>
                <option>Axis Bank</option><option>Kotak</option><option>Other</option>
              </select>
            </div>
            <div onDragOver={e => e.preventDefault()} onDrop={onDrop}
                 onClick={() => document.getElementById('paisa-file').click()}
                 style={{
                   marginTop: 8, padding: '40px 20px', borderRadius: 18,
                   border: '2px dashed var(--line-strong)', background: 'var(--bg)',
                   textAlign: 'center', cursor: 'pointer', transition: 'all .15s',
                 }}
                 onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-soft)'; }}
                 onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--line-strong)'; e.currentTarget.style.background = 'var(--bg)'; }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>📄</div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>Drop a statement here</div>
              <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                PDF · XLSX · CSV — up to 10 MB
              </div>
              <input id="paisa-file" type="file" hidden accept=".pdf,.xlsx,.xls,.csv"
                     onChange={e => handleFile(e.target.files[0])} />
              <button className="btn primary" style={{ marginTop: 18 }}>Browse files</button>
            </div>
            <div className="muted" style={{ fontSize: 12, marginTop: 14, lineHeight: 1.5 }}>
              We never store your statement. Lines are parsed on this device, matched against
              your auto-categorize rules, and you confirm before anything is saved.
            </div>
          </>
        )}

        {phase === 'uploading' && (
          <div style={{ padding: '40px 0', textAlign: 'center' }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>{fileName}</div>
            <div className="muted" style={{ fontSize: 12, marginBottom: 18 }}>
              {progress < 30 ? 'Reading file…' : progress < 65 ? 'Parsing transactions…' : progress < 95 ? 'Categorizing with your rules…' : 'Finalizing…'}
            </div>
            <div className="bar thick" style={{ maxWidth: 360, margin: '0 auto' }}>
              <i style={{ width: progress + '%' }} />
            </div>
            <div className="mono" style={{ marginTop: 12, fontSize: 12, color: 'var(--muted)' }}>{Math.round(progress)}%</div>
          </div>
        )}

        {phase === 'review' && (
          <>
            <div style={{ display: 'flex', gap: 8, margin: '8px 0 14px', flexWrap: 'wrap' }}>
              <span className="tag mint">+ {fmtINR(rows.filter(r => r.type === 'credit' && r.include).reduce((s, r) => s + r.amt, 0))} in</span>
              <span className="tag" style={{ background: '#FBDEDE', color: '#7C2222', borderColor: 'transparent' }}>− {fmtINR(rows.filter(r => r.type === 'debit' && r.include).reduce((s, r) => s + r.amt, 0))} out</span>
              <span className="tag purple">{counts.confident} high-confidence</span>
              <span className="tag">{rows.length - counts.confident} need review</span>
            </div>
            <div style={{ overflowY: 'auto', flex: 1, border: '1px solid var(--line)', borderRadius: 14, minHeight: 0 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead style={{ position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 1 }}>
                  <tr style={{ textAlign: 'left', color: 'var(--muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    <th style={{ padding: '10px 12px' }}><input type="checkbox" checked={counts.selected === rows.length}
                          onChange={() => setRows(R => R.map(r => ({ ...r, include: counts.selected !== R.length })))} /></th>
                    <th style={{ padding: '10px 0' }}>Date</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th style={{ textAlign: 'right', paddingRight: 12 }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(r => {
                    const cat = window.PAISA.catBy(r.cat);
                    const hi = r.confidence >= 0.9;
                    return (
                      <tr key={r.id} style={{ borderTop: '1px solid var(--line)', opacity: r.include ? 1 : 0.45 }}>
                        <td style={{ padding: '10px 12px' }}>
                          <input type="checkbox" checked={r.include} onChange={() => toggleRow(r.id)} />
                        </td>
                        <td style={{ padding: '10px 0', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                        <td style={{ padding: '10px 12px 10px 0', maxWidth: 240 }}>
                          <div style={{ fontWeight: 600 }}>{r.cleanName}</div>
                          <div className="mono" style={{ fontSize: 10.5, color: 'var(--muted)' }}>{r.desc}</div>
                        </td>
                        <td>
                          <select className="select" style={{ height: 30, fontSize: 12, padding: '0 8px', borderRadius: 8,
                                  background: hi ? 'var(--mint)' : 'var(--bg)', color: hi ? 'var(--mint-ink)' : 'inherit', borderColor: hi ? 'transparent' : 'var(--line-strong)' }}
                                  value={r.cat} onChange={e => setRowCat(r.id, e.target.value)}>
                            {window.PAISA.CATEGORIES.map(c => (
                              <option key={c.id} value={c.id}>{c.em} {c.name}</option>
                            ))}
                          </select>
                        </td>
                        <td className="mono" style={{ textAlign: 'right', paddingRight: 12, color: r.type === 'credit' ? '#2D7A4A' : 'var(--ink)', fontWeight: 600 }}>
                          {r.type === 'credit' ? '+' : '−'}{fmtINR(r.amt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="actions">
              <button className="btn ghost" onClick={onClose}>Cancel</button>
              <button className="btn primary" onClick={commit} disabled={counts.selected === 0}>
                Import {counts.selected} {counts.selected === 1 ? 'line' : 'lines'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function cleanDesc(raw) {
  // Strip UPI/POS/NEFT prefixes and reference codes for display
  return raw
    .replace(/^(UPI|POS|NEFT|IMPS|AUTOPAY)\/+/i, '')
    .replace(/^[A-Z0-9]{4,}\//, '')
    .replace(/\*/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\/[A-Z0-9-]{4,}.*$/, '')
    .trim();
}

Object.assign(window, { IncomePage, RecurringPage, ImportStatementModal, autoCategorize, ForecastCard, DupCard });

// ── Duplicate review card ──────────────────────────────────────────────
function DupCard({ dup, onResolve }) {
  const [hover, setHover] = React.useState(null); // 'a' | 'b' | null
  const Row = ({ side, b }) => {
    const isHovered = hover === side;
    return (
      <div
        onMouseEnter={() => setHover(side)}
        onMouseLeave={() => setHover(null)}
        style={{
          flex: 1, padding: '14px 16px', borderRadius: 14,
          background: isHovered ? 'var(--accent-soft)' : 'var(--bg)',
          border: '1.5px solid ' + (isHovered ? 'var(--accent)' : 'var(--line)'),
          transition: 'all .15s', cursor: 'pointer',
          display: 'flex', flexDirection: 'column', gap: 8,
        }}
        onClick={() => onResolve(side === 'a' ? 'kept-a' : 'kept-b')}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>{b.merchant}</div>
          <div className="mono" style={{ fontWeight: 700, fontSize: 14 }}>{fmtINR(b.amt)}</div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
          {b.label} · {b.cadence}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: 'var(--muted)' }}>
          <span>last seen {fmtDate(b.last)}</span>
          <span style={{ color: b.confidence >= 0.9 ? '#2D7A4A' : 'var(--muted)' }}>
            {Math.round(b.confidence * 100)}% conf
          </span>
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: 16, background: 'var(--bg-deep)', borderRadius: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span style={{ fontSize: 16 }}>⚠️</span>
        <div style={{ fontWeight: 600, fontSize: 13 }}>{dup.reason}</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <Row side="a" b={dup.a} />
        <div style={{
          width: 32, height: 32, borderRadius: 10, background: 'var(--card)',
          border: '1px solid var(--line)', display: 'grid', placeItems: 'center',
          fontSize: 13, fontWeight: 700, color: 'var(--muted)', flexShrink: 0,
        }}>vs</div>
        <Row side="b" b={dup.b} />
      </div>

      <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12, fontStyle: 'italic' }}>
        💡 {dup.hint}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn primary sm" onClick={() => onResolve('merged')}>
          <Icon name="repeat" size={14} /> Merge into one
        </button>
        <button className="btn ghost sm" onClick={() => onResolve('kept-a')}>
          Keep "{dup.a.merchant}"
        </button>
        <button className="btn ghost sm" onClick={() => onResolve('kept-b')}>
          Keep "{dup.b.merchant}"
        </button>
        <button className="btn ghost sm" style={{ marginLeft: 'auto', color: 'var(--muted)' }}
                onClick={() => onResolve('skipped')}>
          Skip — they’re different
        </button>
      </div>
    </div>
  );
}
