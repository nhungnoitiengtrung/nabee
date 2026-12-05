import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/core/kernel.js';
import { MS_PER_MINUTE, MS_PER_DAY } from '../js/core/clock.js';
import { gradeItem, isDue, getDueItemIds, countMastered, createSrsPlugin, DEFAULT_SRS_CONFIG } from '../js/domain/srs.js';

test('S13: wrong answer resets any box to Box 1 immediately due', () => {
  const t0 = 1_000_000;
  const rec = { box: 4, nextReview: t0, boxStreak: 1, lastReviewedAt: t0 - MS_PER_DAY };
  const next = gradeItem(rec, false, t0);
  assert.equal(next.box, 1);
  assert.equal(next.boxStreak, 0);
  assert.equal(isDue(next, t0), true);
});

test('S13: Box 3 requires 2 consecutive correct answers on 2 SEPARATE due sessions', () => {
  let t = 10_000_000;
  let rec = { box: 3, nextReview: t, boxStreak: 0, lastReviewedAt: t - 3 * MS_PER_DAY };

  rec = gradeItem(rec, true, t);
  assert.equal(rec.box, 3);
  assert.equal(rec.boxStreak, 1);

  // Early practice 2 minutes later (not due) must NOT advance box
  rec = gradeItem(rec, true, t + 2 * MS_PER_MINUTE);
  assert.equal(rec.box, 3);
  assert.equal(rec.boxStreak, 1);

  // 2nd separate due session -> advances to Box 4
  t = rec.nextReview;
  rec = gradeItem(rec, true, t);
  assert.equal(rec.box, 4);
  assert.equal(rec.boxStreak, 0);
});

test('S13: Box 5 advances to Box 6 long-term maintenance (75 days) without dropping', () => {
  const t0 = 50_000_000;
  let rec = { box: 5, nextReview: t0, boxStreak: 1, lastReviewedAt: t0 - 21 * MS_PER_DAY };
  rec = gradeItem(rec, true, t0);
  assert.equal(rec.box, 6);
  assert.equal(rec.nextReview - t0, DEFAULT_SRS_CONFIG.intervalsMinutes[5] * MS_PER_MINUTE);
  assert.equal(countMastered({ a: rec, b: { box: 2 } }), 1);
});

test('S13: getDueItemIds returns only items whose nextReview <= now', () => {
  const now = 5_000_000;
  const srsMap = {
    w1: { box: 1, nextReview: now - 1000 },
    w2: { box: 2, nextReview: now + 60_000 },
    w3: { box: 3, nextReview: now }
  };
  assert.deepEqual(getDueItemIds(['w1', 'w2', 'w3', 'w4'], srsMap, now), ['w1', 'w3']);
});

test('S13: SRS plugin listens to answer:graded for any item type via event bus', () => {
  let now = 2_000_000;
  const updates = [];
  const game = createGame({ now: () => now }).use(createSrsPlugin());
  game.bus.on('srs:updated', (e) => updates.push(e));

  game.bus.emit('answer:graded', { itemId: 'g_ba_01', correct: true });
  assert.equal(game.state.srs['g_ba_01'].box, 1);

  now += 15 * MS_PER_MINUTE;
  game.bus.emit('answer:graded', { itemId: 'g_ba_01', correct: true });
  assert.equal(game.state.srs['g_ba_01'].box, 2);
  assert.equal(updates.length, 2);
});
