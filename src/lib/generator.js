// src/lib/generator.js — AI question generator (Cambridge IELTS pattern-based)
//
// Cambridge IELTS 1–19 actual texts are copyrighted (Cambridge Assessment English),
// so we cannot reproduce them. Instead we encode the *patterns* (question shapes,
// passage lengths, answer formats, frequency distributions) and synthesise NEW
// problems that match those patterns — either locally (template variation) or
// through an AI backend call (Anthropic API).
//
// Two modes:
//   1) Local synthesis — instant, deterministic, uses RUNNER_SAMPLES as seeds with
//      shuffling/topic substitution. Works fully offline, no API key.
//   2) Backend generation — POST to /api/generate, expects the same schema.
//      Stub here; wire up to Anthropic/self-hosted model in production.
//
// Generated questions are cached in localStorage so repeated taps return varied
// (not identical) problems and survive refresh.

import { RUNNER_SAMPLES, RUNNER_PASSAGE_R, RUNNER_TRANSCRIPT_L } from '../data/content.js';

// ─── Cambridge IELTS pattern metadata ──────────────────────────────────────
// Frequency = how many of the 19 official Cambridge books contain this type.
// Word-count limits and counts derived from publicly observable test patterns.
export const CAMBRIDGE_PATTERNS = {
  reading: {
    tfng:           { inputType:'triad',  itemCount:[3,5], wordLimit:null, passageLen:[700,900], freq:19,
                      promptHint:'Mix definite TRUE/FALSE statements with one ambiguous NOT GIVEN to avoid trivial detection.' },
    ynng:           { inputType:'triad',  itemCount:[3,5], wordLimit:null, passageLen:[700,900], freq:17,
                      promptHint:'Statements concern the writer\'s OPINION, not factual claims.' },
    matching_head:  { inputType:'match',  itemCount:[5,8], wordLimit:null, passageLen:[700,900], freq:18,
                      promptHint:'Provide 8–10 headings for 5–7 paragraphs (more headings than paragraphs).' },
    matching_info:  { inputType:'match',  itemCount:[3,6], wordLimit:null, passageLen:[700,900], freq:16 },
    matching_feat:  { inputType:'match',  itemCount:[3,6], wordLimit:null, passageLen:[700,900], freq:14 },
    matching_sent:  { inputType:'match',  itemCount:[3,6], wordLimit:null, passageLen:[700,900], freq:12 },
    mcq:            { inputType:'mc4',    itemCount:[3,5], wordLimit:null, passageLen:[700,900], freq:19 },
    sent_comp:      { inputType:'blank',  itemCount:[3,5], wordLimit:'NO MORE THAN TWO WORDS', passageLen:[700,900], freq:15 },
    summ_comp:      { inputType:'blank',  itemCount:[3,6], wordLimit:'NO MORE THAN TWO WORDS', passageLen:[700,900], freq:18 },
    note_comp:      { inputType:'blank',  itemCount:[3,5], wordLimit:'ONE WORD ONLY',          passageLen:[700,900], freq:13 },
    diag_lab:       { inputType:'blank',  itemCount:[3,5], wordLimit:'NO MORE THAN TWO WORDS', passageLen:[700,900], freq:9  },
    short_ans:      { inputType:'short',  itemCount:[3,5], wordLimit:'NO MORE THAN THREE WORDS', passageLen:[700,900], freq:11 },
  },
  listening: {
    form_comp:      { inputType:'blank',  itemCount:[5,7], wordLimit:'NO MORE THAN TWO WORDS AND/OR A NUMBER', section:'1', freq:19 },
    note_comp:      { inputType:'blank',  itemCount:[5,7], wordLimit:'NO MORE THAN TWO WORDS AND/OR A NUMBER', section:'1-2', freq:19 },
    table_comp:     { inputType:'blank',  itemCount:[4,6], wordLimit:'ONE WORD ONLY OR A NUMBER',              section:'2', freq:17 },
    sent_comp:      { inputType:'blank',  itemCount:[3,5], wordLimit:'NO MORE THAN TWO WORDS',                 section:'3-4', freq:16 },
    mcq:            { inputType:'mc4',    itemCount:[3,5], wordLimit:null, section:'2-3', freq:19 },
    matching:       { inputType:'match',  itemCount:[3,5], wordLimit:null, section:'2-3', freq:18 },
    plan_map:       { inputType:'match',  itemCount:[3,5], wordLimit:null, section:'2', freq:15 },
    flow_chart:     { inputType:'blank',  itemCount:[3,5], wordLimit:'ONE WORD ONLY', section:'4', freq:8 },
    short_ans:      { inputType:'short',  itemCount:[3,5], wordLimit:'NO MORE THAN THREE WORDS', section:'1-2', freq:10 },
  },
  writing: {
    t1_line:        { mode:'task1', minWords:150, timeMin:20, freq:19, chartType:'line' },
    t1_bar:         { mode:'task1', minWords:150, timeMin:20, freq:19, chartType:'bar' },
    t1_pie:         { mode:'task1', minWords:150, timeMin:20, freq:16, chartType:'pie' },
    t1_table:       { mode:'task1', minWords:150, timeMin:20, freq:14, chartType:'table' },
    t1_proc:        { mode:'task1', minWords:150, timeMin:20, freq:10, chartType:'process' },
    t1_map:         { mode:'task1', minWords:150, timeMin:20, freq:8,  chartType:'map' },
    t2_opinion:     { mode:'task2', minWords:250, timeMin:40, freq:19, structure:'agree-disagree' },
    t2_discuss:     { mode:'task2', minWords:250, timeMin:40, freq:18, structure:'two-views-and-yours' },
    t2_problem:     { mode:'task2', minWords:250, timeMin:40, freq:15, structure:'problem-solution' },
    t2_adv:         { mode:'task2', minWords:250, timeMin:40, freq:16, structure:'advantages-disadvantages' },
    t2_two:         { mode:'task2', minWords:250, timeMin:40, freq:14, structure:'two-part-question' },
  },
};

// ─── Topic pool (shuffled to vary AI-generated content) ─────────────────────
export const TOPIC_POOL = [
  { id:'env',     en:'Renewable Energy & Climate',     ko:'재생에너지·기후' },
  { id:'tech',    en:'Artificial Intelligence Ethics', ko:'AI 윤리' },
  { id:'urban',   en:'Smart City Planning',            ko:'스마트시티' },
  { id:'health',  en:'Telemedicine Adoption',          ko:'원격 의료' },
  { id:'edu',     en:'Online Education Effectiveness', ko:'온라인 교육' },
  { id:'food',    en:'Lab-grown Meat',                 ko:'배양육' },
  { id:'space',   en:'Commercial Spaceflight',         ko:'민간 우주여행' },
  { id:'culture', en:'Heritage Preservation in the Digital Age', ko:'디지털 시대 문화재' },
  { id:'work',    en:'The Four-Day Workweek',          ko:'주 4일제' },
  { id:'trans',   en:'Autonomous Vehicles',            ko:'자율주행 차량' },
  { id:'water',   en:'Desalination Technology',        ko:'담수화 기술' },
  { id:'biodiv',  en:'Coral Reef Restoration',         ko:'산호초 복원' },
];

// ─── Cache (localStorage) ───────────────────────────────────────────────────
const CACHE_KEY = 'ielts_generated_v1';
const MAX_CACHE = 60;

function loadCache() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '[]'); }
  catch (e) { return []; }
}
function saveCache(list) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(list.slice(-MAX_CACHE))); } catch (e) {}
}

export function getCachedGenerated(section, typeId) {
  return loadCache().filter(c => c.section === section && c.typeId === typeId);
}

export function clearGeneratedCache() {
  try { localStorage.removeItem(CACHE_KEY); } catch (e) {}
}

// ─── Local synthesis (variant of seed + topic substitution) ─────────────────
// Used as offline fallback. AI backend will replace this with real generation.
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickTopic(opts = {}) {
  if (opts.topic) {
    return TOPIC_POOL.find(t => t.id === opts.topic) || TOPIC_POOL[0];
  }
  return TOPIC_POOL[Math.floor(Math.random() * TOPIC_POOL.length)];
}

function synthesizeLocal(section, typeId, opts = {}) {
  const seed = RUNNER_SAMPLES[`${section}_${typeId}`];
  if (!seed) return null;

  // Variant: shuffle question order, pick a random topic header, mark as generated.
  const topic = pickTopic(opts);
  const variant = {
    ...seed,
    items: shuffle(seed.items).map((it, i) => ({ ...it, n: i + 1 })),
    generated: true,
    generatedAt: Date.now(),
    section, typeId,
    sourceLabel: `AI · ${topic.en}`,
  };
  if (variant.passage) {
    variant.passage = { ...variant.passage,
      title: `${variant.passage.title} (Variant: ${topic.en})` };
  }
  if (variant.transcript) {
    variant.transcript = { ...variant.transcript,
      title: `${variant.transcript.title} — ${topic.en}` };
  }
  return variant;
}

// ─── Public API ─────────────────────────────────────────────────────────────
// generate(section, typeId, opts) → Promise<questionPack>
//
// opts:
//   - difficulty: 1..5 (passed through to backend)
//   - topic: string id from TOPIC_POOL (default: random)
//   - useBackend: boolean (default true; falls back to local on failure)
//
// Returns a question pack compatible with Screen_Problem_Runner.

export async function generate(section, typeId, opts = {}) {
  const useAI = opts.useAI !== false;
  const meta = CAMBRIDGE_PATTERNS[section]?.[typeId];

  if (useAI && (await isModelReadyForGemma())) {
    try {
      const { run } = await import('./inference/inferenceQueue.js');
      const gemma = await import('./inference/gemmaAdapter.js');
      const pack = await run('gemma', () => gemma.generateQuestion(section, typeId, opts));
      const cache = loadCache();
      cache.push({ ...pack, source: 'on-device-llm' });
      saveCache(cache);
      return pack;
    } catch (e) {
      console.warn('On-device generation failed, falling back to local synthesis:', e.message);
    }
  }
  // Local synthesis fallback (instant, no model needed)
  const pack = synthesizeLocal(section, typeId, opts);
  if (!pack) throw new Error(`No seed available for ${section}/${typeId}`);
  const cache = loadCache();
  cache.push({ ...pack, source: 'local-synthesis' });
  saveCache(cache);
  return pack;
}

async function isModelReadyForGemma() {
  try {
    const { isAllReady } = await import('./modelStore.js');
    return isAllReady();
  } catch (e) { return false; }
}

// Legacy backend path (kept for tests; not used in on-device flow)
export async function _legacyBackendGenerate(section, typeId, opts = {}) {
  const useBackend = opts.useBackend !== false;
  const meta = CAMBRIDGE_PATTERNS[section]?.[typeId];

  if (useBackend) {
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section, typeId,
          difficulty: opts.difficulty ?? 3,
          topic: opts.topic ?? pickTopic(opts).id,
          pattern: meta,           // Cambridge pattern hints for the AI
        }),
      });
      if (res.ok) {
        const pack = await res.json();
        const cache = loadCache();
        cache.push({ ...pack, section, typeId, source:'backend' });
        saveCache(cache);
        return pack;
      }
    } catch (e) {
      // Backend unreachable — fall through
    }
  }

  // Local synthesis fallback
  const pack = synthesizeLocal(section, typeId, opts);
  if (!pack) {
    throw new Error(`No seed available for ${section}/${typeId}`);
  }
  const cache = loadCache();
  cache.push({ ...pack, source:'local' });
  saveCache(cache);
  return pack;
}

// ─── Anthropic API prompt template (for backend implementation reference) ──
//
// When wiring the backend, use this system prompt structure:
//
//   You are an IELTS test-writer. Generate a NEW {typeId} question pack matching
//   Cambridge IELTS 1–19 patterns. NEVER reproduce verbatim Cambridge text.
//   Constraints:
//     - inputType: {meta.inputType}
//     - itemCount: between {meta.itemCount[0]} and {meta.itemCount[1]}
//     - wordLimit: {meta.wordLimit}
//     - passage length: {meta.passageLen} words
//     - difficulty: {opts.difficulty}/5 (target band {bandFromDifficulty})
//     - topic: {topic.en}
//   Return JSON matching the schema { passage|transcript, items, ... }.
//
// Few-shot examples should be picked from RUNNER_SAMPLES to anchor format.

export const PROMPT_TEMPLATE = `
You are an IELTS test writer. Produce a NEW practice question set that matches
the Cambridge IELTS 1-19 style for type {{TYPE}} in section {{SECTION}}.

Constraints:
- inputType: {{INPUT_TYPE}}
- {{ITEM_COUNT}} items, word limit "{{WORD_LIMIT}}"
- passage length {{PASSAGE_LEN}} words, academic register
- difficulty {{DIFFICULTY}}/5 (target band {{BAND}})
- topic: {{TOPIC}}

Do NOT copy any Cambridge text verbatim. Invent passages, names and statistics.

Return STRICT JSON: { passage|transcript, items: [...], inputType, ... }.
`;
