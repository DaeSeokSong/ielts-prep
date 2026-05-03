import React from 'react';
import { useT } from '../lib/i18n.jsx';
import { useNav, AppHeader, AppScreen } from '../components/shell.jsx';
import { Icon, SecBadge } from '../components/common.jsx';
import {
  USER, QTYPES, ROLEPLAYS, VOCAB_CATS, VOCAB_SAMPLE, MOCK_SETS, CAMBRIDGE,
  SAMPLE_PASSAGE, SAMPLE_TFNG, RUNNER_PASSAGE_R, RUNNER_TRANSCRIPT_L, RUNNER_SAMPLES
} from '../data/content.js';
import { useProgress, recordSession, estimateBand, predictedOverall } from '../lib/progress.jsx';
import { generate as aiGenerate, CAMBRIDGE_PATTERNS } from '../lib/generator.js';

// app/screen_practice.jsx — 연습장 탭
// Tab root: 4 sections (R/L/W/S) + vocab + roleplay
// Practice_Section: problem types list for a section
// Practice_Problem: individual problem UI (TFNG / Matching / etc.)

// ─────────────────────────────────────────────
// Tab root: sections list
// ─────────────────────────────────────────────
export function Screen_Tab_practice() {
  const { t, lang } = useT();
  const nav = useNav();

  const sections = [
    { id:'reading',   s:'r', color:'var(--reading)',   soft:'var(--reading-soft)',   label:t('reading'),   count: QTYPES.reading.length,   icon: Icon.book(20) },
    { id:'listening', s:'l', color:'var(--listening)', soft:'var(--listening-soft)', label:t('listening'), count: QTYPES.listening.length, icon: Icon.headphones(20) },
    { id:'writing',   s:'w', color:'var(--writing)',   soft:'var(--writing-soft)',   label:t('writing'),   count: QTYPES.writing.length,   icon: Icon.pencil(20) },
  ];

  return (
    <div style={{ flex: 1, overflow: 'auto', paddingBottom: 20 }}>
      <div style={{ padding: '16px 20px 8px' }}>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.6px' }}>{t('practice_t')}</div>
        <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>{t('practice_s')}</div>
      </div>

      {/* Section cards */}
      <div style={{ padding: '8px 16px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {sections.map(sec => (
          <button key={sec.id}
            onClick={() => nav.push('Practice_Section', { section: sec.id })}
            style={{
              background: sec.soft, border: '1px solid var(--line)', borderRadius: 14,
              padding: 14, display: 'flex', alignItems: 'center', gap: 12,
              cursor: 'pointer', fontFamily: 'inherit', color: 'var(--ink)', textAlign: 'left',
            }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12, background: sec.color, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>{sec.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{sec.label}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>
                {sec.count}{lang === 'ko' ? '개 유형' : ' types'} · Cam 1–19 기출
              </div>
            </div>
            <span style={{ color: sec.color }}>{Icon.chev('right', 18)}</span>
          </button>
        ))}

        {/* Vocab card */}
        <button onClick={() => nav.push('Vocab_List')}
          style={{
            background: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 14,
            padding: 14, display: 'flex', alignItems: 'center', gap: 12,
            cursor: 'pointer', fontFamily: 'inherit', color: 'var(--ink)', textAlign: 'left',
          }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12, background: 'var(--ink)', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
          }}>📚</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 800 }}>{t('vocab')}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>
              {VOCAB_CATS.length} {lang === 'ko' ? '카테고리' : 'categories'} · 854 {lang === 'ko' ? '단어' : 'words'}
            </div>
          </div>
          <span style={{ color: 'var(--ink-3)' }}>{Icon.chev('right', 18)}</span>
        </button>
      </div>

      {/* Test coverage info */}
      <div style={{ padding: '18px 16px 0' }}>
        <div style={{
          background: 'var(--surface-2)', borderRadius: 12, padding: 12,
          display: 'flex', alignItems: 'flex-start', gap: 10,
        }}>
          <div style={{ color: 'var(--ink-3)', marginTop: 2 }}>{Icon.sparkle(16)}</div>
          <div style={{ fontSize: 11, color: 'var(--ink-2)', lineHeight: 1.4 }}>
            {lang === 'ko'
              ? <>
                모든 문제는 실제 IELTS 출제 유형 패턴을 분석해 AI 가 자체 제작합니다.
                Cambridge 책 본문은 직접 인용하지 않습니다.
              </>
              : <>All problems are AI-generated based on real IELTS question
                patterns. Cambridge book text is never reproduced verbatim.</>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Practice_Section — lists question types for a section
// ─────────────────────────────────────────────
export function Screen_Practice_Section({ section, filter }) {
  const { t, lang } = useT();
  const nav = useNav();
  const types = QTYPES[section] || [];
  const color = { reading:'var(--reading)', listening:'var(--listening)',
                  writing:'var(--writing)', speaking:'var(--speaking-2)' }[section];
  const label = { reading: t('reading'), listening: t('listening'),
                  writing: t('writing'), speaking: t('speaking') }[section];
  const [sub, setSub] = React.useState('types');

  return (
    <div style={{ flex: 1, overflow: 'auto', display:'flex', flexDirection:'column' }}>
      <AppHeader title={label} color={color}
        subtitle={lang === 'ko' ? `Cambridge 1–19 기출 · ${types.length}개 유형` : `Cambridge 1–19 · ${types.length} types`}/>

      {/* Sub-tabs */}
      <div style={{ padding: '0 16px', display:'flex', gap: 6, borderBottom: '1px solid var(--line)' }}>
        {[
          { id: 'types', labelKo: '유형별', labelEn: 'By Type' },
          { id: 'saved', labelKo: '저장됨',  labelEn: 'Saved' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setSub(tab.id)}
            style={{
              border: 0, background: 'transparent',
              padding: '10px 4px', fontFamily: 'inherit', cursor: 'pointer',
              fontSize: 13, fontWeight: 600,
              color: sub === tab.id ? color : 'var(--ink-3)',
              borderBottom: '2px solid ' + (sub === tab.id ? color : 'transparent'),
              marginRight: 10,
            }}>
            {lang === 'ko' ? tab.labelKo : tab.labelEn}
          </button>
        ))}
      </div>

      {sub === 'types' && (
        <div style={{ padding: '10px 0 20px' }}>
          {types.map((ty, i) => (
            <TypeRow key={ty.id} type={ty} color={color} lang={lang}
              section={section}
              onAI={async () => {
                try {
                  const pack = await aiGenerate(section, ty.id, { useBackend: false });
                  nav.push('Problem_Runner', { section, typeId: ty.id, generatedPack: pack });
                } catch (e) {
                  console.warn('Generation failed:', e);
                }
              }}
              onClick={() => {
                // Route to problem screen. Reading/Listening get specific UIs.
                if (section === 'reading' && ty.id === 'tfng') nav.push('Problem_TFNG');
                else if (section === 'reading' && ty.id === 'matching_head') nav.push('Problem_MatchHead');
                else if (section === 'reading' && ty.id === 'summ_comp') nav.push('Problem_SummComp');
                else if (section === 'listening' && ty.id === 'form_comp') nav.push('Problem_FormComp');
                else if (section === 'listening' && ty.id === 'plan_map') nav.push('Problem_MapLabel');
                else if (section === 'writing' && ty.id.startsWith('t1')) nav.push('Problem_WritingT1', { typeId: ty.id });
                else if (section === 'writing' && ty.id.startsWith('t2')) nav.push('Problem_WritingT2', { typeId: ty.id });
                else if ((section === 'reading' || section === 'listening')
                         && RUNNER_SAMPLES?.[`${section}_${ty.id}`]) {
                  nav.push('Problem_Runner', { section, typeId: ty.id });
                }
                else nav.push('Problem_Generic', { section, typeId: ty.id });
              }}/>
          ))}
        </div>
      )}

      {sub === 'book' && (
        <div style={{ padding: '10px 16px 20px', display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap: 8 }}>
          {CAMBRIDGE.slice().reverse().map(book => (
            <button key={book.id} onClick={() => nav.push('Book_Detail', { bookId: book.id, section })}
              style={{
                border: '1px solid var(--line)', background:'var(--surface-2)', color:'var(--ink)',
                borderRadius: 10, padding: '12px 8px', cursor: 'pointer', fontFamily:'inherit',
                display:'flex', flexDirection:'column', alignItems:'center', gap: 2,
                position: 'relative',
              }}>
              <div style={{ fontSize: 10, color:'var(--ink-3)', fontWeight: 600 }}>Cam</div>
              <div style={{ fontSize: 22, fontWeight: 800, color, letterSpacing: '-0.5px' }}>{book.version}</div>
              <div style={{ fontSize: 9, color:'var(--ink-4)' }}>4 tests</div>
            </button>
          ))}
        </div>
      )}

      {sub === 'saved' && (
        <div style={{ padding: '40px 16px', textAlign:'center', color:'var(--ink-3)' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🔖</div>
          <div style={{ fontSize: 13 }}>
            {lang === 'ko' ? '저장한 문제가 없어요' : 'No saved problems yet'}
          </div>
        </div>
      )}
    </div>
  );
}

function TypeRow({ type, color, lang, section, onClick, onAI }) {
  // ✨ button only shown when both a pattern is registered AND a local seed exists.
  // (Without a seed, local synthesis fails; backend stub returns 404.)
  const hasPattern = !!CAMBRIDGE_PATTERNS?.[section]?.[type.id]
                     && !!RUNNER_SAMPLES?.[`${section}_${type.id}`];
  return (
    <div style={{
      display:'flex', alignItems:'stretch',
      borderBottom: '1px solid var(--line)',
    }}>
      <button onClick={onClick} style={{
        flex:1, background:'transparent', border: 0, cursor:'pointer',
        padding: '12px 20px', display:'flex', gap: 12, alignItems:'center',
        fontFamily:'inherit', color:'var(--ink)', textAlign:'left',
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>
            {lang === 'ko' ? type.ko : type.en}
          </div>
          <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>{type.desc_ko || type.en}</div>
        </div>
        <div style={{
          padding: '3px 8px', borderRadius: 999,
          fontSize: 10, fontWeight: 700,
          background: color, color: '#fff',
        }}>
          {`${type.freq}/19`}
        </div>
        <span style={{ color:'var(--ink-4)' }}>{Icon.chev('right', 14)}</span>
      </button>
      {hasPattern && onAI && (
        <button onClick={onAI}
          title={lang === 'ko' ? 'AI 변형 문제 생성' : 'Generate AI variant'}
          style={{
            border: 0, background:'transparent', cursor:'pointer',
            padding:'0 14px', color, fontSize: 18,
            display:'flex', alignItems:'center',
            borderLeft:'1px solid var(--line)',
          }}>
          ✨
        </button>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Book detail (after selecting Cam 19 etc)
// ─────────────────────────────────────────────
export function Screen_Book_Detail({ bookId, section }) {
  const { t, lang } = useT();
  const nav = useNav();
  const book = CAMBRIDGE.find(b => b.id === bookId);
  const color = { reading:'var(--reading)', listening:'var(--listening)',
                  writing:'var(--writing)', speaking:'var(--speaking-2)' }[section];

  return (
    <div style={{ flex:1, overflow:'auto' }}>
      <AppHeader title={book.title} color={color}
        subtitle={lang === 'ko' ? '4개 테스트 · 전 섹션 수록' : '4 tests · all sections'}/>
      <div style={{ padding: '0 16px' }}>
        {book.tests.map(tId => (
          <div key={tId} style={{
            background: 'var(--surface-2)', borderRadius: 12, padding: 12, marginBottom: 8,
            display:'flex', alignItems:'center', gap: 12,
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10, background: color, color: '#fff',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontWeight: 800, fontSize: 15,
            }}>{tId}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>
                Test {tId.replace('T','')}
              </div>
              <div style={{ fontSize: 11, color:'var(--ink-3)', marginTop: 2 }}>
                {lang === 'ko' ? '모든 유형 포함' : 'All types included'}
              </div>
            </div>
            <button onClick={() => nav.push('Problem_TFNG')}
              style={{
                border: 0, background: color, color: '#fff',
                padding: '7px 14px', borderRadius: 999, fontSize: 12, fontWeight: 700,
                cursor: 'pointer', fontFamily:'inherit',
              }}>{t('start')}</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Generic fallback problem screen
// ─────────────────────────────────────────────
export function Screen_Problem_Generic({ section, typeId }) {
  const { t, lang } = useT();
  const nav = useNav();
  const ty = (QTYPES[section] || []).find(q => q.id === typeId);
  const color = { reading:'var(--reading)', listening:'var(--listening)',
                  writing:'var(--writing)', speaking:'var(--speaking-2)' }[section];

  return (
    <div style={{ flex:1, overflow:'auto' }}>
      <AppHeader title={lang === 'ko' ? ty?.ko : ty?.en} color={color}/>
      <div style={{ padding: '20px 20px 40px' }}>
        <div style={{
          background:'var(--surface-2)', borderRadius: 12, padding: 16,
          textAlign:'center', color:'var(--ink-3)',
        }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🛠️</div>
          <div style={{ fontSize: 13, fontWeight: 700, color:'var(--ink)', marginBottom: 4 }}>
            {lang === 'ko' ? '이 유형은 준비 중이에요' : 'This type is coming soon'}
          </div>
          <div style={{ fontSize: 12, lineHeight: 1.5 }}>
            {lang === 'ko'
              ? `${ty?.ko} 는 Cambridge ${ty?.freq}/19 개 책에서 출제된 빈출 유형입니다. 실제 시험 UI로 곧 추가됩니다.`
              : `${ty?.en} appears in ${ty?.freq}/19 Cambridge books. Full exam UI coming soon.`}
          </div>
        </div>

        {ty?.tips && (
          <div style={{
            marginTop: 14, background:'var(--warn-soft)', color:'#92400E',
            padding: 12, borderRadius: 10, fontSize: 12, lineHeight: 1.4,
          }}>
            <b>💡 {lang === 'ko' ? '팁' : 'Tip'}:</b> {ty.tips}
          </div>
        )}

        <button onClick={() => nav.pop()} style={{
          marginTop: 20, width: '100%', padding: 13, border: 0, borderRadius: 12,
          background: 'var(--ink)', color: 'var(--bg)', fontFamily:'inherit',
          fontSize: 14, fontWeight: 700, cursor: 'pointer',
        }}>{t('back')}</button>
      </div>
    </div>
  );
}

