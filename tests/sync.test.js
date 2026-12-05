import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/core/kernel.js';
import { createInitialSave } from '../js/domain/migrate.js';
import { createSyncService } from '../js/services/sync.js';

function createMockSupabase(initialTables = {}) {
  const tables = {
    player_profiles: { ...(initialTables.player_profiles || {}) },
    player_vocab_progress: { ...(initialTables.player_vocab_progress || {}) }
  };

  return {
    tables,
    from(table) {
      return {
        select() {
          return {
            eq(_col, uid) {
              return {
                maybeSingle: async () => ({ data: tables[table][uid] || null, error: null })
              };
            }
          };
        },
        upsert: async (row) => {
          tables[table][row.user_id] = row;
          return { error: null };
        }
      };
    }
  };
}

test('S25: skips cleanly when offline or not signed in', async () => {
  const game = createGame({ initialState: createInitialSave('NB-OFF1-00', 1000) });
  const sync = createSyncService({ client: null, auth: null });
  const r1 = await sync.pullAndMerge(game);
  const r2 = await sync.pushNow(game);
  assert.equal(r1.skipped, true);
  assert.equal(r2.skipped, true);
});

test('S25: pullAndMerge combines local + cloud items and persists merged state to both', async () => {
  const mockClient = createMockSupabase({
    player_profiles: {
      'u-1': {
        user_id: 'u-1',
        player_id: 'NB-CLOD-88',
        prefs: { scriptMode: 'trad' },
        rewards: { totalExp: 200, bond: 15 },
        updated_at: '2026-12-05T10:00:00Z'
      }
    },
    player_vocab_progress: {
      'u-1': {
        user_id: 'u-1',
        srs_data: { w_cloud: { box: 3, nextReview: 999999, lastReviewedAt: 5000 } }
      }
    }
  });

  const localSave = createInitialSave('NB-LOCL-11', 1000);
  localSave.srs.w_local = { box: 1, nextReview: 4000, lastReviewedAt: 4000 };
  localSave.rewards.totalExp = 50;

  let savedLocally = null;
  const game = createGame({ initialState: localSave });
  const sync = createSyncService({
    client: mockClient,
    auth: { isEnabled: () => true, getSession: async () => ({ userId: 'u-1' }) },
    storage: { save: (s) => { savedLocally = s; } },
    now: () => 8000
  });

  const res = await sync.pullAndMerge(game);
  assert.equal(res.ok, true);
  assert.equal(game.state.playerId, 'NB-CLOD-88');
  assert.equal(game.state.rewards.totalExp, 200);
  assert.ok(game.state.srs.w_cloud);
  assert.ok(game.state.srs.w_local);
  assert.ok(savedLocally.srs.w_cloud && savedLocally.srs.w_local);
  assert.ok(mockClient.tables.player_vocab_progress['u-1'].srs_data.w_local);
});
