import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/core/kernel.js';
import { MS_PER_MINUTE } from '../js/core/clock.js';
import { getDigestionStatus, recordNewItemLearned, createDigestionPlugin } from '../js/domain/digestion.js';

const cfg = { hourlyNewCap: 3, hourlyWindowMinutes: 60, dailyNewCap: 5, backlogLockMultiplier: 3 };

test('S14: locks when hourly cap reached and reports remaining waitMinutes', () => {
  const t0 = Date.UTC(2026, 11, 5, 2, 0, 0); // 09:00 VN
  let st = null;
  for (let i = 0; i < 3; i++) st = recordNewItemLearned(st, t0 + i * MS_PER_MINUTE, cfg);

  const locked = getDigestionStatus(st, 0, t0 + 10 * MS_PER_MINUTE, cfg);
  assert.equal(locked.canLearnNew, false);
  assert.equal(locked.reason, 'hourly_digesting');
  assert.equal(locked.waitMinutes, 50);

  const unlocked = getDigestionStatus(st, 0, t0 + 61 * MS_PER_MINUTE, cfg);
  assert.equal(unlocked.canLearnNew, true);
  assert.equal(unlocked.reason, 'ready');
});

test('S14: daily cap resets accurately at 00:00 Vietnam time (17:00 UTC)', () => {
  const lateVn = Date.UTC(2026, 11, 5, 16, 50, 0); // 23:50 VN Dec 5
  let st = null;
  for (let i = 0; i < 5; i++) st = recordNewItemLearned(st, lateVn + i * 1000, cfg);

  assert.equal(getDigestionStatus(st, 0, lateVn + 60_000, cfg).reason, 'daily_cap');

  // 00:05 VN Dec 6 (17:05 UTC) -> daily count resets to 0
  const nextMorningVn = Date.UTC(2026, 11, 5, 17, 5, 0);
  const stAfter = getDigestionStatus(st, 0, nextMorningVn, { ...cfg, hourlyNewCap: 10 });
  assert.equal(stAfter.canLearnNew, true);
  assert.equal(stAfter.remainingDaily, 5);
});

test('S14: backlog safety valve locks new items when dueCount > 3x daily cap', () => {
  const t = Date.UTC(2026, 11, 5, 3, 0, 0);
  const status = getDigestionStatus(null, 16, t, cfg); // 16 > 5 * 3
  assert.equal(status.canLearnNew, false);
  assert.equal(status.reason, 'backlog_high');
  assert.equal(status.backlogLimit, 15);
});

test('S14: digestion plugin updates state on item:learned_new event', () => {
  const t = Date.UTC(2026, 11, 5, 4, 0, 0);
  const game = createGame({ now: () => t }).use(createDigestionPlugin(cfg));
  game.bus.emit('item:learned_new', { itemId: 'w_hsk1_shui' });
  assert.equal(game.state.digestion.dailyNewCount, 1);
  assert.equal(game.state.digestion.newTimestamps.length, 1);
});
