import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialSave } from '../js/domain/migrate.js';
import { mergeSaves, mergeSrsMaps } from '../js/domain/merge.js';

test('S23: mergeSrsMaps preserves disjoint items and picks newer lastReviewedAt on conflicts', () => {
  const local = {
    w1: { box: 2, nextReview: 5000, lastReviewedAt: 2000 },
    w2: { box: 1, nextReview: 3000, lastReviewedAt: 1500 }
  };
  const cloud = {
    w1: { box: 3, nextReview: 9000, lastReviewedAt: 4000 }, // newer than local
    w3: { box: 1, nextReview: 4000, lastReviewedAt: 1800 }
  };

  const merged = mergeSrsMaps(local, cloud);
  assert.deepEqual(Object.keys(merged).sort(), ['w1', 'w2', 'w3']);
  assert.equal(merged.w1.box, 3);
  assert.equal(merged.w2.box, 1);
  assert.equal(merged.w3.box, 1);
});

test('S23: mergeSaves combines phone and laptop progress without losing EXP, streak or words', () => {
  const phone = createInitialSave('NB-PHON-01', 1000);
  phone.updatedAt = 5000;
  phone.prefs.scriptMode = 'simp';
  phone.srs.w1 = { box: 2, nextReview: 8000, lastReviewedAt: 4500 };
  phone.rewards = { totalExp: 120, bond: 10, combo: 3, bestCombo: 5, streakDays: 4, bestStreak: 4, lastStudyDate: '2026-12-05' };
  phone.digestion = { newTimestamps: [1000, 2000], dailyDateKey: '2026-12-05', dailyNewCount: 4 };

  const cloud = createInitialSave('NB-CLOD-99', 900);
  cloud.updatedAt = 3000;
  cloud.srs.w2 = { box: 3, nextReview: 9000, lastReviewedAt: 2900 };
  cloud.rewards = { totalExp: 150, bond: 8, combo: 1, bestCombo: 7, streakDays: 3, bestStreak: 6, lastStudyDate: '2026-12-04' };
  cloud.digestion = { newTimestamps: [2000, 2500], dailyDateKey: '2026-12-05', dailyNewCount: 6 };

  const out = mergeSaves(phone, cloud, 6000);
  assert.equal(out.playerId, 'NB-CLOD-99'); // unified cloud playerId
  assert.equal(out.prefs.scriptMode, 'simp'); // phone was updated more recently
  assert.equal(out.srs.w1.box, 2);
  assert.equal(out.srs.w2.box, 3);
  assert.equal(out.rewards.totalExp, 150);
  assert.equal(out.rewards.bond, 10);
  assert.equal(out.rewards.bestCombo, 7);
  assert.equal(out.rewards.streakDays, 4);
  assert.equal(out.rewards.bestStreak, 6);
  assert.deepEqual(out.digestion.newTimestamps, [1000, 2000, 2500]);
  assert.equal(out.digestion.dailyNewCount, 6);
});

test('S23: mergeSaves handles null cloudSave cleanly on first sign-in', () => {
  const local = createInitialSave('NB-NEW1-22', 1000);
  const out = mergeSaves(local, null, 2000);
  assert.equal(out.playerId, 'NB-NEW1-22');
});
