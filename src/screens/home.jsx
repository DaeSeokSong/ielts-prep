import React from 'react';
import { useT } from '../lib/i18n.jsx';
import { useNav, AppHeader, AppScreen } from '../components/shell.jsx';
import { Icon, SecBadge } from '../components/common.jsx';
import {
  USER, QTYPES, ROLEPLAYS, VOCAB_CATS, VOCAB_SAMPLE, MOCK_SETS, CAMBRIDGE,
  SAMPLE_PASSAGE, SAMPLE_TFNG, RUNNER_PASSAGE_R, RUNNER_TRANSCRIPT_L, RUNNER_SAMPLES
} from '../data/content.js';
import { useProgress, recordSession, estimateBand, predictedOverall } from '../lib/progress.jsx';

// app/screen_home.jsx — 홈 탭 루트
// Today's task card (Duolingo style) + stats + quick-review cards

export function Screen_Tab_home() {
  const { t, lang } = useT();
  const nav = useNav();
  const prog = useProgress();
  const u = {
    ...USER,
    streak: prog.streak || USER.streak,
    doneToday: prog.doneToday || 0,
    predicted: {
      ...USER.predicted,
      ...Object.fromEntries(
        ['reading','listening','writing','speaking']
          .map(s => [s, estimateBand(s, prog) ?? USER.predicted[s]])
      ),
    },
  };
  const overallPred = predictedOverall(prog) ?? 6.5;

  // Greeting (AM/PM)
  const now = new Date();
  const hr = now.getHours();
  const greet = hr < 12 ? t('greeting_m') : t('greeting_a');

  // Today's task: derived from weakness
  const focusSec = u.weaknesses[0] || 'reading';
  const secColor = {
    reading:'var(--reading)', listening:'var(--listening)',
    writing:'var(--writing)', speaking:'var(--speaking-2)'
  }[focusSec];
  const secName = { reading: t('reading'), listening: t('listening'), writing: t('writing'), speaking: t('speaking') }[focusSec];

  // Circular progress
  const progress = Math.min(1, u.doneToday / u.dailyGoal);

  return (
    <div style={{ flex:1, overflow:'auto', paddingBottom: 20 }}>
      {/* Top row: greeting + streak */}
      <div style={{ padding: '16px 20px 8px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <div style={{ fontSize: 13, color:'var(--ink-3)', fontWeight: 500 }}>
            {greet}<span style={{ color:'var(--ink)', fontWeight: 700 }}>{u.name}</span>
          </div>
          <div style={{ fontSize: 11, color:'var(--ink-4)', marginTop: 2 }}>
            {lang === 'ko' ? '오늘도 힘내요 💪' : "Let's keep going 💪"}
          </div>
        </div>
        <div style={{
          display:'flex', alignItems:'center', gap: 5,
          background: 'var(--warn-soft)', color: '#D97706',
          padding: '6px 10px', borderRadius: 999, fontWeight: 700, fontSize: 13,
        }}>
          <span style={{ color:'#EA580C' }}>{Icon.flame(14)}</span>
          {u.streak} <span style={{ fontSize: 10, fontWeight: 500, opacity: 0.8 }}>{t('streak')}</span>
        </div>
      </div>

      {/* Today's Task - hero card */}
      <div style={{ padding: '6px 16px 0' }}>
        <div style={{
          background: `linear-gradient(135deg, ${secColor} 0%, #7C3AED 100%)`,
          borderRadius: 18, padding: 18, color: '#fff', position:'relative', overflow:'hidden',
          boxShadow: '0 8px 20px rgba(124, 58, 237, 0.25)',
        }}>
          <div style={{ position:'absolute', top: -20, right: -20, width: 120, height: 120,
                        borderRadius: '50%', background: 'rgba(255,255,255,0.15)' }}/>
          <div style={{ position:'absolute', top: 30, right: 30, width: 60, height: 60,
                        borderRadius: '50%', background: 'rgba(255,255,255,0.12)' }}/>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform:'uppercase', letterSpacing: 1.2, opacity: 0.85, position:'relative' }}>
            {t('todays_task')}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4, letterSpacing: '-0.5px', position:'relative' }}>
            {lang === 'ko' ? `${secName} · 약점 집중` : `${secName} · Weak-area focus`}
          </div>
          <div style={{ fontSize: 13, marginTop: 2, opacity: 0.9, position:'relative' }}>
            {lang === 'ko'
              ? `${u.doneToday}/${u.dailyGoal}분 · 약점 보강`
              : `${u.doneToday}/${u.dailyGoal} min · weak-area focus`}
          </div>

          {/* Progress bar */}
          <div style={{ height: 6, background:'rgba(255,255,255,0.25)', borderRadius: 3,
                        marginTop: 14, position:'relative', overflow:'hidden' }}>
            <div style={{ position:'absolute', inset: 0, width: (progress*100)+'%',
                          background:'#fff', borderRadius: 3 }}/>
          </div>

          <button onClick={() => {
              nav.push('Practice_Section', { section: focusSec, filter: 'today' });
            }}
            style={{
              marginTop: 14, width: '100%', padding: '11px',
              background: '#fff', color: '#7C3AED', border: 0, borderRadius: 12,
              fontSize: 15, fontWeight: 700, cursor: 'pointer', position:'relative',
              display:'flex', alignItems:'center', justifyContent:'center', gap: 6,
            }}>
            {t('continue_l')} {Icon.chev('right', 16)}
          </button>
        </div>
      </div>

      {/* Predicted score card (small) */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{
          background: 'var(--surface-2)', borderRadius: 14, padding: 14,
        }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems: 'baseline' }}>
            <div>
              <div style={{ fontSize: 11, color:'var(--ink-3)', fontWeight: 600, textTransform:'uppercase', letterSpacing: 0.8 }}>
                {t('predicted')} · {t('overall')}
              </div>
              <div style={{ display:'flex', alignItems:'baseline', gap: 6, marginTop: 2 }}>
                <div style={{ fontSize: 28, fontWeight: 800, letterSpacing:'-1px' }}>{overallPred}</div>
                <div style={{ fontSize: 12, color:'var(--ink-3)' }}>/ {t('target')} {u.targetOverall}</div>
              </div>
            </div>
            <button onClick={() => nav.push('ScorePrediction')}
              style={{ border:'1px solid var(--line)', background:'var(--surface)',
                       padding:'6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                       color:'var(--ink-2)', cursor:'pointer' }}>
              {lang === 'ko' ? '상세' : 'Details'}
            </button>
          </div>
          {/* Mini section bars */}
          <div style={{ display:'flex', gap: 6, marginTop: 12 }}>
            {['listening','reading','writing','speaking'].map(s => {
              const v = u.predicted[s];
              const tg = u.targets[s];
              const pct = Math.min(100, (v / 9) * 100);
              const tPct = Math.min(100, (tg / 9) * 100);
              const color = { listening:'var(--listening)', reading:'var(--reading)',
                              writing:'var(--writing)', speaking:'var(--speaking-2)' }[s];
              const labelKo = { listening:'L', reading:'R', writing:'W', speaking:'S' }[s];
              return (
                <div key={s} style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color:'var(--ink-3)', fontWeight: 600, marginBottom: 3, display:'flex', justifyContent:'space-between' }}>
                    <span>{labelKo}</span><span style={{ fontWeight: 700, color: 'var(--ink)' }}>{v}</span>
                  </div>
                  <div style={{ height: 40, background:'var(--surface-3)', borderRadius: 4, position:'relative', overflow:'hidden' }}>
                    <div style={{ position:'absolute', bottom: 0, left: 0, right: 0, height: pct+'%', background: color, borderRadius: 4 }}/>
                    <div style={{ position:'absolute', bottom: tPct+'%', left: 0, right: 0, height: 2, background:'var(--ink)', opacity: 0.45 }}/>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick actions grid */}
      <div style={{ padding: '14px 16px 0' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color:'var(--ink-2)', marginBottom: 8, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <span>{lang === 'ko' ? '빠른 시작' : 'Quick start'}</span>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 8 }}>
          <QuickCard color="var(--writing)" icon="✍️"
            label={lang==='ko'?'오늘의 라이팅':'Writing daily'}
            note={lang==='ko'?'Task 2 · 40분':'Task 2 · 40 min'}
            onClick={() => { nav.setTab('practice'); nav.push('Practice_Section', { section:'writing' }); }}
          />
          <QuickCard color="var(--speaking-2)" icon="🎤"
            label={lang==='ko'?'스피킹 챌린지':'Speaking challenge'}
            note={lang==='ko'?'3분 · 즉석':'3 min · instant'}
            onClick={() => nav.setTab('speaking')}
          />
          <QuickCard color="var(--listening)" icon="🎧"
            label={lang==='ko'?'리스닝 워밍업':'Listening warmup'}
            note={lang==='ko'?'Part 1 · 10분':'Part 1 · 10 min'}
            onClick={() => { nav.setTab('practice'); nav.push('Practice_Section', { section:'listening' }); }}
          />
          <QuickCard color="var(--reading)" icon="📖"
            label={lang==='ko'?'단어장 복습':'Vocab review'}
            note={lang==='ko'?'12개 대기':'12 due'}
            onClick={() => nav.push('Vocab_List')}
          />
        </div>
      </div>

      {/* Last mock */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color:'var(--ink-2)', marginBottom: 8 }}>
          {t('mock_h')}
        </div>
        <div onClick={() => nav.setTab('mock')}
          style={{ background:'var(--surface-2)', borderRadius: 14, padding: 14,
                   display:'flex', alignItems:'center', gap: 12, cursor:'pointer' }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: 'var(--speaking)', color:'#fff',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontWeight: 800, fontSize: 18,
          }}>{u.lastMock.overall}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{lang === 'ko' ? '모의 시험 B · 도시/사회' : 'Mock Test B · Urban/Society'}</div>
            <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>
              L {u.lastMock.listening} · R {u.lastMock.reading} · W {u.lastMock.writing} · S {u.lastMock.speaking}
            </div>
          </div>
          <span style={{ color:'var(--ink-3)' }}>{Icon.chev('right', 16)}</span>
        </div>
      </div>

      {/* Tip banner */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{
          background:'var(--warn-soft)', borderRadius: 14, padding: 12,
          display:'flex', alignItems:'flex-start', gap: 10,
        }}>
          <div style={{ flexShrink: 0, width: 32, height: 32, borderRadius: 8,
                        background:'#F59E0B', color:'#fff',
                        display:'flex', alignItems:'center', justifyContent:'center' }}>
            {Icon.sparkle(16)}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color:'#92400E' }}>
              {lang === 'ko' ? '약점 분석 업데이트' : 'Weakness updated'}
            </div>
            <div style={{ fontSize: 12, color:'#78350F', marginTop: 2, lineHeight: 1.4 }}>
              {lang === 'ko'
                ? '모의고사 결과 라이팅이 목표보다 낮아요. 오늘 Task 2 에세이 하나 어때요?'
                : 'Your writing is below target. Try one Task 2 essay today?'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickCard({ color, icon, label, note, onClick }) {
  return (
    <button onClick={onClick} style={{
      background:'var(--surface-2)', border:'1px solid var(--line)',
      borderRadius: 14, padding: 12, textAlign:'left', cursor:'pointer',
      display:'flex', flexDirection:'column', alignItems:'flex-start', gap: 8,
      fontFamily:'inherit', color:'var(--ink)',
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: 8,
        background: color, display:'flex', alignItems:'center', justifyContent:'center',
        fontSize: 16,
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700 }}>{label}</div>
        <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>{note}</div>
      </div>
    </button>
  );
}

