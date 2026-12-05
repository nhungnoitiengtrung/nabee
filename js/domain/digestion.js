// js/domain/digestion.js — S14: Anti-Burnout Digestion Pacing (Backlog-driven + VN Day Reset)
import { toVnDateKey, MS_PER_MINUTE, minutesUntil } from '../core/clock.js';

export const DEFAULT_DIGESTION_CONFIG = {
  hourlyNewCap: 8,
  hourlyWindowMinutes: 60,
  dailyNewCap: 10,
  backlogLockMultiplier: 3
};

export function normalizeDigestionState(state, nowMs, config = DEFAULT_DIGESTION_CONFIG) {
  const windowMs = (config?.hourlyWindowMinutes ?? 60) * MS_PER_MINUTE;
  const dateKey = toVnDateKey(nowMs);
  const recent = (state?.newTimestamps || []).filter((ts) => nowMs - ts < windowMs && ts <= nowMs);
  const sameDay = state?.dailyDateKey === dateKey;
  return {
    newTimestamps: recent,
    dailyDateKey: dateKey,
    dailyNewCount: sameDay ? Number(state?.dailyNewCount || 0) : 0
  };
}

export function getDigestionStatus(state, dueCount, nowMs, config = DEFAULT_DIGESTION_CONFIG) {
  const cfg = { ...DEFAULT_DIGESTION_CONFIG, ...(config || {}) };
  const norm = normalizeDigestionState(state, nowMs, cfg);
  const backlogLimit = cfg.dailyNewCap * cfg.backlogLockMultiplier;

  if (dueCount > backlogLimit) {
    return {
      canLearnNew: false,
      reason: 'backlog_high',
      waitMinutes: 0,
      remainingHourly: Math.max(0, cfg.hourlyNewCap - norm.newTimestamps.length),
      remainingDaily: Math.max(0, cfg.dailyNewCap - norm.dailyNewCount),
      dueCount,
      backlogLimit
    };
  }

  if (norm.dailyNewCount >= cfg.dailyNewCap) {
    return {
      canLearnNew: false,
      reason: 'daily_cap',
      waitMinutes: 0,
      remainingHourly: 0,
      remainingDaily: 0,
      dueCount,
      backlogLimit
    };
  }

  if (norm.newTimestamps.length >= cfg.hourlyNewCap) {
    const unlockAt = norm.newTimestamps[0] + cfg.hourlyWindowMinutes * MS_PER_MINUTE;
    return {
      canLearnNew: false,
      reason: 'hourly_digesting',
      waitMinutes: minutesUntil(unlockAt, nowMs),
      remainingHourly: 0,
      remainingDaily: cfg.dailyNewCap - norm.dailyNewCount,
      dueCount,
      backlogLimit
    };
  }

  return {
    canLearnNew: true,
    reason: 'ready',
    waitMinutes: 0,
    remainingHourly: cfg.hourlyNewCap - norm.newTimestamps.length,
    remainingDaily: cfg.dailyNewCap - norm.dailyNewCount,
    dueCount,
    backlogLimit
  };
}

export function recordNewItemLearned(state, nowMs, config = DEFAULT_DIGESTION_CONFIG) {
  const norm = normalizeDigestionState(state, nowMs, config);
  return {
    newTimestamps: [...norm.newTimestamps, nowMs],
    dailyDateKey: norm.dailyDateKey,
    dailyNewCount: norm.dailyNewCount + 1
  };
}

export function createDigestionPlugin(config = DEFAULT_DIGESTION_CONFIG) {
  return {
    name: 'domain:digestion',
    install(game) {
      game.bus.on('item:learned_new', () => {
        game.state.digestion = recordNewItemLearned(game.state.digestion, game.now(), config);
        game.bus.emit('digestion:updated', game.state.digestion);
      });
    }
  };
}
