// src/lib/inference/llamaContext.js — thin wrapper over @cantoo/capacitor-llama
// Single-context policy: only one model in memory at a time. Auto-swap on different model.
// Token streaming via async iterator.

import { Llama as CapacitorLlama } from '@cantoo/capacitor-llama';
import { loadManifest } from '../modelStore.js';

let _ctxId = 1;
let _activeContext = null;          // { id, modelKey, info, lastUsedAt }
let _idleTimer = null;
const IDLE_RELEASE_MS = 5 * 60 * 1000;  // 5 min

function bumpIdle() {
  if (_idleTimer) clearTimeout(_idleTimer);
  if (!_activeContext) return;
  _idleTimer = setTimeout(() => {
    if (_activeContext) {
      release().catch(e => console.warn('idle release failed:', e));
    }
  }, IDLE_RELEASE_MS);
}

export async function ensureLoaded(modelKey) {
  if (_activeContext?.modelKey === modelKey) {
    _activeContext.lastUsedAt = Date.now();
    bumpIdle();
    return _activeContext;
  }
  if (_activeContext) {
    await release();
  }

  const manifest = await loadManifest();
  const model = manifest.models.find(m => m.key === modelKey);
  if (!model) throw new Error('Unknown model: ' + modelKey);
  if (model.format !== 'gguf') {
    throw new Error(`llamaContext only supports GGUF; ${modelKey} is ${model.format}`);
  }

  const id = _ctxId++;
  const info = await CapacitorLlama.initContext({
    id,
    model: model.url,
    n_ctx: 2048,
    n_batch: 512,
    n_threads: 4,
    readFromCache: true,
  });

  _activeContext = { id, modelKey, info, lastUsedAt: Date.now() };
  bumpIdle();
  return _activeContext;
}

export async function release() {
  if (!_activeContext) return;
  const { id } = _activeContext;
  _activeContext = null;
  if (_idleTimer) { clearTimeout(_idleTimer); _idleTimer = null; }
  try {
    await CapacitorLlama.releaseContext({ id });
  } catch (e) {
    console.warn('releaseContext failed:', e);
  }
}

export async function releaseAll() {
  _activeContext = null;
  if (_idleTimer) { clearTimeout(_idleTimer); _idleTimer = null; }
  try {
    await CapacitorLlama.releaseAllContexts();
  } catch (e) {
    console.warn('releaseAllContexts failed:', e);
  }
}

// Generate completion. Returns { text, tokensGenerated, msFirstToken, msTotal }.
// onToken(str) is called per-token for streaming UI.
export async function generate(modelKey, prompt, {
  maxTokens = 256,
  temperature = 0.7,
  topP = 0.9,
  stop = [],
  onToken = null,
  signal = null,
} = {}) {
  const ctx = await ensureLoaded(modelKey);
  const t0 = performance.now();
  let firstTokenAt = null;
  let tokenCount = 0;

  const listener = await CapacitorLlama.addListener('onToken', (ev) => {
    if (ev.contextId !== ctx.id) return;
    if (firstTokenAt === null) firstTokenAt = performance.now() - t0;
    tokenCount++;
    if (onToken) onToken(ev.tokenResult?.token ?? '');
  });

  const abortHandler = () => CapacitorLlama.stopCompletion({ id: ctx.id }).catch(() => {});
  if (signal) signal.addEventListener('abort', abortHandler);

  try {
    const res = await CapacitorLlama.completion({
      id: ctx.id,
      params: {
        prompt,
        n_predict: maxTokens,
        temperature,
        top_p: topP,
        stop,
        emit_partial_completion: !!onToken,
      },
    });
    const ms = performance.now() - t0;
    ctx.lastUsedAt = Date.now();
    bumpIdle();
    return {
      text: res.text || res.content || '',
      tokensGenerated: tokenCount,
      msFirstToken: firstTokenAt ?? ms,
      msTotal: ms,
      tokensPerSecond: tokenCount > 0 ? tokenCount / (ms / 1000) : 0,
    };
  } finally {
    await listener.remove();
    if (signal) signal.removeEventListener('abort', abortHandler);
  }
}

// Streaming chat: returns an async iterable of token strings.
// Use for roleplay & conversational UI.
export async function* stream(modelKey, prompt, opts = {}) {
  const queue = [];
  let done = false;
  let resolveWaiter = null;

  const promise = generate(modelKey, prompt, {
    ...opts,
    onToken: (t) => {
      queue.push(t);
      if (resolveWaiter) { resolveWaiter(); resolveWaiter = null; }
    },
  }).then(res => {
    done = true;
    if (resolveWaiter) { resolveWaiter(); resolveWaiter = null; }
    return res;
  });

  while (true) {
    if (queue.length > 0) yield queue.shift();
    else if (done) break;
    else await new Promise(r => { resolveWaiter = r; });
  }
  return await promise;
}

export function getActiveContext() { return _activeContext; }
