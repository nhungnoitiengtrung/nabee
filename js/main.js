// js/main.js — S28: Composition Root (Phase 1 Core + Phase 2 Optional Supabase Sync & Metrics)
import { createGame } from './core/kernel.js';
import { createContentLoader } from './data/loader.js';
import { createSrsPlugin } from './domain/srs.js';
import { createDigestionPlugin } from './domain/digestion.js';
import { createRewardsPlugin } from './domain/rewards.js';
import { meaningChoicePlugin } from './domain/questions/meaning_choice.js';
import { listenPickHanziPlugin } from './domain/questions/listen_pick_hanzi.js';
import { pickPinyinPlugin } from './domain/questions/pick_pinyin.js';
import { createStudySession } from './domain/session.js';
import { createStorageService } from './services/storage.js';
import { createAudioService } from './services/audio.js';
import { createAuthService } from './services/auth.js';
import { createSyncService } from './services/sync.js';
import { createMetricsService } from './services/metrics.js';
import { initEnvGuard } from './ui/env-guard.js';
import { mountQuizUI } from './ui/quiz.js';
import { mountAuthModal } from './ui/auth-modal.js';

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function initOptionalSupabase(cfg) {
  const url = cfg?.supabase?.url?.trim();
  const key = cfg?.supabase?.anonKey?.trim();
  if (!url || !key) return null;
  try {
    const mod = await import('https://esm.sh/@supabase/supabase-js@2');
    return mod.createClient(url, key);
  } catch {
    return null;
  }
}

async function boot() {
  initEnvGuard(
    document.getElementById('envBanner'),
    document.getElementById('envBannerText'),
    document.getElementById('btnCloseEnv')
  );

  const storage = createStorageService();
  const initialState = storage.load();
  const config = await fetchJson(`./content/core/config.json?t=${Date.now()}`).catch(() => ({}));
  const supaClient = await initOptionalSupabase(config);

  const auth = createAuthService({ client: supaClient });
  const sync = createSyncService({ client: supaClient, auth, storage });
  const metrics = createMetricsService({ client: supaClient });

  const game = createGame({ initialState })
    .use(createSrsPlugin(config.srs))
    .use(createDigestionPlugin(config.digestion))
    .use(createRewardsPlugin(config.rewards))
    .use(meaningChoicePlugin)
    .use(listenPickHanziPlugin)
    .use(pickPinyinPlugin)
    .use(storage.createAutoSavePlugin())
    .use(sync.createSyncPlugin());

  const loader = createContentLoader({ fetchJson, baseUrl: '.' });
  await loader.loadIndex(Date.now());
  await loader.loadAll(game);

  const audio = createAudioService({
    getAudioUrl: (kind, id) => loader.getAudioUrl(kind, id)
  });

  const session = createStudySession(game, {
    config,
    env: {
      hasAudio: (id) => loader.hasAudio('vocab', id),
      hasChineseTts: audio.hasChineseTts()
    }
  });

  // Report anonymous D1/D7 metrics when a user completes answers (no-op if offline)
  game.bus.on('rewards:granted', () => {
    const sum = session.getSummary();
    metrics.reportDaily({
      installId: game.state.playerId,
      wordsDone: sum.digestion.dailyNewCount + sum.learnedCount,
      contentExhausted: sum.contentExhausted
    });
  });

  mountQuizUI({ game, session, audio, storage });
  mountAuthModal({
    game,
    auth,
    sync,
    os: metrics.getOs(),
    onSynced: () => document.getElementById('btnRefreshTurn')?.click()
  });
}

boot().catch((err) => {
  const box = document.getElementById('promptText');
  if (box) box.textContent = 'Lỗi tải dữ liệu';
  const note = document.getElementById('audioNote');
  if (note) note.textContent = err.message;
});
