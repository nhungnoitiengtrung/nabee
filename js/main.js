// js/main.js — S21: Composition Root wiring Core + Data + Domain + Services + UI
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
import { initEnvGuard } from './ui/env-guard.js';
import { mountQuizUI } from './ui/quiz.js';

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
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

  const game = createGame({ initialState })
    .use(createSrsPlugin(config.srs))
    .use(createDigestionPlugin(config.digestion))
    .use(createRewardsPlugin(config.rewards))
    .use(meaningChoicePlugin)
    .use(listenPickHanziPlugin)
    .use(pickPinyinPlugin)
    .use(storage.createAutoSavePlugin());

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

  mountQuizUI({ game, session, audio, storage });
}

boot().catch((err) => {
  const box = document.getElementById('promptText');
  if (box) box.textContent = 'Lỗi tải dữ liệu';
  const note = document.getElementById('audioNote');
  if (note) note.textContent = err.message;
});
