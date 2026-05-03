// hifi/common.jsx — shared primitives for hi-fi
// Phone, SectionHead, Chip, helper SVG icons

function Phone({ children, label, tag, note, dark }) {
  const ref = React.useRef();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className="phone" data-theme={dark || undefined} ref={ref}>
        <div className="notch"/>
        <div className="status">
          <span>9:41</span>
          <span className="icons">
            <svg width="16" height="10" viewBox="0 0 16 10" fill="currentColor"><rect x="0" y="7" width="2.5" height="3" rx="0.5"/><rect x="4" y="5" width="2.5" height="5" rx="0.5"/><rect x="8" y="3" width="2.5" height="7" rx="0.5"/><rect x="12" y="0" width="2.5" height="10" rx="0.5"/></svg>
            <svg width="22" height="11" viewBox="0 0 22 11"><rect x="0.5" y="0.5" width="18" height="10" rx="2.5" stroke="currentColor" fill="none"/><rect x="2" y="2" width="15" height="7" rx="1" fill="currentColor"/><rect x="20" y="3.5" width="1.5" height="4" rx="0.5" fill="currentColor"/></svg>
          </span>
        </div>
        <div className="content">
          {children}
        </div>
        <div className="home-ind"/>
      </div>
      {label && <div className="phone-label">{label} {tag && <span className="tag">· {tag}</span>}</div>}
      {note && <div className="phone-note">{note}</div>}
    </div>
  );
}

function SectionHead({ num, title, desc }) {
  return (
    <div className="section-head">
      <div className="num">{num}</div>
      <div>
        <h2>{title}</h2>
        <p>{desc}</p>
      </div>
    </div>
  );
}

// Icons (inline SVG, stroke currentColor)
const Icon = {
  back: (s=20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>,
  close: (s=20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>,
  more: (s=20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>,
  check: (s=16) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>,
  lock: (s=16) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>,
  star: (s=16, f=true) => <svg width={s} height={s} viewBox="0 0 24 24" fill={f?'currentColor':'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><polygon points="12,2 15,9 22,9 16,14 18,22 12,17 6,22 8,14 2,9 9,9"/></svg>,
  flame: (s=16) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 4-3 5-3 9a5 5 0 009.5 2c0-3-2-5-2-8 0-2-1-3-2-3-1 2-2 2-2.5 0zM12 13c1 2-1 3-1 5a2 2 0 004 0c0-1.5-1-2.5-1-4-.5 1-1.5 1-2-1z"/></svg>,
  bolt: (s=16) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>,
  chev: (dir='right', s=16) => {
    const rot = {right:0,down:90,left:180,up:270}[dir];
    return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{transform:`rotate(${rot}deg)`}}><path d="M9 6l6 6-6 6"/></svg>;
  },
  play: (s=18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>,
  pause: (s=18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>,
  mic: (s=18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/></svg>,
  rewind: (s=18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><polygon points="11,4 2,12 11,20"/><polygon points="22,4 13,12 22,20"/></svg>,
  forward: (s=18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><polygon points="13,4 22,12 13,20"/><polygon points="2,4 11,12 2,20"/></svg>,
  bookmark: (s=16, f=false) => <svg width={s} height={s} viewBox="0 0 24 24" fill={f?'currentColor':'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M6 3h12v19l-6-4-6 4z"/></svg>,
  home: (s=22) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10l8-7 8 7v11H4z"/><path d="M9 21v-7h6v7"/></svg>,
  pencil: (s=22) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21l4-1 13-13-3-3L4 17l-1 4z"/></svg>,
  clock: (s=22) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>,
  chart: (s=22) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18"/><rect x="5" y="12" width="3" height="7"/><rect x="11" y="7" width="3" height="12"/><rect x="17" y="14" width="3" height="5"/></svg>,
  user: (s=22) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>,
  sparkle: (s=16) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/></svg>,
  headphones: (s=20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 14v-2a9 9 0 0118 0v2"/><path d="M3 14h4v7H4a1 1 0 01-1-1zM21 14h-4v7h3a1 1 0 001-1z" fill="currentColor"/></svg>,
  book: (s=20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5a2 2 0 012-2h13v18H6a2 2 0 01-2-2V5z"/><path d="M19 3v16"/></svg>,
};

// Tab bar component
function AppTabBar({ active, t }) {
  const items = [
    { id: 'home', label: t('home'), ic: Icon.home(22) },
    { id: 'practice', label: t('practice'), ic: Icon.pencil(22) },
    { id: 'mock', label: t('mock'), ic: Icon.clock(22) },
    { id: 'stats', label: t('stats'), ic: Icon.chart(22) },
    { id: 'me', label: t('me'), ic: Icon.user(22) },
  ];
  return (
    <div className="tab-bar">
      {items.map(it => (
        <div key={it.id} className={'item ' + (it.id === active ? 'active' : '')}>
          <div className="ic">{it.ic}</div>
          <div>{it.label}</div>
        </div>
      ))}
    </div>
  );
}

// Section icon circle (colored)
function SecBadge({ s, size = 36 }) {
  const map = {
    r: { c: 'var(--reading)', sc: 'var(--reading-soft)', ic: Icon.book(size*0.55) },
    l: { c: 'var(--listening)', sc: 'var(--listening-soft)', ic: Icon.headphones(size*0.55) },
    w: { c: 'var(--writing)', sc: 'var(--writing-soft)', ic: Icon.pencil(size*0.55) },
    s: { c: '#fff', sc: 'var(--speaking)', ic: Icon.mic(size*0.55) },
  };
  const m = map[s];
  return (
    <div style={{
      width: size, height: size, borderRadius: size/2,
      background: m.sc, color: m.c,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>{m.ic}</div>
  );
}

Object.assign(window, { Phone, SectionHead, Icon, AppTabBar, SecBadge });
