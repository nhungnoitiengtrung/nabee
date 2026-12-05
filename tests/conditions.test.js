import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateCondition, evaluateAll, evaluateAny } from '../js/data/conditions.js';

const sampleCtx = {
  activePetId: 'maclong',
  petLevels: { maclong: 6, baotuhung: 2 },
  petMaxLevels: { maclong: 6, baotuhung: 6 },
  wordsMastered: 45,
  mapWordsMastered: { macvien: 30, chodem: 15 },
  visitedMaps: ['macvien', 'chodem'],
  streakDays: 7,
  flags: ['ch01_done', 'supporter_v1']
};

test('S12: evaluates stage, mastery, map, streak and flag conditions accurately', () => {
  assert.equal(evaluateCondition({ type: 'max_stage' }, sampleCtx), true);
  assert.equal(evaluateCondition({ type: 'max_stage', petId: 'baotuhung' }, sampleCtx), false);
  assert.equal(evaluateCondition({ type: 'min_stage', petId: 'baotuhung', lv: 2 }, sampleCtx), true);
  assert.equal(evaluateCondition({ type: 'words_mastered', count: 40 }, sampleCtx), true);
  assert.equal(evaluateCondition({ type: 'map_words_mastered', mapId: 'chodem', count: 20 }, sampleCtx), false);
  assert.equal(evaluateCondition({ type: 'visited_map', mapId: 'chodem' }, sampleCtx), true);
  assert.equal(evaluateCondition({ type: 'min_streak', days: 7 }, sampleCtx), true);
  assert.equal(evaluateCondition({ type: 'has_flag', flag: 'ch01_done' }, sampleCtx), true);
});

test('S12: evaluateAll and evaluateAny handle compound unlock rules', () => {
  const skinUnlock = [
    { type: 'max_stage' },
    { type: 'map_words_mastered', mapId: 'chodem', count: 10 }
  ];
  assert.equal(evaluateAll(skinUnlock, sampleCtx), true);
  assert.equal(evaluateAll([...skinUnlock, { type: 'min_streak', days: 30 }], sampleCtx), false);
  assert.equal(evaluateAny([{ type: 'min_streak', days: 30 }, { type: 'has_flag', flag: 'supporter_v1' }], sampleCtx), true);
  assert.equal(evaluateAll([], sampleCtx), true);
});

test('S12: unknown condition type returns false safely without throwing', () => {
  assert.equal(evaluateCondition({ type: 'future_boss_rank', rank: 'S' }, sampleCtx), false);
});
