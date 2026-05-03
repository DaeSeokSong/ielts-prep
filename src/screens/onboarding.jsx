import React from 'react';
import { useT } from '../lib/i18n.jsx';
import { useNav, AppHeader, AppScreen } from '../components/shell.jsx';
import { Icon, SecBadge } from '../components/common.jsx';
import {
  USER, QTYPES, ROLEPLAYS, VOCAB_CATS, VOCAB_SAMPLE, MOCK_SETS, CAMBRIDGE,
  SAMPLE_PASSAGE, SAMPLE_TFNG, RUNNER_PASSAGE_R, RUNNER_TRANSCRIPT_L, RUNNER_SAMPLES
} from '../data/content.js';
import { useProgress, recordSession, estimateBand, predictedOverall } from '../lib/progress.jsx';

// app/screen_onboarding.jsx — First-run flow

export function Screen_Onboarding() {
  const { t, lang, setLang } = useT();
  const nav = useNav();
  const [step, setStep] = React.useState(0);
  const [target, setTarget] = React.useState(6.5);
  const [testDate, setTestDate] = React.useState('2026-01-10');
  const [weak, setWeak] = React.useState([]);
  const [purpose, setPurpose] = React.useState(null);

  const steps = [
    { id: 'lang', title: lang === 'ko' ? '언어 선택' : 'Language' },
    { id: 'purpose', title: lang === 'ko' ? '목적' : 'Purpose' },
    { id: 'target', title: lang === 'ko' ? '목표 점수' : 'Target' },
    { id: 'weak', title: lang === 'ko' ? '약점 진단' : 'Weaknesses' },
    { id: 'diag', title: lang === 'ko' ? '진단 테스트' : 'Diagnostic' },
    { id: 'plan', title: lang === 'ko' ? '커리큘럼' : 'Plan' },
  ];
  const cur = steps[step];

  return (
    <div style={{ flex: 1, display:'flex', flexDirection:'column', background:'var(--bg)' }}>
      {/* top bar */}
      <div style={{ padding: '12px 20px', display:'flex', alignItems:'center', gap: 10 }}>
        {step > 0 && (
          <button onClick={() => setStep(s => s - 1)} style={{
            border: 0, background:'var(--surface-2)', width: 32, height: 32, borderRadius: 16,
            cursor:'pointer', color:'var(--ink-2)',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>{Icon.chev('left', 16)}</button>
        )}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, color:'var(--ink-3)', fontWeight: 700, letterSpacing: 1, textTransform:'uppercase' }}>
            {step + 1} / {steps.length}
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>{cur.title}</div>
        </div>
      </div>
      <div style={{ height: 4, background:'var(--surface-2)' }}>
        <div style={{ height:'100%', width: ((step+1)/steps.length*100) + '%',
                      background:'var(--speaking-2)', transition:'width .3s' }}/>
      </div>

      <div style={{ flex: 1, overflow:'auto', padding: '20px 24px' }}>
        {cur.id === 'lang' && (
          <>
            <div style={{ fontSize: 32, fontWeight: 800, letterSpacing:'-0.8px', lineHeight: 1.15 }}>
              환영합니다 👋<br/>Welcome!
            </div>
            <div style={{ fontSize: 13, color:'var(--ink-3)', marginTop: 10, lineHeight: 1.5 }}>
              언어를 선택해주세요 · Choose your language
            </div>
            <div style={{ marginTop: 30, display:'flex', flexDirection:'column', gap: 10 }}>
              {[
                { id:'ko', name:'한국어', flag:'🇰🇷' },
                { id:'en', name:'English', flag:'🇺🇸' },
              ].map(l => (
                <button key={l.id} onClick={() => setLang(l.id)} style={{
                  padding: 16, border: '1.5px solid ' + (lang === l.id ? 'var(--speaking-2)' : 'var(--line)'),
                  background: lang === l.id ? 'var(--speaking-soft)' : 'var(--surface-2)',
                  borderRadius: 14, fontFamily:'inherit', fontSize: 15, fontWeight: 600,
                  cursor:'pointer', color:'var(--ink)',
                  display:'flex', alignItems:'center', gap: 12,
                }}>
                  <span style={{ fontSize: 24 }}>{l.flag}</span>
                  {l.name}
                  {lang === l.id && <span style={{ marginLeft:'auto', color:'var(--speaking-2)' }}>{Icon.check(18)}</span>}
                </button>
              ))}
            </div>
          </>
        )}

        {cur.id === 'purpose' && (
          <>
            <div style={{ fontSize: 24, fontWeight: 800, letterSpacing:'-0.5px', lineHeight: 1.25 }}>
              {lang === 'ko' ? '왜 IELTS를 준비하세요?' : 'Why are you taking IELTS?'}
            </div>
            <div style={{ fontSize: 13, color:'var(--ink-3)', marginTop: 8, lineHeight: 1.5 }}>
              {lang === 'ko' ? '커리큘럼이 목적에 맞춰 조정됩니다' : 'Your curriculum adapts to this'}
            </div>
            <div style={{ marginTop: 24, display:'grid', gridTemplateColumns:'1fr 1fr', gap: 10 }}>
              {[
                { id:'grad', emoji:'🎓', ko:'해외/국내 대학원', en:'Grad school' },
                { id:'undergrad', emoji:'📚', ko:'학부 유학', en:'Undergrad' },
                { id:'immi', emoji:'✈️', ko:'이민', en:'Immigration' },
                { id:'work', emoji:'💼', ko:'취업', en:'Work' },
                { id:'gen',  emoji:'📈', ko:'일반 자격증', en:'Certificate' },
                { id:'other',emoji:'💭', ko:'기타', en:'Other' },
              ].map(p => (
                <button key={p.id} onClick={() => setPurpose(p.id)} style={{
                  padding: 16, border: '1.5px solid ' + (purpose === p.id ? 'var(--speaking-2)' : 'var(--line)'),
                  background: purpose === p.id ? 'var(--speaking-soft)' : 'var(--surface-2)',
                  borderRadius: 14, fontFamily:'inherit', fontSize: 13, fontWeight: 600,
                  cursor:'pointer', color:'var(--ink)',
                  display:'flex', flexDirection:'column', gap: 4, alignItems:'flex-start',
                }}>
                  <span style={{ fontSize: 22 }}>{p.emoji}</span>
                  <span>{lang === 'ko' ? p.ko : p.en}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {cur.id === 'target' && (
          <>
            <div style={{ fontSize: 24, fontWeight: 800, letterSpacing:'-0.5px', lineHeight: 1.25 }}>
              {lang === 'ko' ? '목표 밴드는?' : 'Target band?'}
            </div>
            <div style={{ fontSize: 13, color:'var(--ink-3)', marginTop: 8, lineHeight: 1.5 }}>
              {lang === 'ko' ? '언제든 변경할 수 있어요' : 'You can change this anytime'}
            </div>

            <div style={{ textAlign:'center', margin: '34px 0 20px' }}>
              <div style={{ fontSize: 80, fontWeight: 900, color:'var(--speaking-2)', letterSpacing:'-3px', lineHeight: 1 }}>
                {target}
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

            <div style={{ marginTop: 30 }}>
              <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700, marginBottom: 10,
                            textTransform:'uppercase', letterSpacing: 1 }}>
                {lang === 'ko' ? '시험일 (선택)' : 'Test date (optional)'}
              </div>
              <input type="date" value={testDate} onChange={e => setTestDate(e.target.value)} style={{
                width:'100%', padding: 14, border:'1.5px solid var(--line)', borderRadius: 10,
                background:'var(--surface-2)', color:'var(--ink)', fontFamily:'inherit',
                fontSize: 14, fontWeight: 600,
              }}/>
            </div>
          </>
        )}

        {cur.id === 'weak' && (
          <>
            <div style={{ fontSize: 24, fontWeight: 800, letterSpacing:'-0.5px', lineHeight: 1.25 }}>
              {lang === 'ko' ? '어떤 영역이 어려워요?' : 'Which areas are hardest?'}
            </div>
            <div style={{ fontSize: 13, color:'var(--ink-3)', marginTop: 8, lineHeight: 1.5 }}>
              {lang === 'ko' ? '복수 선택 가능 · 학습 시간 더 배정' : 'Multi-select · more time allocated'}
            </div>
            <div style={{ marginTop: 24, display:'flex', flexDirection:'column', gap: 10 }}>
              {[
                { id:'L', ko:'리스닝', en:'Listening', desc: lang==='ko'?'빠른 속도, 악센트':'Speed, accents', color:'var(--listening)' },
                { id:'R', ko:'리딩', en:'Reading', desc: lang==='ko'?'긴 지문, 시간 부족':'Long passages, timing', color:'var(--reading)' },
                { id:'W', ko:'라이팅', en:'Writing', desc: lang==='ko'?'에세이 구조, 어휘':'Essay structure, vocab', color:'var(--writing)' },
                { id:'S', ko:'스피킹', en:'Speaking', desc: lang==='ko'?'유창성, 발음':'Fluency, pronunciation', color:'var(--speaking-2)' },
              ].map(s => {
                const on = weak.includes(s.id);
                return (
                  <button key={s.id} onClick={() => setWeak(w => on ? w.filter(x => x !== s.id) : [...w, s.id])} style={{
                    padding: 14, border: '1.5px solid ' + (on ? s.color : 'var(--line)'),
                    background: on ? 'var(--surface-2)' : 'var(--surface)',
                    borderRadius: 12, fontFamily:'inherit', cursor:'pointer',
                    display:'flex', alignItems:'center', gap: 12, color:'var(--ink)', textAlign:'left',
                  }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 10, background: s.color, color:'#fff',
                      fontWeight: 800, fontSize: 14, textAlign:'center', lineHeight: '36px',
                    }}>{s.id}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{lang === 'ko' ? s.ko : s.en}</div>
                      <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>{s.desc}</div>
                    </div>
                    <div style={{
                      width: 22, height: 22, borderRadius: 11, border: '1.5px solid ' + (on ? s.color : 'var(--line-2)'),
                      background: on ? s.color : 'transparent', color:'#fff',
                      display:'flex', alignItems:'center', justifyContent:'center',
                    }}>{on && Icon.check(12)}</div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {cur.id === 'diag' && (
          <>
            <div style={{ fontSize: 24, fontWeight: 800, letterSpacing:'-0.5px', lineHeight: 1.25 }}>
              {lang === 'ko' ? '간단한 진단 테스트' : 'Quick diagnostic'}
            </div>
            <div style={{ fontSize: 13, color:'var(--ink-3)', marginTop: 8, lineHeight: 1.5 }}>
              {lang === 'ko' ? '약 15분 · 현재 실력 측정' : 'About 15 min · measures current level'}
            </div>
            <div style={{ marginTop: 20, background:'var(--surface-2)', borderRadius: 14, padding: 16 }}>
              {[
                { i:1, k: lang==='ko'?'리스닝':'Listening', v: '5 min · 10 Q' },
                { i:2, k: lang==='ko'?'리딩':'Reading',     v: '5 min · 8 Q' },
                { i:3, k: lang==='ko'?'라이팅':'Writing',  v: lang==='ko'?'3분 · 간단 답변':'3 min · short answer' },
                { i:4, k: lang==='ko'?'스피킹':'Speaking', v: lang==='ko'?'2분 · 녹음':'2 min · recording' },
              ].map((it, i, arr) => (
                <div key={it.i} style={{
                  display:'flex', alignItems:'center', gap: 12,
                  padding: '10px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--line)' : '0',
                }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: 13, background:'var(--speaking-2)',
                    color:'#fff', fontWeight: 800, fontSize: 12, textAlign:'center', lineHeight: '26px',
                  }}>{it.i}</div>
                  <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{it.k}</div>
                  <div style={{ fontSize: 11, color:'var(--ink-3)' }}>{it.v}</div>
                </div>
              ))}
            </div>
            <div style={{
              marginTop: 16, padding: 12, background:'var(--warn-soft)', color:'#92400E',
              borderRadius: 10, fontSize: 11, lineHeight: 1.5,
            }}>
              💡 {lang === 'ko' ? '진단 결과를 바탕으로 개인화된 커리큘럼이 생성돼요' : 'Your result drives a personalized curriculum'}
            </div>
          </>
        )}

        {cur.id === 'plan' && (
          <>
            <div style={{ fontSize: 36, marginBottom: 8 }}>🎯</div>
            <div style={{ fontSize: 24, fontWeight: 800, letterSpacing:'-0.5px', lineHeight: 1.25 }}>
              {lang === 'ko' ? `${target}을 향한 여정이 준비됐어요` : `Your path to ${target} is ready`}
            </div>
            <div style={{ fontSize: 13, color:'var(--ink-3)', marginTop: 8, lineHeight: 1.5 }}>
              {lang === 'ko' ? '매일 40분, 약점 영역 중심 커리큘럼' : '40 min/day, focused on your weak areas'}
            </div>

            <div style={{ marginTop: 24, background:'var(--surface-2)', padding: 16, borderRadius: 14 }}>
              <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700, letterSpacing: 1, textTransform:'uppercase', marginBottom: 10 }}>
                {lang === 'ko' ? '오늘의 커리큘럼 미리보기' : "Today's plan preview"}
              </div>
              {[
                { t: lang==='ko'?'리딩: True/False/NG (10문제)':'Reading: TFNG (10 Q)', min: 15 },
                { t: lang==='ko'?'리스닝: Section 1 (Form)':'Listening: Section 1', min: 10 },
                { t: lang==='ko'?'단어장: Environment (20)':'Vocab: Environment (20)', min: 10 },
                { t: lang==='ko'?'스피킹: 데일리 챌린지':'Speaking: Daily challenge', min: 5 },
              ].map((p, i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap: 10, padding: '8px 0' }}>
                  <div style={{ width: 6, height: 6, borderRadius: 3, background:'var(--speaking-2)' }}/>
                  <div style={{ flex: 1, fontSize: 12, fontWeight: 600 }}>{p.t}</div>
                  <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 700 }}>{p.min}m</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Bottom CTA */}
      <div style={{ padding: '12px 20px 20px', borderTop: '1px solid var(--line)', background:'var(--surface)' }}>
        <button
          onClick={() => {
            if (step < steps.length - 1) setStep(s => s + 1);
            else {
              try { localStorage.setItem('ielts_onboarded', '1'); } catch(e) {}
              window.dispatchEvent(new CustomEvent('ielts_mode_change', { detail: 'app' }));
            }
          }}
          disabled={(cur.id === 'purpose' && !purpose) || (cur.id === 'weak' && weak.length === 0)}
          style={{
            width:'100%', padding: 14, border: 0, borderRadius: 12,
            background: 'var(--speaking)',
            color: '#fff', fontFamily:'inherit',
            fontSize: 14, fontWeight: 700, cursor:'pointer',
            opacity: ((cur.id === 'purpose' && !purpose) || (cur.id === 'weak' && weak.length === 0)) ? 0.5 : 1,
          }}>
          {step === steps.length - 1
            ? (lang === 'ko' ? '학습 시작하기' : 'Start learning')
            : (cur.id === 'diag' ? (lang === 'ko' ? '진단 시작' : 'Start diagnostic') : (lang === 'ko' ? '다음' : 'Continue'))}
        </button>
      </div>
    </div>
  );
}

