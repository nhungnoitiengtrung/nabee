import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/core/kernel.js';
import { createInitialSave } from '../js/domain/migrate.js';
import { encodeBackupString, decodeBackupString, createStorageService } from '../js/services/storage.js';

test('S19: backup string handles UTF-8 roundtrip and catches truncated paste via checksum', () => {
  const save = createInitialSave('NB-7K9M-2P', 1000);
  save.srs['w_hsk1_shui'] = { box: 3, nextReview: 999999, boxStreak: 1 };
  const str = encodeBackupString(save);
  assert.ok(str.startsWith('NABEE1.'));

  const restored = decodeBackupString(str);
  assert.equal(restored.playerId, 'NB-7K9M-2P');
  assert.equal(restored.srs['w_hsk1_shui'].box, 3);

  // Truncated or tampered backup must throw checksum error
  assert.throws(() => decodeBackupString(str.slice(0, -2)), /checksum/i);
  assert.throws(() => decodeBackupString('BAD.12345678.abc'), /không đúng/i);
});

test('S19: storage service loads/saves safely and survives failing localStorage', () => {
  const mem = new Map();
  const mockBackend = {
    getItem: (k) => mem.get(k) ?? null,
    setItem: (k, v) => mem.set(k, v)
  };
  const svc = createStorageService({ backend: mockBackend, now: () => 2000 });
  const initial = svc.load();
  initial.rewards.totalExp = 50;
  assert.equal(svc.save(initial), true);
  assert.equal(svc.load().rewards.totalExp, 50);

  // Restricted WebView where localStorage throws must not crash
  const broken = createStorageService({
    backend: { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }
  });
  assert.ok(broken.load().playerId.startsWith('NB-'));
  assert.equal(broken.save(initial), false);
});

test('S19: autoSave plugin persists state when srs:updated fires on bus', () => {
  const mem = new Map();
  const svc = createStorageService({
    backend: { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) },
    now: () => 3000
  });
  const game = createGame({ initialState: svc.load() }).use(svc.createAutoSavePlugin());
  game.state.srs['w1'] = { box: 1, nextReview: 5000 };
  game.bus.emit('srs:updated', { itemId: 'w1' });
  assert.equal(svc.load().srs['w1'].box, 1);
});
