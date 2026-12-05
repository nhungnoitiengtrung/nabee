// js/main.js — S40: Composition Root (Phase 1 Core + Phase 2 Cloud + Phase 3 World + Phase 4 NPC & Story)
import { createGame } from './core/kernel.js';
import { createContentLoader } from './data/loader.js';
import { createSrsPlugin } from './domain/srs.js';
import { createDigestionPlugin } from './domain/digestion.js';
import { createRewardsPlugin } from './domain/rewards.js';
import { meaningChoicePlugin } from './domain/questions/meaning_choice.js';
import { listenPickHanziPlugin } from './domain/questions/listen_pick_hanzi.js';
import { pickPinyinPlugin } from './domain/questions/pick_pinyin.js';
import { createStudySession } from './domain/session.js';
import { resolveStageForExp, travelToMap } from './domain/world-state.js';
import { generateMapOrbs } from './domain/orbs.js';
import { getNpcUnreadChapters } from './domain/story.js';
import { createStorageService } from './services/storage.js';
import { createAudioService } from './services/audio.js';
import { createAuthService } from './services/auth.js';
import { createSyncService } from './services/sync.js';
import { createMetricsService } from './services/metrics.js';
import { fxPresetsPlugin } from './fx/presets.js';
import { createWorldStage } from './world/stage.js';
import { createFxCanvas } from './world/fx-canvas.js';
import { createOrbLayer } from './world/orb-layer.js';
import { createPortalLayer } from './world/portal-layer.js';
import { createNpcLayer } from './world/npc-layer.js';
import { initEnvGuard } from './ui/env-guard.js';
import { mountQuizUI } from './ui/quiz.js';
import { mountAuthModal } from './ui/auth-modal.js';
import { mountNpcAndStoryUI } from './ui/dialogue-modal.js';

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
  const bust = Date.now();
  const [config, mapsConfig, petConfig, npcsData, storyData] = await Promise.all([
    fetchJson(`./content/core/config.json?t=${bust}`).catch(() => ({})),
    fetchJson(`./content/core/maps.json?t=${bust}`),
    fetchJson(`./content/core/pets/maclong.json?t=${bust}`),
    fetchJson(`./content/core/npcs.json?t=${bust}`).catch(() => ({ npcs: [] })),
    fetchJson(`./content/core/story/world_story.json?t=${bust}`).catch(() => ({ chapters: [] }))
  ]);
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
    .use(fxPresetsPlugin)
    .use(storage.createAutoSavePlugin())
    .use(sync.createSyncPlugin());

  const loader = createContentLoader({ fetchJson, baseUrl: '.' });
  await loader.loadIndex(bust);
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

  const worldTitleEl = document.getElementById('worldMapTitle');
  const worldSubEl = document.getElementById('worldMapSubtitle');
  const evoStageEl = document.getElementById('evoStageLabel');
  const evoNextEl = document.getElementById('evoNextLabel');
  const evoFillEl = document.getElementById('evoFill');
  const btnStoryBook = document.getElementById('btnStoryBook');

  let fx = null;
  let lastStageLv = resolveStageForExp(petConfig.stages, game.state.rewards?.totalExp || 0).stage.lv;

  const stage = createWorldStage(document.getElementById('worldStage'), {
    onTap: (px, py) => fx?.spawnRipple(px, py),
    onMove: (pos) => {
      game.state.world = { ...(game.state.world || {}), petX: pos.x, petY: pos.y };
    }
  });

  fx = createFxCanvas(stage.layers.fxCanvas, game);
  fx.start();

  const npcsEl = document.createElement('div');
  npcsEl.className = 'world-npcs-layer';
  stage.layers.root.appendChild(npcsEl);

  const allNpcs = npcsData.npcs || [];
  const allChapters = storyData.chapters || [];

  const quiz = mountQuizUI({
    game,
    session,
    audio,
    storage,
    onWorldRefresh: () => refreshWorld(false)
  });

  const npcStoryUI = mountNpcAndStoryUI({
    game,
    chapters: allChapters,
    petConfig,
    getSongUrl: (songId) => loader.getAudioUrl('song', songId),
    storage,
    onStoryUpdated: () => renderNpcsAndStoryBadge()
  });

  const npcLayer = createNpcLayer(npcsEl, {
    onSelect: (npc) => {
      stage.moveTo(npc.x, npc.y);
      npcStoryUI.openNpc(npc);
    }
  });

  const orbLayer = createOrbLayer(stage.layers.orbs, {
    onSelect: (orb) => {
      stage.moveTo(orb.x, orb.y);
      quiz.openModal(orb.itemId);
    }
  });

  const portalLayer = createPortalLayer(stage.layers.portals, {
    onTravel: (portal) => {
      if (!mapsConfig.maps[portal.targetMap]) return;
      game.state.world = travelToMap(game.state.world || {}, portal.targetMap, mapsConfig);
      storage.save(game.state);
      refreshWorld(true);
      stage.say(`Chào mừng đến ${mapsConfig.maps[portal.targetMap].name}!`, 2600);
      const pos = stage.getPetScreenPos();
      fx.spawnBurst(pos.x, pos.y, 18, ['#fbbf24', '#34d399', '#ffffff']);
    }
  });

  function getActiveMap() {
    const mapId = game.state.world?.activeMapId || mapsConfig.defaultMapId || 'macvien';
    const validId = mapsConfig.maps[mapId] ? mapId : mapsConfig.defaultMapId;
    return { id: validId, data: mapsConfig.maps[validId] };
  }

  function renderNpcsAndStoryBadge() {
    const { id: mapId } = getActiveMap();
    const mapNpcs = allNpcs.filter((n) => n.mapId === mapId);
    const unreadMap = {};
    for (const npc of mapNpcs) {
      unreadMap[npc.id] = getNpcUnreadChapters(npc.id, allChapters, game.state, petConfig).length;
    }
    npcLayer.render(mapNpcs, unreadMap);

    if (btnStoryBook) {
      const totalUnread = npcStoryUI.getUnreadCount();
      btnStoryBook.textContent = totalUnread > 0 ? `📜 Cốt truyện (${totalUnread})` : '📜 Cốt truyện';
      btnStoryBook.classList.toggle('active', totalUnread > 0);
    }
  }

  function refreshWorld(reloadMap = false) {
    const { data: map } = getActiveMap();
    const totalExp = game.state.rewards?.totalExp || 0;
    const evo = resolveStageForExp(petConfig.stages, totalExp);

    const { orbs, digestion } = generateMapOrbs({
      items: game.registry('item').all(),
      srsMap: game.state.srs || {},
      digestionState: game.state.digestion,
      nowMs: game.now(),
      walkBounds: map.walkBounds,
      scriptMode: game.state.prefs?.scriptMode || 'trad',
      digestionConfig: config.digestion
    });

    if (reloadMap) {
      worldTitleEl.textContent = map.name;
      worldSubEl.textContent = map.subtitle || '';
      stage.setMap(map, { x: game.state.world?.petX, y: game.state.world?.petY });
      fx.setPreset(map.fxPreset || 'ink_petals');
      portalLayer.render(map.portals || []);
    }

    const resting = !digestion.canLearnNew && orbs.every((o) => o.kind !== 'review');
    stage.setPet({
      sprite: evo.stage.sprite,
      name: petConfig.name,
      stageName: evo.stage.name,
      rank: evo.stage.rank,
      lv: evo.stage.lv,
      resting
    });

    evoStageEl.textContent = `🐉 Lv.${evo.stage.lv} · ${evo.stage.name} (${evo.stage.rank})`;
    evoNextEl.textContent = evo.isMaxStage
      ? `${totalExp} EXP · Đỉnh cao!`
      : `${totalExp} / ${evo.nextStage.minTotalExp} EXP → ${evo.nextStage.name}`;
    evoFillEl.style.width = `${evo.progressPct}%`;

    orbLayer.render(orbs);
    renderNpcsAndStoryBadge();

    if (evo.stage.lv > lastStageLv) {
      lastStageLv = evo.stage.lv;
      stage.celebrate();
      stage.say(`🎉 Tiến hóa lên Lv.${evo.stage.lv} · ${evo.stage.name}!`, 4000);
      const pos = stage.getPetScreenPos();
      fx.spawnBurst(pos.x, pos.y, 28, ['#fbbf24', '#fde68a', '#34d399', '#ffffff']);
    }
  }

  game.bus.on('rewards:granted', ({ correct, exp }) => {
    if (correct) {
      stage.celebrate();
      const pos = stage.getPetScreenPos();
      fx.spawnBurst(pos.x, pos.y, 14);
      if (exp > 0) stage.say(`+${exp} EXP! Hay lắm!`, 2200);
    }
    const sum = session.getSummary();
    metrics.reportDaily({
      installId: game.state.playerId,
      wordsDone: sum.digestion.dailyNewCount + sum.learnedCount,
      contentExhausted: sum.contentExhausted
    });
  });

  document.getElementById('btnQuickStudy')?.addEventListener('click', () => quiz.openModal());
  btnStoryBook?.addEventListener('click', () => npcStoryUI.openStoryBook());

  mountAuthModal({
    game,
    auth,
    sync,
    os: metrics.getOs(),
    onSynced: () => {
      quiz.renderStats();
      refreshWorld(true);
    }
  });

  refreshWorld(true);
  stage.say('Chạm viên chữ để học hoặc chạm Cô Nhung để đọc truyện nhé!', 3500);
}

boot().catch((err) => {
  const sub = document.getElementById('worldMapSubtitle');
  if (sub) sub.textContent = `Lỗi tải dữ liệu: ${err.message}`;
});
