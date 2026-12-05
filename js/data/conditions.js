// js/data/conditions.js — S12: Declarative Condition Evaluator (Skins, Lore, Quests, Boss Gates)

export function evaluateCondition(cond, ctx = {}) {
  if (!cond || typeof cond !== 'object') return false;

  switch (cond.type) {
    case 'min_stage': {
      const petId = cond.petId || ctx.activePetId;
      const lv = Number(ctx.petLevels?.[petId] || 0);
      return lv >= Number(cond.lv || 1);
    }
    case 'max_stage': {
      const petId = cond.petId || ctx.activePetId;
      const lv = Number(ctx.petLevels?.[petId] || 0);
      const maxLv = Number(ctx.petMaxLevels?.[petId] || 6);
      return lv >= maxLv;
    }
    case 'words_mastered': {
      return Number(ctx.wordsMastered || 0) >= Number(cond.count || 0);
    }
    case 'map_words_mastered': {
      const count = Number(ctx.mapWordsMastered?.[cond.mapId] || 0);
      return count >= Number(cond.count || 0);
    }
    case 'visited_map': {
      const visited = ctx.visitedMaps || [];
      return Array.isArray(visited)
        ? visited.includes(cond.mapId)
        : Boolean(visited instanceof Set && visited.has(cond.mapId));
    }
    case 'min_streak': {
      return Number(ctx.streakDays || 0) >= Number(cond.days || 0);
    }
    case 'has_flag': {
      const flags = ctx.flags || [];
      return Array.isArray(flags)
        ? flags.includes(cond.flag)
        : Boolean(flags instanceof Set && flags.has(cond.flag));
    }
    default:
      // Fail-safe for unknown future condition types
      return false;
  }
}

export function evaluateAll(conditions, ctx = {}) {
  if (!conditions || conditions.length === 0) return true;
  return conditions.every((c) => evaluateCondition(c, ctx));
}

export function evaluateAny(conditions, ctx = {}) {
  if (!conditions || conditions.length === 0) return true;
  return conditions.some((c) => evaluateCondition(c, ctx));
}
