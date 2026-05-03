import React from 'react';
import { useT } from '../lib/i18n.jsx';
import { useNav, AppHeader, AppScreen } from '../components/shell.jsx';
import { Icon, SecBadge } from '../components/common.jsx';
import {
  USER, QTYPES, ROLEPLAYS, VOCAB_CATS, VOCAB_SAMPLE, MOCK_SETS, CAMBRIDGE,
  SAMPLE_PASSAGE, SAMPLE_TFNG, RUNNER_PASSAGE_R, RUNNER_TRANSCRIPT_L, RUNNER_SAMPLES
} from '../data/content.js';
import { useProgress, recordSession, estimateBand, predictedOverall } from '../lib/progress.jsx';

// app/screen_me.jsx — Profile + Score Prediction + Settings + Onboarding

// ════════════════════════════════════════════════
// Profile (me) tab
// ════════════════════════════════════════════════
export function Screen_Tab_me() {
  const { t, lang } = useT();
  const nav = useNav();

  const predicted = { L: 7.0, R: 7.5, W: 6.5, S: 6.0 };
  const overall = ((predicted.L + predicted.R + predicted.W + predicted.S) / 4).toFixed(1);
  const target = 6.5;

  return (
    <div style={{ flex:1, overflow:'auto', paddingBottom: 20 }}>
      <div style={{ padding: '16px 20px 8px' }}>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing:'-0.6px' }}>{t('me_t')}</div>
      </div>

      {/* User strip */}
      <div style={{ padding: '0 16px' }}>
        <div style={{
          background:'var(--surface-2)', borderRadius: 14, padding: 14,
          display:'flex', alignItems:'center', gap: 12,
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: 28,
            background:'linear-gradient(135deg, var(--speaking-1), var(--speaking-3))',
            color:'#fff', fontSize: 22, fontWeight: 800,
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>민</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 800 }}>
              {lang === 'ko' ? '민서' : 'Minseo'}
            </div>
            <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>
              {lang === 'ko' ? 'D-42 · 시험일 2026-01-10' : 'D-42 · Test date 2026-01-10'}
            </div>
          </div>
          <button style={{
            border: '1px solid var(--line)', background:'var(--surface)', padding:'6px 10px',
            borderRadius: 999, fontSize: 11, fontWeight: 700, cursor:'pointer',
            color:'var(--ink-2)', fontFamily:'inherit',
          }}>{lang === 'ko' ? '편집' : 'Edit'}</button>
        </div>
      </div>

      {/* Score Prediction panel — key feature */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{
          background:'linear-gradient(135deg, #FF6B35 0%, #D946A8 50%, #7C3AED 100%)',
          borderRadius: 18, padding: 18, color:'#fff', position:'relative', overflow:'hidden',
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.9, letterSpacing: 1.5,
                        textTransform:'uppercase' }}>
            {t('pred_band')}
          </div>
          <div style={{ display:'flex', alignItems:'baseline', gap: 10, marginTop: 4 }}>
            <div style={{ fontSize: 64, fontWeight: 900, letterSpacing:'-2.5px', lineHeight: 1 }}>{overall}</div>
            <div>
              <div style={{ fontSize: 11, opacity: 0.9, fontWeight: 600 }}>
                {lang === 'ko' ? '목표' : 'Target'}
              </div>
              <div style={{ fontSize: 18, fontWeight: 800 }}>{target}</div>
            </div>
          </div>
          <div style={{ fontSize: 12, opacity: 0.95, marginTop: 4 }}>
            {parseFloat(overall) >= target
              ? (lang === 'ko' ? '🎉 목표 달성 가능성 높음' : '🎉 Likely to meet target')
              : (lang === 'ko' ? `📈 ${(target - parseFloat(overall)).toFixed(1)} 밴드 더 필요` : `📈 ${(target - parseFloat(overall)).toFixed(1)} more needed`)}
          </div>

          {/* 4 skills mini */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap: 6, marginTop: 16,
                        padding: 10, background:'rgba(255,255,255,0.15)', borderRadius: 12 }}>
            {Object.entries(predicted).map(([k, v]) => (
              <div key={k} style={{ textAlign:'center' }}>
                <div style={{ fontSize: 9, opacity: 0.85, fontWeight: 600, letterSpacing: 0.5 }}>
                  {{L:lang==='ko'?'리스닝':'L', R:lang==='ko'?'리딩':'R',
                    W:lang==='ko'?'라이팅':'W', S:lang==='ko'?'스피킹':'S'}[k]}
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, letterSpacing:'-0.5px' }}>{v}</div>
              </div>
            ))}
          </div>

          <button onClick={() => nav.push('Score_Detail')} style={{
            width:'100%', padding: 10, background:'rgba(255,255,255,0.25)',
            color:'#fff', border:'1px solid rgba(255,255,255,0.4)', borderRadius: 10,
            fontFamily:'inherit', fontSize: 12, fontWeight: 700, cursor:'pointer', marginTop: 10,
            backdropFilter:'blur(10px)',
          }}>
            {lang === 'ko' ? '예측 상세 보기' : 'See prediction details'} →
          </button>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 8 }}>
          <StatCard emoji="🔥" label={lang === 'ko' ? '현재 스트릭' : 'Current streak'} value="12" unit={lang==='ko'?'일':'days'} color="#F59E0B"/>
          <StatCard emoji="⭐" label={lang === 'ko' ? '이번 주' : 'This week'} value="4.2" unit={lang==='ko'?'시간':'hrs'} color="#7C3AED"/>
          <StatCard emoji="📚" label={lang === 'ko' ? '외운 단어' : 'Words learned'} value="487" unit="/1200" color="#10B981"/>
          <StatCard emoji="📊" label={lang === 'ko' ? '응시 모의고사' : 'Mocks taken'} value="8" unit="/19" color="#FF6B35"/>
        </div>
      </div>

      {/* Menu list */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ background:'var(--surface-2)', borderRadius: 14, overflow:'hidden' }}>
          {[
            { i: '🎯', k: 'goal',     label: lang==='ko'?'목표 변경':'Change target',       sub: '6.5 → ?', to: 'Goal_Setting' },
            { i: '🎚️', k: 'diff',    label: lang==='ko'?'난이도 조정':'Adjust difficulty', sub: lang==='ko'?'현재: 보통':'Current: Medium', to: 'Adjust_Difficulty' },
            { i: '🔔', k: 'noti',    label: lang==='ko'?'학습 알림':'Study reminders',      sub: lang==='ko'?'매일 21:00':'Daily 21:00', to: null },
            { i: '🌐', k: 'lang',    label: lang==='ko'?'언어':'Language',                   sub: lang==='ko'?'한국어':'English', to: null, toggle: true },
            { i: '⚙️', k: 'settings',label: lang==='ko'?'설정':'Settings',                  sub: null, to: 'Settings' },
          ].map((it, i, arr) => (
            <div key={it.k} onClick={() => it.to && nav.push(it.to)}
              style={{
                padding: '13px 14px', display:'flex', alignItems:'center', gap: 12,
                borderBottom: i < arr.length - 1 ? '1px solid var(--line)' : '0',
                cursor: it.to ? 'pointer' : 'default',
              }}>
              <div style={{ fontSize: 18 }}>{it.i}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{it.label}</div>
                {it.sub && <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>{it.sub}</div>}
              </div>
              {it.toggle
                ? <LangToggleSmall/>
                : (it.to && <span style={{ color:'var(--ink-3)' }}>{Icon.chev('right', 14)}</span>)}
            </div>
          ))}
        </div>
      </div>

      {/* Subscription card */}
      <SubscriptionCard/>
    </div>
  );
}

function SubscriptionCard() {
  const { lang } = useT();
  const nav = useNav();
  const [ent, setEnt] = React.useState(null);
  React.useEffect(() => {
    let live = true;
    import('../lib/subscription.js').then(m => {
      if (!live) return;
      setEnt(m.getEntitlement());
      const h = () => live && setEnt(m.getEntitlement());
      window.addEventListener('ielts_subscription_change', h);
      return () => window.removeEventListener('ielts_subscription_change', h);
    });
    return () => { live = false; };
  }, []);

  if (!ent) return null;
  const isFree = ent.planId === 'free';
  const planName = lang === 'ko' ? ent.plan.name_ko : ent.plan.name_en;

  return (
    <div style={{ padding: '16px 16px 0' }}>
      <div onClick={() => nav.push('Subscription')}
        style={{
          background: isFree
            ? 'linear-gradient(135deg, var(--reading) 0%, var(--writing) 50%, var(--listening) 100%)'
            : 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
          borderRadius: 14, padding: 14, color: '#fff', cursor: 'pointer',
        }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <div style={{ fontSize: 16 }}>{isFree ? '🎁' : '✨'}</div>
          <div style={{ fontSize: 13, fontWeight: 800 }}>
            {isFree
              ? (lang === 'ko' ? '플랜 업그레이드' : 'Upgrade plan')
              : `${planName}${ent.inTrial ? (lang === 'ko' ? ' · 무료 체험' : ' · trial') : ''}`}
          </div>
        </div>
        <div style={{ fontSize: 11, opacity: 0.9, lineHeight: 1.5 }}>
          {isFree
            ? (lang === 'ko'
                ? '문제 무제한 · 모의고사 무제한 · AI 코치 (월 ₩1,900 / $1.49 부터)'
                : 'Unlimited problems · mocks · AI coach (from $1.49 / ₩1,900 / mo)')
            : (lang === 'ko' ? '구독 관리 →' : 'Manage subscription →')}
        </div>
        {ent.expiresAt && !isFree && (
          <div style={{ fontSize: 10, opacity: 0.7, marginTop: 8 }}>
            {lang === 'ko' ? '~' : 'until '}
            {new Date(ent.expiresAt).toISOString().slice(0, 10)}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ emoji, label, value, unit, color }) {
  return (
    <div style={{
      background:'var(--surface-2)', padding: 12, borderRadius: 12,
    }}>
      <div style={{ fontSize: 18 }}>{emoji}</div>
      <div style={{ display:'flex', alignItems:'baseline', gap: 4, marginTop: 6 }}>
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing:'-0.5px', color }}>{value}</div>
        <div style={{ fontSize: 10, color:'var(--ink-3)', fontWeight: 600 }}>{unit}</div>
      </div>
      <div style={{ fontSize: 10, color:'var(--ink-3)', marginTop: 2, fontWeight: 600 }}>{label}</div>
    </div>
  );
}

function LangToggleSmall() {
  const { lang, setLang } = useT();
  return (
    <div style={{
      display:'flex', border: '1px solid var(--line)', borderRadius: 999, overflow:'hidden',
    }}>
      {['ko','en'].map(l => (
        <button key={l} onClick={(e) => { e.stopPropagation(); setLang(l); }} style={{
          padding: '4px 10px', border: 0, background: lang === l ? 'var(--ink)' : 'transparent',
          color: lang === l ? 'var(--bg)' : 'var(--ink-3)', fontFamily:'inherit',
          fontSize: 10, fontWeight: 700, cursor: 'pointer',
        }}>{l === 'ko' ? '한' : 'EN'}</button>
      ))}
    </div>
  );
}

// ════════════════════════════════════════════════
// Score Prediction detail (transparency)
// ════════════════════════════════════════════════
export function Screen_Score_Detail() {
  const { t, lang } = useT();
  const nav = useNav();

  return (
    <div style={{ flex:1, overflow:'auto' }}>
      <AppHeader title={lang === 'ko' ? '점수 예측' : 'Score Prediction'}/>
      <div style={{ padding: '0 16px 24px' }}>
        {/* Confidence */}
        <div style={{
          background:'var(--surface-2)', padding: 14, borderRadius: 12, marginBottom: 12,
        }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline' }}>
            <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700, letterSpacing: 0.8, textTransform:'uppercase' }}>
              {lang === 'ko' ? '예측 신뢰도' : 'Prediction confidence'}
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color:'var(--success)' }}>78%</div>
          </div>
          <div style={{ height: 6, background:'var(--surface-3)', borderRadius: 3, overflow:'hidden', marginTop: 8 }}>
            <div style={{ width: '78%', height:'100%', background:'var(--success)' }}/>
          </div>
          <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 8, lineHeight: 1.4 }}>
            {lang === 'ko' ? '더 많은 모의고사와 문제 풀이로 신뢰도가 올라가요' : 'Accuracy improves as you complete more mocks and practice.'}
          </div>
        </div>

        {/* Trend line */}
        <div style={{ background:'var(--surface-2)', padding: 14, borderRadius: 12, marginBottom: 12 }}>
          <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700, letterSpacing: 0.8, textTransform:'uppercase', marginBottom: 10 }}>
            {lang === 'ko' ? '8주간 추이' : '8 week trend'}
          </div>
          <svg viewBox="0 0 280 100" style={{ width:'100%', display:'block' }}>
            {/* grid */}
            {[0,1,2,3].map(i => (
              <line key={i} x1="25" y1={15 + i*22} x2="275" y2={15 + i*22} stroke="var(--line)" strokeDasharray="2 3"/>
            ))}
            {/* y labels */}
            {['8','7','6','5'].map((y, i) => (
              <text key={y} x="20" y={18 + i*22} textAnchor="end" fontSize="9" fill="var(--ink-3)">{y}</text>
            ))}
            {/* target line */}
            <line x1="25" y1="37" x2="275" y2="37" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="4 3"/>
            <text x="275" y="34" textAnchor="end" fontSize="8" fill="#EF4444" fontWeight="700">Target 6.5</text>
            {/* trend */}
            <polyline points="30,75 60,68 95,60 130,55 165,48 200,45 235,42 270,38"
              fill="none" stroke="var(--speaking-2)" strokeWidth="2.5" strokeLinecap="round"/>
            {[30,60,95,130,165,200,235,270].map((x, i) => {
              const y = [75,68,60,55,48,45,42,38][i];
              return <circle key={i} cx={x} cy={y} r="3" fill="var(--speaking-2)"/>;
            })}
            {/* x labels */}
            {['W1','W3','W5','W7'].map((w, i) => (
              <text key={w} x={30 + i*80} y="94" textAnchor="middle" fontSize="9" fill="var(--ink-3)">{w}</text>
            ))}
          </svg>
        </div>

        {/* Factors */}
        <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700, marginBottom: 8,
                      textTransform:'uppercase', letterSpacing: 1 }}>
          {lang === 'ko' ? '예측 근거' : 'Prediction factors'}
        </div>
        {[
          { icon:'📊', label: lang==='ko'?'모의고사 점수 (최근 3회)':'Mock scores (last 3)',   w: 45 },
          { icon:'📚', label: lang==='ko'?'유형별 정답률':'Accuracy by question type',      w: 25 },
          { icon:'🔥', label: lang==='ko'?'학습 지속성':'Study consistency',                 w: 15 },
          { icon:'⏱️', label: lang==='ko'?'문제 풀이 속도':'Solving speed',                 w: 15 },
        ].map(f => (
          <div key={f.label} style={{
            background:'var(--surface-2)', padding: 12, borderRadius: 10, marginBottom: 6,
            display:'flex', alignItems:'center', gap: 10,
          }}>
            <div style={{ fontSize: 18 }}>{f.icon}</div>
            <div style={{ flex: 1, fontSize: 12, fontWeight: 600 }}>{f.label}</div>
            <div style={{ fontSize: 13, fontWeight: 800, color:'var(--speaking-2)' }}>{f.w}%</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Goal setting
// ════════════════════════════════════════════════
export function Screen_Goal_Setting() {
  const { t, lang } = useT();
  const nav = useNav();
  const [target, setTarget] = React.useState(6.5);
  const [date, setDate] = React.useState('2026-01-10');

  return (
    <div style={{ flex:1, overflow:'auto' }}>
      <AppHeader title={t('goal_set')}/>
      <div style={{ padding: '0 20px 24px' }}>
        <div style={{ fontSize: 13, color:'var(--ink-3)', lineHeight: 1.5, marginBottom: 20 }}>
          {lang === 'ko' ? '목표 점수와 시험일을 설정하면 맞춤 커리큘럼이 생성돼요.' : 'Set your target and test date for a custom curriculum.'}
        </div>

        {/* Target band selector */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700, marginBottom: 10,
                        textTransform:'uppercase', letterSpacing: 1 }}>
            {t('target_band')}
          </div>
          <div style={{ textAlign:'center', marginBottom: 14 }}>
            <div style={{ fontSize: 56, fontWeight: 900, color:'var(--speaking-2)', letterSpacing:'-2px', lineHeight: 1 }}>
              {target}
            </div>
            <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 4 }}>
              {target >= 7.5 ? (lang==='ko'?'상위권 대학원':'Top grad schools')
                : target >= 6.5 ? (lang==='ko'?'유학·이민 일반':'Study/migration')
                : (lang==='ko'?'기초 회화':'Basic proficiency')}
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(7, 1fr)', gap: 4 }}>
            {[5.0,5.5,6.0,6.5,7.0,7.5,8.0].map(b => (
              <button key={b} onClick={() => setTarget(b)} style={{
                padding: '10px 4px', border: 0, borderRadius: 8,
                background: target === b ? 'var(--speaking)' : 'var(--surface-2)',
                color: target === b ? '#fff' : 'var(--ink-2)',
                fontFamily:'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer',
              }}>{b}</button>
            ))}
          </div>
        </div>

        {/* Test date */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700, marginBottom: 10,
                        textTransform:'uppercase', letterSpacing: 1 }}>
            {t('test_date')}
          </div>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{
            width:'100%', padding: 14, border:'1.5px solid var(--line)', borderRadius: 10,
            background:'var(--surface-2)', color:'var(--ink)', fontFamily:'inherit',
            fontSize: 14, fontWeight: 600,
          }}/>
          <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 6 }}>
            D-{Math.ceil((new Date(date) - new Date()) / (86400000))} {lang === 'ko' ? '남음' : 'remaining'}
          </div>
        </div>

        <button onClick={() => nav.pop()} style={{
          width:'100%', padding: 14, border: 0, borderRadius: 12,
          background:'var(--ink)', color:'var(--bg)', fontFamily:'inherit',
          fontSize: 14, fontWeight: 700, cursor:'pointer',
        }}>{lang === 'ko' ? '저장' : 'Save'}</button>
      </div>
    </div>
  );
}

export function Screen_Settings() {
  const { lang } = useT();
  const nav = useNav();
  // Dynamic subscription label
  const [subLabel, setSubLabel] = React.useState(null);
  React.useEffect(() => {
    let live = true;
    import('../lib/subscription.js').then(m => {
      const ent = m.getEntitlement();
      const name = lang === 'ko' ? ent.plan.name_ko : ent.plan.name_en;
      const cycle = ent.cycle === 'yearly' ? (lang === 'ko' ? '연간' : 'yearly')
                  : ent.cycle === 'trial' ? (lang === 'ko' ? '무료 체험' : 'trial')
                  : ent.planId === 'free' ? '' : (lang === 'ko' ? '월간' : 'monthly');
      if (live) setSubLabel(cycle ? `${name} · ${cycle}` : name);
    }).catch(() => {});
    return () => { live = false; };
  }, [lang]);

  return (
    <div style={{ flex:1, overflow:'auto' }}>
      <AppHeader title={lang === 'ko' ? '설정' : 'Settings'}/>
      <div style={{ padding: '0 16px 24px' }}>
        {[
          { t: lang==='ko'?'계정 정보':'Account', s: 'minseo@example.com' },
          { t: lang==='ko'?'구독 관리':'Subscription', s: subLabel || (lang==='ko'?'무료':'Free'), onClick: () => nav.push('Subscription') },
          { t: lang==='ko'?'학습 기기':'Devices', s: '2' },
          { t: lang==='ko'?'데이터 & 개인정보':'Data & Privacy', s: null },
          { t: lang==='ko'?'고객센터':'Help', s: null },
          { t: lang==='ko'?'앱 정보':'About', s: 'v0.1.0', onClick: () => nav.push('About') },
        ].map((it, i) => (
          <div key={i} onClick={it.onClick} style={{
            background:'var(--surface-2)', padding: 14, borderBottom:'1px solid var(--line)',
            display:'flex', alignItems:'center', justifyContent:'space-between',
            cursor: it.onClick ? 'pointer' : 'default',
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{it.t}</div>
              {it.s && <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>{it.s}</div>}
            </div>
            <span style={{ color:'var(--ink-3)' }}>{Icon.chev('right', 14)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Screen_About() {
  const { lang } = useT();
  return (
    <div style={{ flex:1, overflow:'auto' }}>
      <AppHeader title={lang === 'ko' ? '앱 정보' : 'About'}/>
      <div style={{ padding: '0 16px 32px' }}>
        <div style={{
          background:'linear-gradient(135deg, var(--reading) 0%, var(--writing) 50%, var(--listening) 100%)',
          borderRadius: 16, padding: 18, color:'#fff', marginBottom: 14,
        }}>
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing:'-0.5px' }}>IELTS Prep</div>
          <div style={{ fontSize: 12, opacity: 0.95, marginTop: 4 }}>v0.1.0 · {lang === 'ko' ? '온디바이스 AI' : 'On-device AI'}</div>
          <div style={{ fontSize: 11, opacity: 0.85, marginTop: 8, lineHeight: 1.5 }}>
            {lang === 'ko'
              ? '모든 추론은 기기 안에서 작동해요. 사용자 데이터는 서버로 전송되지 않습니다.'
              : 'All inference runs on-device. Your data never leaves your phone.'}
          </div>
        </div>

        <SectionTitle ko="모델" en="Models"/>
        <AttributionRow
          name="Gemma 4 E2B" license="Apache 2.0" note="Built with Gemma"
          link="https://huggingface.co/google/gemma-4-E2B-it"
        />
        <AttributionRow
          name="IELTS Essay Scorer (RoBERTa)" license="MIT" note={lang === 'ko' ? 'KevSun · 18k 실제 IELTS 에세이 학습' : 'KevSun · 18k real IELTS essays'}
          link="https://huggingface.co/KevSun/IELTS_essay_scoring"
        />
        <AttributionRow
          name="Whisper Small" license="MIT" note="OpenAI"
          link="https://huggingface.co/openai/whisper-small"
        />

        <SectionTitle ko="라이브러리" en="Libraries"/>
        <AttributionRow name="React 18" license="MIT" link="https://react.dev"/>
        <AttributionRow name="Capacitor" license="MIT" link="https://capacitorjs.com"/>
        <AttributionRow name="@cantoo/capacitor-llama (llama.cpp)" license="MIT"
          link="https://github.com/ggml-org/llama.cpp"/>
        <AttributionRow name="Transformers.js" license="Apache 2.0" link="https://huggingface.co/docs/transformers.js"/>
        <AttributionRow name="Pretendard Font" license="OFL"
          link="https://github.com/orioncactus/pretendard"/>

        <SectionTitle ko="콘텐츠" en="Content"/>
        <div style={{
          background:'var(--surface-2)', padding: 12, borderRadius: 10,
          fontSize: 11, color:'var(--ink-2)', lineHeight: 1.6, marginBottom: 10,
        }}>
          {lang === 'ko'
            ? <>
              본 앱은 <b>Cambridge IELTS 1–19 기출 패턴</b>을 분석해 새 문제를 AI가 생성합니다.
              Cambridge 원문은 직접 인용하지 않으며 모든 문제·지문·녹취는 자체 제작입니다.
              <br/><br/>
              IELTS®는 British Council, IDP, Cambridge Assessment English의 등록 상표입니다.
              본 앱은 위 기관과 무관합니다.
            </>
            : <>
              This app analyses <b>Cambridge IELTS 1–19 question patterns</b> and the AI generates new
              problems. No Cambridge text is reproduced verbatim — all passages, transcripts, and questions
              are original.
              <br/><br/>
              IELTS® is a registered trademark of British Council, IDP, and Cambridge Assessment English.
              This app is not affiliated.
            </>}
        </div>

        <SectionTitle ko="개인정보" en="Privacy"/>
        <div style={{
          background:'var(--surface-2)', padding: 12, borderRadius: 10,
          fontSize: 11, color:'var(--ink-2)', lineHeight: 1.6,
        }}>
          {lang === 'ko'
            ? '학습 진행도, 답안, 음성 녹음은 모두 기기에만 저장됩니다. 외부 서버로 전송되는 데이터는 없습니다. 모델 파일은 HuggingFace CDN에서 1회 다운로드됩니다.'
            : 'Progress, answers, and voice recordings stay on your device. Nothing is sent to a server. Model files are downloaded once from HuggingFace CDN.'}
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ ko, en }) {
  const { lang } = useT();
  return (
    <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 700,
                  textTransform:'uppercase', letterSpacing: 1, margin:'14px 0 6px' }}>
      {lang === 'ko' ? ko : en}
    </div>
  );
}

function AttributionRow({ name, license, note, link }) {
  return (
    <a href={link} target="_blank" rel="noreferrer noopener" style={{
      display:'flex', alignItems:'center', gap: 10,
      background:'var(--surface-2)', padding: 12, borderRadius: 8, marginBottom: 6,
      textDecoration: 'none', color:'var(--ink)',
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 700 }}>{name}</div>
        {note && <div style={{ fontSize: 10, color:'var(--ink-3)', marginTop: 2 }}>{note}</div>}
      </div>
      <div style={{
        fontSize: 10, fontWeight: 700, padding:'2px 8px', borderRadius: 999,
        background:'var(--surface-3)', color:'var(--ink-2)',
      }}>{license}</div>
    </a>
  );
}

