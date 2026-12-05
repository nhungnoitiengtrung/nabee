// js/domain/questions/pick_pinyin.js — S17: Box 3+ Pinyin Recall Plugin (No-Audio Fallback)
import { buildChoiceOptions, getFieldValue } from './distractors.js';

export const pickPinyinPlugin = {
  name: 'question:pick_pinyin',
  install(game) {
    game.registry('question').register('pick_pinyin', {
      id: 'pick_pinyin',
      priority: 20,
      supports(item, box) {
        return Boolean(item && item.type === 'vocab' && box >= 3 && item.pinyin);
      },
      build(item, ctx = {}) {
        const scriptMode = ctx.scriptMode || 'trad';
        const allItems = ctx.allItems || game.registry('item').all();
        const promptText = getFieldValue(item, 'hanzi', scriptMode);

        return {
          questionType: 'pick_pinyin',
          itemId: item.id,
          prompt: {
            label: 'Chọn đúng Pinyin và thanh điệu',
            text: promptText,
            pinyin: '',
            zhuyin: '',
            audioItemId: item.id
          },
          options: buildChoiceOptions(item, allItems, 'pinyin', {
            count: 4,
            scriptMode,
            rng: ctx.rng
          }),
          answer: item.pinyin,
          hint: item.hint || ''
        };
      }
    });
  }
};
