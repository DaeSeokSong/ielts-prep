import React from 'react';
import { useT } from '../lib/i18n.jsx';
import { useNav, AppHeader, AppScreen } from '../components/shell.jsx';
import { Icon, SecBadge } from '../components/common.jsx';
import {
  USER, QTYPES, ROLEPLAYS, VOCAB_CATS, VOCAB_SAMPLE, MOCK_SETS, CAMBRIDGE,
  SAMPLE_PASSAGE, SAMPLE_TFNG, RUNNER_PASSAGE_R, RUNNER_TRANSCRIPT_L, RUNNER_SAMPLES
} from '../data/content.js';
import { useProgress, recordSession, estimateBand, predictedOverall } from '../lib/progress.jsx';

// app/screen_speaking.jsx — 스피킹 탭 (AI 인터뷰 + 롤플레이 10 + 프리토킹 + 발음)

export function Screen_Tab_speaking() {
  const { t, lang } = useT();
  const nav = useNav();

  return (
    <div style={{ flex:1, overflow:'auto', paddingBottom: 20 }}>
      <div style={{ padding: '16px 20px 8px' }}>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing:'-0.6px' }}>{t('speak_t')}</div>
        <div style={{ fontSize: 12, color:'var(--ink-3)', marginTop: 2 }}>{t('speak_s')}</div>
      </div>

      {/* Daily challenge - hero */}
      <div style={{ padding: '6px 16px 0' }}>
        <div style={{
          background:'linear-gradient(135deg, var(--speaking-1) 0%, var(--speaking-3) 60%, var(--speaking-2) 100%)',
          borderRadius: 16, padding: 16, color:'#fff', position:'relative', overflow:'hidden',
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.9, letterSpacing: 1,
                        textTransform:'uppercase' }}>{t('daily_chall')}</div>
          <div style={{ fontSize: 18, fontWeight: 800, marginTop: 4, letterSpacing: '-0.3px' }}>
            "{lang === 'ko'
              ? '오늘 점심에 뭘 먹었어요? 자세히 설명해주세요.'
              : 'What did you have for lunch today? Describe in detail.'}"
          </div>
          <div style={{ fontSize: 11, opacity: 0.9, marginTop: 4 }}>
            {lang === 'ko' ? '2분 · 즉석 답변' : '2 min · instant recording'}
          </div>
          <button onClick={() => nav.push('Speaking_Session', { type: 'daily' })} style={{
            width:'100%', padding: 11, background:'#fff', color: 'var(--speaking-2)',
            border: 0, borderRadius: 10, fontFamily:'inherit',
            fontSize: 14, fontWeight: 700, cursor:'pointer', marginTop: 12,
            display:'flex', alignItems:'center', justifyContent:'center', gap: 6,
          }}>
            {Icon.mic(16)} {lang === 'ko' ? '녹음 시작' : 'Start recording'}
          </button>
        </div>
      </div>

      {/* Main modes - 4 cards */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700, marginBottom: 10,
                      textTransform:'uppercase', letterSpacing: 1 }}>
          {lang === 'ko' ? '연습 모드' : 'Practice Modes'}
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 8 }}>
          <ModeCard icon="🎓" title={t('ai_exam')}
            note={lang === 'ko' ? 'Part 1+2+3 · 14분' : 'Part 1+2+3 · 14 min'}
            bg='linear-gradient(135deg, #7C3AED, #A855F7)'
            onClick={() => nav.push('Speaking_Session', { type:'exam' })}/>
          <ModeCard icon="📝" title={t('cue')}
            note={lang === 'ko' ? 'Part 2 · 3분' : 'Part 2 · 3 min'}
            bg='linear-gradient(135deg, #FF6B35, #F59E0B)'
            onClick={() => nav.push('Speaking_Session', { type:'cue' })}/>
          <ModeCard icon="🎭" title={t('roleplay')}
            note={lang === 'ko' ? '10개 시나리오' : '10 scenarios'}
            bg='linear-gradient(135deg, #D946A8, #EC4899)'
            onClick={() => nav.push('Roleplay_List')}/>
          <ModeCard icon="🔊" title={t('pronounce')}
            note={lang === 'ko' ? '단어별 피드백' : 'Word-level feedback'}
            bg='linear-gradient(135deg, #10B981, #059669)'
            onClick={() => nav.push('Speaking_Session', { type:'pron' })}/>
        </div>
      </div>

      {/* Weekly progress */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ background:'var(--surface-2)', borderRadius: 14, padding: 14 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color:'var(--ink-2)' }}>
              {lang === 'ko' ? '이번 주 스피킹' : 'This week'}
            </div>
            <div style={{ fontSize: 11, color:'var(--ink-3)' }}>
              {lang === 'ko' ? '7일 중 4일' : '4 of 7 days'}
            </div>
          </div>
          <div style={{ display:'flex', gap: 4 }}>
            {['M','T','W','T','F','S','S'].map((d, i) => (
              <div key={i} style={{ flex: 1 }}>
                <div style={{
                  height: 40, borderRadius: 6,
                  background: i < 4 ? 'var(--speaking-2)' : 'var(--surface-3)',
                }}/>
                <div style={{ textAlign:'center', fontSize: 10, color:'var(--ink-3)',
                              marginTop: 4, fontWeight: 600 }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Speaking band trend */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline',
                      background:'var(--surface-2)', padding: 14, borderRadius: 14 }}>
          <div>
            <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 600, textTransform:'uppercase', letterSpacing: 0.8 }}>
              {lang === 'ko' ? '예상 스피킹 밴드' : 'Speaking band'}
            </div>
            <div style={{ display:'flex', alignItems:'baseline', gap: 6, marginTop: 2 }}>
              <div style={{ fontSize: 28, fontWeight: 800, letterSpacing:'-1px', color:'var(--speaking-2)' }}>6.0</div>
              <div style={{ fontSize: 11, color:'var(--success)' }}>+0.5 {lang==='ko'?'이번 달':'this month'}</div>
            </div>
          </div>
          <svg width="80" height="40" viewBox="0 0 80 40">
            <polyline points="0,30 13,28 26,24 39,22 52,18 65,14 80,10"
              fill="none" stroke="var(--speaking-2)" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
      </div>
    </div>
  );
}

function ModeCard({ icon, title, note, bg, onClick }) {
  return (
    <button onClick={onClick} style={{
      background: bg, color:'#fff', border: 0, borderRadius: 14, padding: 14,
      textAlign:'left', cursor:'pointer', fontFamily:'inherit',
      display:'flex', flexDirection:'column', gap: 8, minHeight: 108,
      justifyContent:'space-between',
    }}>
      <div style={{ fontSize: 22 }}>{icon}</div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.25 }}>{title}</div>
        <div style={{ fontSize: 10, opacity: 0.9, marginTop: 2 }}>{note}</div>
      </div>
    </button>
  );
}

// ════════════════════════════════════════════════
// Roleplay list (10 scenarios)
// ════════════════════════════════════════════════
export function Screen_Roleplay_List() {
  const { t, lang } = useT();
  const nav = useNav();

  return (
    <div style={{ flex: 1, overflow:'auto' }}>
      <AppHeader title={t('roleplay')} color="var(--speaking-3)"
        subtitle={lang === 'ko' ? '10개 시나리오 · 40+ 세부 상황' : '10 scenarios · 40+ situations'}/>
      <div style={{ padding: '0 16px 24px' }}>
        {ROLEPLAYS.map(rp => (
          <button key={rp.id} onClick={() => nav.push('Roleplay_Detail', { rpId: rp.id })}
            style={{
              width:'100%', background:'var(--surface-2)', border: '1px solid var(--line)',
              borderRadius: 12, padding: 12, marginBottom: 8, cursor:'pointer',
              display:'flex', alignItems:'center', gap: 12, fontFamily:'inherit',
              color:'var(--ink)', textAlign:'left',
            }}>
            <div style={{
              width: 48, height: 48, borderRadius: 12,
              background:'var(--speaking-soft)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize: 24, flexShrink: 0,
            }}>{rp.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{lang === 'ko' ? rp.ko : rp.en}</div>
              <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>
                {rp.subs.length} {lang === 'ko' ? '상황' : 'situations'}
              </div>
            </div>
            <div style={{
              fontSize: 10, fontWeight: 700, padding:'3px 7px', borderRadius: 999,
              background:'var(--listening-soft)', color:'var(--listening)',
            }}>{rp.level}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Roleplay Detail (choose sub-situation)
// ════════════════════════════════════════════════
export function Screen_Roleplay_Detail({ rpId }) {
  const { t, lang } = useT();
  const nav = useNav();
  const rp = ROLEPLAYS.find(r => r.id === rpId);

  return (
    <div style={{ flex:1, overflow:'auto' }}>
      <AppHeader title={lang === 'ko' ? rp?.ko : rp?.en} color="var(--speaking-3)"/>
      <div style={{ padding: '0 16px 24px' }}>
        {/* Hero */}
        <div style={{
          background:'var(--speaking-soft)', borderRadius: 14, padding: 16,
          textAlign:'center', marginBottom: 14,
        }}>
          <div style={{ fontSize: 48, marginBottom: 4 }}>{rp?.emoji}</div>
          <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 600, textTransform:'uppercase', letterSpacing: 1 }}>
            {lang === 'ko' ? '레벨' : 'Level'}
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color:'var(--speaking-2)' }}>{rp?.level}</div>
        </div>

        <div style={{ fontSize: 12, color:'var(--ink-3)', fontWeight: 700, marginBottom: 8,
                      textTransform:'uppercase', letterSpacing: 1 }}>
          {lang === 'ko' ? '상황 선택' : 'Choose situation'}
        </div>

        {rp?.subs.map((s, i) => (
          <div key={i} style={{
            display:'flex', alignItems:'stretch',
            background:'var(--surface-2)', border:'1px solid var(--line)',
            borderRadius: 10, marginBottom: 6, overflow:'hidden',
          }}>
            <button onClick={() => nav.push('Speaking_Session', { type:'roleplay', scenarioId: rpId, subIdx: i })}
              title={lang === 'ko' ? '음성 연습' : 'Voice practice'}
              style={{
                flex: 1, background:'transparent', border: 0,
                padding: 12, cursor:'pointer',
                display:'flex', alignItems:'center', gap: 10, fontFamily:'inherit',
                color:'var(--ink)', textAlign:'left',
              }}>
              <div style={{
                width: 24, height: 24, borderRadius: 12,
                background:'var(--speaking-2)', color:'#fff',
                fontSize: 11, fontWeight: 800, textAlign:'center', lineHeight: '24px',
              }}>{i + 1}</div>
              <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{s}</div>
              <span style={{ fontSize: 11, color:'var(--ink-3)' }}>🎤</span>
            </button>
            <button onClick={() => nav.push('Roleplay_Chat', { rpId, subIdx: i })}
              title={lang === 'ko' ? '채팅 연습' : 'Text chat'}
              style={{
                border: 0, borderLeft:'1px solid var(--line)',
                background:'transparent', cursor:'pointer',
                padding:'0 14px', fontSize: 16,
              }}>
              💬
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// Speaking Session (live recording UI)
// ════════════════════════════════════════════════
export function Screen_Speaking_Session({ type, scenarioId, subIdx }) {
  const { t, lang } = useT();
  const nav = useNav();
  const [recording, setRecording] = React.useState(false);
  const [sec, setSec] = React.useState(0);
  const [stage, setStage] = React.useState('ready'); // ready|recording|analyzing|done|error
  const [transcript, setTranscript] = React.useState('');
  const [scores, setScores] = React.useState(null);
  const [stats, setStats] = React.useState(null);
  const [errMsg, setErrMsg] = React.useState(null);
  const recorderRef = React.useRef(null);
  const chunksRef = React.useRef([]);

  React.useEffect(() => {
    if (recording) {
      const iv = setInterval(() => setSec(s => s + 1), 1000);
      return () => clearInterval(iv);
    }
  }, [recording]);

  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');

  // Prompt varies by type
  const rp = ROLEPLAYS.find(r => r.id === scenarioId);
  const promptKo = {
    daily: '오늘 점심에 뭘 먹었어요? 자세히 설명해주세요.',
    exam: 'Part 1 · 자기 소개를 해주세요. 어디 살고, 무엇을 공부하나요?',
    cue: '기억에 남는 여행에 대해 말해주세요.\n- 어디였는지\n- 누구와 갔는지\n- 왜 기억에 남는지',
    pron: '다음 문장을 천천히 읽어주세요:\n"Sustainable development requires balancing environmental concerns with economic growth."',
    roleplay: rp ? `${rp.ko} · ${rp.subs[subIdx] || rp.subs[0]}` : '',
  }[type] || '';
  const promptEn = {
    daily: 'What did you have for lunch today? Describe in detail.',
    exam: 'Part 1 · Tell me about yourself. Where do you live, what do you study?',
    cue: "Describe a memorable trip.\n- Where you went\n- Who you went with\n- Why it's memorable",
    pron: 'Read the sentence slowly:\n"Sustainable development requires balancing environmental concerns with economic growth."',
    roleplay: rp ? `${rp.en} · ${rp.subs[subIdx] || rp.subs[0]}` : '',
  }[type] || '';

  const onStart = async () => {
    setErrMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus' : 'audio/webm';
      const rec = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];
      rec.ondataavailable = e => { if (e.data && e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => stream.getTracks().forEach(tr => tr.stop());
      rec.start();
      recorderRef.current = rec;
      setRecording(true);
      setSec(0);
      setStage('recording');
    } catch (e) {
      setErrMsg(lang === 'ko' ? '마이크 접근 실패: ' + e.message : 'Microphone access failed: ' + e.message);
      setStage('error');
    }
  };

  const onStop = async () => {
    const rec = recorderRef.current;
    if (!rec) { setStage('done'); return; }
    setRecording(false);
    setStage('analyzing');

    await new Promise(resolve => {
      rec.addEventListener('stop', resolve, { once: true });
      rec.stop();
    });
    const blob = new Blob(chunksRef.current, { type: rec.mimeType });
    chunksRef.current = [];

    try {
      const { run } = await import('../lib/inference/inferenceQueue.js');
      const whisper = await import('../lib/inference/whisperAdapter.js');

      const tr = await run('whisper', () => whisper.transcribe(blob, { language: 'english' }));
      setTranscript(tr.text);
      const wpm = whisper.wpm(tr);
      const fillers = whisper.fillerCount(tr.text);
      setStats({ wpm, fillers, durationSec: Math.round(tr.audioLengthSec), rtf: tr.rtf?.toFixed(2) });

      const promptForRubric = (lang === 'ko' ? promptEn : promptEn);
      const gemma = await import('../lib/inference/gemmaAdapter.js');
      const rubric = await run('gemma', () => gemma.speakingRubric(promptForRubric, tr.text));
      setScores(rubric);
      setStage('done');
    } catch (e) {
      console.warn('Speaking analysis failed:', e);
      // Still show transcript if we got one
      setStage('done');
      setErrMsg(lang === 'ko' ? '온디바이스 분석 일부 실패: ' + e.message : 'Partial analysis failure: ' + e.message);
    }
  };

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
      <AppHeader title={lang === 'ko' ? {
        daily: '데일리 챌린지', exam:'AI 모의 인터뷰', cue:'Cue Card 연습',
        pron:'발음 연습', roleplay:'롤플레이',
      }[type] : {
        daily:'Daily Challenge', exam:'AI Mock Interview', cue:'Cue Card',
        pron:'Pronunciation', roleplay:'Roleplay',
      }[type]} color="var(--speaking-2)"/>

      <div style={{ flex: 1, padding: '0 16px', display: 'flex', flexDirection: 'column' }}>
        {/* Prompt */}
        <div style={{
          background: 'var(--speaking-soft)', borderRadius: 14, padding: 16,
          marginBottom: 14,
        }}>
          <div style={{ fontSize: 11, color:'var(--speaking-2)', fontWeight: 700,
                        textTransform:'uppercase', letterSpacing: 1, marginBottom: 6 }}>
            {type === 'roleplay' ? (lang === 'ko' ? '상황' : 'Scenario')
              : (lang === 'ko' ? '질문' : 'Prompt')}
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.55, color:'var(--ink)',
                        whiteSpace:'pre-line' }}>
            {lang === 'ko' ? promptKo : promptEn}
          </div>
        </div>

        {/* Waveform / visualizer */}
        <div style={{
          flex: 1, background: 'var(--surface-2)', borderRadius: 14,
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
          padding: 20, minHeight: 200,
        }}>
          {stage === 'ready' && (
            <>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🎤</div>
              <div style={{ fontSize: 13, color:'var(--ink-3)', textAlign:'center', lineHeight: 1.5, maxWidth: 220 }}>
                {lang === 'ko' ? '준비되면 버튼을 탭해서 녹음을 시작하세요' : 'Tap the button when ready to record'}
              </div>
            </>
          )}
          {stage === 'recording' && (
            <>
              {/* Animated bars */}
              <div style={{ display:'flex', gap: 3, alignItems:'end', height: 80, marginBottom: 14 }}>
                {[0.4,0.7,0.9,0.5,0.8,0.6,0.4,0.85,0.55,0.75,0.45,0.9,0.3,0.7].map((h, i) => (
                  <div key={i} style={{
                    width: 6, background:'var(--speaking-2)', borderRadius: 3,
                    height: (h * 80) + 'px',
                    animation: `pulse ${0.4 + (i%3) * 0.15}s infinite alternate`,
                  }}/>
                ))}
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color:'var(--speaking-2)', letterSpacing:'-0.5px' }}>
                {mm}:{ss}
              </div>
              <div style={{ fontSize: 11, color:'var(--error)', marginTop: 4, fontWeight: 700, display:'flex', alignItems:'center', gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: 3, background:'var(--error)' }}/>
                REC
              </div>
            </>
          )}
          {stage === 'analyzing' && (
            <>
              <div style={{ fontSize: 40, marginBottom: 12 }}>✨</div>
              <div style={{ fontSize: 14, fontWeight: 700, color:'var(--ink)', marginBottom: 4 }}>
                {lang === 'ko' ? 'AI 분석 중...' : 'AI analyzing...'}
              </div>
              <div style={{ fontSize: 11, color:'var(--ink-3)' }}>
                {lang === 'ko' ? '발음·유창성·문법 평가' : 'Pronunciation · fluency · grammar'}
              </div>
            </>
          )}
          {stage === 'done' && (
            <SpeakingFeedback transcript={transcript} scores={scores} stats={stats} errMsg={errMsg}/>
          )}
          {stage === 'error' && (
            <div style={{ textAlign:'center', padding: 16 }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>⚠</div>
              <div style={{ fontSize: 12, color:'var(--error)', lineHeight: 1.5 }}>{errMsg}</div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div style={{ padding: '16px 0', display:'flex', gap: 10 }}>
          {stage === 'ready' && (
            <button onClick={onStart} style={{
              flex: 1, padding: 14, border: 0, borderRadius: 12,
              background:'var(--speaking)', color:'#fff', fontFamily:'inherit',
              fontSize: 14, fontWeight: 700, cursor:'pointer',
              display:'flex', alignItems:'center', justifyContent:'center', gap: 8,
            }}>
              {Icon.mic(18)} {lang === 'ko' ? '녹음 시작' : 'Start recording'}
            </button>
          )}
          {stage === 'recording' && (
            <button onClick={onStop} style={{
              flex: 1, padding: 14, border: 0, borderRadius: 12,
              background:'var(--error)', color:'#fff', fontFamily:'inherit',
              fontSize: 14, fontWeight: 700, cursor:'pointer',
            }}>
              ⏹ {lang === 'ko' ? '녹음 정지' : 'Stop'}
            </button>
          )}
          {stage === 'done' && (
            <>
              <button onClick={() => { setStage('ready'); setSec(0); }} style={{
                flex: 1, padding: 14, border: '1px solid var(--line)', borderRadius: 12,
                background:'var(--surface)', color:'var(--ink)', fontFamily:'inherit',
                fontSize: 14, fontWeight: 700, cursor:'pointer',
              }}>{lang === 'ko' ? '다시' : 'Retry'}</button>
              <button onClick={() => nav.pop()} style={{
                flex: 1, padding: 14, border: 0, borderRadius: 12,
                background:'var(--ink)', color:'var(--bg)', fontFamily:'inherit',
                fontSize: 14, fontWeight: 700, cursor:'pointer',
              }}>{lang === 'ko' ? '완료' : 'Done'}</button>
            </>
          )}
        </div>
      </div>

      <style>{`@keyframes pulse { to { transform: scaleY(0.4); } }`}</style>
    </div>
  );
}

function SpeakingFeedback({ transcript, scores, stats, errMsg }) {
  const { lang } = useT();
  const criteria = [
    { k: lang === 'ko' ? '유창성' : 'Fluency',       s: scores?.FC },
    { k: lang === 'ko' ? '어휘' : 'Lexical',         s: scores?.LR },
    { k: lang === 'ko' ? '문법' : 'Grammar',         s: scores?.GR },
    { k: lang === 'ko' ? '발음' : 'Pronunciation',   s: scores?.PR },
  ];
  const validScores = criteria.map(c => c.s).filter(s => s != null);
  const avg = validScores.length
    ? (validScores.reduce((a, b) => a + b, 0) / validScores.length).toFixed(1)
    : '—';

  return (
    <div style={{ width:'100%' }}>
      {transcript && (
        <div style={{
          background:'var(--surface)', borderRadius: 8, padding: 10,
          marginBottom: 12, fontSize: 11, lineHeight: 1.5,
          color:'var(--ink-2)', maxHeight: 80, overflow: 'auto',
        }}>
          <b style={{ color:'var(--speaking-2)' }}>📝 </b>{transcript}
        </div>
      )}
      <div style={{ textAlign:'center', marginBottom: 12 }}>
        <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 700,
                      textTransform:'uppercase', letterSpacing: 1 }}>
          {lang === 'ko' ? '예상 밴드' : 'Estimated Band'}
        </div>
        <div style={{ fontSize: 42, fontWeight: 900, color:'var(--speaking-2)',
                      letterSpacing:'-1.5px', lineHeight: 1 }}>
          {avg}
        </div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 6 }}>
        {criteria.map(c => (
          <div key={c.k} style={{ background:'var(--surface)', padding: 8, borderRadius: 8 }}>
            <div style={{ fontSize: 10, color:'var(--ink-3)', fontWeight: 600 }}>{c.k}</div>
            <div style={{ fontSize: 16, fontWeight: 800, color:'var(--speaking-2)' }}>
              {c.s != null ? c.s : '—'}
            </div>
          </div>
        ))}
      </div>
      {stats && (
        <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 8, lineHeight: 1.5 }}>
          💡 WPM {stats.wpm} · {lang === 'ko' ? '필러' : 'fillers'} {stats.fillers}회 · {stats.durationSec}s
          {stats.rtf && ` · RTF ${stats.rtf}x`}
        </div>
      )}
      {scores?.feedback_ko && (
        <div style={{ fontSize: 11, color:'var(--ink-2)', marginTop: 8, lineHeight: 1.5,
                      background:'var(--speaking-soft)', padding: 8, borderRadius: 8 }}>
          {scores.feedback_ko}
        </div>
      )}
      {errMsg && (
        <div style={{ fontSize: 10, color:'var(--error)', marginTop: 6 }}>{errMsg}</div>
      )}
    </div>
  );
}


// ════════════════════════════════════════════════
// Roleplay_Chat — text chat with Gemma streaming
// ════════════════════════════════════════════════
export function Screen_Roleplay_Chat({ rpId, subIdx }) {
  const { lang } = useT();
  const nav = useNav();
  const rp = ROLEPLAYS.find(r => r.id === rpId);
  const sub = rp?.subs[subIdx ?? 0] || '';
  const scenarioName = rp ? `${rp.en} / ${sub}` : 'Casual chat';

  const [history, setHistory] = React.useState([]);
  const [input, setInput] = React.useState('');
  const [streaming, setStreaming] = React.useState(false);
  const [streamBuf, setStreamBuf] = React.useState('');
  const scrollRef = React.useRef(null);

  React.useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [history, streamBuf]);

  const send = async () => {
    const userMsg = input.trim();
    if (!userMsg || streaming) return;
    setInput('');
    const newHistory = [...history, { role: 'user', text: userMsg }];
    setHistory(newHistory);
    setStreaming(true);
    setStreamBuf('');
    let buf = '';
    try {
      const { run } = await import('../lib/inference/inferenceQueue.js');
      const gemma = await import('../lib/inference/gemmaAdapter.js');
      await run('gemma', async () => {
        const iter = gemma.roleplayStream(scenarioName, newHistory, userMsg);
        for await (const tok of iter) {
          buf += tok;
          setStreamBuf(buf);
        }
      });
      setHistory(h => [...h, { role: 'assistant', text: buf }]);
    } catch (e) {
      setHistory(h => [...h, { role: 'assistant', text:
        lang === 'ko' ? '온디바이스 모델이 응답하지 못했어요. 모델이 다운로드되었는지 확인해주세요.'
                      : 'On-device model could not respond. Check that models are downloaded.' }]);
    } finally {
      setStreaming(false);
      setStreamBuf('');
    }
  };

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
      <AppHeader title={`💬 ${rp ? (lang === 'ko' ? rp.ko : rp.en) : 'Chat'}`}
                 subtitle={sub} color="var(--speaking-3)"/>

      <div ref={scrollRef} style={{ flex:1, overflow:'auto', padding:'8px 16px 16px' }}>
        {history.length === 0 && (
          <div style={{ textAlign:'center', padding:'30px 10px', color:'var(--ink-3)', fontSize: 12, lineHeight: 1.6 }}>
            {lang === 'ko'
              ? `${rp?.ko ?? ''} · ${sub} 상황으로 시작해요. 영어로 말 걸어보세요!`
              : `Start the ${rp?.en ?? ''} · ${sub} scenario. Send an English message!`}
          </div>
        )}
        {history.map((m, i) => (
          <div key={i} style={{
            display:'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
            marginBottom: 8,
          }}>
            <div style={{
              maxWidth: '80%', padding: '8px 12px', borderRadius: 12,
              background: m.role === 'user' ? 'var(--speaking-2)' : 'var(--surface-2)',
              color: m.role === 'user' ? '#fff' : 'var(--ink)',
              fontSize: 13, lineHeight: 1.5, whiteSpace:'pre-wrap',
            }}>{m.text}</div>
          </div>
        ))}
        {streaming && streamBuf && (
          <div style={{ display:'flex', justifyContent:'flex-start', marginBottom: 8 }}>
            <div style={{
              maxWidth: '80%', padding: '8px 12px', borderRadius: 12,
              background:'var(--surface-2)', color:'var(--ink)',
              fontSize: 13, lineHeight: 1.5, whiteSpace:'pre-wrap',
              border: '1px dashed var(--speaking-2)',
            }}>{streamBuf}<span style={{ opacity:0.5 }}>▍</span></div>
          </div>
        )}
        {streaming && !streamBuf && (
          <div style={{ fontSize: 11, color:'var(--ink-3)', padding: '8px 4px' }}>
            {lang === 'ko' ? 'AI 응답 중…' : 'AI replying…'}
          </div>
        )}
      </div>

      <div style={{ padding:'10px 14px', borderTop:'1px solid var(--line)', background:'var(--surface)',
                    display:'flex', gap: 8 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder={lang === 'ko' ? '영어로 말해보세요…' : 'Type in English…'}
          disabled={streaming}
          style={{
            flex:1, padding: '10px 12px', borderRadius: 999,
            border: '1px solid var(--line)', background:'var(--surface-2)',
            color:'var(--ink)', fontFamily:'inherit', fontSize: 13, outline: 'none',
          }}/>
        <button onClick={send} disabled={!input.trim() || streaming}
          style={{
            padding: '10px 16px', borderRadius: 999, border: 0,
            background: !input.trim() || streaming ? 'var(--surface-3)' : 'var(--speaking-2)',
            color:'#fff', fontFamily:'inherit', fontSize: 13, fontWeight: 700,
            cursor: !input.trim() || streaming ? 'not-allowed' : 'pointer',
          }}>
          {lang === 'ko' ? '전송' : 'Send'}
        </button>
      </div>
    </div>
  );
}
