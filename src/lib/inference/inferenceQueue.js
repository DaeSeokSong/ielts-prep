// src/lib/inference/inferenceQueue.js — single-active-model swap policy
// Different adapters share device memory; we serialise jobs and unload others
// when a job needs a model that isn't currently active.
//
// Usage:
//   await queue.run('gemma',   () => gemmaAdapter.generateQuestion(...));
//   await queue.run('roberta', () => robertaAdapter.scoreWriting(essay));
//   await queue.run('whisper', () => whisperAdapter.transcribe(blob));

import * as gemma from './gemmaAdapter.js';
import * as roberta from './robertaAdapter.js';
import * as whisper from './whisperAdapter.js';

const ADAPTERS = {
  gemma:   { warmup: gemma.warmup,   release: gemma.release,   isLoaded: false },
  roberta: { warmup: roberta.warmup, release: roberta.unload,  isLoaded: false },
  whisper: { warmup: whisper.warmup, release: whisper.unload,  isLoaded: false },
};

let _activeKey = null;
let _chain = Promise.resolve();   // serialise tasks
const _listeners = new Set();

function emit(event) {
  for (const l of _listeners) {
    try { l(event); } catch (e) { console.warn(e); }
  }
}

export function onEvent(cb) {
  _listeners.add(cb);
  return () => _listeners.delete(cb);
}

async function swapTo(key) {
  if (_activeKey === key) return;
  if (_activeKey) {
    emit({ type: 'unload', key: _activeKey });
    try { await ADAPTERS[_activeKey].release(); }
    catch (e) { console.warn('release failed', _activeKey, e); }
    ADAPTERS[_activeKey].isLoaded = false;
  }
  emit({ type: 'load-start', key });
  await ADAPTERS[key].warmup();
  ADAPTERS[key].isLoaded = true;
  _activeKey = key;
  emit({ type: 'load-end', key });
}

// Run a job that needs `modelKey` loaded. Tasks are serialised globally.
export function run(modelKey, fn) {
  const next = _chain.then(async () => {
    if (!ADAPTERS[modelKey]) throw new Error('Unknown model: ' + modelKey);
    await swapTo(modelKey);
    emit({ type: 'job-start', key: modelKey });
    try {
      const out = await fn();
      emit({ type: 'job-end', key: modelKey, success: true });
      return out;
    } catch (e) {
      emit({ type: 'job-end', key: modelKey, success: false, error: String(e) });
      throw e;
    }
  });
  _chain = next.catch(() => {});  // continue queue on error
  return next;
}

// Force-release everything (e.g., low memory warning, app background).
export async function releaseAll() {
  for (const k of Object.keys(ADAPTERS)) {
    if (ADAPTERS[k].isLoaded) {
      try { await ADAPTERS[k].release(); } catch (e) {}
      ADAPTERS[k].isLoaded = false;
    }
  }
  _activeKey = null;
  emit({ type: 'release-all' });
}

export function getActive() { return _activeKey; }
export function getStatus() {
  return Object.fromEntries(
    Object.entries(ADAPTERS).map(([k, v]) => [k, { loaded: v.isLoaded, active: _activeKey === k }])
  );
}
