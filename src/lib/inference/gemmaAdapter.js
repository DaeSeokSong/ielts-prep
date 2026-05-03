// src/lib/inference/gemmaAdapter.js — IELTS-domain prompts over llamaContext
// Wraps Gemma 4 E2B with task-specific prompts:
//   - generateQuestion(section, typeId, opts)   → question pack
//   - writingFeedback(prompt, essay)            → markdown feedback
//   - speakingRubric(prompt, transcript)        → fluency/pron/grammar/lex notes
//   - roleplayTurn(scenario, history, userMsg)  → AI reply (streaming)

import * as ctx from './llamaContext.js';
import { CAMBRIDGE_PATTERNS, TOPIC_POOL } from '../generator.js';

const MODEL = 'gemma-4-e2b-q4';

const SYS = `You are an IELTS test writer and tutor. Generate strictly Cambridge IELTS 1-19 style content. Never copy verbatim Cambridge text. Be precise, academic, and follow exact JSON schema when requested.`;

// Korean-learner-specific rubric hints injected into Writing/Speaking prompts.
// Reflects errors typically found in Korean L1 IELTS candidates.
const KR_LEARNER_RUBRIC = `
When evaluating a Korean learner of English, pay particular attention to these
common error patterns and call them out explicitly when present:

GRAMMAR
- Article omission ("I went to library" → "to the library").
- Tense backshift in reported speech ("He said he is tired" → "he was tired").
- Subject–verb agreement with collective nouns ("The team are" vs "is").
- Plural marker omission on countable nouns ("two book" → "two books").
- Confusing prepositions ("on weekend" → "at the weekend" / "on weekends").

LEXIS
- Direct translation from Korean idioms (e.g. "skinship", "hand phone",
  "eye-shopping", "well-being") — flag as L1 transfer.
- Overuse of "very", "many", "really" — suggest stronger collocations.
- "interesting" vs "interested", "boring" vs "bored" confusion.
- Passive over-use ("It is thought that...") — suggest active alternatives.

DISCOURSE
- Topic sentences placed at the end of paragraphs (Korean rhetoric pattern).
  Recommend front-loading the main idea.
- Excessive hedging ("I think maybe sometimes...") — reduce to one hedge max.
- Final paragraph that restates the question rather than synthesises an
  argument — note this as a coherence issue.

SPEAKING
- Filler words "uh", "umm" beyond five per minute — flag as fluency issue.
- Korean discourse markers leaking in (e.g. "ah", "geunde") — note them.
- Flat intonation typical of L1 transfer — recommend pitch variation
  on key content words.

Format feedback as concise Korean bullet points. When flagging an error,
quote the exact phrase the learner used in English, then suggest the
correction in English with a one-line Korean explanation.
`;

function buildGeneratePrompt(section, typeId, topic, difficulty) {
  const meta = CAMBRIDGE_PATTERNS[section]?.[typeId];
  if (!meta) throw new Error('No pattern for ' + section + '/' + typeId);
  const [minQ, maxQ] = meta.itemCount || [3, 5];
  return `<start_of_turn>user
${SYS}

Task: produce a NEW ${section} ${typeId} practice question pack matching Cambridge IELTS 1-19 style.

Schema:
{
  "inputType": "${meta.inputType}",
  ${meta.passageLen ? `"passage": { "title": "...", "paras": [{ "id":"A", "text":"..." }, ...] },` : ''}
  ${section === 'listening' ? `"transcript": { "title": "...", "text": "..." },` : ''}
  "items": [{ "n": 1, ${meta.inputType === 'mc4' ? '"q": "...", "opts": ["a","b","c","d"], "correct": 0' : meta.inputType === 'triad' ? '"stmt": "...", "correct": "TRUE|FALSE|NOT GIVEN"' : meta.inputType === 'match' ? '"stmt": "...", "correct": "A"' : '"prompt": "...", "correct": "..."'} }]
${meta.wordLimit ? `Word limit: ${meta.wordLimit}` : ''}
Item count: ${minQ}-${maxQ}
Topic: ${topic}
Difficulty: ${difficulty}/5

Return STRICT JSON only, no markdown.<end_of_turn>
<start_of_turn>model
`;
}

function buildWritingFeedbackPrompt(taskPrompt, essay) {
  return `<start_of_turn>user
${SYS}
${KR_LEARNER_RUBRIC}

You are evaluating an IELTS Writing Task 2 essay submitted by a Korean learner.
Give specific, actionable feedback in Korean (3-5 bullet points), then list 3
corrected sentences from the essay with brief reasons. Reference the L1-transfer
patterns from the rubric above when relevant.

Task prompt:
${taskPrompt}

Student essay (${essay.split(/\\s+/).length} words):
${essay}

Output format:
## 피드백
- [bullet 1]
- ...

## 첨삭
1. [original] → [corrected] (이유)
...<end_of_turn>
<start_of_turn>model
`;
}

function buildSpeakingRubricPrompt(promptText, transcript) {
  return `<start_of_turn>user
${SYS}
${KR_LEARNER_RUBRIC}

Score this IELTS Speaking response from a Korean learner on 4 criteria
(0-9 each, half-band steps):
- Fluency & Coherence (FC)
- Lexical Resource (LR)
- Grammatical Range & Accuracy (GR)
- Pronunciation note (PR — content only, audio analysis is separate)

Question: ${promptText}
Transcript: ${transcript}

In feedback_ko, mention any L1-transfer patterns from the rubric above
that you observed in the transcript.

Return STRICT JSON: {"FC":7.0,"LR":6.5,"GR":6.5,"PR":6.5,"feedback_ko":"..."}<end_of_turn>
<start_of_turn>model
`;
}

function buildRoleplayPrompt(scenarioName, history, userMsg) {
  const turns = history.slice(-10).map(t => t.role === 'user'
    ? `<start_of_turn>user\n${t.text}<end_of_turn>`
    : `<start_of_turn>model\n${t.text}<end_of_turn>`).join('\n');
  return `<start_of_turn>user
You are roleplaying a real-life English conversation. Scenario: ${scenarioName}.
Stay in character, reply in 1-3 sentences, natural spoken English (B1-B2). Ask follow-up questions to keep the conversation going.<end_of_turn>
${turns}
<start_of_turn>user
${userMsg}<end_of_turn>
<start_of_turn>model
`;
}

// ─── Public API ─────────────────────────────────────────────────────────────

export async function generateQuestion(section, typeId, opts = {}) {
  const topicId = opts.topic || TOPIC_POOL[Math.floor(Math.random() * TOPIC_POOL.length)].id;
  const topic = TOPIC_POOL.find(t => t.id === topicId) || TOPIC_POOL[0];
  const difficulty = opts.difficulty ?? 3;
  const prompt = buildGeneratePrompt(section, typeId, topic.en, difficulty);

  const { text } = await ctx.generate(MODEL, prompt, {
    maxTokens: 1024,
    temperature: 0.85,
    topP: 0.92,
    stop: ['<end_of_turn>'],
    onToken: opts.onToken,
    signal: opts.signal,
  });

  // Robust JSON extraction (model may wrap in ``` or add prose)
  const json = text.match(/\\{[\\s\\S]*\\}/);
  if (!json) throw new Error('No JSON in model output: ' + text.slice(0, 200));
  let pack;
  try { pack = JSON.parse(json[0]); }
  catch (e) { throw new Error('JSON parse failed: ' + e.message + '\\nOutput: ' + json[0].slice(0, 300)); }
  return { ...pack, generated: true, section, typeId, sourceLabel: `AI · ${topic.en}` };
}

export async function writingFeedback(taskPrompt, essay, opts = {}) {
  const prompt = buildWritingFeedbackPrompt(taskPrompt, essay);
  const { text } = await ctx.generate(MODEL, prompt, {
    maxTokens: 600,
    temperature: 0.6,
    stop: ['<end_of_turn>'],
    onToken: opts.onToken,
    signal: opts.signal,
  });
  return text.trim();
}

export async function speakingRubric(promptText, transcript, opts = {}) {
  const prompt = buildSpeakingRubricPrompt(promptText, transcript);
  const { text } = await ctx.generate(MODEL, prompt, {
    maxTokens: 400,
    temperature: 0.4,
    stop: ['<end_of_turn>'],
    signal: opts.signal,
  });
  const json = text.match(/\\{[\\s\\S]*\\}/);
  if (!json) return { FC: null, LR: null, GR: null, PR: null, feedback_ko: text };
  try { return JSON.parse(json[0]); }
  catch (e) { return { FC: null, LR: null, GR: null, PR: null, feedback_ko: text }; }
}

export async function* roleplayStream(scenarioName, history, userMsg, opts = {}) {
  const prompt = buildRoleplayPrompt(scenarioName, history, userMsg);
  yield* ctx.stream(MODEL, prompt, {
    maxTokens: 200,
    temperature: 0.9,
    topP: 0.92,
    stop: ['<end_of_turn>', '<start_of_turn>'],
    signal: opts.signal,
  });
}

export async function warmup() {
  // Trigger model load without producing meaningful output (cuts first-feature latency).
  await ctx.ensureLoaded(MODEL);
}

export function release() { return ctx.release(); }
