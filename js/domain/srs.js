// js/domain/srs.js — S13: Pure Leitner 5-Box + Box 6 Maintenance SRS (Item-Type Agnostic)
import { MS_PER_MINUTE } from '../core/clock.js';

export const DEFAULT_SRS_CONFIG = {
  // Box 1: 10m, Box 2: 1d, Box 3: 3d, Box 4: 7d, Box 5: 21d, Box 6 (Maintenance): 75d
  intervalsMinutes: [10, 1440, 4320, 10080, 30240, 108000],
  consecutiveDueRequiredFromBox: 3
};

export function isDue(record, nowMs) {
  if (!record) return false;
  return nowMs >= record.nextReview;
}

export function gradeItem(record, correct, nowMs, config = DEFAULT_SRS_CONFIG) {
  const intervals = config?.intervalsMinutes || DEFAULT_SRS_CONFIG.intervalsMinutes;
  const reqFromBox = config?.consecutiveDueRequiredFromBox ?? DEFAULT_SRS_CONFIG.consecutiveDueRequiredFromBox;
  const maxBox = intervals.length;

  if (!record) {
    return {
      box: 1,
      nextReview: nowMs + (correct ? intervals[0] * MS_PER_MINUTE : 0),
      boxStreak: correct ? 1 : 0,
      lastReviewedAt: nowMs
    };
  }

  if (!correct) {
    return {
      box: 1,
      nextReview: nowMs,
      boxStreak: 0,
      lastReviewedAt: nowMs
    };
  }

  const wasDue = nowMs >= record.nextReview;
  if (!wasDue) {
    // Early practice before due time does NOT advance box or consecutive due streak
    return {
      ...record,
      lastReviewedAt: nowMs
    };
  }

  let nextBox = record.box;
  let nextStreak = record.boxStreak || 0;

  if (record.box >= reqFromBox && record.box < maxBox) {
    nextStreak += 1;
    if (nextStreak >= 2) {
      nextBox = Math.min(maxBox, record.box + 1);
      nextStreak = 0;
    }
  } else {
    nextBox = Math.min(maxBox, record.box + 1);
    nextStreak = 0;
  }

  const intervalMin = intervals[nextBox - 1];
  return {
    box: nextBox,
    nextReview: nowMs + intervalMin * MS_PER_MINUTE,
    boxStreak: nextStreak,
    lastReviewedAt: nowMs
  };
}

export function getDueItemIds(itemIds, srsMap, nowMs) {
  return itemIds.filter((id) => srsMap?.[id] && isDue(srsMap[id], nowMs));
}

export function countMastered(srsMap, masteredMinBox = 5) {
  if (!srsMap) return 0;
  return Object.values(srsMap).filter((rec) => rec && rec.box >= masteredMinBox).length;
}

export function createSrsPlugin(config = DEFAULT_SRS_CONFIG) {
  return {
    name: 'domain:srs',
    install(game) {
      game.bus.on('answer:graded', ({ itemId, correct }) => {
        if (!game.state.srs) game.state.srs = {};
        const prev = game.state.srs[itemId];
        const next = gradeItem(prev, correct, game.now(), config);
        game.state.srs[itemId] = next;
        game.bus.emit('srs:updated', { itemId, prev, next });
      });
    }
  };
}
