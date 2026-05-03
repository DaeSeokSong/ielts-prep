// src/lib/subscription.js — subscription tier + entitlement gating
//
// On-device app keeps all inference local, but tiers gate FEATURE breadth
// rather than compute cost. Free tier proves value; paid tiers unlock the
// full personalised coach experience.
//
// Backend integration (RevenueCat / Google Play Billing / App Store) is a
// TODO — current implementation lets entitlements be set locally for testing
// and reads/writes localStorage. Receipt validation happens later via
// RevenueCat Webhook + signed entitlement JWT cached in localStorage.
//
// Pricing (KRW + USD; on-device inference → near-zero ops cost):
//   - Plus    ₩1,900 / mo   |  $1.49 / mo
//             ₩19,900 / yr  |  $14.99 / yr
//   - Premium ₩4,900 / mo   |  $3.99 / mo
//             ₩49,900 / yr  |  $39.99 / yr
//   - 7일 무료 체험 (Premium)
// USD prices follow Apple/Google common .99 endings.
// At checkout, Apple/Google auto-localise prices for ~150 markets.

const KEY_ENT = 'ielts_subscription_v1';

// ─── Plan catalog ──────────────────────────────────────────────────────────
export const PLANS = [
  {
    id: 'free',
    name_ko: '무료', name_en: 'Free',
    priceMonthlyKRW: 0,
    priceYearlyKRW: 0,
    priceMonthlyUSD: 0,
    priceYearlyUSD: 0,
    badge: null,
    features_ko: [
      '4개 스킬 모두 학습',
      '하루 문제 5개',
      '하루 단어 10개',
      '데일리 스피킹 챌린지',
      '온보딩 진단 1회',
    ],
    features_en: [
      'All 4 skills',
      '5 problems / day',
      '10 vocab cards / day',
      'Daily speaking challenge',
      'One-time diagnostic',
    ],
    limits: {
      problemsPerDay: 5,
      vocabPerDay: 10,
      mocksPerMonth: 0,
      writingFeedbackPerWeek: 1,
      speakingPerDay: 1,
      roleplay: false,
      coach: false,
      personalLora: false,
      darkMode: true,
      languageToggle: true,
    },
  },
  {
    id: 'plus',
    name_ko: 'Plus', name_en: 'Plus',
    priceMonthlyKRW: 1900,
    priceYearlyKRW: 19900,
    priceMonthlyUSD: 1.49,
    priceYearlyUSD: 14.99,
    badge: null,
    features_ko: [
      '무료 기능 전체',
      '문제 무제한',
      '단어 무제한',
      '오답 노트 + SRS 복습',
      '월 모의고사 2회',
      '롤플레이 시나리오 10개',
    ],
    features_en: [
      'Everything in Free',
      'Unlimited problems',
      'Unlimited vocab',
      'SRS review queue',
      '2 mock tests / month',
      '10 roleplay scenarios',
    ],
    limits: {
      problemsPerDay: Infinity,
      vocabPerDay: Infinity,
      mocksPerMonth: 2,
      writingFeedbackPerWeek: 5,
      speakingPerDay: 5,
      roleplay: true,
      coach: false,
      personalLora: false,
      darkMode: true,
      languageToggle: true,
    },
  },
  {
    id: 'premium',
    name_ko: 'Premium', name_en: 'Premium',
    priceMonthlyKRW: 4900,
    priceYearlyKRW: 49900,
    priceMonthlyUSD: 3.99,
    priceYearlyUSD: 39.99,
    badge: 'best',
    trialDays: 7,
    features_ko: [
      'Plus 기능 전체',
      '모의고사 무제한',
      'AI 라이팅 첨삭 무제한',
      'AI 스피킹 발음 평가 무제한',
      '주간 AI 코치 인사이트',
      '약점 기반 동적 커리큘럼',
      '개인 어휘 노트 + LoRA 코치',
    ],
    features_en: [
      'Everything in Plus',
      'Unlimited mock tests',
      'Unlimited AI writing feedback',
      'Unlimited AI speaking analysis',
      'Weekly AI coach insight',
      'Adaptive weakness curriculum',
      'Personal vocab notebook + LoRA coach',
    ],
    limits: {
      problemsPerDay: Infinity,
      vocabPerDay: Infinity,
      mocksPerMonth: Infinity,
      writingFeedbackPerWeek: Infinity,
      speakingPerDay: Infinity,
      roleplay: true,
      coach: true,
      personalLora: true,
      darkMode: true,
      languageToggle: true,
    },
  },
];

const FREE = PLANS[0];

// ─── Entitlement state (localStorage) ──────────────────────────────────────
function loadEntitlement() {
  try {
    const raw = localStorage.getItem(KEY_ENT);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function saveEntitlement(e) {
  try { localStorage.setItem(KEY_ENT, JSON.stringify(e)); } catch (_) {}
  window.dispatchEvent(new CustomEvent('ielts_subscription_change'));
}

export function getCurrentPlan() {
  const e = loadEntitlement();
  if (!e || !e.planId) return FREE;
  if (e.expiresAt && e.expiresAt < Date.now()) return FREE;
  const p = PLANS.find(x => x.id === e.planId);
  return p || FREE;
}

export function getEntitlement() {
  const e = loadEntitlement();
  const plan = getCurrentPlan();
  return {
    planId: plan.id,
    plan,
    inTrial: !!(e?.trialEndsAt && e.trialEndsAt > Date.now()),
    trialEndsAt: e?.trialEndsAt || null,
    expiresAt: e?.expiresAt || null,
    cycle: e?.cycle || null,           // 'monthly' | 'yearly'
    productId: e?.productId || null,    // store SKU
    receipt: e?.receipt || null,        // server-validated token
  };
}

// Local-test entitlement set (NOT for production — backend issues a JWT instead).
export function setEntitlementLocal({ planId, cycle = 'monthly', durationDays }) {
  const plan = PLANS.find(p => p.id === planId);
  if (!plan) throw new Error('Unknown plan: ' + planId);
  const now = Date.now();
  const days = durationDays ?? (cycle === 'yearly' ? 365 : 30);
  saveEntitlement({
    planId,
    cycle,
    grantedAt: now,
    expiresAt: now + days * 24 * 60 * 60 * 1000,
  });
}

// 7-day trial — only for premium / pro.
export function startTrial({ planId }) {
  const plan = PLANS.find(p => p.id === planId);
  if (!plan?.trialDays) throw new Error('No trial available for ' + planId);
  const cur = loadEntitlement();
  if (cur?.trialUsed) throw new Error('Trial already used');
  const now = Date.now();
  const trialEnd = now + plan.trialDays * 24 * 60 * 60 * 1000;
  saveEntitlement({
    planId,
    cycle: 'trial',
    grantedAt: now,
    trialEndsAt: trialEnd,
    expiresAt: trialEnd,
    trialUsed: true,
  });
  return { trialEndsAt: trialEnd };
}

export function cancelSubscription() {
  saveEntitlement(null);
}

// ─── Entitlement helpers (use across UI) ───────────────────────────────────
export function hasFeature(featureKey) {
  const plan = getCurrentPlan();
  return !!plan.limits[featureKey];
}

export function getLimit(limitKey) {
  const plan = getCurrentPlan();
  return plan.limits[limitKey] ?? 0;
}

// Increment-and-check pattern. Each "consumable" limit (problems, mocks, etc.)
// has its own daily/weekly counter in localStorage.
const COUNTER_KEY = 'ielts_usage_counters_v1';
const PERIODS = {
  problemsPerDay: 'day', vocabPerDay: 'day', speakingPerDay: 'day',
  writingFeedbackPerWeek: 'week', mocksPerMonth: 'month',
};

function periodKey(period) {
  const d = new Date();
  if (period === 'day')  return `d:${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  if (period === 'week') {
    const onejan = new Date(d.getFullYear(), 0, 1);
    const week = Math.ceil((((d - onejan) / 86400000) + onejan.getDay() + 1) / 7);
    return `w:${d.getFullYear()}-${week}`;
  }
  if (period === 'month') return `m:${d.getFullYear()}-${d.getMonth()}`;
  return 'all';
}

function loadCounters() {
  try { return JSON.parse(localStorage.getItem(COUNTER_KEY) || '{}'); }
  catch (e) { return {}; }
}
function saveCounters(c) {
  try { localStorage.setItem(COUNTER_KEY, JSON.stringify(c)); } catch (e) {}
}

export function consume(limitKey) {
  const limit = getLimit(limitKey);
  if (limit === Infinity) return { allowed: true, remaining: Infinity };
  const period = PERIODS[limitKey] || 'day';
  const key = `${limitKey}:${periodKey(period)}`;
  const counters = loadCounters();
  const used = counters[key] || 0;
  if (used >= limit) return { allowed: false, remaining: 0, limit, used };
  counters[key] = used + 1;
  saveCounters(counters);
  return { allowed: true, remaining: limit - used - 1, limit, used: used + 1 };
}

export function peekUsage(limitKey) {
  const limit = getLimit(limitKey);
  if (limit === Infinity) return { used: 0, limit: Infinity, remaining: Infinity };
  const period = PERIODS[limitKey] || 'day';
  const key = `${limitKey}:${periodKey(period)}`;
  const used = loadCounters()[key] || 0;
  return { used, limit, remaining: Math.max(0, limit - used) };
}

// ─── React hook ────────────────────────────────────────────────────────────
import React from 'react';
export function useEntitlement() {
  const [ent, setEnt] = React.useState(() => getEntitlement());
  React.useEffect(() => {
    const h = () => setEnt(getEntitlement());
    window.addEventListener('ielts_subscription_change', h);
    return () => window.removeEventListener('ielts_subscription_change', h);
  }, []);
  return ent;
}

// ─── TODO (server-backed billing) ──────────────────────────────────────────
// 1) Install RevenueCat (or Glassfy) Capacitor plugin
// 2) Map productIds: ielts_plus_monthly, ielts_plus_yearly, ielts_premium_monthly,
//    ielts_premium_yearly, ielts_pro_monthly, ielts_pro_yearly
// 3) On purchase success → backend POST /entitlement/sync → returns signed JWT
//    JWT contains {userId, planId, cycle, expiresAt} with backend signature.
// 4) Replace setEntitlementLocal with setEntitlementFromJwt(token) that
//    verifies signature, then writes the same shape to localStorage.
// 5) Periodic re-validation (every 24h) via RevenueCat /subscriber endpoint.
// 6) Refund flow for 'pro' score guarantee — see backend /refund/score-miss.
