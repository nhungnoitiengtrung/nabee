// js/main.js — Composition Root (Core, Cloud, World 2D, Prologue, NPC/Story, Quests, Boss, Ghost Pets)
import { createGame } from './core/kernel.js';
import { createContentLoader } from './data/loader.js';
import { createSrsPlugin } from './domain/srs.js';
import { createDigestionPlugin } from './domain/digestion.js';
import { createRewardsPlugin } from './domain/rewards.js';
import { meaningChoicePlugin } from './domain/questions/meaning_choice.js';
import { listenPickHanziPlugin } from './domain/questions/listen_pick_hanzi.js';
import { pickPinyinPlugin } from './domain/questions/pick_pinyin.js';
import { createStudySession } from './domain/session.js';
import { resolveStageForExp, countSrsStats, travelToMap } from './domain/world-state.js';
import { generateMapOrbs } from './domain/orbs.js';
import { getNpcUnreadChapters } from './domain/story.js';
import { generateGhostPeers } from './domain/ghost-pets.js';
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
import { createGhostLayer } from './world/ghost-layer.js';
import { initEnvGuard } from './ui/env-guard.js';
import { mountQuizUI } from './ui/quiz.js';
import { mountAuthModal } from './ui/auth-modal.js';
import { mountNpcAndStoryUI } from './ui/dialogue-modal.js';
import { mountQuestsAndWardrobeUI } from './ui/quests-modal.js';
import { mountBossArenaUI } from './ui/boss-modal.js';
import { mountPrologueUI } from './ui/prologue-modal.js';

const $ = (id) => document.getElementById(id);

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function initOptionalSupabase(cfg) {
  const url = cfg?.supabase?.url?.trim(), key = cfg?.supabase?.anonKey?.trim();
  if (!url || !key) return null;
  try { return (await import('https://esm.sh/@supabase/supabase-js@2')).createClient(url, key); }
  catch { return null; }
}

async function boot() {
  initEnvGuard($('envBanner'), $('envBannerText'), $('btnCloseEnv'));
  const storage = createStorageService();
  const bust = Date.now();
  const petIds = ['maclong', 'baotuhung', 'holydenlong', 'cogiapsu', 'tienhactruc'];
  const [config, mapsConfig, petList, npcsData, storyData, questsData, cosmeticsData, bossesData, charsData] = await Promise.all([
    fetchJson(`./content/core/config.json?t=${bust}`).catch(() => ({})),
    fetchJson(`./content/core/maps.json?t=${bust}`),
    Promise.all(petIds.map((id) => fetchJson(`./content/core/pets/${id}.json?t=${bust}`).catch(() => null))),
    fetchJson(`./content/core/npcs.json?t=${bust}`).catch(() => ({ npcs: [] })),
    fetchJson(`./content/core/story/world_story.json?t=${bust}`).catch(() => ({ chapters: [] })),
    fetchJson(`./content/core/quests.json?t=${bust}`).catch(() => ({ quests: [] })),
    fetchJson(`./content/core/cosmetics.json?t=${bust}`).catch(() => ({ cosmetics: [] })),
    fetchJson(`./content/core/bosses.json?t=${bust}`).catch(() => ({ bosses: [] })),
    fetchJson(`./content/core/characters.json?t=${bust}`).catch(() => ({ characters: [] }))
  ]);
  const petsById = Object.fromEntries(petList.filter(Boolean).map((p) => [p.id, p]));
  const petConfig = petsById.maclong || petList.find(Boolean);
  const supaClient = await initOptionalSupabase(config);
  const auth = createAuthService({ client: supaClient });
  const sync = createSyncService({ client: supaClient, auth, storage });
  const metrics = createMetricsService({ client: supaClient });
  const game = createGame({ initialState: storage.load() })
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
  const audio = createAudioService({ getAudioUrl: (kind, id) => loader.getAudioUrl(kind, id) });
  const env = { hasAudio: (id) => loader.hasAudio('vocab', id), hasChineseTts: audio.hasChineseTts() };
  const session = createStudySession(game, { config, env });
  const allNpcs = npcsData.npcs || [], allChapters = storyData.chapters || [];
  const allQuests = questsData.quests || [], allCosmetics = cosmeticsData.cosmetics || [], allBosses = bossesData.bosses || [];

  let fx = null;
  let lastStageLv = resolveStageForExp(petConfig.stages, game.state.rewards?.totalExp || 0, countSrsStats(game.state.srs)).stage.lv;
  const stage = createWorldStage($('worldStage'), {
    onTap: (px, py) => fx?.spawnRipple(px, py),
    onMove: (pos) => { game.state.world = { ...(game.state.world || {}), petX: pos.x, petY: pos.y }; }
  });
  fx = createFxCanvas(stage.layers.fxCanvas, game);
  fx.start();
  const mkLayer = (cls) => { const d = document.createElement('div'); d.className = cls; stage.layers.root.appendChild(d); return d; };
  const ghostsEl = mkLayer('world-ghosts-layer');
  const npcsEl = mkLayer('world-npcs-layer');
  const quiz = mountQuizUI({ game, session, audio, storage, onWorldRefresh: () => refreshWorld(false) });
  const npcStoryUI = mountNpcAndStoryUI({
    game, chapters: allChapters, petConfig, storage,
    getSongUrl: (songId) => loader.getAudioUrl('song', songId),
    onStoryUpdated: () => renderBadgesAndNpcs()
  });
  const questsUI = mountQuestsAndWardrobeUI({
    game, quests: allQuests, cosmetics: allCosmetics, npcs: allNpcs, petConfig, storage,
    onChanged: ({ claimedQuest }) => {
      quiz.renderStats();
      refreshWorld(false);
      if (claimedQuest) {
        stage.celebrate();
        const pos = stage.getPetScreenPos();
        fx.spawnBurst(pos.x, pos.y, 24, ['#fbbf24', '#34d399', '#ffffff']);
        stage.say(`🎁 Hoàn thành: ${claimedQuest.title}!`, 3000);
      }
    }
  });
  const bossUI = mountBossArenaUI({
    game, bosses: allBosses, npcs: allNpcs, petConfig, env, storage,
    onBossUpdated: ({ boss, result }) => {
      quiz.renderStats();
      refreshWorld(false);
      if (result?.passed) {
        stage.celebrate();
        const pos = stage.getPetScreenPos();
        fx.spawnBurst(pos.x, pos.y, 30, ['#fbbf24', '#fde68a', '#34d399', '#ffffff']);
        stage.say(`🏆 Vượt ải ${boss.name}!`, 3500);
      }
    }
  });
  const prologueUI = mountPrologueUI({
    game, charactersData: charsData, storage,
    onSelected: (char) => {
      refreshWorld(false);
      stage.celebrate();
      const pos = stage.getPetScreenPos();
      fx.spawnBurst(pos.x, pos.y, 26, ['#fbbf24', '#5eead4', '#ffffff']);
      stage.say(char.welcomeLine || `Chào mừng ${char.name} đến Mặc Viên!`, 4200);
    }
  });
  const authModal = mountAuthModal({
    game, auth, sync, storage, os: metrics.getOs(),
    onSynced: () => { quiz.renderStats(); prologueUI.updateTopbarButton(); refreshWorld(true); }
  });
  const ghostLayer = createGhostLayer(ghostsEl);
  const npcLayer = createNpcLayer(npcsEl, { onSelect: (npc) => { stage.moveTo(npc.x, npc.y); npcStoryUI.openNpc(npc); } });
  const orbLayer = createOrbLayer(stage.layers.orbs, {
    onSelect: (orb) => {
      if (orb.kind === 'new' && !authModal.guard('study_new')) return;
      stage.moveTo(orb.x, orb.y);
      setTimeout(() => quiz.openModal(orb.itemId, { singleOrb: true }), 260);
    }
  });
  const portalLayer = createPortalLayer(stage.layers.portals, {
    onTravel: (portal) => {
      if (!mapsConfig.maps[portal.targetMap]) return;
      if (!authModal.guard('portal', { targetMap: portal.targetMap })) return;
      game.state.world = travelToMap(game.state.world || {}, portal.targetMap, mapsConfig);
      storage.save(game.state);
      refreshWorld(true);
      stage.say(`Chào mừng đến ${mapsConfig.maps[portal.targetMap].name}!`, 2600);
      const pos = stage.getPetScreenPos();
      fx.spawnBurst(pos.x, pos.y, 18, ['#fbbf24', '#34d399', '#ffffff']);
    }
  });

  function getActivePet() {
    return petsById[game.state.player?.characterId] || petConfig;
  }
  function getActiveMap() {
    const mapId = game.state.world?.activeMapId || mapsConfig.defaultMapId || 'macvien';
    const validId = mapsConfig.maps[mapId] ? mapId : mapsConfig.defaultMapId;
    return { id: validId, data: mapsConfig.maps[validId] };
  }

  function renderGhostsForMap() {
    const { id: mapId, data: map } = getActiveMap();
    const enabled = game.state.prefs?.showGhosts !== false;
    $('btnGhosts')?.classList.toggle('active', enabled);
    const peers = generateGhostPeers({
      mapId, walkBounds: map.walkBounds, petStages: petConfig.stages,
      nowMs: game.now(), count: 2, enabled
    });
    ghostLayer.render(peers, map.walkBounds);
  }

  function renderBadgesAndNpcs() {
    const { id: mapId } = getActiveMap();
    const mapNpcs = allNpcs.filter((n) => n.mapId === mapId);
    const unreadMap = {};
    for (const npc of mapNpcs) unreadMap[npc.id] = getNpcUnreadChapters(npc.id, allChapters, game.state, petConfig).length;
    npcLayer.render(mapNpcs, unreadMap);

    const setBadge = (id, label, count) => {
      const btn = $(id);
      if (!btn) return;
      btn.textContent = count > 0 ? `${label} (${count})` : label;
      btn.classList.toggle('active', count > 0);
    };
    setBadge('btnStoryBook', '📜 Cốt truyện', npcStoryUI.getUnreadCount());
    setBadge('btnQuests', '🎯 Nhiệm vụ', questsUI.getClaimableCount());
    setBadge('btnBossArena', '⚔️ Đấu Boss', bossUI.getAvailableCount());
  }

  function refreshWorld(reloadMap = false) {
    const { data: map } = getActiveMap();
    const totalExp = game.state.rewards?.totalExp || 0;
    const srsStats = countSrsStats(game.state.srs);
    const activePet = getActivePet();
    const evo = resolveStageForExp(activePet.stages, totalExp, srsStats);
    const { orbs, digestion } = generateMapOrbs({
      items: game.registry('item').all(), srsMap: game.state.srs || {},
      digestionState: game.state.digestion, nowMs: game.now(),
      walkBounds: map.walkBounds, scriptMode: game.state.prefs?.scriptMode || 'trad',
      digestionConfig: config.digestion
    });

    if (reloadMap) {
      $('worldMapTitle').textContent = map.name;
      $('worldMapSubtitle').textContent = map.subtitle || '';
      stage.setMap(map, { x: game.state.world?.petX, y: game.state.world?.petY });
      fx.setPreset(map.fxPreset || 'ink_petals');
      portalLayer.render(map.portals || []);
      renderGhostsForMap();
    }

    const resting = !digestion.canLearnNew && orbs.every((o) => o.kind !== 'review');
    stage.setPet({
      sprite: evo.stage.sprite, name: activePet.name,
      stageName: evo.stage.name, rank: evo.stage.rank, lv: evo.stage.lv, resting
    });
    questsUI.applyPetCosmetics(stage.layers.pet);

    $('evoStageLabel').textContent = `🐾 ${activePet.name} • Lv.${evo.stage.lv} · ${evo.stage.name} (${evo.stage.rank})`;
    const ns = evo.nextStage;
    const parts = ns ? [
      evo.missingExp === 0 ? '✓ EXP' : `${totalExp}/${ns.minTotalExp} EXP`,
      ns.minSeen ? `Gặp ${srsStats.seen}/${ns.minSeen}` : '',
      ns.minBox4 ? `Vững ${srsStats.box4Plus}/${ns.minBox4} (Box 4)` : ''
    ].filter(Boolean).join(' • ') : '';
    $('evoNextLabel').textContent = evo.isMaxStage
      ? `${totalExp} EXP • Đã gặp ${srsStats.seen} · Vững ${srsStats.box4Plus} (Đỉnh cao!)`
      : `${parts} → ${ns.name}`;
    $('evoFill').style.width = `${evo.progressPct}%`;

    orbLayer.render(orbs);
    renderBadgesAndNpcs();
    authModal.renderTutorialBar();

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

  $('btnQuickStudy')?.addEventListener('click', () => { if (session.getSummary().dueCount > 0 || authModal.guard('study_new')) quiz.openModal(); });
  $('btnStoryBook')?.addEventListener('click', () => npcStoryUI.openStoryBook());
  $('btnQuests')?.addEventListener('click', () => questsUI.open('quests'));
  $('btnBossArena')?.addEventListener('click', () => { if (authModal.guard('boss')) bossUI.open(); });
  $('btnGhosts')?.addEventListener('click', () => {
    game.state.prefs.showGhosts = game.state.prefs.showGhosts === false;
    storage.save(game.state);
    renderGhostsForMap();
  });


  refreshWorld(true);
  if (!prologueUI.maybeOpenOnBoot()) {
    stage.say('Chạm viên chữ để học, chạm bạn học 👻 để nhận lời cổ vũ nhé!', 3500);
  }
}

boot().catch((err) => {
  const sub = $('worldMapSubtitle');
  if (sub) sub.textContent = `Lỗi tải dữ liệu: ${err.message}`;
});
