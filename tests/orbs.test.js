import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/core/rng.js';
import { recordNewItemLearned } from '../js/domain/digestion.js';
import { generateMapOrbs } from '../js/domain/orbs.js';

const items = [
  { id: 'w1', type: 'vocab', lv: 1, trad: '水', simp: '水', meaning: 'Nước' },
  { id: 'w2', type: 'vocab', lv: 1, trad: '火', simp: '火', meaning: 'Lửa' },
  { id: 'w3', type: 'vocab', lv: 1, trad: '山', simp: '山', meaning: 'Núi' },
  { id: 'w4', type: 'vocab', lv: 1, trad: '木', simp: '木', meaning: 'Cây' },
  { id: 'w5', type: 'vocab', lv: 1, trad: '日', simp: '日', meaning: 'Mặt trời' }
];

const bounds = { minX: 20, maxX: 80, minY: 45, maxY: 75 };

test('S31: prioritizes due review orbs first and places all orbs inside walkBounds', () => {
  const now = Date.UTC(2026, 11, 5, 4, 0, 0);
  const srsMap = {
    w1: { box: 1, nextReview: now - 5000 },
    w2: { box: 2, nextReview: now + 60_000 }
  };

  const { orbs } = generateMapOrbs({
    items, srsMap, nowMs: now, walkBounds: bounds, maxOrbs: 3, rng: createRng(1)
  });

  assert.equal(orbs.length, 3);
  assert.equal(orbs[0].itemId, 'w1');
  assert.equal(orbs[0].kind, 'review');
  assert.equal(orbs[1].kind, 'new');
  for (const o of orbs) {
    assert.ok(o.x >= bounds.minX && o.x <= bounds.maxX);
    assert.ok(o.y >= bounds.minY && o.y <= bounds.maxY);
  }
});

test('S31: spawns ZERO new orbs when digesting, while still spawning due review orbs', () => {
  const now = Date.UTC(2026, 11, 5, 4, 0, 0);
  const cfg = { hourlyNewCap: 2, hourlyWindowMinutes: 60, dailyNewCap: 5, backlogLockMultiplier: 3 };
  let dig = recordNewItemLearned(null, now - 10_000, cfg);
  dig = recordNewItemLearned(dig, now - 5_000, cfg);

  const srsMap = { w1: { box: 1, nextReview: now - 1000 } };
  const { orbs, digestion } = generateMapOrbs({
    items, srsMap, digestionState: dig, nowMs: now, walkBounds: bounds, digestionConfig: cfg, rng: createRng(2)
  });

  assert.equal(digestion.canLearnNew, false);
  assert.equal(orbs.length, 1);
  assert.equal(orbs[0].kind, 'review');
  assert.equal(orbs[0].itemId, 'w1');
});
