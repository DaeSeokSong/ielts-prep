// src/lib/progress.jsx — localStorage-backed progress tracking
import React from 'react';

const PROGRESS_KEY = 'ielts_progress_v1';

const DEFAULT_PROGRESS = {
  streak: 0,
  lastDate: null,
  doneToday: 0,
  totalSessions: 0,
  xp: 0,
  sections: {
    reading:   { answered: 0, correct: 0, sessions: 0 },
    listening: { answered: 0, correct: 0, sessions: 0 },
    writing:   { answered: 0, correct: 0, sessions: 0 },
    speaking:  { answered: 0, correct: 0, sessions: 0 },
  },
  vocabLearned: 0,
  mocksTaken: 0,
};

export function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch (e) {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(p) {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch (e) {}
  window.dispatchEvent(new CustomEvent('ielts_progress_change'));
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function daysBetween(a, b) {
  const ms = new Date(b) - new Date(a);
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function recordSession({ section, correct, total, minutes = 5, items, userAnswers }) {
  const p = loadProgress();
  const today = todayStr();

  // Side effects: weekly log + SRS auto-track of wrong items.
  // Keep these dynamic imports to avoid circular deps.
  import('./coach.js').then(m => m.logSession(minutes)).catch(() => {});
  if (items && userAnswers && (total - correct) > 0) {
    import('./srs.js').then(m => m.trackWrong({ section, typeId: 'mixed', items, userAnswers })).catch(() => {});
  }

  if (p.lastDate === today) {
    /* same day */
  } else if (p.lastDate && daysBetween(p.lastDate, today) === 1) {
    p.streak = (p.streak || 0) + 1;
    p.doneToday = 0;
  } else {
    p.streak = 1;
    p.doneToday = 0;
  }
  p.lastDate = today;

  p.doneToday = (p.doneToday || 0) + minutes;
  p.totalSessions = (p.totalSessions || 0) + 1;
  p.xp = (p.xp || 0) + correct * 10 + total * 2;

  if (p.sections[section]) {
    p.sections[section].answered += total;
    p.sections[section].correct += correct;
    p.sections[section].sessions += 1;
  }

  saveProgress(p);
  return p;
}

export function estimateBand(section, progress) {
  const s = (progress || loadProgress()).sections[section];
  if (!s || s.answered === 0) return null;
  const acc = s.correct / s.answered;
  if (acc >= 0.9) return 8.0;
  if (acc >= 0.8) return 7.5;
  if (acc >= 0.7) return 7.0;
  if (acc >= 0.55) return 6.5;
  if (acc >= 0.4) return 6.0;
  return 5.5;
}

export function predictedOverall(progress) {
  const p = progress || loadProgress();
  const bands = ['reading','listening','writing','speaking']
    .map(s => estimateBand(s, p))
    .filter(b => b !== null);
  if (bands.length === 0) return null;
  const avg = bands.reduce((a, b) => a + b, 0) / bands.length;
  return Math.round(avg * 2) / 2;
}

export function resetProgress() {
  try { localStorage.removeItem(PROGRESS_KEY); } catch (e) {}
  window.dispatchEvent(new CustomEvent('ielts_progress_change'));
}

export function useProgress() {
  const [p, setP] = React.useState(() => loadProgress());
  React.useEffect(() => {
    const h = () => setP(loadProgress());
    window.addEventListener('ielts_progress_change', h);
    return () => window.removeEventListener('ielts_progress_change', h);
  }, []);
  return p;
}
