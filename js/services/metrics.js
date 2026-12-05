// js/services/metrics.js — S26: Anonymous D1/D7 Retention Metrics via Anti-Spam RPC
import { toVnDateKey } from '../core/clock.js';

export function detectOs(userAgent = globalThis.navigator?.userAgent || '') {
  const ua = String(userAgent || '');
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  if (/Macintosh|Windows NT|Linux/i.test(ua)) return 'desktop';
  return 'other';
}

export function createMetricsService({
  client = null,
  now = () => Date.now(),
  userAgent = globalThis.navigator?.userAgent || ''
} = {}) {
  const os = detectOs(userAgent);
  let lastDate = '';
  let lastWords = -1;
  let lastExhausted = false;

  async function reportDaily({ installId, wordsDone = 0, contentExhausted = false } = {}) {
    if (!client || typeof client.rpc !== 'function') {
      return { ok: false, skipped: true };
    }
    if (typeof installId !== 'string' || installId.length < 6) {
      return { ok: false, skipped: true };
    }

    const metricDate = toVnDateKey(now());
    const clampedWords = Math.min(200, Math.max(0, Math.floor(Number(wordsDone) || 0)));
    const exhausted = Boolean(contentExhausted);

    // Avoid redundant RPC calls for identical daily snapshot
    if (metricDate === lastDate && clampedWords <= lastWords && exhausted === lastExhausted) {
      return { ok: true, deduped: true };
    }

    try {
      const { error } = await client.rpc('log_daily_metric', {
        p_install_id: installId,
        p_metric_date: metricDate,
        p_os: os,
        p_words_done: clampedWords,
        p_content_exhausted: exhausted
      });
      if (error) return { ok: false, error: error.message };

      lastDate = metricDate;
      lastWords = clampedWords;
      lastExhausted = exhausted;
      return { ok: true, metricDate, os, wordsDone: clampedWords };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  return { reportDaily, getOs: () => os };
}
