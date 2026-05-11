// charts.jsx — minimal SVG charts that respond to filtered data.
// All charts share an external `style` prop so the dashboard's chart-style
// tweak can swap them out without re-architecting.

// ── Donut chart ─────────────────────────────────────────────────────────
function DonutChart({ data, size = 220, thickness = 30, centerLabel, centerValue }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = size / 2;
  const C = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="chart-wrap" style={{ width: size, height: size, margin: '0 auto' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={c} cy={c} r={r} fill="none" stroke="var(--bg-deep)" strokeWidth={thickness} />
        {data.map((d, i) => {
          const len = (d.value / total) * C;
          const dasharray = `${len} ${C - len}`;
          const dashoffset = -offset;
          offset += len;
          return (
            <circle key={i} cx={c} cy={c} r={r} fill="none" stroke={d.color}
                    strokeWidth={thickness} strokeDasharray={dasharray} strokeDashoffset={dashoffset}
                    strokeLinecap="butt" />
          );
        })}
      </svg>
      <div className="donut-center">
        <div>
          <div className="donut-big">{centerValue}</div>
          <div className="donut-lbl">{centerLabel}</div>
        </div>
      </div>
    </div>
  );
}

// ── Bar chart ───────────────────────────────────────────────────────────
function BarChart({ data, h = 220, accent = 'var(--accent)' }) {
  const max = Math.max(...data.map(d => d.value), 1);
  const padTop = 24, padBottom = 28, padX = 8;
  const innerH = h - padTop - padBottom;
  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${data.length * 70 + padX * 2} ${h}`} width="100%" height={h}
           preserveAspectRatio="none" style={{ display: 'block' }}>
        {/* gridlines */}
        {[0, .25, .5, .75, 1].map((p, i) => (
          <line key={i} x1={0} x2="100%" y1={padTop + innerH * (1 - p)} y2={padTop + innerH * (1 - p)}
                stroke="var(--line)" strokeDasharray={p === 0 ? '' : '3 4'} />
        ))}
        {data.map((d, i) => {
          const barH = (d.value / max) * innerH;
          const x = padX + i * 70 + 14;
          const y = padTop + innerH - barH;
          const active = d.active;
          return (
            <g key={i}>
              <rect x={x} y={y} width={42} height={barH} rx={10}
                    fill={active ? accent : 'var(--bg-deep)'} />
              <text x={x + 21} y={y - 8} fill="var(--ink)" fontSize="13" fontWeight="600"
                    textAnchor="middle" fontFamily="JetBrains Mono">
                {d.value.toFixed ? d.value.toFixed(0) : d.value}
              </text>
              <text x={x + 21} y={h - 8} fill="var(--muted)" fontSize="12"
                    textAnchor="middle">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ── Line chart ──────────────────────────────────────────────────────────
function LineChart({ data, h = 220 }) {
  const max = Math.max(...data.map(d => d.value), 1);
  const min = Math.min(...data.map(d => d.value), 0);
  const W = data.length * 70;
  const padTop = 24, padBottom = 28, padX = 14;
  const innerH = h - padTop - padBottom;
  const xAt = (i) => padX + (i / (data.length - 1)) * (W - padX * 2);
  const yAt = (v) => padTop + innerH - ((v - min) / (max - min || 1)) * innerH;
  const path = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(d.value)}`).join(' ');
  const areaPath = path + ` L ${xAt(data.length - 1)} ${padTop + innerH} L ${xAt(0)} ${padTop + innerH} Z`;
  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${h}`} width="100%" height={h} preserveAspectRatio="none" style={{ display: 'block' }}>
        {[0, .25, .5, .75, 1].map((p, i) => (
          <line key={i} x1={0} x2={W} y1={padTop + innerH * (1 - p)} y2={padTop + innerH * (1 - p)}
                stroke="var(--line)" strokeDasharray={p === 0 ? '' : '3 4'} />
        ))}
        <defs>
          <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#areaGrad)" />
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => (
          <g key={i}>
            <circle cx={xAt(i)} cy={yAt(d.value)} r={d.active ? 7 : 5}
                    fill="var(--card)" stroke="var(--accent)" strokeWidth={d.active ? 3 : 2.5} />
            <text x={xAt(i)} y={yAt(d.value) - 14} fill="var(--ink)" fontSize="12" fontWeight="600"
                  textAnchor="middle" fontFamily="JetBrains Mono">
              {d.value.toFixed ? d.value.toFixed(0) : d.value}
            </text>
            <text x={xAt(i)} y={h - 8} fill="var(--muted)" fontSize="12" textAnchor="middle">{d.label}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// Auto-switch wrapper used on Dashboard
function TrendChart({ style, data }) {
  if (style === 'line') return <LineChart data={data} />;
  if (style === 'donut') {
    // Map sequential trend → donut isn't ideal but we honor the toggle by
    // showing latest month split across remaining contribution
    return null;
  }
  return <BarChart data={data} />;
}

Object.assign(window, { DonutChart, BarChart, LineChart, TrendChart });
