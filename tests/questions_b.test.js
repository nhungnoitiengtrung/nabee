import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/core/kernel.js';
import { createRng } from '../js/core/rng.js';
import { meaningChoicePlugin } from '../js/domain/questions/meaning_choice.js';
import { listenPickHanziPlugin } from '../js/domain/questions/listen_pick_hanzi.js';
import { pickPinyinPlugin } from '../js/domain/questions/pick_pinyin.js';
import { buildQuestion } from '../js/domain/questions/picker.js';

const items = [
  { id: 'w1', type: 'vocab', lv: 1, trad: '水', simp: '水', pinyin: 'shuǐ', meaning: 'Nước' },
  { id: 'w2', type: 'vocab', lv: 1, trad: '火', simp: '火', pinyin: 'huǒ', meaning: 'Lửa' },
  { id: 'w3', type: 'vocab', lv: 1, trad: '山', simp: '山', pinyin: 'shān', meaning: 'Núi' },
  { id: 'w4', type: 'vocab', lv: 1, trad: '學習', simp: '学习', pinyin: 'xuéxí', meaning: 'Học tập' },
  { id: 'g1', type: 'grammar', lv: 2, pattern: '把 + O + V + 了', meaning: 'Câu chữ 把' }
];

function setupGame() {
  const game = createGame()
    .use(meaningChoicePlugin)
    .use(listenPickHanziPlugin)
    .use(pickPinyinPlugin);
  for (const it of items) game.registry('item').register(it.id, it);
  return game;
}

test('S17: Box 3 uses listen_pick_hanzi when audio exists and respects scriptMode', () => {
  const game = setupGame();
  const q = buildQuestion(game, items[3], 3, {
    scriptMode: 'simp',
    rng: createRng(10),
    env: { hasAudio: () => true }
  });
  assert.equal(q.questionType, 'listen_pick_hanzi');
  assert.equal(q.answer, '学习');
  assert.equal(q.prompt.audioOnly, true);
  assert.ok(q.options.includes('学习'));
});

test('S17: Box 3 falls back automatically to pick_pinyin when audio & TTS unavailable (TikTok WebView)', () => {
  const game = setupGame();
  const q = buildQuestion(game, items[0], 3, {
    rng: createRng(10),
    env: { hasAudio: () => false, hasChineseTts: false }
  });
  assert.equal(q.questionType, 'pick_pinyin');
  assert.equal(q.answer, 'shuǐ');
  assert.equal(q.prompt.text, '水');
  assert.ok(q.options.includes('shuǐ'));
});

test('S17: Box 3 grammar item gracefully falls back to meaning_choice', () => {
  const game = setupGame();
  const q = buildQuestion(game, items[4], 3, {
    rng: createRng(10),
    env: { hasAudio: () => false }
  });
  assert.equal(q.questionType, 'meaning_choice');
  assert.equal(q.prompt.text, '把 + O + V + 了');
});
