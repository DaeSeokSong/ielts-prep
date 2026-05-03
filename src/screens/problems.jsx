import React from 'react';
import { useT } from '../lib/i18n.jsx';
import { useNav, AppHeader, AppScreen } from '../components/shell.jsx';
import { Icon, SecBadge } from '../components/common.jsx';
import {
  USER, QTYPES, ROLEPLAYS, VOCAB_CATS, VOCAB_SAMPLE, MOCK_SETS, CAMBRIDGE,
  SAMPLE_PASSAGE, SAMPLE_TFNG, RUNNER_PASSAGE_R, RUNNER_TRANSCRIPT_L, RUNNER_SAMPLES
} from '../data/content.js';
import { useProgress, recordSession, estimateBand, predictedOverall } from '../lib/progress.jsx';

// app/screen_problems.jsx — Individual problem-type UIs
// Problem_TFNG, Problem_MatchHead, Problem_SummComp, 
// Problem_FormComp, Problem_MapLabel,
// Problem_WritingT1, Problem_WritingT2,
// Vocab_List, Vocab_Detail

// ──────────────────────────────────────────────
// Shared: exam top-bar (timer + progress)
// ──────────────────────────────────────────────
export function ExamBar({ color, cur, total, time, onExit }) {
  const { lang } = useT();
  return (
    <div style={{ flexShrink: 0, background: 'var(--surface)' }}>
      <div style={{ padding: '8px 16px', display:'flex', alignItems:'center', gap: 10 }}>
        <button onClick={onExit} style={{
          width: 32, height: 32, borderRadius: 16, border: 0,
          background: 'var(--surface-2)', color: 'var(--ink)', cursor:'pointer',
          display:'flex', alignItems:'center', justifyContent:'center',
        }}>{Icon.close(16)}</button>

        {/* Progress */}
        <div style={{ flex: 1, height: 6, background:'var(--surface-3)', borderRadius: 3, overflow:'hidden' }}>
          <div style={{
            height: '100%', width: (cur/total*100)+'%', background: color, transition: 'width .3s',
          }}/>
        </div>

        <div style={{
          fontSize: 12, fontWeight: 700, color: 'var(--ink)',
          background: 'var(--surface-2)', padding: '4px 10px', borderRadius: 999,
          display:'flex', alignItems:'center', gap: 4,
        }}>
          {Icon.clock(12)} {time}
        </div>
      </div>
      <div style={{ padding: '0 16px 8px', fontSize: 11, color:'var(--ink-3)', fontWeight: 600 }}>
        {lang === 'ko' ? `문제 ${cur} / ${total}` : `Question ${cur} / ${total}`}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Reading: True / False / Not Given
// ════════════════════════════════════════════════
export function Screen_Problem_TFNG() {
  const { t, lang } = useT();
  const nav = useNav();
  const p = SAMPLE_PASSAGE;
  const qs = SAMPLE_TFNG;
  const [answers, setAnswers] = React.useState({});
  const [mode, setMode] = React.useState('read'); // 'read' | 'quiz'
  const [focusQ, setFocusQ] = React.useState(1);

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
      <ExamBar color="var(--reading)" cur={Object.keys(answers).length} total={qs.length}
        time="12:34" onExit={() => nav.pop()}/>

      {/* Mode switcher */}
      <div style={{ padding: '0 16px 8px', display: 'flex', gap: 6, flexShrink: 0 }}>
        {[
          { id: 'read', ko:'지문', en:'Passage' },
          { id: 'quiz', ko:'문제', en:'Questions' },
        ].map(m => (
          <button key={m.id} onClick={() => setMode(m.id)} style={{
            flex: 1, padding: '8px', border: 0, borderRadius: 8,
            background: mode === m.id ? 'var(--reading)' : 'var(--surface-2)',
            color: mode === m.id ? '#fff' : 'var(--ink-2)',
            fontFamily:'inherit', fontSize: 12, fontWeight: 700, cursor: 'pointer',
          }}>{lang === 'ko' ? m.ko : m.en}</button>
        ))}
      </div>

      <div style={{ flex: 1, overflow:'auto' }}>
      {mode === 'read' ? (
        <div style={{ padding: '8px 20px 100px' }}>
          <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 600, textTransform:'uppercase', letterSpacing: 1 }}>
            {p.source}
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: '4px 0 12px', letterSpacing: '-0.4px' }}>{p.title}</h1>
          {p.paras.map(para => (
            <div key={para.id} style={{ marginBottom: 14 }}>
              <div style={{
                display:'inline-block', width: 22, height: 22, borderRadius: 4,
                background: 'var(--reading)', color: '#fff', fontWeight: 800, fontSize: 12,
                textAlign:'center', lineHeight: '22px', marginRight: 8, verticalAlign:'top',
              }}>{para.id}</div>
              <span style={{ fontSize: 13, lineHeight: 1.65, color: 'var(--ink-2)' }}>{para.text}</span>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ padding: '8px 16px 20px' }}>
          <div style={{
            background: 'var(--reading-soft)', color: 'var(--reading)',
            padding: 10, borderRadius: 10, fontSize: 12, lineHeight: 1.45, marginBottom: 12,
          }}>
            <b>{lang === 'ko' ? '지시문' : 'Instructions'}:</b>{' '}
            {lang === 'ko' ? '다음 진술이 지문의 정보와 일치하는지 표시하세요.' : 'Do the following statements agree with the information in the passage?'}
            <br/>
            <span style={{ fontWeight: 600 }}>TRUE</span> · <span style={{ fontWeight: 600 }}>FALSE</span> · <span style={{ fontWeight: 600 }}>NOT GIVEN</span>
          </div>

          {qs.map(q => (
            <div key={q.n} style={{
              background: 'var(--surface-2)', borderRadius: 12, padding: 12, marginBottom: 10,
              border: focusQ === q.n ? '2px solid var(--reading)' : '2px solid transparent',
            }} onClick={() => setFocusQ(q.n)}>
              <div style={{ display:'flex', gap: 8, marginBottom: 10 }}>
                <span style={{
                  width: 24, height: 24, borderRadius: 12, background:'var(--reading)', color:'#fff',
                  fontWeight: 800, fontSize: 12, textAlign:'center', lineHeight: '24px', flexShrink: 0,
                }}>{q.n}</span>
                <div style={{ fontSize: 13, lineHeight: 1.5 }}>{q.stmt}</div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap: 6 }}>
                {['TRUE','FALSE','NOT GIVEN'].map(opt => {
                  const chosen = answers[q.n] === opt;
                  return (
                    <button key={opt}
                      onClick={(e) => { e.stopPropagation(); setAnswers(a => ({ ...a, [q.n]: opt })); }}
                      style={{
                        padding: '8px 4px', borderRadius: 8,
                        border: '1.5px solid ' + (chosen ? 'var(--reading)' : 'var(--line)'),
                        background: chosen ? 'var(--reading)' : 'var(--surface)',
                        color: chosen ? '#fff' : 'var(--ink-2)',
                        fontFamily: 'inherit', fontSize: 10, fontWeight: 700, cursor: 'pointer',
                        letterSpacing: 0.3,
                      }}>{opt}</button>
                  );
                })}
              </div>
            </div>
          ))}

          <button onClick={() => {
              const correct = qs.reduce((acc, q) => acc + (answers[q.n] === q.ans ? 1 : 0), 0);
              nav.push('Problem_Result', { section: 'reading', correct, total: qs.length });
            }}
            style={{
              width:'100%', padding: 13, border: 0, borderRadius: 12,
              background: 'var(--reading)', color: '#fff', fontFamily:'inherit',
              fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 6,
            }}>
            {t('submit')} ({Object.keys(answers).length}/{qs.length})
          </button>
        </div>
      )}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Reading: Matching Headings
// ════════════════════════════════════════════════
export function Screen_Problem_MatchHead() {
  const { t, lang } = useT();
  const nav = useNav();
  const p = SAMPLE_PASSAGE;
  const HEADINGS = [
    { id:'i',    text:'The early origins of glass-making' },
    { id:'ii',   text:'Conflict-driven industrial growth' },
    { id:'iii',  text:'Glass in modern daily life' },
    { id:'iv',   text:'The peak of creative glass design' },
    { id:'v',    text:'Health risks of glass manufacturing' },
    { id:'vi',   text:'Glass and artistic expression' },
  ];
  const ANSWER_KEY = { A:'i', B:'iv', C:'ii', D:'iii' };
  const [map, setMap] = React.useState({});

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
      <AppHeader title={lang === 'ko' ? 'Matching Headings' : 'Matching Headings'} color="var(--reading)"/>
      <div style={{ flex:1, overflow:'auto', padding: '0 16px 24px' }}>
        <div style={{
          background: 'var(--reading-soft)', color: 'var(--reading)',
          padding: 10, borderRadius: 10, fontSize: 12, lineHeight: 1.5, marginBottom: 14,
        }}>
          {lang === 'ko' ? '단락에 맞는 헤딩을 탭해서 선택하세요' : 'Tap each paragraph to assign a heading.'}
        </div>

        {/* Paragraphs as cards */}
        {p.paras.map(para => {
          const h = HEADINGS.find(x => x.id === map[para.id]);
          return (
            <div key={para.id} style={{
              background:'var(--surface-2)', borderRadius: 12, padding: 12, marginBottom: 10,
              border:'1px solid var(--line)',
            }}>
              <div style={{ display:'flex', alignItems:'center', gap: 10, marginBottom: 8 }}>
                <div style={{
                  width: 26, height: 26, borderRadius: 6,
                  background:'var(--reading)', color:'#fff',
                  fontWeight: 800, fontSize: 13, textAlign:'center', lineHeight: '26px',
                }}>{para.id}</div>
                <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 600 }}>
                  {lang === 'ko' ? '단락' : 'Paragraph'} {para.id}
                </div>
              </div>
              <div style={{ fontSize: 12, lineHeight: 1.55, color:'var(--ink-2)',
                            maxHeight: 66, overflow:'hidden', position:'relative', marginBottom: 10 }}>
                {para.text.slice(0, 150)}…
              </div>
              <select value={map[para.id] || ''} onChange={e => setMap(m => ({ ...m, [para.id]: e.target.value }))}
                style={{
                  width:'100%', padding: '10px 12px', borderRadius: 8,
                  border:'1.5px solid ' + (h ? 'var(--reading)' : 'var(--line)'),
                  background: h ? 'var(--reading-soft)' : 'var(--surface)',
                  color: h ? 'var(--reading)' : 'var(--ink-3)', fontFamily:'inherit',
                  fontSize: 12, fontWeight: 600, cursor:'pointer',
                }}>
                <option value="">{lang === 'ko' ? '— 헤딩 선택 —' : '— choose heading —'}</option>
                {HEADINGS.map(hd => (
                  <option key={hd.id} value={hd.id}>({hd.id}) {hd.text}</option>
                ))}
              </select>
            </div>
          );
        })}

        <button onClick={() => {
            const total = Object.keys(ANSWER_KEY).length;
            const correct = Object.entries(ANSWER_KEY)
              .reduce((a, [k, v]) => a + (map[k] === v ? 1 : 0), 0);
            nav.push('Problem_Result', { section:'reading', correct, total });
          }}
          style={{
            width:'100%', padding: 13, border: 0, borderRadius: 12,
            background: 'var(--reading)', color:'#fff', fontFamily:'inherit',
            fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 8,
          }}>{t('submit')}</button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Reading: Summary Completion
// ════════════════════════════════════════════════
export function Screen_Problem_SummComp() {
  const { lang, t } = useT();
  const nav = useNav();
  const [fills, setFills] = React.useState({});
  const summary = [
    { type:'text', content:'Natural glass, known as ' },
    { type:'blank', n:1, a:'obsidian' },
    { type:'text', content:', formed from the intense heat of a volcano, was first used as ' },
    { type:'blank', n:2, a:'spears' },
    { type:'text', content:'. The earliest evidence of man-made glass dates back to ' },
    { type:'blank', n:3, a:'4000 BC' },
    { type:'text', content:'. In 1675, ' },
    { type:'blank', n:4, a:'Ravenscroft' },
    { type:'text', content:' invented lead crystal glass.' },
  ];
  const blanks = summary.filter(s => s.type === 'blank');
  const WORDBANK = ['obsidian','beads','spears','4000 BC','1675','Ravenscroft','Venice','Britain'];

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
      <AppHeader title={lang === 'ko' ? 'Summary Completion' : 'Summary Completion'} color="var(--reading)"/>
      <div style={{ flex:1, overflow:'auto', padding: '0 16px 24px' }}>
        <div style={{
          background: 'var(--reading-soft)', color: 'var(--reading)',
          padding: 10, borderRadius: 10, fontSize: 12, lineHeight: 1.5, marginBottom: 14,
        }}>
          {lang === 'ko' ? '아래 단어 목록에서 골라 요약문을 완성하세요. (한 단어당 한 번만)' : 'Complete the summary below using words from the box.'}
        </div>

        {/* Wordbank */}
        <div style={{ display:'flex', flexWrap:'wrap', gap: 6, marginBottom: 14,
                      background:'var(--surface-2)', padding: 10, borderRadius: 10 }}>
          {WORDBANK.map(w => {
            const used = Object.values(fills).includes(w);
            return (
              <span key={w} style={{
                padding: '5px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600,
                background: used ? 'var(--line)' : 'var(--surface)', color: used ? 'var(--ink-4)' : 'var(--ink-2)',
                border: '1px solid var(--line)', textDecoration: used ? 'line-through' : 'none',
              }}>{w}</span>
            );
          })}
        </div>

        {/* Summary with inline blanks */}
        <div style={{ fontSize: 14, lineHeight: 1.8, color:'var(--ink)' }}>
          {summary.map((s, i) => {
            if (s.type === 'text') return <span key={i}>{s.content}</span>;
            return (
              <input key={i} value={fills[s.n] || ''}
                onChange={e => setFills(f => ({ ...f, [s.n]: e.target.value }))}
                placeholder={String(s.n)}
                style={{
                  display: 'inline-block',
                  minWidth: 90, padding: '2px 8px', margin: '0 2px',
                  border: 0, borderBottom: '2px solid var(--reading)',
                  background: 'var(--reading-soft)', color:'var(--reading)',
                  fontFamily:'inherit', fontSize: 13, fontWeight: 700, textAlign:'center',
                  outline:'none', borderRadius: 4,
                }}/>
            );
          })}
        </div>

        <button onClick={() => {
            const total = blanks.length;
            const correct = blanks.reduce((a, b) =>
              a + (String(fills[b.n] || '').toLowerCase().trim() === String(b.a).toLowerCase().trim() ? 1 : 0), 0);
            nav.push('Problem_Result', { section:'reading', correct, total });
          }}
          style={{
            width:'100%', padding: 13, border: 0, borderRadius: 12,
            background: 'var(--reading)', color:'#fff', fontFamily:'inherit',
            fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 18,
          }}>{t('submit')}</button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Listening: Form Completion
// ════════════════════════════════════════════════
export function Screen_Problem_FormComp() {
  const { t, lang } = useT();
  const nav = useNav();
  const [playing, setPlaying] = React.useState(false);
  const [progress, setProgress] = React.useState(35);
  const [fills, setFills] = React.useState({});

  const fields = [
    { n:1, label:'Name',      a:'Kate Thompson', ph:'___________' },
    { n:2, label:'Address',   a:'47 Green Lane', ph:'___________' },
    { n:3, label:'Phone',     a:'0207 555 8432', ph:'___________' },
    { n:4, label:'Job type',  a:'part-time',     ph:'___________' },
    { n:5, label:'Start date',a:'15 October',    ph:'___________' },
  ];

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
      <AppHeader title="Form Completion" color="var(--listening)"
        subtitle={lang === 'ko' ? 'Section 1 · 1-5번' : 'Section 1 · Q 1-5'}/>

      {/* Audio player */}
      <div style={{ padding: '4px 16px 10px', flexShrink: 0 }}>
        <div style={{
          background: 'var(--listening)', borderRadius: 14, padding: 14, color:'#fff',
          display:'flex', alignItems:'center', gap: 12,
        }}>
          <button onClick={() => setPlaying(p => !p)} style={{
            width: 44, height: 44, borderRadius: 22, border: 0,
            background:'rgba(255,255,255,0.25)', color:'#fff', cursor:'pointer',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>{playing ? Icon.pause(20) : Icon.play(20)}</button>
          <div style={{ flex:1 }}>
            <div style={{ fontSize: 12, opacity: 0.8 }}>
              {lang === 'ko' ? '구직 상담' : 'Job enquiry'}
            </div>
            <div style={{ height: 4, background:'rgba(255,255,255,0.3)', borderRadius: 2, marginTop: 6, overflow:'hidden' }}>
              <div style={{ height:'100%', width: progress + '%', background:'#fff' }}/>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize: 10, marginTop: 4, opacity: 0.75 }}>
              <span>1:47</span><span>5:02</span>
            </div>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap: 4, alignItems:'flex-end' }}>
            <div style={{ fontSize: 10, background:'rgba(255,255,255,0.2)', padding:'2px 7px', borderRadius: 999 }}>1.0x</div>
            <div style={{ fontSize: 10, opacity: 0.75 }}>{lang === 'ko' ? '한번만 재생' : 'Played once'}</div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div style={{ flex:1, overflow:'auto', padding: '4px 16px 24px' }}>
        <div style={{
          background:'var(--surface-2)', borderRadius: 12, padding: 14,
          border:'1px solid var(--line)',
        }}>
          <div style={{ fontSize: 13, fontWeight: 800, textAlign:'center', marginBottom: 12,
                        paddingBottom: 10, borderBottom:'1px dashed var(--line-2)' }}>
            {lang === 'ko' ? '구직 등록 양식' : 'Job Application Form'}
          </div>

          {fields.map(f => (
            <div key={f.n} style={{ display:'flex', alignItems:'center', gap: 10, padding:'8px 0',
                                    borderBottom:'1px solid var(--line)' }}>
              <div style={{ fontSize: 10, fontWeight: 800, color:'var(--listening)',
                            background:'var(--listening-soft)', width: 22, height: 22, borderRadius: 11,
                            textAlign:'center', lineHeight:'22px', flexShrink: 0 }}>{f.n}</div>
              <div style={{ fontSize: 12, color:'var(--ink-2)', fontWeight: 600, width: 80 }}>{f.label}:</div>
              <input value={fills[f.n] || ''}
                onChange={e => setFills(x => ({ ...x, [f.n]: e.target.value }))}
                placeholder={f.ph}
                style={{
                  flex: 1, border: 0, borderBottom: '1.5px solid var(--listening)',
                  background: 'transparent', color:'var(--ink)',
                  fontFamily:'inherit', fontSize: 13, padding: '4px 2px', outline: 'none',
                }}/>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 10, lineHeight: 1.4 }}>
          💡 {lang === 'ko' ? '철자에 주의하세요. 3단어 이내로 답하세요.' : 'Watch your spelling. Use NO MORE THAN THREE WORDS.'}
        </div>

        <button onClick={() => {
            const total = fields.length;
            const correct = fields.reduce((a, f) =>
              a + (String(fills[f.n] || '').toLowerCase().trim() === String(f.a).toLowerCase().trim() ? 1 : 0), 0);
            nav.push('Problem_Result', { section:'listening', correct, total });
          }}
          style={{
            width:'100%', padding: 13, border: 0, borderRadius: 12,
            background: 'var(--listening)', color:'#fff', fontFamily:'inherit',
            fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 14,
          }}>{t('submit')}</button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Listening: Map / Plan Labelling
// ════════════════════════════════════════════════
export function Screen_Problem_MapLabel() {
  const { t, lang } = useT();
  const nav = useNav();
  const [assigns, setAssigns] = React.useState({});
  const [focusId, setFocusId] = React.useState(null);

  const spots = [
    { id:1, x: 120, y: 70,  a:'A' },
    { id:2, x: 210, y: 100, a:'B' },
    { id:3, x: 80,  y: 170, a:'C' },
    { id:4, x: 250, y: 180, a:'D' },
    { id:5, x: 160, y: 220, a:'E' },
  ];
  const options = [
    { k:'A', label: lang==='ko'?'카페':'Café' },
    { k:'B', label: lang==='ko'?'매표소':'Ticket office' },
    { k:'C', label: lang==='ko'?'정원':'Garden' },
    { k:'D', label: lang==='ko'?'주차장':'Car park' },
    { k:'E', label: lang==='ko'?'전망대':'Viewpoint' },
    { k:'F', label: lang==='ko'?'기념품샵':'Gift shop' },
  ];

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
      <AppHeader title="Map Labelling" color="var(--listening)"
        subtitle={lang === 'ko' ? 'Section 2 · 공원 안내' : 'Section 2 · Park guide'}/>

      {/* Audio compact */}
      <div style={{ padding: '0 16px 8px', flexShrink: 0 }}>
        <div style={{
          background: 'var(--listening-soft)', borderRadius: 10, padding: '8px 12px',
          display:'flex', alignItems:'center', gap: 10, color: 'var(--listening)',
        }}>
          <span>{Icon.play(14)}</span>
          <div style={{ flex: 1, height: 3, background: 'rgba(124,58,237,0.2)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ width: '42%', height: '100%', background: 'var(--listening)' }}/>
          </div>
          <div style={{ fontSize: 11, fontWeight: 700 }}>2:14 / 5:20</div>
        </div>
      </div>

      <div style={{ flex:1, overflow:'auto', padding: '0 16px 24px' }}>
        {/* Map (SVG placeholder) */}
        <div style={{ position:'relative', background:'#F3F4E8', borderRadius: 14, overflow:'hidden',
                      border:'1px solid var(--line)' }}>
          <svg viewBox="0 0 320 290" style={{ width:'100%', display:'block' }}>
            {/* terrain */}
            <rect x="0" y="0" width="320" height="290" fill="#F3F4E8"/>
            <path d="M0,200 Q80,170 160,190 Q240,210 320,190 L320,290 L0,290 Z" fill="#D4E4B8"/>
            <circle cx="260" cy="60" r="40" fill="#A8C878" opacity="0.5"/>
            <path d="M20,100 L300,100" stroke="#C8C89E" strokeWidth="3" strokeDasharray="4 4" fill="none"/>
            <path d="M160,30 L160,260" stroke="#C8C89E" strokeWidth="3" strokeDasharray="4 4" fill="none"/>
            {/* entrance arrow */}
            <g transform="translate(10, 240)">
              <rect x="0" y="0" width="52" height="22" rx="4" fill="#fff" stroke="#666"/>
              <text x="26" y="15" textAnchor="middle" fontSize="10" fill="#333" fontWeight="bold">Entrance</text>
            </g>
            {/* pins */}
            {spots.map(sp => {
              const k = assigns[sp.id];
              const focused = focusId === sp.id;
              return (
                <g key={sp.id} onClick={() => setFocusId(sp.id)} style={{ cursor:'pointer' }}>
                  <circle cx={sp.x} cy={sp.y} r={focused ? 16 : 13} fill={k ? '#7C3AED' : '#fff'}
                    stroke={focused ? '#7C3AED' : '#333'} strokeWidth={focused ? 2 : 2}/>
                  <text x={sp.x} y={sp.y + 4} textAnchor="middle" fontSize="11" fontWeight="700"
                        fill={k ? '#fff' : '#333'}>{k || sp.id}</text>
                </g>
              );
            })}
          </svg>
        </div>

        <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 8, textAlign: 'center' }}>
          {lang === 'ko' ? '지도의 숫자를 탭해서 A~F 중 하나를 선택하세요' : 'Tap a numbered spot, then pick A–F.'}
        </div>

        {/* Options */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 6, marginTop: 14 }}>
          {options.map(opt => {
            const used = Object.values(assigns).includes(opt.k);
            return (
              <button key={opt.k} disabled={!focusId || used}
                onClick={() => {
                  if (!focusId) return;
                  setAssigns(a => ({ ...a, [focusId]: opt.k }));
                  setFocusId(null);
                }}
                style={{
                  padding: '10px 12px', borderRadius: 10,
                  border: '1.5px solid var(--line)',
                  background: used ? 'var(--surface-3)' : 'var(--surface-2)',
                  color: used ? 'var(--ink-4)' : 'var(--ink)',
                  fontFamily:'inherit', fontSize: 12, fontWeight: 600,
                  cursor: used ? 'not-allowed' : 'pointer', textAlign:'left',
                  opacity: !focusId && !used ? 0.5 : 1,
                }}>
                <b style={{ color: used ? 'var(--ink-4)':'var(--listening)', marginRight: 6 }}>{opt.k}</b>
                {opt.label}
              </button>
            );
          })}
        </div>

        <button onClick={() => {
            const total = spots.length;
            const correct = spots.reduce((a, s) => a + (assigns[s.id] === s.a ? 1 : 0), 0);
            nav.push('Problem_Result', { section:'listening', correct, total });
          }}
          style={{
            width:'100%', padding: 13, border: 0, borderRadius: 12,
            background: 'var(--listening)', color:'#fff', fontFamily:'inherit',
            fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 16,
          }}>{t('submit')}</button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Generic Runner — handles 16 unimplemented R/L types
//   triad | mc4 | match | blank | short
// ════════════════════════════════════════════════
export function Screen_Problem_Runner({ section, typeId, generatedPack }) {
  const { t, lang } = useT();
  const nav = useNav();
  const ty = (QTYPES[section] || []).find(q => q.id === typeId);
  const data = generatedPack || RUNNER_SAMPLES[`${section}_${typeId}`];
  const [tab, setTab] = React.useState('passage');
  const [ans, setAns] = React.useState({});
  const color = section === 'reading' ? 'var(--reading)' : 'var(--listening)';

  if (!data) {
    return <Screen_Problem_Generic section={section} typeId={typeId}/>;
  }

  const setAnswer = (i, v) => setAns(a => ({ ...a, [i]: v }));

  const norm = s => String(s ?? '').toLowerCase().trim().replace(/[.,!?]+$/, '');
  const submit = () => {
    let correct = 0;
    data.items.forEach((it, i) => {
      const userAns = norm(ans[i]);
      const expected = norm(it.correct ?? it.opts?.[it.correct]);
      if (data.inputType === 'mc4') {
        if (parseInt(ans[i], 10) === it.correct) correct++;
      } else if (userAns && userAns === expected) correct++;
    });
    nav.push('Problem_Result', { section, correct, total: data.items.length });
  };

  const passage = data.passage || data.transcript;
  const answeredCount = Object.values(ans).filter(v => v !== undefined && v !== '').length;

  return (
    <div style={{ flex:1, overflow:'hidden', display:'flex', flexDirection:'column' }}>
      <ExamBar color={color} cur={answeredCount} total={data.items.length}
               time={(data.generated ? '✨ ' : '') + (lang === 'ko' ? ty?.ko : ty?.en)}
               onExit={() => nav.pop()}/>

      {/* Tab toggle */}
      <div style={{ display:'flex', borderBottom:'1px solid var(--line)', background:'var(--surface)' }}>
        {['passage','questions'].map(k => (
          <button key={k} onClick={() => setTab(k)} style={{
            flex:1, padding:'12px 0', border:0,
            background: tab === k ? 'var(--surface)' : 'var(--surface-2)',
            color: tab === k ? 'var(--ink)' : 'var(--ink-3)',
            fontFamily:'inherit', fontSize: 13, fontWeight: 700,
            borderBottom: tab === k ? '2px solid ' + color : '2px solid transparent',
            cursor:'pointer',
          }}>
            {k === 'passage'
              ? (section === 'listening' ? (lang === 'ko' ? '대본' : 'Transcript') : (lang === 'ko' ? '지문' : 'Passage'))
              : (lang === 'ko' ? '문제' : 'Questions')}
          </button>
        ))}
      </div>

      {/* Body */}
      <div style={{ flex:1, overflow:'auto', padding: '16px 20px 100px' }}>
        {tab === 'passage' ? (
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>{passage?.title}</div>
            {passage?.paras ? passage.paras.map(p => (
              <div key={p.id} style={{ fontSize: 13, lineHeight: 1.7, marginBottom: 14 }}>
                <b style={{ marginRight: 6 }}>{p.id}</b>{p.text}
              </div>
            )) : (
              <div style={{ fontSize: 13, lineHeight: 1.7, whiteSpace:'pre-wrap' }}>{passage?.text}</div>
            )}
          </div>
        ) : (
          <div>
            {data.note && (
              <div style={{ fontSize: 11, color:'var(--ink-3)', fontStyle:'italic', marginBottom: 12, padding: 8, background:'var(--surface-2)', borderRadius: 8 }}>
                {data.note}
              </div>
            )}
            {data.items.map((it, i) => (
              <div key={i} style={{ marginBottom: 18, paddingBottom: 14, borderBottom:'1px dashed var(--line)' }}>
                <div style={{ display:'flex', gap: 8, alignItems:'flex-start', marginBottom: 8 }}>
                  <div style={{ width: 22, height: 22, borderRadius: 11, background: color, color:'#fff',
                                display:'flex', alignItems:'center', justifyContent:'center',
                                fontSize: 11, fontWeight: 800, flexShrink: 0 }}>{it.n}</div>
                  <div style={{ fontSize: 13, lineHeight: 1.5, fontWeight: 600 }}>
                    {it.stmt || it.q || it.prompt}
                  </div>
                </div>

                {data.inputType === 'triad' && (
                  <div style={{ display:'flex', gap: 6, marginLeft: 30 }}>
                    {data.triad.map(opt => (
                      <button key={opt} onClick={() => setAnswer(i, opt)} style={{
                        flex:1, padding: '8px 6px', borderRadius: 8,
                        border: '1.5px solid ' + (ans[i] === opt ? color : 'var(--line)'),
                        background: ans[i] === opt ? color : 'var(--surface)',
                        color: ans[i] === opt ? '#fff' : 'var(--ink)',
                        fontFamily:'inherit', fontSize: 11, fontWeight: 700, cursor:'pointer',
                      }}>{opt}</button>
                    ))}
                  </div>
                )}

                {data.inputType === 'mc4' && (
                  <div style={{ display:'flex', flexDirection:'column', gap: 6, marginLeft: 30 }}>
                    {it.opts.map((o, oi) => (
                      <button key={oi} onClick={() => setAnswer(i, oi)} style={{
                        textAlign:'left', padding: '10px 12px', borderRadius: 10,
                        border: '1.5px solid ' + (ans[i] === oi ? color : 'var(--line)'),
                        background: ans[i] === oi ? 'var(--surface-2)' : 'var(--surface)',
                        color:'var(--ink)', fontFamily:'inherit', fontSize: 12, cursor:'pointer',
                      }}>
                        <b style={{ marginRight: 8, color }}>{String.fromCharCode(65+oi)}.</b>{o}
                      </button>
                    ))}
                  </div>
                )}

                {data.inputType === 'match' && (
                  <select value={ans[i] || ''} onChange={e => setAnswer(i, e.target.value)} style={{
                    marginLeft: 30, padding: '8px 10px', borderRadius: 8,
                    border: '1.5px solid var(--line)', background:'var(--surface)',
                    color:'var(--ink)', fontFamily:'inherit', fontSize: 12, minWidth: 180,
                  }}>
                    <option value="">{lang === 'ko' ? '선택…' : 'Select…'}</option>
                    {data.opts.map((o, oi) => (
                      <option key={oi} value={o.split('.')[0].trim()}>{o}</option>
                    ))}
                  </select>
                )}

                {data.inputType === 'blank' && (
                  <input value={ans[i] || ''} onChange={e => setAnswer(i, e.target.value)}
                    placeholder={lang === 'ko' ? '답 입력' : 'Your answer'}
                    style={{
                      marginLeft: 30, width: 'calc(100% - 30px)', padding: '8px 10px', borderRadius: 8,
                      border: '1.5px solid var(--line)', background:'var(--surface)',
                      color:'var(--ink)', fontFamily:'inherit', fontSize: 13,
                    }}/>
                )}

                {data.inputType === 'short' && (
                  <textarea value={ans[i] || ''} onChange={e => setAnswer(i, e.target.value)}
                    placeholder={lang === 'ko' ? '답 입력' : 'Your answer'}
                    rows={2}
                    style={{
                      marginLeft: 30, width: 'calc(100% - 30px)', padding: 10, borderRadius: 8,
                      border: '1.5px solid var(--line)', background:'var(--surface)',
                      color:'var(--ink)', fontFamily:'inherit', fontSize: 13, resize:'vertical',
                    }}/>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom submit */}
      <div style={{ padding:'12px 20px', borderTop:'1px solid var(--line)', background:'var(--surface)' }}>
        <button onClick={submit} style={{
          width:'100%', padding: 13, border: 0, borderRadius: 12,
          background: color, color:'#fff', fontFamily:'inherit',
          fontSize: 14, fontWeight: 700, cursor:'pointer',
        }}>{t('submit')}</button>
      </div>
    </div>
  );
}


