// src/lib/device.js — device capability detection + tier policy
//
// Tiers determine which model variants to download:
//   high  (RAM ≥ 6 GB, ≥ 6 cores)  → full models (Gemma 4 E2B, Whisper Small, RoBERTa)
//   mid   (RAM 4–6 GB, ≥ 4 cores)  → full models, but warn about latency
//   low   (RAM < 4 GB or < 4 cores) → fallback models (Gemma 3 270M, Whisper tiny, no RoBERTa)
//
// On Web: navigator.deviceMemory + navigator.hardwareConcurrency
// On Capacitor native: prefer @capacitor/device plugin if installed; otherwise
//   estimate via UA (best-effort).

const TIER_OVERRIDE_KEY = 'ielts_tier_override';

export function browserCapability() {
  const ram = typeof navigator !== 'undefined' && navigator.deviceMemory
    ? navigator.deviceMemory : null;        // some browsers cap at 8
  const cores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency
    ? navigator.hardwareConcurrency : null;
  return {
    ramGB: ram,
    cores,
    ua: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
  };
}

export function classifyTier(cap = browserCapability()) {
  // Manual override always wins
  try {
    const o = localStorage.getItem(TIER_OVERRIDE_KEY);
    if (o === 'high' || o === 'mid' || o === 'low') return o;
  } catch (e) {}

  const { ramGB, cores } = cap;
  // Conservative: missing data → assume mid (safer than low, less risky than high)
  if (ramGB == null && cores == null) return 'mid';
  const ram = ramGB ?? 4;
  const cpu = cores ?? 4;
  if (ram >= 6 && cpu >= 6) return 'high';
  if (ram >= 4 && cpu >= 4) return 'mid';
  return 'low';
}

export function setTierOverride(tier) {
  try {
    if (tier == null) localStorage.removeItem(TIER_OVERRIDE_KEY);
    else localStorage.setItem(TIER_OVERRIDE_KEY, tier);
    window.dispatchEvent(new CustomEvent('ielts_tier_change', { detail: tier }));
  } catch (e) {}
}

export function getTierOverride() {
  try { return localStorage.getItem(TIER_OVERRIDE_KEY) || null; } catch (e) { return null; }
}

// Given a manifest, return the model list appropriate for this tier.
//   high/mid: manifest.models as-is (required ones)
//   low:      substitute via manifest.fallback.low_ram[].replaces
//
// Result entries always carry .key, .url, .sizeBytes, .role, plus original metadata
// for display. Caller iterates and downloads.
export function selectModelsForTier(manifest, tier) {
  const required = manifest.models.filter(m => m.required);
  if (tier !== 'low') return required;

  const lowFallbacks = manifest.fallback?.low_ram || [];
  return required.map(m => {
    const fb = lowFallbacks.find(f => f.replaces === m.key);
    if (!fb) return m;
    return {
      ...m,
      key: fb.key,
      url: fb.url,
      sizeBytes: fb.sizeBytes,
      sizeHuman: bytesHuman(fb.sizeBytes),
      displayName: m.displayName + ' (light)',
      _replacedBy: m.key,
    };
  }).filter(m => m.key !== 'ielts-essay-scorer' || tier !== 'low');
  // RoBERTa (~360MB) skipped on low-tier; rule-based fallback in robertaAdapter takes over.
}

function bytesHuman(b) {
  if (b >= 1e9) return (b / 1e9).toFixed(2) + ' GB';
  if (b >= 1e6) return (b / 1e6).toFixed(0) + ' MB';
  return b + ' B';
}

// Convenience: total bytes for a list returned from selectModelsForTier
export function totalBytes(modelList) {
  return modelList.reduce((a, m) => a + (m.sizeBytes || 0), 0);
}

export function tierDescription(tier, lang = 'ko') {
  const map = {
    ko: {
      high: { label: '고성능', note: '최고 정확도의 채점·피드백·발음 평가. 응답 빠름.' },
      mid:  { label: '중간',   note: '정확한 채점·피드백·발음 평가. 응답 다소 느릴 수 있어요.' },
      low:  { label: '저사양', note: '경량 모델로 가벼운 채점·피드백 제공. 일부 기능 간소화.' },
    },
    en: {
      high: { label: 'High',   note: 'Highest-accuracy grading, feedback, and pronunciation. Fast.' },
      mid:  { label: 'Medium', note: 'Accurate grading and feedback. May be slower on long inputs.' },
      low:  { label: 'Low',    note: 'Light models for quick grading and feedback. Some features simplified.' },
    },
  };
  return map[lang]?.[tier] || map.en[tier];
}
