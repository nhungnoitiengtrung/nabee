import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/core/kernel.js';
import { createRng } from '../js/core/rng.js';
import { MS_PER_MINUTE } from '../js/core/clock.js';
import { createSrsPlugin } from '../js/domain/srs.js';
import { createDigestionPlugin } from '../js/domain/digestion.js';
import { createRewardsPlugin } from '../js/domain/rewards.js';
import { meaningChoicePlugin } from '../js/domain/questions/meaning_choice.js';
import { listenPickHanziPlugin } from '../js/domain/questions/listen_pick_hanzi.js';
import { pickPinyinPlugin } from '../js/domain/questions/pick_pinyin.js';
import { createStudySession } from '../js/domain/session.js';

const testItems = [
  { id: 'w1', type: 'vocab', lv: 1, trad: '水', simp: '水', pinyin: 'shuǐ', meaning: 'Nước' },
  { id: 'w2', type: 'vocab', lv: 1, trad: '火', simp: '火', pinyin: 'huǒ', meaning: 'Lửa' },
  { id: 'w3', type: 'vocab', lv: 1, trad: '山', simp: '山', pinyin: 'shān', meaning: 'Núi' },
  { id: 'w4', type: 'vocab', lv: 1, trad: '木', simp: '木', pinyin: 'mù', meaning: 'Cây' }
];

function buildHarness(digestionCfg) {
  let now = Date.UTC(2026, 11, 5, 3, 0, 0);
  const game = createGame({ now: () => now })
    .use(createSrsPlugin())
    .use(createDigestionPlugin(digestionCfg))
    .use(createRewardsPlugin())
    .use(meaningChoicePlugin)
    .use(listenPickHanziPlugin)
    .use(pickPinyinPlugin);

  for (const it of testItems) game.registry('item').register(it.id, it);
  const session = createStudySession(game, {
    config: { digestion: digestionCfg },
    env: { hasAudio: () => false },
    rng: createRng(1)
  });

  return { game, session, advanceMinutes: (m) => { now += m * MS_PER_MINUTE; } };
}

test('S18: prioritizes due review items before new items even when digesting', () => {
  const { game, session, advanceMinutes } = buildHarness({
    hourlyNewCap: 2, hourlyWindowMinutes: 60, dailyNewCap: 5, backlogLockMultiplier: 3
  });

  // Learn 2 new items -> hits hourly cap
  const t1 = session.nextQuestion();
  assert.equal(t1.mode, 'new');
  session.submitAnswer(t1, t1.question.answer);

  const t2 = session.nextQuestion();
  assert.equal(t2.mode, 'new');
  session.submitAnswer(t2, t2.question.answer);

  // Immediately after, no due items -> digesting!
  const blocked = session.nextQuestion();
  assert.equal(blocked.status, 'digesting');
  assert.equal(blocked.reason, 'hourly_digesting');

  // 12 minutes later: w1 & w2 are DUE (10 min Box 1) while still within 60m digestion window!
  advanceMinutes(12);
  const rev = session.nextQuestion();
  assert.equal(rev.status, 'ok');
  assert.equal(rev.mode, 'review');
  assert.equal(rev.item.id, 'w1');

  session.submitAnswer(rev, rev.question.answer);
  assert.equal(game.state.srs['w1'].box, 2);
  assert.equal(game.state.rewards.totalExp, 35); // 10 + 10 + 15 (review bonus)
});

test('S18: reports contentExhausted when all items learned and none due', () => {
  const { session } = buildHarness({
    hourlyNewCap: 10, hourlyWindowMinutes: 60, dailyNewCap: 10, backlogLockMultiplier: 3
  });

  for (let i = 0; i < 4; i++) {
    const turn = session.nextQuestion();
    assert.equal(turn.status, 'ok');
    session.submitAnswer(turn, turn.question.answer);
  }

  const done = session.nextQuestion();
  assert.equal(done.status, 'all_caught_up');
  assert.equal(done.contentExhausted, true);
  assert.equal(session.getSummary().contentExhausted, true);
});
