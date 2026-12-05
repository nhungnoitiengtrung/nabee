// js/services/sync.js — S25: 2-Tier Background Cloud Sync (Local-First + Per-Item Merge)
import { mergeSaves } from '../domain/merge.js';

export function createSyncService({
  client = null,
  auth = null,
  storage = null,
  now = () => Date.now(),
  debounceMs = 15_000
} = {}) {
  let timer = null;
  let dirty = false;

  async function getSignedInUserId() {
    if (!client || !auth || !auth.isEnabled()) return null;
    const session = await auth.getSession();
    return session?.userId || null;
  }

  async function fetchCloudSave(userId) {
    const [profRes, progRes] = await Promise.all([
      client.from('player_profiles').select('*').eq('user_id', userId).maybeSingle(),
      client.from('player_vocab_progress').select('*').eq('user_id', userId).maybeSingle()
    ]);

    if (profRes.error) throw new Error(profRes.error.message);
    if (progRes.error) throw new Error(progRes.error.message);
    if (!profRes.data && !progRes.data) return null;

    const p = profRes.data || {};
    const v = progRes.data || {};
    return {
      saveVersion: 1,
      playerId: p.player_id,
      updatedAt: p.updated_at ? Date.parse(p.updated_at) : 0,
      prefs: p.prefs || {},
      digestion: p.digestion || {},
      rewards: p.rewards || {},
      srs: v.srs_data || {}
    };
  }

  async function upsertCloudSave(userId, stateObj) {
    const isoNow = new Date(now()).toISOString();
    const [r1, r2] = await Promise.all([
      client.from('player_profiles').upsert({
        user_id: userId,
        player_id: stateObj.playerId,
        prefs: stateObj.prefs || {},
        digestion: stateObj.digestion || {},
        rewards: stateObj.rewards || {},
        updated_at: isoNow
      }),
      client.from('player_vocab_progress').upsert({
        user_id: userId,
        srs_data: stateObj.srs || {},
        updated_at: isoNow
      })
    ]);
    if (r1.error) throw new Error(r1.error.message);
    if (r2.error) throw new Error(r2.error.message);
  }

  async function pushNow(game) {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    const userId = await getSignedInUserId();
    if (!userId) return { ok: false, skipped: true };

    try {
      await upsertCloudSave(userId, game.state);
      dirty = false;
      game.bus.emit('sync:pushed', { userId, at: now() });
      return { ok: true, userId };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  async function pullAndMerge(game) {
    const userId = await getSignedInUserId();
    if (!userId) return { ok: false, skipped: true };

    try {
      const cloudSave = await fetchCloudSave(userId);
      const merged = mergeSaves(game.state, cloudSave, now());
      Object.assign(game.state, merged);
      storage?.save?.(game.state);
      await upsertCloudSave(userId, game.state);
      dirty = false;
      game.bus.emit('sync:completed', { userId, merged });
      return { ok: true, userId, merged };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  function schedulePush(game) {
    dirty = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      if (dirty) pushNow(game);
    }, debounceMs);
  }

  function createSyncPlugin() {
    return {
      name: 'service:cloud-sync',
      install(game) {
        const markDirty = () => schedulePush(game);
        game.bus.on('srs:updated', markDirty);
        game.bus.on('digestion:updated', markDirty);
        game.bus.on('rewards:granted', markDirty);
        game.bus.on('prefs:updated', markDirty);

        if (typeof globalThis.document?.addEventListener === 'function') {
          globalThis.document.addEventListener('visibilitychange', () => {
            if (globalThis.document.visibilityState === 'hidden' && dirty) {
              pushNow(game);
            }
          });
        }
      }
    };
  }

  return {
    pullAndMerge,
    pushNow,
    schedulePush,
    createSyncPlugin,
    isDirty: () => dirty
  };
}
