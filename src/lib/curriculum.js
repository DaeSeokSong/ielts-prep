// src/lib/curriculum.js — adaptive daily curriculum + D-day pacing
// Combines progress.jsx (per-section accuracy), user goals (target band, test date),
// and weakness ranking to produce today's recommended tasks.

import { loadProgress, estimateBand } from './progress.jsx';
import { getQueueStats } from './srs.js';

const PROFILE_KEY = 'ielts_user_profile_v1';

// Saved during onboarding; can be edited in Goal_Setting screen later.
const DEFAULT_PROFILE = {
  targetOverall: 7.0,
  targets: { listening: 7.0, reading: 7.0, writing: 7.0, speaking: 7.0 },
  testDate: null,        // ISO yyyy-mm-dd
  weakness: [],          // ['writing', 'speaking']
  dailyMinutes: 30,
  studyStyle: 'balanced',// 'visual' | 'audio' | 'realistic' | 'balanced'
  preferredHour: 21,     // 0-23
};

export function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : { ...DEFAULT_PROFILE };
  } catch (e) { return { ...DEFAULT_PROFILE }; }
}

export function saveProfile(patch) {
  const cur = loadProfile();
  const next = { ...cur, ...patch };
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(next)); } catch (e) {}
  window.dispatchEvent(new CustomEvent('ielts_profile_change'));
  return next;
}

// Days remaining until the test (negative if past).
export function daysUntilTest(profile = loadProfile()) {
  if (!profile.testDate) return null;
  const target = new Date(profile.testDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / (24 * 60 * 60 * 1000));
}

// Rank sections by gap (target - predicted). Highest gap = highest priority.
export function rankWeaknesses(profile = loadProfile()) {
  const prog = loadProgress();
  const sections = ['reading', 'listening', 'writing', 'speaking'];
  return sections.map(s => {
    const target = profile.targets[s] ?? profile.targetOverall;
    const predicted = estimateBand(s, prog) ?? 6.0;
    return { section: s, target, predicted, gap: target - predicted };
  }).sort((a, b) => b.gap - a.gap);
}

// Generate today's tasks based on weakness ranking, daily budget, and SRS due items.
// Returns array of { id, section, type, label_ko, label_en, minutes, action }.
export function todaysTasks(profile = loadProfile()) {
  const rank = rankWeaknesses(profile);
  const srs = getQueueStats();
  const daily = profile.dailyMinutes || 30;

  const tasks = [];
  let budget = daily;

  // 1) SRS review if due (always first, max 5 min)
  if (srs.due > 0) {
    const m = Math.min(5, budget);
    tasks.push({
      id: 'srs',
      kind: 'srs',
      label_ko: `복습 ${srs.due}개`,
      label_en: `Review ${srs.due}`,
      minutes: m,
      action: { screen: 'Vocab_Review' },
    });
    budget -= m;
  }

  // 2) Top weakness — focused practice (~ 50-60% of remaining)
  if (budget > 5 && rank.length) {
    const top = rank[0];
    const m = Math.min(Math.round(budget * 0.6), 20);
    tasks.push({
      id: 'weak-' + top.section,
      kind: 'practice',
      section: top.section,
      label_ko: `${secKo(top.section)} 약점 집중`,
      label_en: `${secEn(top.section)} weak focus`,
      minutes: m,
      action: { screen: 'Practice_Section', props: { section: top.section, filter: 'weak' } },
    });
    budget -= m;
  }

  // 3) Second weakness — light practice (~ remaining)
  if (budget > 5 && rank.length > 1) {
    const second = rank[1];
    const m = Math.min(budget, 12);
    tasks.push({
      id: 'second-' + second.section,
      kind: 'practice',
      section: second.section,
      label_ko: `${secKo(second.section)} 가볍게`,
      label_en: `${secEn(second.section)} light`,
      minutes: m,
      action: { screen: 'Practice_Section', props: { section: second.section } },
    });
    budget -= m;
  }

  // 4) Speaking daily challenge if budget allows
  if (budget > 3) {
    tasks.push({
      id: 'speak-daily',
      kind: 'speaking',
      label_ko: '스피킹 데일리 챌린지',
      label_en: 'Speaking daily challenge',
      minutes: Math.min(budget, 5),
      action: { screen: 'Speaking_Session', props: { type: 'daily' } },
    });
  }

  return tasks;
}

// Suggested daily minutes given current gap and days remaining.
// Heuristic: bigger gap × less days = more daily minutes.
export function suggestDailyMinutes(profile = loadProfile()) {
  const dleft = daysUntilTest(profile);
  if (!dleft || dleft <= 0) return profile.dailyMinutes || 30;
  const rank = rankWeaknesses(profile);
  const totalGap = rank.reduce((a, r) => a + Math.max(0, r.gap), 0);
  // Each 0.5 band gap × needed lift over 60 days ≈ 5 min/day baseline
  const base = 20;
  const stretch = Math.round((totalGap / 0.5) * (60 / Math.max(7, dleft)) * 5);
  return Math.max(15, Math.min(120, base + stretch));
}

// Curriculum status summary for the home card.
export function curriculumStatus() {
  const profile = loadProfile();
  const dleft = daysUntilTest(profile);
  const rank = rankWeaknesses(profile);
  const tasks = todaysTasks(profile);
  const recommended = suggestDailyMinutes(profile);

  return {
    dleft,
    targetOverall: profile.targetOverall,
    weakest: rank[0] || null,
    rank,
    tasks,
    recommendedMinutes: recommended,
    actualMinutes: profile.dailyMinutes,
    paceWarning: recommended > profile.dailyMinutes + 10
      ? { ko: '시험까지 시간 부족 — 일일 학습량 늘리는 걸 권장합니다.',
          en: 'Tight schedule — consider increasing daily minutes.' }
      : null,
  };
}

function secKo(s) { return { reading:'리딩', listening:'리스닝', writing:'라이팅', speaking:'스피킹' }[s] || s; }
function secEn(s) { return { reading:'Reading', listening:'Listening', writing:'Writing', speaking:'Speaking' }[s] || s; }

// React hook
import React from 'react';
export function useProfile() {
  const [p, setP] = React.useState(() => loadProfile());
  React.useEffect(() => {
    const h = () => setP(loadProfile());
    window.addEventListener('ielts_profile_change', h);
    return () => window.removeEventListener('ielts_profile_change', h);
  }, []);
  return p;
}
