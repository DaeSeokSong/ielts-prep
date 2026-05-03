// src/lib/srs.js — SuperMemo SM-2 spaced repetition for vocab + missed problems
//
// Item shape stored in localStorage 'ielts_srs_v1':
//   { id, kind: 'vocab'|'problem', payload, ef, interval, repetitions, dueAt, addedAt, lapses }
//
// kind:
//   - 'vocab':   payload = { word, mean_ko, ex }
//   - 'problem': payload = { section, typeId, snippet, lastWrong: <ts> }
//
// Review grade (0-5):
//   0-2 = forgot (reset interval)
//   3   = hard   (small interval)
//   4   = good   (normal SM-2)
//   5   = easy   (boost ease)

const KEY = 'ielts_srs_v1';
const MIN_EF = 1.3;
const INITIAL_EF = 2.5;
const DAY_MS = 24 * 60 * 60 * 1000;

function loadAll() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) { return []; }
}

function saveAll(items) {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
  window.dispatchEvent(new CustomEvent('ielts_srs_change'));
}

export function addItem({ kind, payload }) {
  const all = loadAll();
  // Dedup by kind + payload key
  const dupKey = kind === 'vocab' ? payload.word : `${payload.section}/${payload.typeId}/${payload.snippet || ''}`;
  if (all.find(it => (it.kind === 'vocab' ? it.payload.word === dupKey
                                            : `${it.payload.section}/${it.payload.typeId}/${it.payload.snippet || ''}` === dupKey))) {
    return null;  // already tracked
  }
  const now = Date.now();
  const item = {
    id: 'srs_' + now + '_' + Math.random().toString(36).slice(2, 8),
    kind,
    payload,
    ef: INITIAL_EF,
    interval: 0,
    repetitions: 0,
    dueAt: now,        // due immediately
    addedAt: now,
    lapses: 0,
  };
  saveAll([...all, item]);
  return item;
}

// SM-2 algorithm: update item after a review
export function review(itemId, grade) {
  const all = loadAll();
  const idx = all.findIndex(it => it.id === itemId);
  if (idx < 0) return null;
  const it = { ...all[idx] };

  if (grade < 3) {
    // forgot — reset
    it.repetitions = 0;
    it.interval = 1;
    it.lapses += 1;
  } else {
    if (it.repetitions === 0) it.interval = 1;
    else if (it.repetitions === 1) it.interval = 6;
    else it.interval = Math.round(it.interval * it.ef);
    it.repetitions += 1;
  }
  // Adjust easiness factor
  it.ef = Math.max(MIN_EF, it.ef + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)));
  it.dueAt = Date.now() + it.interval * DAY_MS;

  all[idx] = it;
  saveAll(all);
  return it;
}

export function getDue(now = Date.now()) {
  return loadAll().filter(it => it.dueAt <= now);
}

export function getQueueStats() {
  const now = Date.now();
  const all = loadAll();
  return {
    total: all.length,
    due: all.filter(it => it.dueAt <= now).length,
    overdue: all.filter(it => it.dueAt < now - DAY_MS).length,
    learning: all.filter(it => it.repetitions < 2).length,
    mature: all.filter(it => it.repetitions >= 5).length,
    byKind: {
      vocab: all.filter(it => it.kind === 'vocab').length,
      problem: all.filter(it => it.kind === 'problem').length,
    },
  };
}

export function removeItem(itemId) {
  const all = loadAll().filter(it => it.id !== itemId);
  saveAll(all);
}

export function clearAll() {
  saveAll([]);
}

// React hook
import React from 'react';
export function useSRS() {
  const [items, setItems] = React.useState(() => loadAll());
  React.useEffect(() => {
    const h = () => setItems(loadAll());
    window.addEventListener('ielts_srs_change', h);
    return () => window.removeEventListener('ielts_srs_change', h);
  }, []);
  return items;
}

// Auto-track wrong answers from Problem_Result. Hook into recordSession.
export function trackWrong({ section, typeId, items, userAnswers }) {
  if (!items?.length) return;
  items.forEach((it, i) => {
    const userAns = userAnswers?.[i];
    const correct = String(it.correct ?? it.opts?.[it.correct] ?? '').toLowerCase().trim();
    const got = String(userAns ?? '').toLowerCase().trim();
    if (got && got !== correct) {
      addItem({
        kind: 'problem',
        payload: { section, typeId, snippet: (it.stmt || it.q || it.prompt || '').slice(0, 80), lastWrong: Date.now() },
      });
    }
  });
}
