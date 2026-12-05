// js/core/clock.js — S07: Vietnam Timezone (UTC+7) Pure Date & Clock Utilities

export const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
export const MS_PER_MINUTE = 60_000;
export const MS_PER_DAY = 86_400_000;

export function toVnDateKey(nowMs) {
  if (typeof nowMs !== 'number' || !Number.isFinite(nowMs)) {
    throw new TypeError('nowMs must be a finite timestamp number');
  }
  const vnDate = new Date(nowMs + VN_OFFSET_MS);
  const y = vnDate.getUTCFullYear();
  const m = String(vnDate.getUTCMonth() + 1).padStart(2, '0');
  const d = String(vnDate.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isSameVnDay(tsA, tsB) {
  return toVnDateKey(tsA) === toVnDateKey(tsB);
}

export function daysBetweenVnKeys(keyA, keyB) {
  const tA = Date.parse(`${keyA}T00:00:00Z`);
  const tB = Date.parse(`${keyB}T00:00:00Z`);
  if (Number.isNaN(tA) || Number.isNaN(tB)) {
    throw new TypeError('Date keys must be YYYY-MM-DD');
  }
  return Math.round((tB - tA) / MS_PER_DAY);
}

export function minutesUntil(targetMs, nowMs) {
  if (targetMs <= nowMs) return 0;
  return Math.ceil((targetMs - nowMs) / MS_PER_MINUTE);
}

export function createClock(nowFn = () => Date.now()) {
  if (typeof nowFn !== 'function') {
    throw new TypeError('nowFn must be a function');
  }
  return {
    now: () => nowFn(),
    todayKey: () => toVnDateKey(nowFn()),
    isSameDay: (ts) => isSameVnDay(ts, nowFn())
  };
}
