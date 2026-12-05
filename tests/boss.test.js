import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createGame } from '../js/core/kernel.js';
import { createRng } from '../js/core/rng.js';
import { meaningChoicePlugin } from '../js/domain/questions/meaning_choice.js';
import { pickPinyinPlugin } from '../js/domain/questions/pick_pinyin.js';
import { getBossStatuses, createBossExam, recordBossResult } from '../js/domain/boss.js';

const petConfig = JSON.parse(fs.readFileSync('content/core/pets/maclong.json', 'utf8'));
const bossesData = JSON.parse(fs.readFileSync('content/core/bosses.json', 'utf8'));
const itemsData = JSON.parse(fs.readFileSync('content/core/items/hsk1_p01.json', 'utf8'));

function makeGame() {
  const game = createGame({ initialState: {} })
    .use(meaningChoicePlugin)
    .use(pickPinyinPlugin);
  for (const it of itemsData.items) {
    game.registry('item').register(it.id, it);
  }
  return game;
}

test('S47: getBossStatuses unlocks Boss 1 at 5 mastered words and Boss 2 at vandinh + Lv.2', () => {
  const lowState = {
    rewards: { totalExp: 10 },
    srs: { a: { box: 2 }, b: { box: 2 } },
    world: { visitedMaps: ['macvien'] }
  };
  const s1 = getBossStatuses(bossesData.bosses, lowState, petConfig);
  assert.equal(s1[0].unlocked, false);
  assert.equal(s1[1].unlocked, false);

  const readyState = {
    rewards: { totalExp: 150 },
    srs: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`w${i}`, { box: 2 }])),
    world: { visitedMaps: ['macvien', 'vandinh'] }
  };
  const s2 = getBossStatuses(bossesData.bosses, readyState, petConfig);
  assert.equal(s2[0].unlocked, true);
  assert.equal(s2[1].unlocked, true);
});

test('S47: createBossExam draws unique questions, tracks HP/hearts and passes when score >= passPercent', () => {
  const game = makeGame();
  const boss = bossesData.bosses[0]; // 8 questions, 75% pass, 3 maxMistakes
  const exam = createBossExam(game, boss, { rng: createRng(42) });

  const seenIds = new Set();
  let lastRes = null;
  while (true) {
    const q = exam.getCurrentQuestion();
    if (!q) break;
    seenIds.add(q.item.id);
    lastRes = exam.submitAnswer(q.question.answer);
  }

  assert.equal(seenIds.size, 8);
  assert.equal(lastRes.finished, true);
  assert.equal(lastRes.passed, true);
  assert.equal(lastRes.percent, 100);
  assert.equal(lastRes.bossHpPct, 0);
  assert.equal(lastRes.heartsLeft, 3);
});

test('S47: createBossExam ends early on outOfHearts and recordBossResult grants first-clear EXP only once', () => {
  const game = makeGame();
  const boss = bossesData.bosses[0];
  const exam = createBossExam(game, boss, { rng: createRng(99) });

  let res = null;
  for (let i = 0; i < 3; i++) {
    const q = exam.getCurrentQuestion();
    const wrongOpt = q.question.options.find((o) => o !== q.question.answer);
    res = exam.submitAnswer(wrongOpt);
  }
  assert.equal(res.finished, true);
  assert.equal(res.passed, false);
  assert.equal(res.outOfHearts, true);
  assert.equal(res.heartsLeft, 0);

  const st0 = { rewards: { totalExp: 40 }, bosses: {} };
  const pass1 = recordBossResult(st0, boss, { passed: true, percent: 88 }, 1000);
  assert.equal(pass1.firstClear, true);
  assert.equal(pass1.grantedExp, 60);
  assert.equal(pass1.nextState.rewards.totalExp, 100);

  const pass2 = recordBossResult(pass1.nextState, boss, { passed: true, percent: 100 }, 2000);
  assert.equal(pass2.firstClear, false);
  assert.equal(pass2.grantedExp, 0);
  assert.equal(pass2.bestPercent, 100);
  assert.equal(pass2.nextState.rewards.totalExp, 100);
});
