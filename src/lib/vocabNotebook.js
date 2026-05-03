// src/lib/vocabNotebook.js — personal word note system
//
// Each note: { id, word, mean_ko?, ex?, contextSnippet, sourceScreen, addedAt, mastered }
// Storage: localStorage 'ielts_vocab_notebook_v1'.
// Auto-feeds the SRS queue: addNote → addItem (kind='vocab') in srs.js.

import { addItem as srsAdd } from './srs.js';

const KEY = 'ielts_vocab_notebook_v1';

function load() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
  catch (e) { return []; }
}
function save(arr) {
  try { localStorage.setItem(KEY, JSON.stringify(arr)); } catch (e) {}
  window.dispatchEvent(new CustomEvent('ielts_vocab_change'));
}

export function addNote({ word, mean_ko, ex, contextSnippet, sourceScreen }) {
  const w = (word || '').trim().toLowerCase();
  if (!w) return null;
  const all = load();
  if (all.find(n => n.word === w)) return null;  // dup
  const note = {
    id: 'v_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    word: w,
    mean_ko: mean_ko || '',
    ex: ex || '',
    contextSnippet: contextSnippet || '',
    sourceScreen: sourceScreen || '',
    addedAt: Date.now(),
    mastered: false,
  };
  save([...all, note]);
  // Auto-add to SRS queue
  srsAdd({ kind: 'vocab', payload: { word: note.word, mean_ko: note.mean_ko, ex: note.ex } });
  return note;
}

export function listNotes({ filter = 'all' } = {}) {
  const all = load();
  if (filter === 'mastered') return all.filter(n => n.mastered);
  if (filter === 'learning') return all.filter(n => !n.mastered);
  return all;
}

export function setMastered(id, val = true) {
  const all = load();
  const idx = all.findIndex(n => n.id === id);
  if (idx < 0) return false;
  all[idx] = { ...all[idx], mastered: !!val };
  save(all);
  return true;
}

export function removeNote(id) {
  save(load().filter(n => n.id !== id));
}

export function getNoteCount() {
  return load().length;
}

// Build a writing prompt seeded with the user's own vocab notes.
export function buildVocabSeededPrompt(targetWordCount = 5) {
  const notes = listNotes({ filter: 'learning' }).slice(-30);  // recent 30
  if (notes.length < targetWordCount) return null;
  const sample = notes.sort(() => Math.random() - 0.5).slice(0, targetWordCount);
  return {
    words: sample.map(n => n.word),
    instruction_ko: `다음 단어들을 모두 활용해 IELTS Task 2 에세이를 250단어 이상 작성하세요: ${sample.map(n => n.word).join(', ')}`,
    instruction_en: `Write a 250+ word IELTS Task 2 essay using all of these words: ${sample.map(n => n.word).join(', ')}`,
  };
}

import React from 'react';
export function useVocabNotebook() {
  const [notes, setNotes] = React.useState(() => load());
  React.useEffect(() => {
    const h = () => setNotes(load());
    window.addEventListener('ielts_vocab_change', h);
    return () => window.removeEventListener('ielts_vocab_change', h);
  }, []);
  return notes;
}
