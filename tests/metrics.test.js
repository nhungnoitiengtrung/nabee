import test from 'node:test';
import assert from 'node:assert/strict';
import { detectOs, createMetricsService } from '../js/services/metrics.js';

test('S26: detectOs classifies iOS, Android, Desktop and Other accurately', () => {
  assert.equal(detectOs('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'), 'ios');
  assert.equal(detectOs('Mozilla/5.0 (Linux; Android 14; Pixel 8)'), 'android');
  assert.equal(detectOs('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'), 'desktop');
  assert.equal(detectOs('CustomBot/1.0'), 'other');
});

test('S26: reportDaily calls log_daily_metric RPC, clamps wordsDone and deduplicates repeats', async () => {
  const rpcCalls = [];
  const mockClient = {
    rpc: async (name, params) => {
      rpcCalls.push({ name, params });
      return { error: null };
    }
  };

  const t = Date.UTC(2026, 11, 5, 10, 0, 0); // 2026-12-05 VN
  const metrics = createMetricsService({
    client: mockClient,
    now: () => t,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)'
  });

  const r1 = await metrics.reportDaily({ installId: 'NB-7K9M-2P', wordsDone: 8, contentExhausted: false });
  assert.equal(r1.ok, true);
  assert.equal(rpcCalls.length, 1);
  assert.equal(rpcCalls[0].name, 'log_daily_metric');
  assert.equal(rpcCalls[0].params.p_os, 'ios');
  assert.equal(rpcCalls[0].params.p_metric_date, '2026-12-05');

  // Same count on same day -> deduped (no extra network call)
  const r2 = await metrics.reportDaily({ installId: 'NB-7K9M-2P', wordsDone: 8, contentExhausted: false });
  assert.equal(r2.deduped, true);
  assert.equal(rpcCalls.length, 1);

  // Higher count (>200 clamped to 200) -> sends update
  await metrics.reportDaily({ installId: 'NB-7K9M-2P', wordsDone: 350, contentExhausted: true });
  assert.equal(rpcCalls.length, 2);
  assert.equal(rpcCalls[1].params.p_words_done, 200);
  assert.equal(rpcCalls[1].params.p_content_exhausted, true);
});

test('S26: skips cleanly when offline (client is null)', async () => {
  const metrics = createMetricsService({ client: null });
  const res = await metrics.reportDaily({ installId: 'NB-7K9M-2P', wordsDone: 5 });
  assert.equal(res.skipped, true);
});
