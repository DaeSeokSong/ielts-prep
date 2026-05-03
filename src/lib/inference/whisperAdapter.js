// src/lib/inference/whisperAdapter.js — Speech-to-text (Whisper Small)
// Uses Transformers.js automatic-speech-recognition pipeline (ONNX).
// Manifest declares ggml-small.bin (whisper.cpp), but for the web/PWA build
// we use Xenova's ONNX-converted equivalents which Transformers.js supports natively.

import { pipeline, env } from '@huggingface/transformers';

env.allowLocalModels = false;
env.allowRemoteModels = true;

const MODEL_ID = 'Xenova/whisper-small';      // ONNX-quantized for web
const FALLBACK_MODEL = 'Xenova/whisper-tiny.en'; // 39 MB, English-only fallback

let _pipeline = null;
let _modelUsed = null;

async function loadPipeline(preferTiny = false) {
  const target = preferTiny ? FALLBACK_MODEL : MODEL_ID;
  if (_pipeline && _modelUsed === target) return _pipeline;
  try {
    _pipeline = await pipeline('automatic-speech-recognition', target);
    _modelUsed = target;
    return _pipeline;
  } catch (e) {
    if (!preferTiny) {
      console.warn('Whisper small load failed, retrying tiny:', e.message);
      return loadPipeline(true);
    }
    throw e;
  }
}

// Convert browser Blob/File to Float32Array @ 16 kHz (whisper requirement).
async function decodeAudio(blob) {
  const buf = await blob.arrayBuffer();
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  const ac = new AudioCtor({ sampleRate: 16000 });
  const decoded = await ac.decodeAudioData(buf);
  let mono;
  if (decoded.numberOfChannels === 1) {
    mono = decoded.getChannelData(0);
  } else {
    const c0 = decoded.getChannelData(0);
    const c1 = decoded.getChannelData(1);
    mono = new Float32Array(c0.length);
    for (let i = 0; i < c0.length; i++) mono[i] = (c0[i] + c1[i]) * 0.5;
  }
  ac.close && ac.close();
  return mono;
}

// Main transcription entry.
// audio: Blob | ArrayBuffer | Float32Array
// opts: { language?: 'en'|'ko', task?: 'transcribe'|'translate', returnTimestamps?: bool }
export async function transcribe(audio, opts = {}) {
  const pipe = await loadPipeline();
  let signal;
  if (audio instanceof Blob) signal = await decodeAudio(audio);
  else if (audio instanceof ArrayBuffer) signal = await decodeAudio(new Blob([audio]));
  else if (audio instanceof Float32Array) signal = audio;
  else throw new Error('Unsupported audio type: ' + typeof audio);

  const t0 = performance.now();
  const out = await pipe(signal, {
    language: opts.language || 'english',
    task: opts.task || 'transcribe',
    return_timestamps: opts.returnTimestamps ?? false,
    chunk_length_s: 30,
    stride_length_s: 5,
  });
  const ms = performance.now() - t0;

  return {
    text: (out.text || '').trim(),
    chunks: out.chunks || null,
    durationMs: ms,
    audioLengthSec: signal.length / 16000,
    rtf: ms / 1000 / (signal.length / 16000),  // realtime factor: <1 = faster than realtime
    model: _modelUsed,
  };
}

// Quick word-per-minute calculation for fluency rubric input.
export function wpm(transcription) {
  if (!transcription.audioLengthSec) return null;
  const words = (transcription.text.match(/\S+/g) || []).length;
  return Math.round(words / (transcription.audioLengthSec / 60));
}

// Filler-word detector (rough heuristic; replace with rubric model later).
const FILLERS = ['um', 'uh', 'er', 'ah', 'like', 'you know', 'i mean', 'sort of', 'kind of'];
export function fillerCount(text) {
  const lower = ' ' + text.toLowerCase() + ' ';
  let n = 0;
  for (const f of FILLERS) {
    const re = new RegExp('\\b' + f.replace(/ /g, '\\s+') + '\\b', 'g');
    n += (lower.match(re) || []).length;
  }
  return n;
}

export async function warmup() {
  await loadPipeline();
}

export function unload() {
  if (_pipeline) {
    try { _pipeline.dispose && _pipeline.dispose(); } catch (e) {}
    _pipeline = null;
    _modelUsed = null;
  }
}
