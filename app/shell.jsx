// app/shell.jsx — unified app shell, navigation stack, phone frame wiring
// Single navigation stack with back support, persisted tab

// ═══════════════════════════════════════════════════════════
// Navigation Context
// ═══════════════════════════════════════════════════════════
const NavCtx = React.createContext(null);

function useNav() { return React.useContext(NavCtx); }

// NavProvider: manages { tab, stack: [ {screen, props} ] }
// push/pop/replace/switchTab
function NavProvider({ children, initialTab = 'home' }) {
  const [tab, setTab] = React.useState(() => {
    try { return localStorage.getItem('ielts_tab') || initialTab; } catch(e){ return initialTab; }
  });
  // stack per tab (to support back within tab)
  const [stacks, setStacks] = React.useState({
    home: [], practice: [], mock: [], speaking: [], me: []
  });

  React.useEffect(() => { try { localStorage.setItem('ielts_tab', tab); } catch(e){} }, [tab]);

  const api = React.useMemo(() => ({
    tab, setTab: (id) => setTab(id),
    stack: stacks[tab] || [],
    push: (screen, props = {}) => setStacks(s => ({ ...s, [tab]: [ ...(s[tab]||[]), { screen, props } ] })),
    pop: () => setStacks(s => ({ ...s, [tab]: (s[tab]||[]).slice(0, -1) })),
    replace: (screen, props = {}) => setStacks(s => ({ ...s, [tab]: [ ...(s[tab]||[]).slice(0,-1), { screen, props } ] })),
    resetTab: (id) => { setStacks(s => ({ ...s, [id]: [] })); setTab(id); },
    // modal state (global)
    modal: null, setModal: () => {},
  }), [tab, stacks]);

  // Global modal state (separate from stack)
  const [modal, setModal] = React.useState(null);
  api.modal = modal;
  api.setModal = setModal;

  return <NavCtx.Provider value={api}>{children}</NavCtx.Provider>;
}

// ═══════════════════════════════════════════════════════════
// AppScreen — looks up screen component by name and renders
// ═══════════════════════════════════════════════════════════
function AppScreen({ name, ...props }) {
  const Comp = window['Screen_' + name];
  if (!Comp) {
    return <div style={{ padding: 40, color: 'var(--ink-3)', fontSize: 14 }}>Screen "{name}" not found</div>;
  }
  return <Comp {...props}/>;
}

// ═══════════════════════════════════════════════════════════
// AppHeader — standard top bar for inner screens
// ═══════════════════════════════════════════════════════════
function AppHeader({ title, subtitle, color, right, onBack, hideBack }) {
  const nav = useNav();
  const back = onBack || (() => nav.pop());
  return (
    <div style={{
      padding: '8px 20px 12px', display: 'flex',
      alignItems: 'center', gap: 10, flexShrink: 0,
    }}>
      {!hideBack && (
        <button onClick={back} style={{
          width: 34, height: 34, borderRadius: 17, border: 0,
          background: 'var(--surface-2)', color: 'var(--ink)', cursor: 'pointer',
          display:'flex', alignItems:'center', justifyContent:'center', flexShrink: 0,
        }}>{Icon.back(18)}</button>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 17, fontWeight: 800, color: color || 'var(--ink)', letterSpacing:'-0.3px' }}>{title}</div>
        {subtitle && <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 1 }}>{subtitle}</div>}
      </div>
      {right}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// AppTabBarNav — the interactive bottom tab bar
// ═══════════════════════════════════════════════════════════
function AppTabBarNav() {
  const nav = useNav();
  const { t } = useT();
  const items = [
    { id: 'home',     label: t('home'),     ic: Icon.home(22) },
    { id: 'practice', label: t('practice'), ic: Icon.pencil(22) },
    { id: 'mock',     label: t('mock'),     ic: Icon.clock(22) },
    { id: 'speaking', label: t('speaking'), ic: Icon.mic(22) },
    { id: 'me',       label: t('me'),       ic: Icon.user(22) },
  ];
  return (
    <div className="tab-bar">
      {items.map(it => (
        <button key={it.id} className={'item ' + (nav.tab === it.id ? 'active' : '')}
          onClick={() => nav.resetTab(it.id)}
          style={{ border: 0, background:'transparent', cursor:'pointer', padding:'4px 8px',
                   fontFamily:'inherit', display:'flex', flexDirection:'column', alignItems:'center', gap:3 }}>
          <div className="ic">{it.ic}</div>
          <div style={{ fontSize: 10, fontWeight: 600 }}>{it.label}</div>
        </button>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// InteractivePhone — renders the active screen with navigation
// ═══════════════════════════════════════════════════════════
function InteractivePhone() {
  const nav = useNav();
  const current = nav.stack.length > 0
    ? nav.stack[nav.stack.length - 1]
    : { screen: 'Tab_' + nav.tab, props: {} };

  // Tab-root screens don't show back button and have tab bar visible
  const isTabRoot = nav.stack.length === 0;

  return (
    <div className="phone" style={{ transform: 'none' }}>
      <div className="notch"/>
      <div className="status">
        <span>9:41</span>
        <span className="icons">
          <svg width="16" height="10" viewBox="0 0 16 10" fill="currentColor">
            <rect x="0" y="7" width="2.5" height="3" rx="0.5"/>
            <rect x="4" y="5" width="2.5" height="5" rx="0.5"/>
            <rect x="8" y="3" width="2.5" height="7" rx="0.5"/>
            <rect x="12" y="0" width="2.5" height="10" rx="0.5"/>
          </svg>
          <svg width="22" height="11" viewBox="0 0 22 11">
            <rect x="0.5" y="0.5" width="18" height="10" rx="2.5" stroke="currentColor" fill="none"/>
            <rect x="2" y="2" width="15" height="7" rx="1" fill="currentColor"/>
            <rect x="20" y="3.5" width="1.5" height="4" rx="0.5" fill="currentColor"/>
          </svg>
        </span>
      </div>

      <div className="content" style={{ paddingBottom: isTabRoot ? 82 : 0 }}>
        <AppScreen name={current.screen} {...current.props}/>
      </div>

      {isTabRoot && <AppTabBarNav/>}

      {/* Modal overlay (inside phone) */}
      {nav.modal && (
        <div style={{
          position: 'absolute', inset: 0, background: 'rgba(15,15,20,0.5)',
          zIndex: 200, display: 'flex', alignItems: 'flex-end',
        }} onClick={() => nav.setModal(null)}>
          <div style={{
            background: 'var(--surface)', width: '100%', borderRadius: '20px 20px 0 0',
            padding: 0, maxHeight: '80%', overflow: 'auto',
          }} onClick={e => e.stopPropagation()}>
            <AppScreen name={nav.modal.screen} {...nav.modal.props}/>
          </div>
        </div>
      )}

      <div className="home-ind"/>
    </div>
  );
}

Object.assign(window, {
  NavCtx, useNav, NavProvider, AppScreen, AppHeader, AppTabBarNav, InteractivePhone,
});
