import test from 'node:test';
import assert from 'node:assert/strict';
import { createRegistryHub } from '../js/core/registry.js';

test('S04: registers, fetches, lists and removes entries cleanly', () => {
  const hub = createRegistryHub();
  const items = hub.of('item');
  items.register('w_ml_shui', { id: 'w_ml_shui', trad: '水' });
  items.register('w_ml_huo', { id: 'w_ml_huo', trad: '火' });

  assert.equal(items.size(), 2);
  assert.equal(items.has('w_ml_shui'), true);
  assert.equal(items.get('w_ml_shui').trad, '水');
  assert.deepEqual(items.ids(), ['w_ml_shui', 'w_ml_huo']);
  assert.equal(items.all().length, 2);

  assert.equal(items.remove('w_ml_huo'), true);
  assert.equal(items.size(), 1);
});

test('S04: blocks duplicate id by default and allows explicit override', () => {
  const hub = createRegistryHub();
  const fx = hub.of('fx');
  fx.register('ink_ripple', () => 'v1');
  assert.throws(() => fx.register('ink_ripple', () => 'v2'), /duplicate id/i);

  fx.register('ink_ripple', () => 'v2', { override: true });
  assert.equal(fx.get('ink_ripple')(), 'v2');
});

test('S04: isolates different registry kinds', () => {
  const hub = createRegistryHub();
  hub.of('pet').register('maclong', { name: 'Mặc Long' });
  hub.of('npc').register('maclong', { name: 'NPC khác' });

  assert.equal(hub.of('pet').get('maclong').name, 'Mặc Long');
  assert.equal(hub.of('npc').get('maclong').name, 'NPC khác');
  assert.deepEqual(hub.kinds(), ['pet', 'npc']);
});

test('S04: validates non-empty kind and id', () => {
  const hub = createRegistryHub();
  assert.throws(() => hub.of(''), TypeError);
  assert.throws(() => hub.of('item').register('', {}), TypeError);
});
