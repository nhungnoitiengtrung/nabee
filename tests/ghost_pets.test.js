import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { generateGhostPeers } from '../js/domain/ghost-pets.js';

const petConfig = JSON.parse(fs.readFileSync('content/core/pets/maclong.json', 'utf8'));
const bounds = { minX: 18, maxX: 82, minY: 44, maxY: 78 };

test('S51: returns empty array when Ghost Pets disabled', () => {
  const res = generateGhostPeers({
    mapId: 'macvien',
    walkBounds: bounds,
    petStages: petConfig.stages,
    enabled: false
  });
  assert.deepEqual(res, []);
});

test('S51: generates deterministic daily Ghost Pets inside walkBounds with valid sprites', () => {
  const nowMs = Date.UTC(2026, 11, 5, 10, 0, 0);
  const g1 = generateGhostPeers({
    mapId: 'macvien',
    walkBounds: bounds,
    petStages: petConfig.stages,
    nowMs,
    count: 2
  });
  const g2 = generateGhostPeers({
    mapId: 'macvien',
    walkBounds: bounds,
    petStages: petConfig.stages,
    nowMs,
    count: 2
  });

  assert.equal(g1.length, 2);
  assert.deepEqual(g1, g2);
  for (const ghost of g1) {
    assert.ok(ghost.x >= bounds.minX && ghost.x <= bounds.maxX);
    assert.ok(ghost.y >= bounds.minY && ghost.y <= bounds.maxY);
    assert.ok(ghost.sprite.endsWith('.webp'));
    assert.ok(ghost.cheer.length > 0);
  }
});

test('S51: prioritizes remotePeers when provided', () => {
  const res = generateGhostPeers({
    mapId: 'vandinh',
    walkBounds: bounds,
    petStages: petConfig.stages,
    count: 2,
    remotePeers: [{ id: 'cloud_1', name: 'Cô Nhung Test', exp: 1800, cheer: 'Đỉnh cao!' }]
  });
  assert.equal(res.length, 2);
  assert.equal(res[0].ownerName, 'Cô Nhung Test');
  assert.equal(res[0].lv, 6);
});
