// js/domain/questions/listen_pick_hanzi.js — S17: Box 3+ Listening Quiz Plugin
import { buildChoiceOptions, getFieldValue } from './distractors.js';

export const listenPickHanziPlugin = {
  name: 'question:listen_pick_hanzi',
  install(game) {
    game.registry('question').register('listen_pick_hanzi', {
      id: 'listen_pick_hanzi',
      priority: 30,
      supports(item, box, env = {}) {
        if (!item || item.type !== 'vocab' || box < 3) return false;
        const canSpeak = Boolean(env.hasAudio?.(item.id) || env.hasChineseTts);
        return canSpeak;
      },
      build(item, ctx = {}) {
        const scriptMode = ctx.scriptMode || 'trad';
        const allItems = ctx.allItems || game.registry('item').all();
        const answer = getFieldValue(item, 'hanzi', scriptMode);

        return {
          questionType: 'listen_pick_hanzi',
          itemId: item.id,
          prompt: {
            label: 'Nghe phát âm và chọn đúng chữ Hán',
            text: '🔊',
            pinyin: '',
            zhuyin: '',
            audioItemId: item.id,
            audioOnly: true
          },
          options: buildChoiceOptions(item, allItems, 'hanzi', {
            count: 4,
            scriptMode,
            rng: ctx.rng
          }),
          answer,
          hint: item.hint || ''
        };
      }
    });
  }
};
