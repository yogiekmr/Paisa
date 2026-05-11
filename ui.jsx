// Shared UI: icons + small helpers used across pages.
// Inline SVGs (stroke-based, monoline) so we never depend on icon CDNs.

const Icon = ({ name, size = 18, stroke = 1.7 }) => {
  const paths = {
    home:        <><path d="M3 11.5 12 4l9 7.5" /><path d="M5 10v10h14V10" /></>,
    receipt:     <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" /><path d="M9 8h6M9 12h6M9 16h4" /></>,
    coin:        <><circle cx="12" cy="12" r="8" /><path d="M9 10h5a2 2 0 0 1 0 4H9m1.5-7v10" /></>,
    piggy:       <><path d="M4 13a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v3h-2l-1 3h-3v-2H9v2H6l-1-3H3v-3z" /><circle cx="15" cy="11" r=".8" fill="currentColor" /></>,
    arrow_up:    <><path d="M12 20V5M6 11l6-6 6 6" /></>,
    repeat:      <><path d="M17 2l4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="M7 22l-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></>,
    cloud:       <><path d="M7 18a4 4 0 0 1-.5-7.97A6 6 0 0 1 18 9.5 4.5 4.5 0 0 1 17.5 18H7z" /></>,
    chart:       <><path d="M4 20V8M10 20V4M16 20v-8M22 20H2" /></>,
    bell:        <><path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2zM10 21a2 2 0 0 0 4 0" /></>,
    plus:        <><path d="M12 5v14M5 12h14" /></>,
    search:      <><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" /></>,
    filter:      <><path d="M3 5h18M6 12h12M10 19h4" /></>,
    arrow_up:    <><path d="M12 19V5M5 12l7-7 7 7" /></>,
    arrow_down:  <><path d="M12 5v14M5 12l7 7 7-7" /></>,
    arrow_right: <><path d="M5 12h14M13 5l7 7-7 7" /></>,
    cal:         <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9h18M8 3v4M16 3v4" /></>,
    close:       <><path d="M6 6l12 12M18 6 6 18" /></>,
    sliders:     <><path d="M4 6h6M14 6h6M4 12h2M10 12h10M4 18h12M16 18h4" /><circle cx="12" cy="6" r="2" /><circle cx="8" cy="12" r="2" /><circle cx="14" cy="18" r="2" /></>,
    target:      <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r=".8" fill="currentColor" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {paths[name] || null}
    </svg>
  );
};

// Avatar from name initial + color
const Avatar = ({ person, size = 30 }) => (
  <div className="avatar" style={{ background: person.color, width: size, height: size, fontSize: size * 0.42 }}>
    {person.name[0]}
  </div>
);

// Category icon swatch
const CatIcon = ({ cat, size }) => {
  const tintBg = {
    mint: 'var(--mint)', pink: 'var(--pink)', yellow: 'var(--yellow)',
    peach: 'var(--peach)', sky: 'var(--sky)', purple: 'var(--accent-soft)',
  }[cat.tint] || 'var(--bg-deep)';
  return (
    <div className="cat-ic" style={{ background: tintBg, width: size, height: size }}>
      <span>{cat.em}</span>
    </div>
  );
};

// Toast manager — lightweight, no portal needed
function useToasts() {
  const [list, setList] = React.useState([]);
  const push = React.useCallback((toast) => {
    const id = Date.now() + Math.random();
    setList(L => [...L, { id, ...toast }]);
    setTimeout(() => setList(L => L.filter(t => t.id !== id)), toast.duration || 3200);
  }, []);
  const node = (
    <div className="toast-wrap" aria-live="polite">
      {list.map(t => (
        <div key={t.id} className="toast">
          <span className="em">{t.em || '✨'}</span>
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
  return [node, push];
}

Object.assign(window, { Icon, Avatar, CatIcon, useToasts });
