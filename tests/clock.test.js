import test from 'node:test';
import assert from 'node:assert/strict';
import { toVnDateKey, isSameVnDay, daysBetweenVnKeys, minutesUntil, createClock } from '../js/core/clock.js';

test('S07: toVnDateKey rolls over accurately at 00:00 Vietnam time (17:00 UTC)', () => {
  const beforeMidnightVn = Date.UTC(2026, 11, 5, 16, 59, 59); // 23:59:59 VN on Dec 5
  const afterMidnightVn = Date.UTC(2026, 11, 5, 17, 0, 0);   // 00:00:00 VN on Dec 6
  assert.equal(toVnDateKey(beforeMidnightVn), '2026-12-05');
  assert.equal(toVnDateKey(afterMidnightVn), '2026-12-06');
  assert.equal(isSameVnDay(beforeMidnightVn, afterMidnightVn), false);
});

test('S07: daysBetweenVnKeys computes calendar day differences cleanly', () => {
  assert.equal(daysBetweenVnKeys('2026-12-05', '2026-12-05'), 0);
  assert.equal(daysBetweenVnKeys('2026-12-05', '2026-12-06'), 1);
  assert.equal(daysBetweenVnKeys('2026-12-30', '2027-01-02'), 3);
  assert.throws(() => daysBetweenVnKeys('bad', '2026-12-05'), TypeError);
});

test('S07: minutesUntil rounds up remaining minutes and clamps at 0', () => {
  assert.equal(minutesUntil(100_000, 100_000), 0);
  assert.equal(minutesUntil(90_000, 100_000), 0);
  assert.equal(minutesUntil(100_000 + 61_000, 100_000), 2);
});

test('S07: createClock uses injectable nowFn', () => {
  let t = Date.UTC(2026, 11, 5, 10, 0, 0); // 17:00 VN on Dec 5
  const clock = createClock(() => t);
  assert.equal(clock.todayKey(), '2026-12-05');
  t = Date.UTC(2026, 11, 5, 18, 0, 0);     // 01:00 VN on Dec 6
  assert.equal(clock.todayKey(), '2026-12-06');
});
