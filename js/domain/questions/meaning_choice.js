// js/domain/questions/meaning_choice.js — S16: Meaning Choice Question Plugin
import { buildChoiceOptions, getFieldValue } from './distractors.js';

export const meaningChoicePlugin = {
  name: 'question:meaning_choice',
  install(game) {
    game.registry('question').register('meaning_choice', {
      id: 'meaning_choice',
      priority: 10,
      supports: (item) => Boolean(item && item.meaning),
      build(item, ctx = {}) {
        const scriptMode = ctx.scriptMode || 'trad';
        const allItems = ctx.allItems || game.registry('item').all();
        const promptText =
          item.type === 'grammar'
            ? (item.pattern || getFieldValue(item, 'hanzi', scriptMode))
            : getFieldValue(item, 'hanzi', scriptMode);

        return {
          questionType: 'meaning_choice',
          itemId: item.id,
          prompt: {
            label: 'Chọn nghĩa đúng',
            text: promptText,
            pinyin: item.pinyin || '',
            zhuyin: ctx.showZhuyin ? (item.zhuyin || '') : '',
            audioItemId: item.id
          },
          options: buildChoiceOptions(item, allItems, 'meaning', {
            count: 4,
            scriptMode,
            rng: ctx.rng
          }),
          answer: item.meaning,
          hint: item.hint || ''
        };
      }
    });
  }
};
