// js/domain/migrate.js — S19: Save Schema, Player ID Generator & Version Migrations
import { createRng } from '../core/rng.js';

export const CURRENT_SAVE_VERSION = 1;

// Excludes visually ambiguous characters: 0, O, 1, I, L
const ID_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

const MIGRATIONS = {
  // Future example: 1: (data) => ({ ...data, saveVersion: 2 })
};

export function generatePlayerId(seed = `${Date.now()}-${Math.random()}`) {
  const rng = createRng(seed);
  const pick = (n) =>
    Array.from({ length: n }, () => ID_ALPHABET[rng.int(0, ID_ALPHABET.length - 1)]).join('');
  return `NB-${pick(4)}-${pick(2)}`;
}

export function createInitialSave(playerId = generatePlayerId(), nowMs = Date.now()) {
  return {
    saveVersion: CURRENT_SAVE_VERSION,
    playerId,
    createdAt: nowMs,
    updatedAt: nowMs,
    prefs: {
      scriptMode: 'trad',
      showZhuyin: true,
      slowAudio: false,
      muted: false
    },
    srs: {},
    digestion: {
      newTimestamps: [],
      dailyDateKey: '',
      dailyNewCount: 0
    },
    rewards: {
      totalExp: 0,
      bond: 0,
      combo: 0,
      bestCombo: 0,
      streakDays: 0,
      bestStreak: 0,
      lastStudyDate: ''
    }
  };
}

export function migrateSave(raw, nowMs = Date.now()) {
  if (!raw || typeof raw !== 'object') {
    throw new TypeError('Save payload must be an object');
  }
  let data = structuredClone(raw);
  let v = Number(data.saveVersion) || 1;
  while (v < CURRENT_SAVE_VERSION) {
    const fn = MIGRATIONS[v];
    if (!fn) throw new Error(`Missing save migration from version ${v}`);
    data = fn(data);
    v = Number(data.saveVersion);
  }
  const base = createInitialSave(data.playerId || generatePlayerId(), data.createdAt || nowMs);
  return {
    ...base,
    ...data,
    saveVersion: CURRENT_SAVE_VERSION,
    prefs: { ...base.prefs, ...(data.prefs || {}) },
    srs: { ...(data.srs || {}) },
    digestion: { ...base.digestion, ...(data.digestion || {}) },
    rewards: { ...base.rewards, ...(data.rewards || {}) }
  };
}
