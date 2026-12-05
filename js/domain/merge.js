// js/domain/merge.js — S23: Pure Multi-Device Save Merge (Per-ItemId, Zero Overwrite)
import { migrateSave } from './migrate.js';

export function mergeSrsMaps(localSrs = {}, cloudSrs = {}) {
  const merged = {};
  const keys = new Set([...Object.keys(localSrs || {}), ...Object.keys(cloudSrs || {})]);

  for (const id of keys) {
    const a = localSrs?.[id];
    const b = cloudSrs?.[id];
    if (!a) { merged[id] = structuredClone(b); continue; }
    if (!b) { merged[id] = structuredClone(a); continue; }

    const tA = Number(a.lastReviewedAt || 0);
    const tB = Number(b.lastReviewedAt || 0);
    if (tA !== tB) {
      merged[id] = structuredClone(tA > tB ? a : b);
    } else {
      const boxA = Number(a.box || 1);
      const boxB = Number(b.box || 1);
      merged[id] = structuredClone(boxA >= boxB ? a : b);
    }
  }
  return merged;
}

export function mergeRewards(localR = {}, cloudR = {}) {
  const dA = localR?.lastStudyDate || '';
  const dB = cloudR?.lastStudyDate || '';

  let lastStudyDate = dA;
  let streakDays = Number(localR?.streakDays || 0);
  if (dB > dA) {
    lastStudyDate = dB;
    streakDays = Number(cloudR?.streakDays || 0);
  } else if (dB === dA) {
    streakDays = Math.max(Number(localR?.streakDays || 0), Number(cloudR?.streakDays || 0));
  }

  return {
    totalExp: Math.max(Number(localR?.totalExp || 0), Number(cloudR?.totalExp || 0)),
    bond: Math.max(Number(localR?.bond || 0), Number(cloudR?.bond || 0)),
    combo: Math.max(Number(localR?.combo || 0), Number(cloudR?.combo || 0)),
    bestCombo: Math.max(Number(localR?.bestCombo || 0), Number(cloudR?.bestCombo || 0)),
    streakDays,
    bestStreak: Math.max(Number(localR?.bestStreak || 0), Number(cloudR?.bestStreak || 0), streakDays),
    lastStudyDate
  };
}

export function mergeDigestion(localD = {}, cloudD = {}) {
  const tsSet = new Set([
    ...(localD?.newTimestamps || []),
    ...(cloudD?.newTimestamps || [])
  ]);
  const newTimestamps = [...tsSet].sort((x, y) => x - y);

  const kA = localD?.dailyDateKey || '';
  const kB = cloudD?.dailyDateKey || '';
  if (kB > kA) {
    return { newTimestamps, dailyDateKey: kB, dailyNewCount: Number(cloudD?.dailyNewCount || 0) };
  }
  if (kA > kB) {
    return { newTimestamps, dailyDateKey: kA, dailyNewCount: Number(localD?.dailyNewCount || 0) };
  }
  return {
    newTimestamps,
    dailyDateKey: kA,
    dailyNewCount: Math.max(Number(localD?.dailyNewCount || 0), Number(cloudD?.dailyNewCount || 0))
  };
}

export function mergeSaves(localRaw, cloudRaw, nowMs = Date.now()) {
  if (!cloudRaw) return migrateSave(localRaw, nowMs);
  if (!localRaw) return migrateSave(cloudRaw, nowMs);

  const local = migrateSave(localRaw, nowMs);
  const cloud = migrateSave(cloudRaw, nowMs);

  const newerPrefs = (local.updatedAt || 0) >= (cloud.updatedAt || 0) ? local.prefs : cloud.prefs;

  return migrateSave({
    saveVersion: Math.max(local.saveVersion, cloud.saveVersion),
    playerId: cloud.playerId || local.playerId,
    createdAt: Math.min(local.createdAt || nowMs, cloud.createdAt || nowMs),
    updatedAt: Math.max(local.updatedAt || 0, cloud.updatedAt || 0, nowMs),
    prefs: { ...newerPrefs },
    srs: mergeSrsMaps(local.srs, cloud.srs),
    digestion: mergeDigestion(local.digestion, cloud.digestion),
    rewards: mergeRewards(local.rewards, cloud.rewards)
  }, nowMs);
}
