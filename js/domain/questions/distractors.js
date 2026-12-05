// js/domain/questions/distractors.js — S16: Auto Distractor Generator (Zero DOM)
import { createRng } from '../../core/rng.js';

export function getFieldValue(item, field, scriptMode = 'trad') {
  if (!item) return '';
  if (field === 'hanzi') {
    return scriptMode === 'simp' ? (item.simp || item.trad || '') : (item.trad || item.simp || '');
  }
  return item[field] || '';
}

export function buildChoiceOptions(targetItem, allItems, field, { count = 4, scriptMode = 'trad', rng } = {}) {
  const random = rng || createRng(targetItem.id);
  const answer = getFieldValue(targetItem, field, scriptMode);

  // Use custom options from JSON if explicitly provided for meaning questions
  if (field === 'meaning' && Array.isArray(targetItem.options) && targetItem.options.length >= 2) {
    const unique = [...new Set([answer, ...targetItem.options])].slice(0, count);
    return random.shuffle(unique);
  }

  const seen = new Set([answer]);
  const distractors = [];

  // Prefer same type + same level first, then same type, then any item
  const pools = [
    allItems.filter((x) => x.id !== targetItem.id && x.type === targetItem.type && x.lv === targetItem.lv),
    allItems.filter((x) => x.id !== targetItem.id && x.type === targetItem.type && x.lv !== targetItem.lv),
    allItems.filter((x) => x.id !== targetItem.id && x.type !== targetItem.type)
  ];

  for (const pool of pools) {
    for (const candidate of random.shuffle(pool)) {
      if (distractors.length >= count - 1) break;
      const val = getFieldValue(candidate, field, scriptMode);
      if (val && !seen.has(val)) {
        seen.add(val);
        distractors.push(val);
      }
    }
    if (distractors.length >= count - 1) break;
  }

  return random.shuffle([answer, ...distractors]);
}
