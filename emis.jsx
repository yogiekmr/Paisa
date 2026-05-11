// EMIs page — loan list + live calculator.

function EmisPage({ state, tweaks }) {
  const { EMIS } = window.PAISA;

  // ── Calculator state ──
  const [principal, setPrincipal] = React.useState(750000);
  const [ratePct, setRatePct] = React.useState(10.0);
  const [tenure, setTenure] = React.useState(60);

  const r = (ratePct / 100) / 12;
  const n = tenure;
  const emi = principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  const total = emi * n;
  const interest = total - principal;

  const totalMonthly = EMIS.reduce((s, e) => s + e.monthly, 0);
  const totalOutstanding = EMIS.reduce((s, e) => {
    // approximate outstanding = remaining months × EMI minus interest portion
    return s + (e.tenureMonths - e.paidMonths) * e.monthly * 0.78;
  }, 0);

  return (
    <div>
      <div className="page-head">
        <div className="page-title-block">
          <div className="page-eyebrow">2 active loans · Next due May 15</div>
          <h1 className="page-title"><em>EMIs</em> & loans</h1>
        </div>
        <div className="page-actions">
          <button className="btn ghost"><Icon name="plus" size={16} /> Add a loan</button>
        </div>
      </div>

      <div className="kpis" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <KPI tint="purple" label="EMIs / month" value={fmtINR(totalMonthly)} deltaPip="2 active" />
        <KPI tint="peach" label="Outstanding" value={fmtINR(totalOutstanding, { compact: true })} deltaPip="across all loans" />
        <KPI tint="mint" label="DTI ratio" value="22%" deltaPip="healthy · ≤35% recommended" />
      </div>

      <div className="grid-12">
        <div className="card span-7">
          <div className="card-h">
            <div className="card-title">Your loans</div>
            <div className="card-sub">{EMIS.length} active</div>
          </div>
          {EMIS.map(e => {
            const pct = (e.paidMonths / e.tenureMonths) * 100;
            return (
              <div key={e.id} className="emi-card">
                <div className="emi-ic">{e.icon}</div>
                <div>
                  <div className="emi-title">{e.name}</div>
                  <div className="emi-sub">{e.lender} · {e.ratePct}% · {e.tenureMonths - e.paidMonths} of {e.tenureMonths} months left</div>
                </div>
                <div>
                  <div className="emi-amt">{fmtINR(e.monthly)}/mo</div>
                  <div className="emi-sub" style={{ textAlign: 'right' }}>Next: {new Date(e.nextDue).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                </div>
                <div className="emi-progress">
                  <div className="row-between" style={{ marginBottom: 6, fontSize: 12, color: 'var(--muted)' }}>
                    <span>{Math.round(pct)}% paid off</span>
                    <span className="mono">{fmtINR(e.paidMonths * e.monthly, { compact: true })} of {fmtINR(e.tenureMonths * e.monthly, { compact: true })}</span>
                  </div>
                  <div className="bar"><i style={{ width: pct + '%' }} /></div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card span-5">
          <div className="card-h">
            <div>
              <div className="card-title">EMI calculator</div>
              <div className="card-sub">Try a new loan before you take it</div>
            </div>
            <Icon name="sliders" size={18} />
          </div>

          <div>
            <div className="slider-row">
              <div className="slider-h">
                <b>Principal</b>
                <span className="v">{fmtINR(principal)}</span>
              </div>
              <input className="range" type="range" min={50000} max={5000000} step={10000}
                     value={principal} onChange={e => setPrincipal(Number(e.target.value))} />
              <div className="row-between" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
                <span>₹50k</span><span>₹50L</span>
              </div>
            </div>

            <div className="slider-row">
              <div className="slider-h">
                <b>Interest rate</b>
                <span className="v">{ratePct.toFixed(2)}%</span>
              </div>
              <input className="range" type="range" min={5} max={20} step={0.05}
                     value={ratePct} onChange={e => setRatePct(Number(e.target.value))} />
              <div className="row-between" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
                <span>5%</span><span>20%</span>
              </div>
            </div>

            <div className="slider-row">
              <div className="slider-h">
                <b>Tenure</b>
                <span className="v">{tenure} months · {(tenure / 12).toFixed(1)} yrs</span>
              </div>
              <input className="range" type="range" min={6} max={240} step={1}
                     value={tenure} onChange={e => setTenure(Number(e.target.value))} />
              <div className="row-between" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
                <span>6 mo</span><span>20 yrs</span>
              </div>
            </div>
          </div>

          <div className="calc-result" style={{ marginTop: 16 }}>
            <div>
              <div className="lbl">Your monthly EMI</div>
              <div className="big">{fmtINR(emi)}</div>
            </div>
            <div className="calc-row">
              <span className="lbl">Total payable</span>
              <b>{fmtINR(total)}</b>
            </div>
            <div className="calc-row">
              <span className="lbl">Interest payable</span>
              <b>{fmtINR(interest)}</b>
            </div>
            <div className="calc-row">
              <span className="lbl">Interest / principal</span>
              <b>{((interest / principal) * 100).toFixed(0)}%</b>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { EmisPage });
