// js/domain/boss.js — S47: Pure Boss Exam Arena Engine (Unlock, Unique Exam Draw, HP/Hearts, Scoring)
import { createRng } from '../core/rng.js';
import { evaluateAll } from '../data/conditions.js';
import { buildConditionContext } from './story.js';
import { buildQuestion } from './questions/picker.js';

export function getBossStatuses(bosses = [], state = {}, petConfig = null) {
  const ctx = buildConditionContext(state, petConfig);
  const records = state.bosses || {};

  return bosses.map((boss) => {
    const rec = records[boss.id] || {};
    return {
      boss,
      unlocked: evaluateAll(boss.unlockConditions || [], ctx),
      cleared: Boolean(rec.cleared),
      bestPercent: Number(rec.bestPercent || 0),
      clearedAt: rec.clearedAt || null
    };
  });
}

export function createBossExam(game, boss, { scriptMode = 'trad', showZhuyin = false, env = {}, rng } = {}) {
  const pool = game.registry('item').all();
  if (pool.length === 0) {
    throw new Error('Cannot start boss exam with empty item pool');
  }

  const random = rng || createRng(game.now());
  const shuffled = random.shuffle(pool);
  const total = Math.min(Number(boss.questionCount || 8), shuffled.length);
  const selectedItems = shuffled.slice(0, total);
  const maxHearts = Math.max(1, Number(boss.maxMistakes || 3));

  const questions = selectedItems.map((item, i) => {
    const box = i % 3 === 2 ? 3 : 2;
    return {
      item,
      question: buildQuestion(game, item, box, {
        allItems: pool,
        scriptMode,
        showZhuyin,
        env,
        rng: random
      })
    };
  });

  let index = 0;
  let correctCount = 0;
  let mistakes = 0;
  let finished = false;
  let passed = false;

  function bossHpPct() {
    return Math.max(0, Math.round(((total - correctCount) / total) * 100));
  }

  function heartsLeft() {
    return Math.max(0, maxHearts - mistakes);
  }

  function getCurrentQuestion() {
    if (finished || index >= total) return null;
    const entry = questions[index];
    return {
      index,
      total,
      item: entry.item,
      question: entry.question,
      bossHpPct: bossHpPct(),
      heartsLeft: heartsLeft(),
      maxHearts
    };
  }

  function submitAnswer(selectedOption) {
    if (finished || index >= total) {
      throw new Error('Boss exam already finished');
    }
    const entry = questions[index];
    const correct = selectedOption === entry.question.answer;
    if (correct) correctCount += 1;
    else mistakes += 1;

    index += 1;
    const outOfHearts = mistakes >= maxHearts;
    const reachedEnd = index >= total;
    finished = outOfHearts || reachedEnd;

    const percent = Math.round((correctCount / total) * 100);
    passed = finished && !outOfHearts && percent >= Number(boss.passPercent || 75);

    return {
      correct,
      expected: entry.question.answer,
      hint: entry.question.hint || '',
      finished,
      passed,
      outOfHearts,
      percent,
      correctCount,
      mistakes,
      total,
      bossHpPct: bossHpPct(),
      heartsLeft: heartsLeft(),
      maxHearts
    };
  }

  return { getCurrentQuestion, submitAnswer };
}

export function recordBossResult(state = {}, boss, result, nowMs = Date.now()) {
  const prevRec = state.bosses?.[boss.id] || {};
  const bestPercent = Math.max(Number(prevRec.bestPercent || 0), Number(result.percent || 0));
  const wasCleared = Boolean(prevRec.cleared);
  const nowCleared = wasCleared || Boolean(result.passed);
  const firstClear = Boolean(result.passed) && !wasCleared;
  const grantedExp = firstClear ? Math.max(0, Number(boss.rewardExp || 0)) : 0;

  const nextState = {
    ...state,
    rewards: {
      ...(state.rewards || {}),
      totalExp: Number(state.rewards?.totalExp || 0) + grantedExp
    },
    bosses: {
      ...(state.bosses || {}),
      [boss.id]: {
        cleared: nowCleared,
        bestPercent,
        clearedAt: nowCleared ? (prevRec.clearedAt || nowMs) : null
      }
    }
  };

  return { nextState, grantedExp, firstClear, bestPercent };
}
