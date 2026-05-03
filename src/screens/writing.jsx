import React from 'react';
import { useT } from '../lib/i18n.jsx';
import { useNav, AppHeader, AppScreen } from '../components/shell.jsx';
import { Icon, SecBadge } from '../components/common.jsx';
import {
  USER, QTYPES, ROLEPLAYS, VOCAB_CATS, VOCAB_SAMPLE, MOCK_SETS, CAMBRIDGE,
  SAMPLE_PASSAGE, SAMPLE_TFNG, RUNNER_PASSAGE_R, RUNNER_TRANSCRIPT_L, RUNNER_SAMPLES
} from '../data/content.js';
import { useProgress, recordSession, estimateBand, predictedOverall } from '../lib/progress.jsx';

// app/screen_writing.jsx — Writing Task 1 / Task 2 + Result + Vocab

// ════════════════════════════════════════════════
// Writing Task 1 (Chart description)
// ════════════════════════════════════════════════
export function Screen_Problem_WritingT1({ typeId }) {
  const { t, lang } = useT();
  const nav = useNav();
  const [text, setText] = React.useState('');
  const [timeLeft, setTimeLeft] = React.useState(20 * 60);
  const [panel, setPanel] = React.useState('task'); // task | outline | feedback

  React.useEffect(() => {
    const iv = setInterval(() => setTimeLeft(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(iv);
  }, []);
  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const ss = String(timeLeft % 60).padStart(2, '0');
  const words = text.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
      <AppHeader title="Task 1" color="var(--writing)"
        right={<div style={{
          padding: '4px 10px', background: 'var(--writing-soft)', color: 'var(--writing)',
          borderRadius: 999, fontSize: 12, fontWeight: 700, display:'flex', alignItems:'center', gap: 4,
        }}>{Icon.clock(12)} {mm}:{ss}</div>}
      />

      {/* Panel switcher */}
      <div style={{ padding: '0 16px 8px', display:'flex', gap: 6, flexShrink: 0 }}>
        {[
          { id:'task', ko:'문제', en:'Task' },
          { id:'outline', ko:'구성 가이드', en:'Outline' },
        ].map(p => (
          <button key={p.id} onClick={() => setPanel(p.id)} style={{
            flex: 1, padding: 8, border: 0, borderRadius: 8,
            background: panel === p.id ? 'var(--writing)' : 'var(--surface-2)',
            color: panel === p.id ? '#fff' : 'var(--ink-2)',
            fontFamily:'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer',
          }}>{lang === 'ko' ? p.ko : p.en}</button>
        ))}
      </div>

      <div style={{ flex:1, overflow:'auto' }}>
      {panel === 'task' && (
        <div style={{ padding: '0 16px' }}>
          <div style={{
            background: 'var(--writing-soft)', padding: 12, borderRadius: 10,
            fontSize: 12, lineHeight: 1.5, color: '#831843', marginBottom: 10,
          }}>
            <b>{lang === 'ko' ? '지시문' : 'Instructions'}:</b>{' '}
            {lang === 'ko'
              ? '그래프는 1990년부터 2020년까지 4개국의 탄소 배출량 변화를 보여줍니다. 주요 특징을 요약하고 관련있는 비교를 하세요. 최소 150단어.'
              : 'The graph shows carbon emissions in four countries from 1990 to 2020. Summarise the main features and make comparisons where relevant. Write at least 150 words.'}
          </div>

          {/* Chart placeholder */}
          <div style={{
            background: 'var(--surface-2)', borderRadius: 12, padding: 10,
            border: '1px solid var(--line)',
          }}>
            <svg viewBox="0 0 320 180" style={{ width:'100%', display:'block' }}>
              {/* grid */}
              {[0,1,2,3].map(i => (
                <line key={i} x1="35" y1={20 + i*35} x2="310" y2={20 + i*35} stroke="#CBD5E1" strokeDasharray="2 3"/>
              ))}
              {/* y-axis labels */}
              {[0,1,2,3,4].map(i => (
                <text key={i} x="30" y={160 - i*35 + 4} textAnchor="end" fontSize="8" fill="#64748B">{i*5}</text>
              ))}
              {/* x labels */}
              {['1990','2000','2010','2020'].map((y, i) => (
                <text key={y} x={35 + i*92} y="175" textAnchor="middle" fontSize="8" fill="#64748B">{y}</text>
              ))}
              {/* lines */}
              <polyline points="35,80 127,60 219,40 311,35" fill="none" stroke="#FF6B35" strokeWidth="2"/>
              <polyline points="35,130 127,100 219,75 311,60" fill="none" stroke="#7C3AED" strokeWidth="2"/>
              <polyline points="35,70 127,90 219,110 311,120" fill="none" stroke="#D946A8" strokeWidth="2"/>
              <polyline points="35,120 127,115 219,100 311,80" fill="none" stroke="#10B981" strokeWidth="2"/>
              {/* legend */}
              <g transform="translate(40, 10)">
                <rect width="6" height="6" fill="#FF6B35"/><text x="10" y="6" fontSize="8" fill="#333">China</text>
                <rect x="60" width="6" height="6" fill="#7C3AED"/><text x="70" y="6" fontSize="8" fill="#333">India</text>
                <rect x="115" width="6" height="6" fill="#D946A8"/><text x="125" y="6" fontSize="8" fill="#333">USA</text>
                <rect x="175" width="6" height="6" fill="#10B981"/><text x="185" y="6" fontSize="8" fill="#333">UK</text>
              </g>
            </svg>
          </div>

          {/* Textarea */}
          <textarea value={text} onChange={e => setText(e.target.value)}
            placeholder={lang === 'ko'
              ? '여기에 답안을 작성하세요...\n\n추천 구조: 서론 → 전반적 추세 → 주요 세부사항'
              : 'Write your answer here...\n\nSuggested: intro → overall trend → key details'}
            style={{
              width:'100%', minHeight: 220, marginTop: 12, padding: 12,
              border: '1.5px solid var(--line)', borderRadius: 10,
              background:'var(--surface)', color:'var(--ink)',
              fontFamily:'inherit', fontSize: 13, lineHeight: 1.55, resize: 'vertical',
            }}/>

          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                        padding:'8px 2px', fontSize: 11, color:'var(--ink-3)' }}>
            <span>{lang === 'ko' ? '단어 수' : 'Words'}: <b style={{ color: words >= 150 ? 'var(--success)' : 'var(--ink-2)' }}>{words}</b> / 150</span>
            <span>
              {words >= 150
                ? (lang === 'ko' ? '✓ 최소 충족' : '✓ Meets minimum')
                : (lang === 'ko' ? `${150 - words} 단어 부족` : `${150 - words} more needed`)}
            </span>
          </div>

          <button onClick={() => nav.push('Writing_Feedback', { text, task: 't1' })}
            disabled={!text.trim()}
            style={{
              width:'100%', padding: 13, border: 0, borderRadius: 12,
              background: text.trim() ? 'var(--writing)' : 'var(--surface-3)',
              color: text.trim() ? '#fff' : 'var(--ink-3)', fontFamily:'inherit',
              fontSize: 14, fontWeight: 700, cursor: text.trim() ? 'pointer' : 'not-allowed',
              marginTop: 8, marginBottom: 20,
            }}>
            {lang === 'ko' ? 'AI 피드백 받기' : 'Get AI feedback'}
          </button>
        </div>
      )}

      {panel === 'outline' && (
        <div style={{ padding: '0 16px 24px' }}>
          <div style={{ fontSize: 12, color:'var(--ink-3)', marginBottom: 10 }}>
            {lang === 'ko' ? '추천 구조 (Line Graph)' : 'Suggested Structure (Line Graph)'}
          </div>
          {[
            { no:1, title: lang==='ko'?'서론 (1~2문장)':'Introduction', body: lang==='ko'?'질문을 다시 쓰되 단어를 바꾸세요':'Paraphrase the question' },
            { no:2, title: lang==='ko'?'개요 (1~2문장)':'Overview', body: lang==='ko'?'전반적 추세, 가장 높은/낮은 값 언급':'Describe overall trend, highest & lowest' },
            { no:3, title: lang==='ko'?'본론 1 (3~4문장)':'Body 1', body: lang==='ko'?'1~2개 그룹의 주요 변화':'Main changes for 1-2 groups' },
            { no:4, title: lang==='ko'?'본론 2 (3~4문장)':'Body 2', body: lang==='ko'?'나머지 그룹과 비교':'Compare with remaining groups' },
          ].map(step => (
            <div key={step.no} style={{
              background:'var(--surface-2)', borderRadius: 10, padding: 12, marginBottom: 8,
              display:'flex', gap: 10, alignItems:'flex-start',
            }}>
              <div style={{
                width: 26, height: 26, borderRadius: 13, background:'var(--writing)', color:'#fff',
                fontSize: 12, fontWeight: 800, textAlign:'center', lineHeight:'26px', flexShrink: 0,
              }}>{step.no}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{step.title}</div>
                <div style={{ fontSize: 12, color:'var(--ink-3)', marginTop: 2, lineHeight: 1.4 }}>{step.body}</div>
              </div>
            </div>
          ))}

          <div style={{
            background: 'var(--warn-soft)', color: '#92400E', padding: 12, borderRadius: 10,
            fontSize: 12, lineHeight: 1.45, marginTop: 8,
          }}>
            💡 <b>{lang === 'ko' ? '유용 표현' : 'Useful phrases'}:</b><br/>
            • rose / fell / remained stable<br/>
            • sharp increase · gradual decline<br/>
            • peaked at · bottomed out at
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Writing Task 2 (Essay)
// ════════════════════════════════════════════════
export function Screen_Problem_WritingT2({ typeId }) {
  const { t, lang } = useT();
  const nav = useNav();
  const [text, setText] = React.useState('');
  const [panel, setPanel] = React.useState('task');

  const words = text.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
      <AppHeader title="Task 2" color="var(--writing)"
        right={<div style={{
          padding: '4px 10px', background: 'var(--writing-soft)', color: 'var(--writing)',
          borderRadius: 999, fontSize: 12, fontWeight: 700, display:'flex', alignItems:'center', gap: 4,
        }}>{Icon.clock(12)} 39:42</div>}/>

      <div style={{ padding: '0 16px 8px', display:'flex', gap: 6, flexShrink: 0 }}>
        {[
          { id:'task', ko:'문제', en:'Task' },
          { id:'outline', ko:'플래너', en:'Planner' },
        ].map(p => (
          <button key={p.id} onClick={() => setPanel(p.id)} style={{
            flex: 1, padding: 8, border: 0, borderRadius: 8,
            background: panel === p.id ? 'var(--writing)' : 'var(--surface-2)',
            color: panel === p.id ? '#fff' : 'var(--ink-2)',
            fontFamily:'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer',
          }}>{lang === 'ko' ? p.ko : p.en}</button>
        ))}
      </div>

      <div style={{ flex:1, overflow:'auto' }}>
      {panel === 'task' && (
        <div style={{ padding: '0 16px 24px' }}>
          <div style={{ background:'var(--writing-soft)', padding: 12, borderRadius: 10,
                        fontSize: 13, lineHeight: 1.55, color:'#831843', marginBottom: 10 }}>
            {lang === 'ko'
              ? '어떤 사람들은 기술의 발전이 삶을 더 편리하게 만들었다고 생각하는 반면, 다른 사람들은 오히려 스트레스가 증가했다고 주장합니다. 양측 의견을 논의하고 자신의 의견을 제시하세요.'
              : 'Some people believe technology has made life more convenient, while others argue it has increased stress. Discuss both views and give your opinion.'}
            <div style={{ fontSize: 11, marginTop: 8, opacity: 0.8 }}>
              {lang === 'ko' ? '최소 250단어 · 40분' : 'At least 250 words · 40 minutes'}
            </div>
          </div>

          <textarea value={text} onChange={e => setText(e.target.value)}
            placeholder={lang === 'ko' ? '에세이를 작성하세요...' : 'Write your essay...'}
            style={{
              width:'100%', minHeight: 300, padding: 12,
              border: '1.5px solid var(--line)', borderRadius: 10,
              background:'var(--surface)', color:'var(--ink)',
              fontFamily:'inherit', fontSize: 13, lineHeight: 1.6, resize: 'vertical',
            }}/>

          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                        padding:'8px 2px', fontSize: 11, color:'var(--ink-3)' }}>
            <span>{lang === 'ko' ? '단어' : 'Words'}: <b style={{ color: words >= 250 ? 'var(--success)' : 'var(--ink-2)' }}>{words}</b> / 250</span>
            <span>
              {words >= 250
                ? (lang === 'ko' ? '✓ 최소 충족' : '✓ Meets minimum')
                : (lang === 'ko' ? `${250 - words} 단어 부족` : `${250 - words} more`)}
            </span>
          </div>

          <button onClick={() => nav.push('Writing_Feedback', { text, task: 't2' })}
            disabled={!text.trim()}
            style={{
              width:'100%', padding: 13, border: 0, borderRadius: 12,
              background: text.trim() ? 'var(--writing)' : 'var(--surface-3)',
              color: text.trim() ? '#fff' : 'var(--ink-3)', fontFamily:'inherit',
              fontSize: 14, fontWeight: 700, cursor: text.trim() ? 'pointer' : 'not-allowed',
              marginTop: 8,
            }}>
            {lang === 'ko' ? 'AI 피드백 받기' : 'Get AI feedback'}
          </button>
        </div>
      )}

      {panel === 'outline' && (
        <div style={{ padding: '0 16px 24px' }}>
          <div style={{ fontSize: 12, color:'var(--ink-3)', marginBottom: 10 }}>
            {lang === 'ko' ? 'Discussion 에세이 플래너' : 'Discussion essay planner'}
          </div>
          {[
            { t: lang==='ko'?'도입부':'Intro',     ph: lang==='ko'?'주제 재진술 + 자신의 입장 힌트':'Paraphrase + thesis hint' },
            { t: lang==='ko'?'본론 1 · 첫번째 관점':'Body 1 · First view',   ph: lang==='ko'?'주장 + 이유 + 예시':'Claim + reason + example' },
            { t: lang==='ko'?'본론 2 · 두번째 관점':'Body 2 · Second view', ph: lang==='ko'?'주장 + 이유 + 예시':'Claim + reason + example' },
            { t: lang==='ko'?'결론·본인 의견':'Conclusion', ph: lang==='ko'?'요약 + 입장 재확인':'Summary + restate opinion' },
          ].map((s, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color:'var(--writing)', marginBottom: 4 }}>{s.t}</div>
              <textarea placeholder={s.ph} style={{
                width:'100%', minHeight: 60, padding: 10, border:'1px solid var(--line)',
                borderRadius: 8, background:'var(--surface-2)', color:'var(--ink)',
                fontFamily:'inherit', fontSize: 12, lineHeight: 1.5, resize:'vertical',
              }}/>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Writing Feedback (AI analysis)
// ════════════════════════════════════════════════
export function Screen_Writing_Feedback({ text, task }) {
  const { t, lang } = useT();
  const nav = useNav();
  const [scores, setScores] = React.useState(null);
  const [aiFeedback, setAiFeedback] = React.useState('');
  const [phase, setPhase] = React.useState('init'); // init | scoring | generating | done | error
  const [err, setErr] = React.useState(null);

  React.useEffect(() => {
    if (!text || phase !== 'init') return;
    let cancelled = false;
    (async () => {
      try {
        setPhase('scoring');
        const { run } = await import('../lib/inference/inferenceQueue.js');
        const roberta = await import('../lib/inference/robertaAdapter.js');
        const s = await run('roberta', () => roberta.scoreWriting(text));
        if (cancelled) return;
        setScores(s);

        setPhase('generating');
        const gemma = await import('../lib/inference/gemmaAdapter.js');
        let buf = '';
        try {
          buf = await run('gemma', () => gemma.writingFeedback(task || '', text, {
            onToken: (tk) => { if (!cancelled) setAiFeedback(prev => prev + tk); },
          }));
        } catch (e) {
          buf = lang === 'ko'
            ? '온디바이스 모델이 아직 준비되지 않았어요. 모델 다운로드 화면에서 설정해주세요.'
            : 'On-device model not ready. Please complete model download first.';
        }
        if (cancelled) return;
        setAiFeedback(buf);
        setPhase('done');
      } catch (e) {
        if (cancelled) return;
        setErr(String(e));
        setPhase('error');
      }
    })();
    return () => { cancelled = true; };
  }, [text, task]);

  const dimMap = scores ? [
    { id:'tr', name: lang==='ko'?'과제 응답':'Task Response',      score: scores.TR ?? null },
    { id:'cc', name: lang==='ko'?'일관성':'Coherence & Cohesion',  score: scores.CC ?? null },
    { id:'lr', name: lang==='ko'?'어휘':'Lexical Resource',         score: scores.LR ?? null },
    { id:'gr', name: lang==='ko'?'문법':'Grammar Range & Accuracy', score: scores.GR ?? null },
  ] : [
    { id:'tr', name: lang==='ko'?'과제 응답':'Task Response',      score: null },
    { id:'cc', name: lang==='ko'?'일관성':'Coherence & Cohesion',  score: null },
    { id:'lr', name: lang==='ko'?'어휘':'Lexical Resource',         score: null },
    { id:'gr', name: lang==='ko'?'문법':'Grammar Range & Accuracy', score: null },
  ];
  const criteria = dimMap;
  const avg = scores?.overall != null ? scores.overall.toFixed(1)
              : criteria.every(c => c.score != null)
              ? (criteria.reduce((a, c) => a + c.score, 0) / 4).toFixed(1)
              : '—';

  return (
    <div style={{ flex:1, overflow:'auto' }}>
      <AppHeader title={lang === 'ko' ? 'AI 피드백' : 'AI Feedback'} color="var(--writing)"/>
      <div style={{ padding: '0 16px 24px' }}>
        {/* Overall band */}
        <div style={{
          background: 'linear-gradient(135deg, var(--writing) 0%, var(--listening) 100%)',
          borderRadius: 16, padding: 20, color:'#fff', textAlign:'center',
        }}>
          <div style={{ fontSize: 12, opacity: 0.9, fontWeight: 600, textTransform:'uppercase', letterSpacing: 1.5 }}>
            {lang === 'ko' ? '예상 밴드' : 'Estimated Band'}
          </div>
          <div style={{ fontSize: 56, fontWeight: 900, letterSpacing:'-2px', lineHeight: 1, margin: '4px 0' }}>{avg}</div>
          <div style={{ fontSize: 12, opacity: 0.9 }}>
            {phase === 'scoring' && (lang === 'ko' ? 'RoBERTa로 채점 중…' : 'Scoring with RoBERTa…')}
            {phase === 'generating' && (lang === 'ko' ? 'Gemma 4가 피드백 작성 중…' : 'Gemma 4 writing feedback…')}
            {phase === 'done' && scores?.source === 'roberta' && (lang === 'ko' ? 'RoBERTa · 18k 실제 IELTS 학습' : 'RoBERTa · trained on 18k essays')}
            {phase === 'done' && scores?.source === 'fallback' && (lang === 'ko' ? '휴리스틱 채점 (모델 미로드)' : 'Heuristic score (model not loaded)')}
            {phase === 'done' && scores?.source === 'too-short' && (lang === 'ko' ? '에세이가 너무 짧아요' : 'Essay too short')}
            {phase === 'error' && (lang === 'ko' ? `오류: ${err}` : `Error: ${err}`)}
          </div>
        </div>

        {/* Criteria breakdown */}
        <div style={{ marginTop: 16 }}>
          {criteria.map(c => (
            <div key={c.id} style={{
              background:'var(--surface-2)', borderRadius: 12, padding: 12, marginBottom: 8,
            }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom: 6 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{c.name}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color:'var(--writing)' }}>
                  {c.score != null ? c.score : '—'}
                </div>
              </div>
              <div style={{ height: 4, background:'var(--surface-3)', borderRadius: 2, overflow:'hidden', marginBottom: 8 }}>
                <div style={{ width: (c.score != null ? c.score/9*100 : 0)+'%', height:'100%', background:'var(--writing)', transition:'width .4s' }}/>
              </div>
            </div>
          ))}
        </div>

        {/* AI generated feedback */}
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span>{lang === 'ko' ? 'AI 피드백 & 첨삭' : 'AI Feedback'}</span>
            {phase === 'generating' && (
              <span style={{ fontSize: 10, color:'var(--ink-3)', fontWeight: 600 }}>
                {lang === 'ko' ? '생성 중…' : 'streaming…'}
              </span>
            )}
          </div>
          <div style={{
            background:'var(--surface-2)', borderRadius: 12, padding: 14,
            fontSize: 12, lineHeight: 1.55, color:'var(--ink-2)',
            whiteSpace:'pre-wrap', minHeight: 80,
          }}>
            {aiFeedback || (
              <span style={{ color:'var(--ink-4)' }}>
                {phase === 'init' || phase === 'scoring'
                  ? (lang === 'ko' ? '먼저 점수를 계산하고 있어요…' : 'Scoring first…')
                  : (lang === 'ko' ? '잠시만 기다려주세요' : 'Generating…')}
              </span>
            )}
          </div>
        </div>

        <button onClick={() => { nav.pop(); nav.pop(); }} style={{
          width:'100%', padding: 13, border: 0, borderRadius: 12,
          background: 'var(--ink)', color: 'var(--bg)', fontFamily:'inherit',
          fontSize: 14, fontWeight: 700, cursor:'pointer', marginTop: 16,
        }}>{lang === 'ko' ? '학습장으로' : 'Back to Practice'}</button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Generic Result Screen
// ════════════════════════════════════════════════
export function Screen_Problem_Result({ section, correct, total }) {
  const { t, lang } = useT();
  const nav = useNav();
  const pct = Math.round((correct / total) * 100);
  const recorded = React.useRef(false);
  React.useEffect(() => {
    if (recorded.current) return;
    recorded.current = true;
    if (typeof recordSession === 'function' && section && total) {
      recordSession({ section, correct, total, minutes: Math.max(5, total * 1.5) });
    }
  }, [section, correct, total]);
  const color = { reading:'var(--reading)', listening:'var(--listening)',
                  writing:'var(--writing)', speaking:'var(--speaking-2)' }[section];

  // Rough band estimation
  const estBand = pct >= 90 ? 8.0 : pct >= 80 ? 7.5 : pct >= 70 ? 7.0 : pct >= 55 ? 6.5 : 6.0;

  return (
    <div style={{ flex:1, overflow:'auto' }}>
      <AppHeader title={lang === 'ko' ? '결과' : 'Result'} color={color}/>
      <div style={{ padding: '20px 20px 30px', textAlign:'center' }}>
        <div style={{ fontSize: 60, marginBottom: 4 }}>
          {pct >= 80 ? '🎉' : pct >= 60 ? '👍' : '💪'}
        </div>
        <div style={{ fontSize: 14, color:'var(--ink-3)', fontWeight: 600 }}>
          {pct >= 80
            ? (lang === 'ko' ? '훌륭해요!' : 'Excellent!')
            : pct >= 60
            ? (lang === 'ko' ? '잘했어요' : 'Well done')
            : (lang === 'ko' ? '조금만 더!' : 'Keep going!')}
        </div>
        <div style={{ fontSize: 64, fontWeight: 900, letterSpacing:'-2px', color, margin: '8px 0 4px', lineHeight: 1 }}>
          {correct}/{total}
        </div>
        <div style={{ fontSize: 13, color:'var(--ink-3)' }}>{pct}%</div>

        {/* Band estimate */}
        <div style={{ background:'var(--surface-2)', padding: 14, borderRadius: 14, marginTop: 20 }}>
          <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 700, textTransform:'uppercase', letterSpacing: 1 }}>
            {lang === 'ko' ? '이 정도면...' : 'This suggests'}
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4, color }}>
            Band {estBand}
          </div>
          <div style={{ fontSize: 12, color:'var(--ink-3)', marginTop: 4, lineHeight: 1.4 }}>
            {lang === 'ko'
              ? '예상 점수가 업데이트되었어요. 더 많은 문제를 풀수록 정확해져요.'
              : 'Predicted band updated. Accuracy improves with more attempts.'}
          </div>
        </div>
      </div>

      <div style={{ padding: '0 20px 30px' }}>
        <button onClick={() => { nav.pop(); nav.pop(); }} style={{
          width:'100%', padding: 13, border: 0, borderRadius: 12,
          background: color, color: '#fff', fontFamily:'inherit',
          fontSize: 14, fontWeight: 700, cursor:'pointer', marginBottom: 8,
        }}>{lang === 'ko' ? '다른 문제 풀기' : 'Try another'}</button>

        <button onClick={() => nav.pop()} style={{
          width:'100%', padding: 13, border: '1px solid var(--line)', borderRadius: 12,
          background: 'var(--surface)', color:'var(--ink)', fontFamily:'inherit',
          fontSize: 14, fontWeight: 600, cursor:'pointer',
        }}>{lang === 'ko' ? '해설 보기' : 'Review answers'}</button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Vocab List (categories)
// ════════════════════════════════════════════════
export function Screen_Vocab_List() {
  const { t, lang } = useT();
  const nav = useNav();

  return (
    <div style={{ flex:1, overflow:'auto' }}>
      <AppHeader title={t('vocab')}
        subtitle={lang === 'ko' ? '빈출 기출 어휘 · Cam 1~19' : 'High-freq vocab · Cam 1-19'}/>

      {/* Due cards banner */}
      <div style={{ padding: '0 16px' }}>
        <div style={{
          background: 'linear-gradient(135deg, #F59E0B 0%, #FB923C 100%)',
          borderRadius: 14, padding: 14, color:'#fff',
          display:'flex', alignItems:'center', gap: 12,
        }}>
          <div style={{ fontSize: 30 }}>⏰</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 800 }}>
              {lang === 'ko' ? '12개 복습 대기 중' : '12 due for review'}
            </div>
            <div style={{ fontSize: 11, opacity: 0.9, marginTop: 2 }}>
              {lang === 'ko' ? 'SRS 간격 기반 복습' : 'Spaced repetition'}
            </div>
          </div>
          <button onClick={() => nav.push('Vocab_Review')} style={{
            border: 0, background: '#fff', color:'#D97706',
            padding: '8px 14px', borderRadius: 999, fontSize: 12, fontWeight: 700,
            cursor:'pointer', fontFamily:'inherit',
          }}>{lang === 'ko' ? '복습 시작' : 'Start'}</button>
        </div>
      </div>

      {/* Categories */}
      <div style={{ padding: '16px 16px 24px' }}>
        <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700,
                      textTransform:'uppercase', letterSpacing: 1, marginBottom: 8 }}>
          {lang === 'ko' ? '주제별 어휘' : 'By Topic'}
        </div>
        {VOCAB_CATS.map(cat => (
          <button key={cat.id} onClick={() => nav.push('Vocab_Detail', { catId: cat.id })}
            style={{
              width:'100%', background: 'var(--surface-2)', border:'1px solid var(--line)',
              borderRadius: 12, padding: 12, marginBottom: 8,
              display:'flex', alignItems:'center', gap: 12, cursor:'pointer',
              fontFamily:'inherit', color:'var(--ink)', textAlign:'left',
            }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background:'var(--reading-soft)', color:'var(--reading)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize: 20, flexShrink: 0,
            }}>{ {env:'🌍',edu:'🎓',tech:'💻',work:'💼',health:'🏥',urban:'🏙️',trans:'🚗',media:'📺',culture:'🎨',global:'🌐'}[cat.id] }</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{lang === 'ko' ? cat.ko : cat.en}</div>
              <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>
                {cat.count} {lang === 'ko' ? '단어' : 'words'} · Cam {cat.freq}/19 {lang === 'ko' ? '출제' : 'books'}
              </div>
            </div>
            <div style={{
              fontSize: 11, fontWeight: 700, color:'var(--ink-3)',
              background:'var(--surface)', padding: '4px 8px', borderRadius: 999,
              border:'1px solid var(--line)',
            }}>
              {lang === 'ko' ? '진도' : 'Progress'} 42%
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Vocab Detail (flashcard review)
// ════════════════════════════════════════════════
export function Screen_Vocab_Detail({ catId }) {
  const { t, lang } = useT();
  const nav = useNav();
  const cat = VOCAB_CATS.find(c => c.id === catId);
  const words = VOCAB_SAMPLE.filter(w => w.cat === catId).concat(VOCAB_SAMPLE);
  const [i, setI] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);
  const w = words[i % words.length];

  const next = (known) => {
    setFlipped(false);
    setI(x => x + 1);
  };

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
      <AppHeader title={lang === 'ko' ? cat?.ko : cat?.en}
        subtitle={`${(i % words.length) + 1} / ${words.length}`}/>

      <div style={{ flex: 1, padding: 20, display:'flex', flexDirection:'column' }}>
        <div onClick={() => setFlipped(f => !f)}
          style={{
            flex: 1, background: flipped ? 'var(--surface-2)' : 'var(--surface)',
            border:'1px solid var(--line)', borderRadius: 20,
            display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
            padding: 30, cursor:'pointer',
            boxShadow: 'var(--shadow-md)',
          }}>
          {!flipped ? (
            <>
              <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 700, marginBottom: 10,
                            textTransform:'uppercase', letterSpacing: 1 }}>
                {w.pos}
              </div>
              <div style={{ fontSize: 34, fontWeight: 800, letterSpacing:'-1px', textAlign:'center' }}>
                {w.w}
              </div>
              <div style={{ fontSize: 11, color:'var(--ink-4)', marginTop: 20 }}>
                {lang === 'ko' ? '탭해서 뜻 보기' : 'Tap to reveal'}
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 700,
                            textTransform:'uppercase', letterSpacing: 1, marginBottom: 4 }}>
                {w.w} · {w.pos}
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, letterSpacing:'-0.5px', textAlign:'center',
                            color:'var(--listening)' }}>
                {w.mean_ko}
              </div>
              <div style={{
                marginTop: 18, padding: 12, background:'var(--surface)', borderRadius: 10,
                fontSize: 12, color:'var(--ink-2)', lineHeight: 1.5, fontStyle:'italic', textAlign:'center',
              }}>
                "{w.ex}"
              </div>
              <div style={{ fontSize: 10, color:'var(--ink-4)', marginTop: 12 }}>
                {lang === 'ko' ? '예상 레벨' : 'Level'} · Band {w.level}
              </div>
            </>
          )}
        </div>

        {/* Answer buttons — visible only when flipped */}
        <div style={{ display:'flex', gap: 8, marginTop: 14 }}>
          <button onClick={() => next(false)} style={{
            flex: 1, padding: 14, border: 0, borderRadius: 12,
            background: 'var(--error-soft)', color: 'var(--error)',
            fontFamily:'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer',
          }}>{lang === 'ko' ? '🔴 모름' : "🔴 Don't know"}</button>
          <button onClick={() => next(true)} style={{
            flex: 1, padding: 14, border: 0, borderRadius: 12,
            background: 'var(--success-soft)', color:'var(--success)',
            fontFamily:'inherit', fontSize: 13, fontWeight: 700, cursor:'pointer',
          }}>{lang === 'ko' ? '🟢 알아요' : '🟢 I know it'}</button>
        </div>
      </div>
    </div>
  );
}

// Vocab review (simplified re-use)
export function Screen_Vocab_Review() {
  return <Screen_Vocab_Detail catId="env"/>;
}

