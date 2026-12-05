import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/core/kernel.js';
import { createRng } from '../js/core/rng.js';
import { buildChoiceOptions } from '../js/domain/questions/distractors.js';
import { meaningChoicePlugin } from '../js/domain/questions/meaning_choice.js';
import { pickQuestionPlugin, buildQuestion } from '../js/domain/questions/picker.js';

const sampleItems = [
  { id: 'w1', type: 'vocab', lv: 1, trad: '水', simp: '水', pinyin: 'shuǐ', zhuyin: 'ㄕㄨㄟˇ', meaning: 'Nước' },
  { id: 'w2', type: 'vocab', lv: 1, trad: '火', simp: '火', pinyin: 'huǒ', zhuyin: 'ㄏㄨㄛˇ', meaning: 'Lửa' },
  { id: 'w3', type: 'vocab', lv: 1, trad: '山', simp: '山', pinyin: 'shān', zhuyin: 'ㄕㄢ', meaning: 'Núi' },
  { id: 'w4', type: 'vocab', lv: 1, trad: '木', simp: '木', pinyin: 'mù', zhuyin: 'ㄇㄨˋ', meaning: 'Cây' },
  { id: 'w5', type: 'vocab', lv: 1, trad: '學習', simp: '学习', pinyin: 'xuéxí', zhuyin: 'ㄒㄩㄝˊ ㄒㄧˊ', meaning: 'Học tập' }
];

test('S16: buildChoiceOptions creates 4 unique deterministic choices and honors custom options', () => {
  const opts = buildChoiceOptions(sampleItems[0], sampleItems, 'meaning', { rng: createRng(1) });
  assert.equal(opts.length, 4);
  assert.equal(new Set(opts).size, 4);
  assert.ok(opts.includes('Nước'));

  const customItem = { ...sampleItems[0], options: ['Nước', 'Mây', 'Gió', 'Sấm'] };
  const customOpts = buildChoiceOptions(customItem, sampleItems, 'meaning', { rng: createRng(1) });
  assert.deepEqual([...customOpts].sort(), ['Gió', 'Mây', 'Nước', 'Sấm']);
});

test('S16: meaning_choice supports trad/simp script toggle and zhuyin', () => {
  const game = createGame().use(meaningChoicePlugin);
  for (const it of sampleItems) game.registry('item').register(it.id, it);

  const qTrad = buildQuestion(game, sampleItems[4], 1, { scriptMode: 'trad', showZhuyin: true, rng: createRng(2) });
  assert.equal(qTrad.prompt.text, '學習');
  assert.equal(qTrad.prompt.zhuyin, '');
  assert.equal(qTrad.reveal.zhuyin, 'ㄒㄩㄝˊ ㄒㄧˊ');
  assert.equal(qTrad.answer, 'Học tập');

  const qSimp = buildQuestion(game, sampleItems[4], 1, { scriptMode: 'simp', showZhuyin: false, rng: createRng(2) });
  assert.equal(qSimp.prompt.text, '学习');
  assert.equal(qSimp.prompt.zhuyin, '');
});

test('S16: pickQuestionPlugin chooses highest-priority supporting plugin', () => {
  const game = createGame().use(meaningChoicePlugin);
  game.registry('question').register('high_prio', {
    id: 'high_prio',
    priority: 50,
    supports: (_item, box) => box >= 3,
    build: () => ({ questionType: 'high_prio' })
  });

  assert.equal(pickQuestionPlugin(game, sampleItems[0], 1).id, 'meaning_choice');
  assert.equal(pickQuestionPlugin(game, sampleItems[0], 3).id, 'high_prio');
});
