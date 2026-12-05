// js/domain/session.js — S18: Pure Study Session Coordinator (SRS + Digestion + Questions + Bus)
import { createRng } from '../core/rng.js';
import { getDueItemIds } from './srs.js';
import { getDigestionStatus } from './digestion.js';
import { buildQuestion } from './questions/picker.js';

export function createStudySession(game, { config = {}, env = {}, rng } = {}) {
  const random = rng || createRng(game.now());

  function getPool() {
    return game.registry('item').all();
  }

  function getSummary() {
    const items = getPool();
    const srsMap = game.state.srs || {};
    const nowMs = game.now();
    const ids = items.map((it) => it.id);
    const dueIds = getDueItemIds(ids, srsMap, nowMs);
    const unseen = items.filter((it) => !srsMap[it.id]);
    const digestion = getDigestionStatus(game.state.digestion, dueIds.length, nowMs, config.digestion);

    return {
      totalItems: items.length,
      learnedCount: items.length - unseen.length,
      dueCount: dueIds.length,
      newAvailableCount: unseen.length,
      digestion,
      contentExhausted: items.length > 0 && unseen.length === 0
    };
  }

  function nextQuestion({ scriptMode = 'trad', showZhuyin = false } = {}) {
    const items = getPool();
    if (items.length === 0) {
      return { status: 'empty', reason: 'no_items' };
    }

    const srsMap = game.state.srs || {};
    const nowMs = game.now();
    const dueIds = getDueItemIds(items.map((it) => it.id), srsMap, nowMs);

    // 1. Always prioritize DUE review items first (never blocked by digestion)
    if (dueIds.length > 0) {
      dueIds.sort((a, b) => (srsMap[a].nextReview || 0) - (srsMap[b].nextReview || 0));
      const item = game.registry('item').get(dueIds[0]);
      const box = srsMap[item.id].box;
      const question = buildQuestion(game, item, box, {
        allItems: items,
        scriptMode,
        showZhuyin,
        env,
        rng: random
      });
      return { status: 'ok', mode: 'review', item, box, question };
    }

    // 2. Check digestion pacing before introducing a NEW item
    const digestion = getDigestionStatus(game.state.digestion, 0, nowMs, config.digestion);
    const unseen = items.filter((it) => !srsMap[it.id]);

    if (unseen.length === 0) {
      return { status: 'all_caught_up', contentExhausted: true, digestion };
    }

    if (!digestion.canLearnNew) {
      return { status: 'digesting', reason: digestion.reason, waitMinutes: digestion.waitMinutes, digestion };
    }

    const item = unseen[0];
    const question = buildQuestion(game, item, 1, {
      allItems: items,
      scriptMode,
      showZhuyin,
      env,
      rng: random
    });
    return { status: 'ok', mode: 'new', item, box: 1, question };
  }

  function submitAnswer(turn, selectedOption) {
    if (!turn || turn.status !== 'ok') {
      throw new Error('Cannot submit answer for an inactive turn');
    }
    const correct = selectedOption === turn.question.answer;
    if (turn.mode === 'new') {
      game.bus.emit('item:learned_new', { itemId: turn.item.id });
    }
    game.bus.emit('answer:graded', {
      itemId: turn.item.id,
      correct,
      isReview: turn.mode === 'review',
      mode: turn.mode
    });
    return {
      correct,
      expected: turn.question.answer,
      hint: turn.question.hint || ''
    };
  }

  return { getSummary, nextQuestion, submitAnswer };
}
