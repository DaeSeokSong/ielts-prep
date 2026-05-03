import React from 'react';
import { useT } from '../lib/i18n.jsx';
import { useNav, AppHeader, AppScreen } from '../components/shell.jsx';
import { Icon, SecBadge } from '../components/common.jsx';
import {
  USER, QTYPES, ROLEPLAYS, VOCAB_CATS, VOCAB_SAMPLE, MOCK_SETS, CAMBRIDGE,
  SAMPLE_PASSAGE, SAMPLE_TFNG, RUNNER_PASSAGE_R, RUNNER_TRANSCRIPT_L, RUNNER_SAMPLES
} from '../data/content.js';
import { useProgress, recordSession, estimateBand, predictedOverall } from '../lib/progress.jsx';

// app/screen_mock.jsx — 모의고사 탭

export function Screen_Tab_mock() {
  const { t, lang } = useT();
  const nav = useNav();

  const taken = MOCK_SETS.filter(m => m.taken);
  const pending = MOCK_SETS.filter(m => !m.taken);

  return (
    <div style={{ flex:1, overflow:'auto', paddingBottom: 20 }}>
      <div style={{ padding: '16px 20px 8px' }}>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing:'-0.6px' }}>{t('mock_t')}</div>
        <div style={{ fontSize: 12, color:'var(--ink-3)', marginTop: 2 }}>{t('mock_s')}</div>
      </div>

      {/* Summary strip */}
      <div style={{ padding: '6px 16px 0' }}>
        <div style={{
          display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap: 8,
          background:'var(--surface-2)', borderRadius: 14, padding: 14,
        }}>
          {[
            { l: lang === 'ko' ? '응시' : 'Taken', v: taken.length, c: 'var(--success)' },
            { l: lang === 'ko' ? '평균' : 'Avg', v: '6.8', c: 'var(--speaking-2)' },
            { l: lang === 'ko' ? '최고' : 'Best', v: '7.0', c: 'var(--listening)' },
          ].map(s => (
            <div key={s.l} style={{ textAlign:'center' }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: s.c, lineHeight: 1 }}>{s.v}</div>
              <div style={{ fontSize: 10, color:'var(--ink-3)', marginTop: 4, fontWeight: 600,
                            textTransform:'uppercase', letterSpacing: 0.8 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended */}
      {pending.filter(m => m.recommended).map(m => (
        <div key={m.id} style={{ padding: '16px 16px 0' }}>
          <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700, marginBottom: 8,
                        textTransform:'uppercase', letterSpacing: 1 }}>
            {t('recommended')}
          </div>
          <div style={{
            background:'linear-gradient(135deg, var(--speaking-1) 0%, var(--speaking-3) 50%, var(--speaking-2) 100%)',
            borderRadius: 14, padding: 16, color:'#fff', position:'relative', overflow:'hidden',
          }}>
            <div style={{ fontSize: 11, opacity: 0.9, fontWeight: 700, letterSpacing: 1,
                          textTransform:'uppercase' }}>{m.source}</div>
            <div style={{ fontSize: 20, fontWeight: 800, marginTop: 2, letterSpacing:'-0.4px' }}>{m.title}</div>
            <div style={{ fontSize: 12, opacity: 0.9, marginTop: 4 }}>
              {lang === 'ko' ? '4 섹션 · 2시간 45분 · 현재 약점 기반 추천' : '4 sections · 2h 45m · Based on weaknesses'}
            </div>
            <button onClick={() => nav.push('Mock_Taking', { mockId: m.id })}
              style={{
                width:'100%', padding: 11, background:'#fff', color: 'var(--speaking-2)',
                border: 0, borderRadius: 10, fontFamily:'inherit',
                fontSize: 14, fontWeight: 700, cursor:'pointer', marginTop: 12,
                display:'flex', alignItems:'center', justifyContent:'center', gap: 6,
              }}>
              {t('start_mock')} {Icon.chev('right', 16)}
            </button>
          </div>
        </div>
      ))}

      {/* All available */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700, marginBottom: 8,
                      textTransform:'uppercase', letterSpacing: 1 }}>
          {lang === 'ko' ? '전체 모의고사' : 'All Mocks'}
        </div>
        {pending.filter(m => !m.recommended).map(m => (
          <MockRow key={m.id} m={m} lang={lang} onClick={() => nav.push('Mock_Taking', { mockId: m.id })}/>
        ))}
      </div>

      {/* Taken history */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700, marginBottom: 8,
                      textTransform:'uppercase', letterSpacing: 1 }}>
          {lang === 'ko' ? '최근 결과' : 'Recent Results'}
        </div>
        {taken.map(m => (
          <div key={m.id} style={{
            background:'var(--surface-2)', borderRadius: 12, padding: 12, marginBottom: 8,
            display:'flex', alignItems:'center', gap: 12, cursor:'pointer',
          }} onClick={() => nav.push('Mock_Result', { mockId: m.id })}>
            <div style={{
              width: 46, height: 46, borderRadius: 10,
              background: m.score >= 7 ? 'var(--success)' : 'var(--warn)',
              color:'#fff', display:'flex', alignItems:'center', justifyContent:'center',
              fontWeight: 800, fontSize: 16,
            }}>{m.score}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{m.title}</div>
              <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>{m.date}</div>
            </div>
            <span style={{ color:'var(--ink-3)' }}>{Icon.chev('right', 16)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MockRow({ m, lang, onClick }) {
  const { t } = useT();
  return (
    <div onClick={onClick} style={{
      background:'var(--surface-2)', borderRadius: 12, padding: 12, marginBottom: 8,
      display:'flex', alignItems:'center', gap: 12, cursor:'pointer',
    }}>
      <div style={{
        width: 46, height: 46, borderRadius: 10,
        background: m.ai ? 'linear-gradient(135deg, #7C3AED, #D946A8)' : 'var(--surface-3)',
        color: m.ai ? '#fff' : 'var(--ink-3)',
        display:'flex', alignItems:'center', justifyContent:'center',
        fontWeight: 800, fontSize: m.ai ? 18 : 11, flexShrink: 0,
      }}>{m.ai ? '✨' : (lang === 'ko' ? '미응시' : 'New')}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 700 }}>{m.title}</div>
        <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>
          {m.source} · {Math.floor(m.duration / 60)}h {m.duration % 60}min
        </div>
      </div>
      <button style={{
        border: 0, background:'var(--ink)', color:'var(--bg)',
        padding:'7px 14px', borderRadius: 999, fontSize: 11, fontWeight: 700,
        cursor:'pointer', fontFamily:'inherit',
      }}>{t('start')}</button>
    </div>
  );
}

// ════════════════════════════════════════════════
// Mock Taking (in-exam HUD)
// ════════════════════════════════════════════════
export function Screen_Mock_Taking({ mockId }) {
  const { t, lang } = useT();
  const nav = useNav();
  const m = MOCK_SETS.find(x => x.id === mockId);
  const [stage, setStage] = React.useState('listening'); // listening|reading|writing|speaking
  const [timeLeft, setTimeLeft] = React.useState(30 * 60);

  React.useEffect(() => {
    const iv = setInterval(() => setTimeLeft(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(iv);
  }, [stage]);

  const stages = [
    { id:'listening', ko:'리스닝', en:'Listening', time: 30, color:'var(--listening)' },
    { id:'reading',   ko:'리딩',   en:'Reading',   time: 60, color:'var(--reading)' },
    { id:'writing',   ko:'라이팅', en:'Writing',   time: 60, color:'var(--writing)' },
    { id:'speaking',  ko:'스피킹', en:'Speaking',  time: 15, color:'var(--speaking-2)' },
  ];
  const curIdx = stages.findIndex(s => s.id === stage);
  const cur = stages[curIdx];
  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const ss = String(timeLeft % 60).padStart(2, '0');

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
      {/* HUD */}
      <div style={{ background: cur.color, color:'#fff', padding: '12px 16px', flexShrink: 0 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <button onClick={() => nav.push('Mock_Exit_Confirm')} style={{
            border: 0, background:'rgba(255,255,255,0.2)', color:'#fff', width: 30, height: 30,
            borderRadius: 15, cursor:'pointer',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>{Icon.close(14)}</button>
          <div style={{ fontSize: 12, opacity: 0.9, fontWeight: 600 }}>
            {m?.title}
          </div>
          <div style={{ padding:'4px 10px', background:'rgba(255,255,255,0.2)', borderRadius: 999,
                        fontSize: 12, fontWeight: 700, display:'flex', alignItems:'center', gap: 4 }}>
            {Icon.clock(12)} {mm}:{ss}
          </div>
        </div>

        <div style={{ fontSize: 19, fontWeight: 800, marginTop: 10, letterSpacing: '-0.3px' }}>
          {lang === 'ko' ? cur.ko : cur.en} 섹션
        </div>
        <div style={{ fontSize: 11, opacity: 0.85, marginTop: 2 }}>
          {lang === 'ko' ? `파트 ${curIdx+1} / 4` : `Part ${curIdx+1} / 4`}
        </div>

        {/* stage dots */}
        <div style={{ display:'flex', gap: 6, marginTop: 12 }}>
          {stages.map((s, i) => (
            <div key={s.id} style={{
              flex: 1, height: 3, borderRadius: 2,
              background: i < curIdx ? 'rgba(255,255,255,0.8)' : i === curIdx ? '#fff' : 'rgba(255,255,255,0.25)',
            }}/>
          ))}
        </div>
      </div>

      {/* body — route to actual UI */}
      <div style={{ flex: 1, overflow:'hidden' }}>
        {stage === 'listening' && <MiniPassage type="listening"/>}
        {stage === 'reading' && <MiniPassage type="reading"/>}
        {stage === 'writing' && <MiniPassage type="writing"/>}
        {stage === 'speaking' && <MiniPassage type="speaking"/>}
      </div>

      <div style={{ padding: '10px 16px 16px', flexShrink: 0, borderTop: '1px solid var(--line)' }}>
        <button onClick={() => {
          if (curIdx < stages.length - 1) {
            setStage(stages[curIdx + 1].id);
            setTimeLeft(stages[curIdx + 1].time * 60);
          } else {
            nav.replace('Mock_Result', { mockId, fresh: true });
          }
        }} style={{
          width:'100%', padding: 13, border: 0, borderRadius: 12,
          background: cur.color, color: '#fff', fontFamily:'inherit',
          fontSize: 14, fontWeight: 700, cursor:'pointer',
        }}>
          {curIdx < stages.length - 1
            ? (lang === 'ko' ? `${stages[curIdx + 1].ko} 섹션으로` : `Next: ${stages[curIdx+1].en}`)
            : (lang === 'ko' ? '시험 제출' : 'Submit test')}
        </button>
      </div>
    </div>
  );
}

function MiniPassage({ type }) {
  const { lang } = useT();
  const msg = {
    listening: lang === 'ko' ? '리스닝 오디오가 여기 재생됩니다. Section 1~4, 40문제.' : 'Listening audio plays here. Sections 1-4, 40 Qs.',
    reading: lang === 'ko' ? '지문 3개, 40문제. 유형 자동 조합.' : '3 passages, 40 Qs. Types auto-mixed.',
    writing: lang === 'ko' ? 'Task 1 (20분) + Task 2 (40분).' : 'Task 1 (20min) + Task 2 (40min).',
    speaking: lang === 'ko' ? 'AI 시험관 실시간 · Part 1/2/3.' : 'AI examiner live · Part 1/2/3.',
  }[type];
  const colors = {
    listening:'var(--listening)', reading:'var(--reading)',
    writing:'var(--writing)', speaking:'var(--speaking-2)',
  };
  return (
    <div style={{ padding: 20, height: '100%', overflow:'auto',
                  background:'var(--surface-2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ textAlign:'center', maxWidth: 280 }}>
        <div style={{ fontSize: 40, marginBottom: 8 }}>
          {{listening:'🎧', reading:'📖', writing:'✍️', speaking:'🎤'}[type]}
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, color: colors[type], marginBottom: 4,
                      textTransform:'uppercase', letterSpacing: 1 }}>
          {lang === 'ko' ? '시험 진행 중' : 'In Progress'}
        </div>
        <div style={{ fontSize: 13, color:'var(--ink-2)', lineHeight: 1.5 }}>{msg}</div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Mock Result (band breakdown + gap alert)
// ════════════════════════════════════════════════
export function Screen_Mock_Result({ mockId, fresh }) {
  const { t, lang } = useT();
  const nav = useNav();
  const m = MOCK_SETS.find(x => x.id === mockId) || MOCK_SETS[0];

  const scores = { L: 6.5, R: 7.5, W: 5.5, S: 6.0 };
  const overall = ((scores.L + scores.R + scores.W + scores.S) / 4).toFixed(1);
  const predicted = { L: 7.0, R: 7.5, W: 6.5, S: 6.5 };
  const gaps = Object.keys(scores).filter(k => Math.abs(scores[k] - predicted[k]) >= 0.5);

  return (
    <div style={{ flex: 1, overflow:'auto' }}>
      <AppHeader title={lang === 'ko' ? '결과' : 'Results'}/>
      <div style={{ padding: '0 16px 24px' }}>
        {/* Overall */}
        <div style={{
          background:'var(--speaking)', borderRadius: 16, padding: 22, color:'#fff',
          textAlign:'center', position:'relative', overflow:'hidden',
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.9, letterSpacing: 1.5,
                        textTransform:'uppercase' }}>
            {lang === 'ko' ? '종합 밴드' : 'Overall Band'}
          </div>
          <div style={{ fontSize: 72, fontWeight: 900, letterSpacing:'-3px', lineHeight: 1, margin: '4px 0' }}>
            {overall}
          </div>
          <div style={{ fontSize: 12, opacity: 0.9 }}>
            {m.title}
          </div>
        </div>

        {/* Section breakdown */}
        <div style={{ marginTop: 16, background:'var(--surface-2)', borderRadius: 14, padding: 12 }}>
          {Object.entries(scores).map(([k, v]) => {
            const pred = predicted[k];
            const diff = v - pred;
            const col = { L:'var(--listening)', R:'var(--reading)', W:'var(--writing)', S:'var(--speaking-2)' }[k];
            const nameKo = { L:'리스닝', R:'리딩', W:'라이팅', S:'스피킹' }[k];
            const nameEn = { L:'Listening', R:'Reading', W:'Writing', S:'Speaking' }[k];
            return (
              <div key={k} style={{ display:'flex', alignItems:'center', gap: 10, padding:'8px 0',
                                    borderBottom: '1px solid var(--line)' }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8, background: col, color:'#fff',
                  fontWeight: 800, fontSize: 13, textAlign:'center', lineHeight:'32px', flexShrink: 0,
                }}>{k}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{lang === 'ko' ? nameKo : nameEn}</div>
                  <div style={{ fontSize: 10, color:'var(--ink-3)', marginTop: 2 }}>
                    {lang === 'ko' ? '예상' : 'Predicted'}: {pred}
                  </div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize: 22, fontWeight: 800, letterSpacing:'-0.5px', color: col }}>{v}</div>
                  <div style={{ fontSize: 10, fontWeight: 700,
                                color: diff >= 0 ? 'var(--success)' : 'var(--error)' }}>
                    {diff > 0 ? '+' : ''}{diff.toFixed(1)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Gap alert — shows "Adjust difficulty" CTA */}
        {gaps.length > 0 && fresh && (
          <div style={{
            marginTop: 14, background: 'var(--warn-soft)', borderRadius: 14, padding: 14,
            border: '1px solid #FCD34D',
          }}>
            <div style={{ display:'flex', alignItems:'flex-start', gap: 10 }}>
              <div style={{ fontSize: 20 }}>⚠️</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color:'#92400E' }}>
                  {t('adj_title')}
                </div>
                <div style={{ fontSize: 11, color:'#78350F', marginTop: 4, lineHeight: 1.5 }}>
                  {lang === 'ko'
                    ? `${gaps.length}개 영역에서 예상 점수와 실제 점수가 0.5밴드 이상 차이 나요. 난이도를 조정하면 더 정확한 커리큘럼을 받을 수 있어요.`
                    : `${gaps.length} section(s) differ from prediction by ≥ 0.5 band. Adjust difficulty for better accuracy.`}
                </div>
                <button onClick={() => nav.push('Adjust_Difficulty', { gaps })} style={{
                  marginTop: 10, border: 0, background:'#F59E0B', color:'#fff',
                  padding:'8px 14px', borderRadius: 8, fontSize: 12, fontWeight: 700,
                  cursor:'pointer', fontFamily:'inherit',
                }}>
                  {lang === 'ko' ? '난이도 조정하기' : 'Adjust difficulty'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Detailed review */}
        <button style={{
          width:'100%', padding: 13, border: '1px solid var(--line)', borderRadius: 12,
          background:'var(--surface)', color:'var(--ink)', fontFamily:'inherit',
          fontSize: 14, fontWeight: 700, cursor:'pointer', marginTop: 14,
        }}>
          {lang === 'ko' ? '문제별 해설 보기' : 'Review answers'}
        </button>

        <button onClick={() => nav.resetTab('mock')} style={{
          width:'100%', padding: 13, border: 0, borderRadius: 12,
          background:'var(--ink)', color:'var(--bg)', fontFamily:'inherit',
          fontSize: 14, fontWeight: 700, cursor:'pointer', marginTop: 8,
        }}>
          {lang === 'ko' ? '모의고사 목록으로' : 'Back to mocks'}
        </button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Adjust Difficulty modal screen
// ════════════════════════════════════════════════
export function Screen_Adjust_Difficulty({ gaps = ['W','S'] }) {
  const { t, lang } = useT();
  const nav = useNav();
  const [levels, setLevels] = React.useState({ L: 3, R: 3, W: 2, S: 2 });

  const secs = [
    { k:'L', nameKo:'리스닝', nameEn:'Listening', color:'var(--listening)', gap: false },
    { k:'R', nameKo:'리딩', nameEn:'Reading', color:'var(--reading)', gap: false },
    { k:'W', nameKo:'라이팅', nameEn:'Writing', color:'var(--writing)', gap: true, rec:'쉬운 문제 더' },
    { k:'S', nameKo:'스피킹', nameEn:'Speaking', color:'var(--speaking-2)', gap: true, rec:'기초 단계 추가' },
  ];
  const DIFF = [
    { v: 1, ko:'매우 쉬움', en:'Very Easy' },
    { v: 2, ko:'쉬움', en:'Easy' },
    { v: 3, ko:'보통', en:'Medium' },
    { v: 4, ko:'어려움', en:'Hard' },
    { v: 5, ko:'매우 어려움', en:'Very Hard' },
  ];

  return (
    <div style={{ flex:1, overflow:'auto' }}>
      <AppHeader title={t('adjust_diff')}/>
      <div style={{ padding: '0 16px 24px' }}>
        <div style={{ fontSize: 13, color:'var(--ink-2)', lineHeight: 1.55,
                      marginBottom: 14, padding: 12, background:'var(--surface-2)', borderRadius: 10 }}>
          {t('adj_sub')}
        </div>

        {secs.map(s => (
          <div key={s.k} style={{
            background:'var(--surface)', border: '1px solid var(--line)', borderRadius: 12,
            padding: 12, marginBottom: 10, position:'relative',
          }}>
            {s.gap && (
              <div style={{
                position:'absolute', top: -6, right: 10, background:'var(--warn)',
                color:'#fff', fontSize: 9, fontWeight: 800, padding:'2px 7px', borderRadius: 999,
                letterSpacing: 0.5, textTransform:'uppercase',
              }}>{lang === 'ko' ? '추천' : 'Rec'}</div>
            )}
            <div style={{ display:'flex', alignItems:'center', gap: 10, marginBottom: 10 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 6, background: s.color, color:'#fff',
                fontWeight: 800, fontSize: 12, textAlign:'center', lineHeight:'28px',
              }}>{s.k}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{lang === 'ko' ? s.nameKo : s.nameEn}</div>
                {s.gap && (
                  <div style={{ fontSize: 10, color:'var(--warn)', marginTop: 2, fontWeight: 600 }}>
                    {lang === 'ko' ? `💡 ${s.rec}` : '💡 Lower recommended'}
                  </div>
                )}
              </div>
              <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 700 }}>
                {lang === 'ko' ? DIFF[levels[s.k]-1].ko : DIFF[levels[s.k]-1].en}
              </div>
            </div>

            {/* Slider */}
            <div style={{ display:'flex', gap: 4 }}>
              {DIFF.map(d => (
                <button key={d.v} onClick={() => setLevels(l => ({ ...l, [s.k]: d.v }))}
                  style={{
                    flex: 1, height: 28, border: 0, borderRadius: 6,
                    background: levels[s.k] >= d.v ? s.color : 'var(--surface-3)',
                    cursor:'pointer',
                  }}/>
              ))}
            </div>
            <div style={{ display:'flex', justifyContent:'space-between',
                          fontSize: 9, color:'var(--ink-4)', marginTop: 4, fontWeight: 600 }}>
              <span>{lang === 'ko' ? '쉬움' : 'Easy'}</span>
              <span>{lang === 'ko' ? '어려움' : 'Hard'}</span>
            </div>
          </div>
        ))}

        {/* Explain */}
        <div style={{
          background:'var(--listening-soft)', color:'var(--listening)', borderRadius: 10,
          padding: 12, fontSize: 11, lineHeight: 1.5, marginTop: 4,
        }}>
          💡 <b>{lang === 'ko' ? '조정 방식' : 'How adjustment works'}</b><br/>
          {lang === 'ko'
            ? '난이도를 낮추면 기초 문제가 더 추가되고, 올리면 실전 난이도 문제 비율이 늘어나요.'
            : 'Lowering difficulty adds more basic problems; raising adds higher-difficulty exam items.'}
        </div>

        <button onClick={() => nav.pop()} style={{
          width:'100%', padding: 13, border: 0, borderRadius: 12,
          background: 'var(--ink)', color: 'var(--bg)', fontFamily:'inherit',
          fontSize: 14, fontWeight: 700, cursor:'pointer', marginTop: 16,
        }}>{lang === 'ko' ? '적용' : 'Apply'}</button>
      </div>
    </div>
  );
}

// Placeholder for exit confirm
export function Screen_Mock_Exit_Confirm() {
  const { lang } = useT();
  const nav = useNav();
  return (
    <div style={{ padding: 20, textAlign:'center' }}>
      <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 10 }}>
        {lang === 'ko' ? '시험을 중단할까요?' : 'Exit test?'}
      </div>
      <div style={{ fontSize: 13, color:'var(--ink-3)', marginBottom: 20, lineHeight: 1.5 }}>
        {lang === 'ko' ? '진행상황은 저장되지 않아요.' : 'Progress will not be saved.'}
      </div>
      <button onClick={() => { nav.pop(); nav.pop(); nav.pop(); }} style={{
        width:'100%', padding: 13, border: 0, borderRadius: 12,
        background: 'var(--error)', color: '#fff', fontFamily:'inherit',
        fontSize: 14, fontWeight: 700, cursor:'pointer', marginBottom: 8,
      }}>{lang === 'ko' ? '중단하기' : 'Exit'}</button>
      <button onClick={() => nav.pop()} style={{
        width:'100%', padding: 13, border: '1px solid var(--line)', borderRadius: 12,
        background:'var(--surface)', color:'var(--ink)', fontFamily:'inherit',
        fontSize: 14, fontWeight: 600, cursor:'pointer',
      }}>{lang === 'ko' ? '계속하기' : 'Continue'}</button>
    </div>
  );
}

