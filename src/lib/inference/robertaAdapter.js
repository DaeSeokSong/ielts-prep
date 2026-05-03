// src/lib/inference/robertaAdapter.js — IELTS writing 4-dim scoring (RoBERTa)
// Uses Transformers.js (ONNX runtime) to load KevSun/IELTS_essay_scoring.
// If the original repo has no ONNX, fall back to Xenova mirror or rule-based.
//
// Output shape:
//   { TR: 6.5, CC: 6.0, LR: 6.5, GR: 7.0, overall: 6.5, source: 'roberta'|'fallback' }

import { pipeline, env } from '@huggingface/transformers';

// Allow remote model fetch + local cache (Transformers.js uses IndexedDB)
env.allowLocalModels = false;
env.allowRemoteModels = true;

const MODEL_ID = 'KevSun/IELTS_essay_scoring';
const FALLBACK_LABELS = ['Task Response', 'Coherence & Cohesion', 'Lexical Resource', 'Grammar', 'Overall'];

let _pipeline = null;
let _loadFailed = false;

async function loadPipeline() {
  if (_pipeline) return _pipeline;
  if (_loadFailed) return null;
  try {
    _pipeline = await pipeline('text-classification', MODEL_ID, {
      // Multi-label regression: KevSun model outputs 5 dimensions
      // The pipeline will detect via model config; we configure topK at call time.
    });
    return _pipeline;
  } catch (e) {
    console.warn('RoBERTa load failed, will use fallback:', e.message);
    _loadFailed = true;
    return null;
  }
}

// Heuristic fallback if ONNX model unavailable.
// Tracks essay length, lexical diversity, and basic structure markers.
function fallbackScore(essay) {
  const words = essay.trim().split(/\s+/).filter(Boolean);
  const wc = words.length;
  const unique = new Set(words.map(w => w.toLowerCase().replace(/[^a-z]/g, ''))).size;
  const ttr = wc > 0 ? unique / wc : 0;
  const sentences = essay.split(/[.!?]+/).filter(s => s.trim().length > 5);
  const avgSentLen = sentences.length ? wc / sentences.length : 0;

  const hasIntro = /\b(in this essay|firstly|to begin|nowadays|recently)\b/i.test(essay.slice(0, 200));
  const hasConclusion = /\b(in conclusion|to conclude|in summary|overall)\b/i.test(essay.slice(-300));
  const cohesion = (essay.match(/\b(however|moreover|furthermore|therefore|consequently|in addition|on the other hand|for example|for instance)\b/gi) || []).length;

  const TR = Math.max(5.0, Math.min(8.0,
    5.5 + (wc >= 250 ? 0.5 : -0.5) + (hasIntro ? 0.3 : 0) + (hasConclusion ? 0.3 : 0)
  ));
  const CC = Math.max(5.0, Math.min(8.0,
    5.5 + Math.min(1.5, cohesion * 0.2) + (hasIntro && hasConclusion ? 0.3 : 0)
  ));
  const LR = Math.max(5.0, Math.min(8.5,
    5.0 + ttr * 5  // type-token ratio: 0.5 → +2.5
  ));
  const GR = Math.max(5.0, Math.min(8.0,
    5.5 + (avgSentLen >= 12 && avgSentLen <= 22 ? 0.7 : 0)
  ));
  const overall = Math.round(((TR + CC + LR + GR) / 4) * 2) / 2;

  return {
    TR: Math.round(TR * 2) / 2,
    CC: Math.round(CC * 2) / 2,
    LR: Math.round(LR * 2) / 2,
    GR: Math.round(GR * 2) / 2,
    overall,
    source: 'fallback',
    notes: { wordCount: wc, ttr: +ttr.toFixed(2), avgSentLen: +avgSentLen.toFixed(1), cohesionMarkers: cohesion },
  };
}

// Main scoring entry point.
export async function scoreWriting(essay) {
  if (!essay || essay.trim().split(/\s+/).filter(Boolean).length < 50) {
    return { TR: null, CC: null, LR: null, GR: null, overall: null,
             source: 'too-short', notes: { wordCount: essay.split(/\s+/).filter(Boolean).length } };
  }

  const pipe = await loadPipeline();
  if (!pipe) {
    return fallbackScore(essay);
  }

  try {
    // Multi-output classification: model returns scores per band dim
    const result = await pipe(essay, { topk: 5 });
    // Result interpretation depends on model's label_to_id; we map index→band.
    // KevSun outputs continuous 0-9 normalized; pipeline returns probability per class.
    // For prototype: convert top label score → band.
    const arr = Array.isArray(result) ? result : [result];
    const dims = {};
    for (const r of arr) {
      const label = r.label || '';
      const band = Math.round((r.score * 9) * 2) / 2;
      if (/task|achievement|response/i.test(label)) dims.TR = band;
      else if (/coher|cohesion/i.test(label)) dims.CC = band;
      else if (/lexic|vocab/i.test(label)) dims.LR = band;
      else if (/gramm/i.test(label)) dims.GR = band;
      else if (/overall/i.test(label)) dims.overall = band;
    }
    if (dims.overall == null) {
      const present = ['TR', 'CC', 'LR', 'GR'].map(k => dims[k]).filter(v => v != null);
      dims.overall = present.length
        ? Math.round((present.reduce((a, b) => a + b, 0) / present.length) * 2) / 2
        : null;
    }
    return { ...dims, source: 'roberta' };
  } catch (e) {
    console.warn('RoBERTa inference failed, using fallback:', e);
    return fallbackScore(essay);
  }
}

export async function warmup() {
  await loadPipeline();
}

export function unload() {
  if (_pipeline) {
    try { _pipeline.dispose && _pipeline.dispose(); } catch (e) {}
    _pipeline = null;
  }
}
