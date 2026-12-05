import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../js/core/rng.js';

test('S06: same seed produces identical deterministic sequence', () => {
  const r1 = createRng('nabee-seed-2026');
  const r2 = createRng('nabee-seed-2026');
  const seq1 = Array.from({ length: 10 }, () => r1.next());
  const seq2 = Array.from({ length: 10 }, () => r2.next());
  assert.deepEqual(seq1, seq2);
});

test('S06: int(min, max) stays within inclusive bounds', () => {
  const rng = createRng(42);
  for (let i = 0; i < 100; i++) {
    const v = rng.int(3, 7);
    assert.ok(v >= 3 && v <= 7 && Number.isInteger(v));
  }
  assert.throws(() => rng.int(10, 5), RangeError);
});

test('S06: shuffle returns new array without mutating input', () => {
  const orig = [1, 2, 3, 4, 5, 6];
  const rng = createRng(99);
  const out = rng.shuffle(orig);
  assert.deepEqual(orig, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual([...out].sort((a, b) => a - b), orig);
});

test('S06: weightedPick respects weights and ignores zero weights', () => {
  const rng = createRng(7);
  let macCount = 0;
  for (let i = 0; i < 200; i++) {
    const picked = rng.weightedPick([['maclong', 0.8], ['shared', 0.2], ['zero', 0]]);
    assert.notEqual(picked, 'zero');
    if (picked === 'maclong') macCount += 1;
  }
  assert.ok(macCount > 130 && macCount < 190);
});
