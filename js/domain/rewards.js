// js/domain/rewards.js — S15: Pure EXP, Bond, Combo & VN Daily Streak Calculator
import { toVnDateKey, daysBetweenVnKeys } from '../core/clock.js';

export const DEFAULT_REWARDS_CONFIG = {
  baseExp: 10,
  reviewBonusExp: 5,
  comboStep: 5,
  comboBonusExp: 15,
  bondPerCorrect: 1
};

export function computeAnswerReward({ correct, isReview = false, combo = 0 }, config = DEFAULT_REWARDS_CONFIG) {
  const cfg = { ...DEFAULT_REWARDS_CONFIG, ...(config || {}) };
  if (!correct) {
    return { expGain: 0, bondGain: 0, nextCombo: 0, comboTriggered: false };
  }

  const nextCombo = combo + 1;
  const comboTriggered = cfg.comboStep > 0 && nextCombo % cfg.comboStep === 0;
  const expGain =
    cfg.baseExp +
    (isReview ? cfg.reviewBonusExp : 0) +
    (comboTriggered ? cfg.comboBonusExp : 0);

  return {
    expGain,
    bondGain: cfg.bondPerCorrect,
    nextCombo,
    comboTriggered
  };
}

export function updateDailyStreak(streakState, nowMs) {
  const today = toVnDateKey(nowMs);
  const prevDate = streakState?.lastStudyDate || '';
  const prevDays = Number(streakState?.streakDays || 0);
  const prevBest = Number(streakState?.bestStreak || 0);

  if (!prevDate) {
    return { lastStudyDate: today, streakDays: 1, bestStreak: Math.max(1, prevBest) };
  }

  const diff = daysBetweenVnKeys(prevDate, today);
  if (diff <= 0) {
    return { lastStudyDate: prevDate, streakDays: Math.max(1, prevDays), bestStreak: Math.max(prevDays, prevBest, 1) };
  }

  const nextDays = diff === 1 ? prevDays + 1 : 1;
  return {
    lastStudyDate: today,
    streakDays: nextDays,
    bestStreak: Math.max(nextDays, prevBest)
  };
}

export function createRewardsPlugin(config = DEFAULT_REWARDS_CONFIG) {
  return {
    name: 'domain:rewards',
    install(game) {
      game.bus.on('answer:graded', ({ itemId, correct, isReview = false }) => {
        const cur = game.state.rewards || {
          totalExp: 0,
          bond: 0,
          combo: 0,
          bestCombo: 0,
          streakDays: 0,
          bestStreak: 0,
          lastStudyDate: ''
        };

        const grant = computeAnswerReward({ correct, isReview, combo: cur.combo }, config);
        const streak = correct
          ? updateDailyStreak(cur, game.now())
          : { lastStudyDate: cur.lastStudyDate, streakDays: cur.streakDays, bestStreak: cur.bestStreak };

        const next = {
          totalExp: cur.totalExp + grant.expGain,
          bond: cur.bond + grant.bondGain,
          combo: grant.nextCombo,
          bestCombo: Math.max(cur.bestCombo || 0, grant.nextCombo),
          ...streak
        };

        game.state.rewards = next;
        game.bus.emit('rewards:granted', { itemId, correct, ...grant, state: next });
      });
    }
  };
}
