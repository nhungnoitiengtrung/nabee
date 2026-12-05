import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/core/kernel.js';
import { computeAnswerReward, updateDailyStreak, createRewardsPlugin } from '../js/domain/rewards.js';

test('S15: computes base EXP, review bonus, combo milestone bonus and zero-penalty on wrong', () => {
  const r1 = computeAnswerReward({ correct: true, isReview: false, combo: 0 });
  assert.deepEqual(r1, { expGain: 10, bondGain: 1, nextCombo: 1, comboTriggered: false });

  const r5 = computeAnswerReward({ correct: true, isReview: true, combo: 4 });
  assert.deepEqual(r5, { expGain: 30, bondGain: 1, nextCombo: 5, comboTriggered: true });

  const wrong = computeAnswerReward({ correct: false, isReview: true, combo: 4 });
  assert.deepEqual(wrong, { expGain: 0, bondGain: 0, nextCombo: 0, comboTriggered: false });
});

test('S15: updateDailyStreak tracks consecutive VN days and preserves bestStreak after gap', () => {
  const day1 = Date.UTC(2026, 11, 5, 3, 0, 0); // Dec 5 VN
  const day2 = Date.UTC(2026, 11, 6, 3, 0, 0); // Dec 6 VN
  const day5 = Date.UTC(2026, 11, 9, 3, 0, 0); // Dec 9 VN (missed 2 days)

  let st = updateDailyStreak(null, day1);
  assert.equal(st.streakDays, 1);

  // Same day -> stays 1
  st = updateDailyStreak(st, day1 + 3600_000);
  assert.equal(st.streakDays, 1);

  // Next day -> 2
  st = updateDailyStreak(st, day2);
  assert.equal(st.streakDays, 2);
  assert.equal(st.bestStreak, 2);

  // Gap -> resets to 1 but keeps bestStreak = 2
  st = updateDailyStreak(st, day5);
  assert.equal(st.streakDays, 1);
  assert.equal(st.bestStreak, 2);
});

test('S15: rewards plugin updates game.state.rewards on answer:graded', () => {
  const now = Date.UTC(2026, 11, 5, 5, 0, 0);
  const granted = [];
  const game = createGame({ now: () => now }).use(createRewardsPlugin());
  game.bus.on('rewards:granted', (e) => granted.push(e));

  game.bus.emit('answer:graded', { itemId: 'w_hsk1_shui', correct: true, isReview: false });
  game.bus.emit('answer:graded', { itemId: 'w_hsk1_huo', correct: true, isReview: true });

  assert.equal(game.state.rewards.totalExp, 25);
  assert.equal(game.state.rewards.bond, 2);
  assert.equal(game.state.rewards.combo, 2);
  assert.equal(granted.length, 2);
});
