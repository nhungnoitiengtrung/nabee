// js/domain/quests.js — S42: Pure Side Quest Progress Evaluator & Reward Claimer
import { evaluateAll } from '../data/conditions.js';
import { buildConditionContext } from './story.js';

function computeConditionProgress(cond, ctx) {
  if (!cond) return { current: 0, target: 1, pct: 0 };
  switch (cond.type) {
    case 'words_mastered': {
      const target = Math.max(1, Number(cond.count || 1));
      const current = Math.min(target, Number(ctx.wordsMastered || 0));
      return { current, target, pct: Math.round((current / target) * 100) };
    }
    case 'min_stage': {
      const target = Math.max(1, Number(cond.lv || 1));
      const petId = cond.petId || ctx.activePetId;
      const current = Math.min(target, Number(ctx.petLevels?.[petId] || 1));
      return { current, target, pct: Math.round((current / target) * 100) };
    }
    case 'min_streak': {
      const target = Math.max(1, Number(cond.days || 1));
      const current = Math.min(target, Number(ctx.streakDays || 0));
      return { current, target, pct: Math.round((current / target) * 100) };
    }
    case 'visited_map': {
      const visited = Array.isArray(ctx.visitedMaps) && ctx.visitedMaps.includes(cond.mapId);
      return { current: visited ? 1 : 0, target: 1, pct: visited ? 100 : 0 };
    }
    default:
      return { current: 0, target: 1, pct: 0 };
  }
}

export function getQuestStatuses(quests = [], state = {}, petConfig = null) {
  const ctx = buildConditionContext(state, petConfig);
  const claimedSet = new Set(state.quests?.claimedIds || []);

  return quests.map((quest) => {
    const completed = evaluateAll(quest.conditions || [], ctx);
    const claimed = claimedSet.has(quest.id);
    const primary = (quest.conditions || [])[0];
    const progress = completed
      ? { ...computeConditionProgress(primary, ctx), pct: 100 }
      : computeConditionProgress(primary, ctx);

    return {
      quest,
      completed,
      claimed,
      claimable: completed && !claimed,
      progress
    };
  });
}

export function countClaimableQuests(quests = [], state = {}, petConfig = null) {
  return getQuestStatuses(quests, state, petConfig).filter((s) => s.claimable).length;
}

export function claimQuestReward(quests = [], state = {}, questId, petConfig = null) {
  const statuses = getQuestStatuses(quests, state, petConfig);
  const entry = statuses.find((s) => s.quest.id === questId);
  if (!entry) return { ok: false, reason: 'not_found', nextState: state };
  if (entry.claimed) return { ok: false, reason: 'already_claimed', nextState: state };
  if (!entry.completed) return { ok: false, reason: 'not_completed', nextState: state };

  const prevClaimed = Array.isArray(state.quests?.claimedIds) ? state.quests.claimedIds : [];
  const prevUnlocked = Array.isArray(state.cosmetics?.unlockedIds) ? state.cosmetics.unlockedIds : [];
  const rewardExp = Math.max(0, Number(entry.quest.rewardExp || 0));
  const cosmeticId = entry.quest.rewardCosmeticId || null;

  const unlockedSet = new Set(prevUnlocked);
  if (cosmeticId) unlockedSet.add(cosmeticId);

  const nextState = {
    ...state,
    rewards: {
      ...(state.rewards || {}),
      totalExp: Number(state.rewards?.totalExp || 0) + rewardExp
    },
    quests: {
      ...(state.quests || {}),
      claimedIds: [...prevClaimed, questId]
    },
    cosmetics: {
      ...(state.cosmetics || {}),
      unlockedIds: [...unlockedSet]
    }
  };

  return {
    ok: true,
    quest: entry.quest,
    grantedExp: rewardExp,
    unlockedCosmeticId: cosmeticId,
    nextState
  };
}
