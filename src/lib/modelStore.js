// src/lib/modelStore.js — model asset download manager
// Loads manifest.json, tracks per-model status, downloads with progress.
// Web: uses fetch + ReadableStream + Cache API.
// Native (Capacitor): would use Filesystem.downloadFile (Phase 2/native).

import { classifyTier, selectModelsForTier, totalBytes } from './device.js';

const STATUS_KEY = 'ielts_model_status_v1';
const CACHE_NAME = 'ielts-models-v1';
const MANIFEST_URL = '/models/manifest.json';
const INSTALLED_VERSION_KEY = 'ielts_manifest_version';

let _manifestCache = null;

export async function loadManifest() {
  if (_manifestCache) return _manifestCache;
  const res = await fetch(MANIFEST_URL);
  if (!res.ok) throw new Error('manifest load failed: ' + res.status);
  _manifestCache = await res.json();
  return _manifestCache;
}

function loadStatus() {
  try {
    const raw = localStorage.getItem(STATUS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveStatus(status) {
  try { localStorage.setItem(STATUS_KEY, JSON.stringify(status)); } catch (e) {}
  window.dispatchEvent(new CustomEvent('ielts_model_status_change'));
}

export function getStatus(key) {
  const all = loadStatus();
  return all[key] || { state: 'not-downloaded', bytesDownloaded: 0 };
}

export function setStatus(key, patch) {
  const all = loadStatus();
  all[key] = { ...(all[key] || {}), ...patch };
  saveStatus(all);
}

// Check if a URL is already in CacheStorage (browser)
async function isCached(url) {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(CACHE_NAME);
    const match = await cache.match(url);
    return !!match;
  } catch (e) {
    return false;
  }
}

// Resolve a model entry across required + low_ram fallback (key may refer to either).
async function resolveModel(modelKey) {
  const manifest = await loadManifest();
  const m = manifest.models.find(x => x.key === modelKey);
  if (m) return m;
  const fb = manifest.fallback?.low_ram?.find(x => x.key === modelKey);
  if (fb) {
    // Re-hydrate display fields from the model it replaces
    const replaced = manifest.models.find(x => x.key === fb.replaces);
    return { ...replaced, ...fb, displayName: (replaced?.displayName || fb.key) + ' (light)' };
  }
  return null;
}

// Returns the list of models the device should download (tier-aware).
export async function getRequiredModels(tier) {
  const manifest = await loadManifest();
  const t = tier || classifyTier();
  return selectModelsForTier(manifest, t);
}

export async function getRequiredTotalBytes(tier) {
  const list = await getRequiredModels(tier);
  return totalBytes(list);
}

// Download a model with streaming progress; cache in CacheStorage.
// onProgress({loaded, total, ratio})
export async function downloadModel(modelKey, { onProgress, signal } = {}) {
  const model = await resolveModel(modelKey);
  if (!model) throw new Error('Unknown model: ' + modelKey);

  // Already cached?
  if (await isCached(model.url)) {
    setStatus(modelKey, { state: 'ready', bytesDownloaded: model.sizeBytes });
    return { cached: true };
  }

  setStatus(modelKey, { state: 'downloading', bytesDownloaded: 0 });

  const res = await fetch(model.url, { signal });
  if (!res.ok) {
    setStatus(modelKey, { state: 'error', error: 'HTTP ' + res.status });
    throw new Error(`download failed: ${model.url} → ${res.status}`);
  }

  const total = Number(res.headers.get('content-length')) || model.sizeBytes;
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  let lastEmit = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    const now = Date.now();
    if (onProgress && (now - lastEmit > 200 || loaded === total)) {
      onProgress({ loaded, total, ratio: total ? loaded / total : 0 });
      lastEmit = now;
    }
  }

  const blob = new Blob(chunks);

  // SHA-256 verification (skipped if manifest declares "TBD")
  if (model.sha256 && model.sha256 !== 'TBD' && typeof crypto?.subtle !== 'undefined') {
    const buf = await blob.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buf);
    const hex = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    if (hex !== model.sha256.toLowerCase()) {
      setStatus(modelKey, { state: 'error', error: `sha256 mismatch (expected ${model.sha256.slice(0, 12)}…, got ${hex.slice(0, 12)}…)` });
      throw new Error(`Integrity check failed for ${modelKey}: hash mismatch`);
    }
  }

  // Store in CacheStorage so wllama / future fetches hit cache
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(CACHE_NAME);
      const response = new Response(blob, {
        headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(blob.size) },
      });
      await cache.put(model.url, response);
    } catch (e) {
      console.warn('Cache put failed (still downloaded):', e);
    }
  }

  setStatus(modelKey, { state: 'ready', bytesDownloaded: blob.size, downloadedAt: Date.now() });
  if (onProgress) onProgress({ loaded: blob.size, total: blob.size, ratio: 1 });
  return { cached: false, size: blob.size };
}

export async function downloadAll({ onModel, onTotal, signal, tier } = {}) {
  const list = await getRequiredModels(tier);
  const totalSize = totalBytes(list);
  let totalLoaded = 0;

  for (const m of list) {
    const before = totalLoaded;
    await downloadModel(m.key, {
      signal,
      onProgress: ({ loaded, total }) => {
        if (onModel) onModel({ key: m.key, loaded, total });
        if (onTotal) onTotal({
          loaded: before + loaded,
          total: totalSize,
          ratio: (before + loaded) / totalSize,
        });
      },
    });
    totalLoaded += m.sizeBytes;
    if (onTotal) onTotal({ loaded: totalLoaded, total: totalSize, ratio: totalLoaded / totalSize });
  }

  const manifest = await loadManifest();
  localStorage.setItem('ielts_models_ready', '1');
  localStorage.setItem('ielts_models_tier', tier || classifyTier());
  stampInstalledVersion(manifest.version);
  window.dispatchEvent(new CustomEvent('ielts_models_ready'));
}

export async function deleteAllModels() {
  if (typeof caches !== 'undefined') {
    try { await caches.delete(CACHE_NAME); } catch (e) {}
  }
  localStorage.removeItem(STATUS_KEY);
  localStorage.removeItem('ielts_models_ready');
  window.dispatchEvent(new CustomEvent('ielts_model_status_change'));
}

export async function getAllStatus() {
  const manifest = await loadManifest();
  return manifest.models.map(m => ({
    ...m,
    status: getStatus(m.key),
  }));
}

export function isAllReady() {
  return localStorage.getItem('ielts_models_ready') === '1';
}

// Returns one of:
//   'fresh'   — never installed
//   'current' — installed version matches the current manifest
//   'outdated' — installed version is older; user should re-download
//   'unknown' — installed but no version stored (treat as outdated)
export async function checkVersion() {
  const manifest = await loadManifest();
  const installed = (() => {
    try { return localStorage.getItem(INSTALLED_VERSION_KEY); } catch (e) { return null; }
  })();
  if (!isAllReady()) return { state: 'fresh', current: manifest.version, installed };
  if (!installed) return { state: 'unknown', current: manifest.version, installed };
  if (Number(installed) === Number(manifest.version)) {
    return { state: 'current', current: manifest.version, installed };
  }
  return { state: 'outdated', current: manifest.version, installed };
}

// After a successful downloadAll, stamp the version so future checks recognise it.
function stampInstalledVersion(version) {
  try { localStorage.setItem(INSTALLED_VERSION_KEY, String(version)); } catch (e) {}
}

// Recompute total cached size by summing entries in CacheStorage.
// Used by Settings UI for "free up storage" displays.
export async function getCachedBytes() {
  if (typeof caches === 'undefined') return 0;
  try {
    const cache = await caches.open(CACHE_NAME);
    const keys = await cache.keys();
    let bytes = 0;
    for (const req of keys) {
      const res = await cache.match(req);
      if (res) {
        const len = res.headers.get('content-length');
        if (len) bytes += Number(len);
        else {
          const blob = await res.clone().blob();
          bytes += blob.size;
        }
      }
    }
    return bytes;
  } catch (e) { return 0; }
}
