// src/App.jsx — root component (mode toggle, theme, lang chrome)
import React from 'react';
import { LangProvider, useT } from './lib/i18n.jsx';
import { NavProvider, InteractivePhone } from './components/shell.jsx';
import { Screen_Onboarding } from './screens/onboarding.jsx';
import ModelDownloader from './components/ModelDownloader.jsx';
import { isAllReady } from './lib/modelStore.js';
import { handleReturnFromCheckout, syncEntitlement } from './lib/billing.js';

function ChromeBar({ mode, setMode, theme, setTheme }) {
  const { lang, setLang } = useT();
  return (
    <div className="chrome">
      {[
        { id: 'app', label: lang === 'ko' ? '앱' : 'App' },
        { id: 'onboard', label: lang === 'ko' ? '온보딩' : 'Onboarding' },
        { id: 'download', label: lang === 'ko' ? '모델' : 'Models' },
      ].map(b => (
        <button key={b.id} className={mode === b.id ? 'active' : ''}
          onClick={() => setMode(b.id)}>{b.label}</button>
      ))}
      <span style={{ width:1, height:18, background:'var(--line)', margin:'0 4px' }}/>
      {['ko', 'en'].map(l => (
        <button key={l} className={lang === l ? 'active' : ''}
          onClick={() => setLang(l)}>{l === 'ko' ? '한' : 'EN'}</button>
      ))}
      {['light', 'dark'].map(th => (
        <button key={th} className={theme === th ? 'active' : ''}
          onClick={() => setTheme(th)}>{th === 'light' ? '☀' : '🌙'}</button>
      ))}
    </div>
  );
}

function OnboardMount() {
  return (
    <div className="phone">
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
      <div className="content" style={{ paddingBottom: 0 }}>
        <Screen_Onboarding/>
      </div>
      <div className="home-ind"/>
    </div>
  );
}

function PhoneShell({ children }) {
  return (
    <div className="phone">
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
      <div className="content" style={{ paddingBottom: 0 }}>{children}</div>
      <div className="home-ind"/>
    </div>
  );
}

function AppInner() {
  const [mode, setMode] = React.useState(() => {
    try {
      const saved = localStorage.getItem('ielts_mode');
      if (saved) return saved;
      if (!localStorage.getItem('ielts_onboarded')) return 'onboard';
      if (!isAllReady()) return 'download';
      return 'app';
    } catch (e) { return 'app'; }
  });
  const [theme, setTheme] = React.useState(() => {
    try { return localStorage.getItem('ielts_theme') || 'light'; } catch(e) { return 'light'; }
  });

  React.useEffect(() => {
    try { localStorage.setItem('ielts_mode', mode); } catch(e) {}
  }, [mode]);

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('ielts_theme', theme); } catch(e) {}
  }, [theme]);

  React.useEffect(() => {
    const h = e => {
      const next = e.detail;
      // After onboarding, divert to model download if assets aren't ready yet.
      if (next === 'app' && !isAllReady()) setMode('download');
      else setMode(next);
    };
    window.addEventListener('ielts_mode_change', h);
    return () => window.removeEventListener('ielts_mode_change', h);
  }, []);

  // Polar billing: handle ?checkout_id=... return URL on first paint.
  React.useEffect(() => {
    if (window.location.pathname === '/billing/success' ||
        window.location.search.includes('checkout_id')) {
      const params = new URLSearchParams(window.location.search);
      handleReturnFromCheckout(params).then(() => {
        // Strip query and bounce back to app shell.
        window.history.replaceState({}, '', '/');
        setMode('app');
      });
    } else {
      // Background re-validation (24h cycle is enforced inside the lib).
      syncEntitlement().catch(() => {});
    }
  }, []);

  return (
    <>
      <ChromeBar mode={mode} setMode={setMode} theme={theme} setTheme={setTheme}/>
      {mode === 'download' ? (
        <PhoneShell>
          <ModelDownloader
            onReady={() => setMode('app')}
            onSkip={() => setMode('app')}
          />
        </PhoneShell>
      ) : (
        <NavProvider>
          {mode === 'onboard' ? <OnboardMount/> : <InteractivePhone/>}
        </NavProvider>
      )}
    </>
  );
}

export default function App() {
  return (
    <LangProvider>
      <AppInner/>
    </LangProvider>
  );
}
