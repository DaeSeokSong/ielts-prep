// src/lib/coach.js — weekly AI coach + study-time pattern detection
//
// - logSession(secs) records the timestamp into a rolling 30-day window.
// - patternDetect() returns the most-active hour-of-day and day-of-week.
// - generateWeeklyInsight() asks Gemma for a Korean encouragement message
//   using the past 7 days of progress data; cached for 24h.

import { loadProgress } from './progress.jsx';
import { loadProfile } from './curriculum.js';

const LOG_KEY = 'ielts_session_log_v1';
const INSIGHT_KEY = 'ielts_weekly_insight_v1';
const MAX_LOG_DAYS = 30;
const ONE_DAY = 24 * 60 * 60 * 1000;

function loadLog() {
  try { return JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); }
  catch (e) { return []; }
}
function saveLog(log) {
  try { localStorage.setItem(LOG_KEY, JSON.stringify(log)); } catch (e) {}
}

// Append a session timestamp + minutes (called from progress.recordSession).
export function logSession(minutes) {
  const log = loadLog();
  const now = Date.now();
  log.push({ at: now, mins: Math.max(1, Math.round(minutes)) });
  // trim entries older than 30 days
  const cutoff = now - MAX_LOG_DAYS * ONE_DAY;
  saveLog(log.filter(e => e.at >= cutoff));
}

// Returns {hourCounts:[24], dowCounts:[7], peakHour, peakDow, totalSessions}
export function patternDetect() {
  const log = loadLog();
  const hourCounts = new Array(24).fill(0);
  const dowCounts = new Array(7).fill(0);
  for (const e of log) {
    const d = new Date(e.at);
    hourCounts[d.getHours()] += 1;
    dowCounts[d.getDay()] += 1;
  }
  const peakHour = hourCounts.indexOf(Math.max(...hourCounts));
  const peakDow = dowCounts.indexOf(Math.max(...dowCounts));
  return {
    hourCounts, dowCounts, peakHour, peakDow,
    totalSessions: log.length,
    totalMinutes: log.reduce((a, e) => a + (e.mins || 0), 0),
  };
}

// Returns last-7-days summary used for the AI prompt.
export function lastWeekSummary() {
  const prog = loadProgress();
  const log = loadLog();
  const cutoff = Date.now() - 7 * ONE_DAY;
  const week = log.filter(e => e.at >= cutoff);
  const minutes = week.reduce((a, e) => a + (e.mins || 0), 0);
  const sessions = week.length;
  const dayBuckets = new Set(week.map(e => new Date(e.at).toDateString())).size;

  return {
    weekStart: new Date(cutoff).toISOString().slice(0, 10),
    sessions, minutes, daysActive: dayBuckets,
    sectionStats: prog.sections,
    streak: prog.streak,
  };
}

// Cached insight (1 / day). Asks Gemma for encouragement + next-week focus.
export async function getWeeklyInsight({ force = false, lang = 'ko' } = {}) {
  if (!force) {
    try {
      const cached = JSON.parse(localStorage.getItem(INSIGHT_KEY) || 'null');
      if (cached && Date.now() - cached.at < ONE_DAY) return cached;
    } catch (e) {}
  }
  const summary = lastWeekSummary();
  const profile = loadProfile();
  const pattern = patternDetect();

  const prompt = `<start_of_turn>user
You are a personal IELTS study coach for a Korean learner. Read the JSON
weekly summary below and write a brief, encouraging weekly insight in
${lang === 'ko' ? 'Korean' : 'English'}.

Output exactly 3 short bullet points:
1) One specific accomplishment (cite a number).
2) The single most important focus for next week.
3) One concrete tactical tip (e.g. "Tuesday is your peak day — schedule
   the toughest task there").

Data:
${JSON.stringify({ ...summary, target: profile.targetOverall, peakHour: pattern.peakHour }, null, 2)}
<end_of_turn>
<start_of_turn>model
`;

  let text = '';
  try {
    const { run } = await import('./inference/inferenceQueue.js');
    const ctx = await import('./inference/llamaContext.js');
    const out = await run('gemma', () => ctx.generate('gemma-4-e2b-q4', prompt, {
      maxTokens: 250, temperature: 0.6, stop: ['<end_of_turn>'],
    }));
    text = out.text;
  } catch (e) {
    text = lang === 'ko'
      ? `이번 주 ${summary.daysActive}일 학습, 총 ${summary.minutes}분. 꾸준히 해주셨어요!\n다음 주는 가장 약한 영역에 집중해보세요.\n${pattern.peakHour}시 즈음에 학습이 가장 잘 풀린 패턴이에요.`
      : `${summary.daysActive} active days, ${summary.minutes} min total. Nice work.\nNext week, focus on your weakest skill.\nYou're most productive around ${pattern.peakHour}:00.`;
  }
  const insight = { text, at: Date.now(), summary, pattern };
  try { localStorage.setItem(INSIGHT_KEY, JSON.stringify(insight)); } catch (e) {}
  return insight;
}

export function clearInsight() {
  try { localStorage.removeItem(INSIGHT_KEY); } catch (e) {}
}

// React hook
import React from 'react';
export function useWeeklyInsight(lang = 'ko') {
  const [insight, setInsight] = React.useState(() => {
    try { return JSON.parse(localStorage.getItem(INSIGHT_KEY) || 'null'); }
    catch (e) { return null; }
  });
  const [loading, setLoading] = React.useState(false);

  const refresh = React.useCallback(async (force = false) => {
    setLoading(true);
    try {
      const out = await getWeeklyInsight({ force, lang });
      setInsight(out);
    } finally { setLoading(false); }
  }, [lang]);

  return { insight, loading, refresh };
}
