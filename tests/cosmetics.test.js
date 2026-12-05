import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getCosmeticCatalog, equipCosmetic, getEquippedEffects } from '../js/domain/cosmetics.js';

const cosmeticsData = JSON.parse(fs.readFileSync('content/core/cosmetics.json', 'utf8'));

test('S43: blocks equipping locked cosmetics cleanly', () => {
  const st = { unlockedIds: [], equipped: { aura: null, title: null } };
  const res = equipCosmetic(cosmeticsData.cosmetics, st, 'aura_jade_ink');
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'locked');
  assert.equal(res.nextCosmeticsState.equipped.aura, null);
});

test('S43: equips and toggles off unlocked aura and title independently', () => {
  let st = { unlockedIds: ['aura_peach_blossom', 'title_ink_scholar'], equipped: {} };

  const r1 = equipCosmetic(cosmeticsData.cosmetics, st, 'aura_peach_blossom');
  assert.equal(r1.ok, true);
  assert.equal(r1.equippedId, 'aura_peach_blossom');
  st = r1.nextCosmeticsState;

  const r2 = equipCosmetic(cosmeticsData.cosmetics, st, 'title_ink_scholar');
  assert.equal(r2.ok, true);
  st = r2.nextCosmeticsState;

  const fx = getEquippedEffects(cosmeticsData.cosmetics, st);
  assert.equal(fx.auraClass, 'aura-peach-blossom');
  assert.equal(fx.titleText, '🖋️ Thư Sinh Mặc Viên');

  // Toggle aura off while keeping title equipped
  const r3 = equipCosmetic(cosmeticsData.cosmetics, st, 'aura_peach_blossom');
  assert.equal(r3.ok, true);
  assert.equal(r3.equippedId, null);
  const fxAfter = getEquippedEffects(cosmeticsData.cosmetics, r3.nextCosmeticsState);
  assert.equal(fxAfter.auraClass, null);
  assert.equal(fxAfter.titleText, '🖋️ Thư Sinh Mặc Viên');
});

test('S43: getCosmeticCatalog reports unlock and equipped flags accurately', () => {
  const st = { unlockedIds: ['aura_cloud_gold'], equipped: { aura: 'aura_cloud_gold' } };
  const cat = getCosmeticCatalog(cosmeticsData.cosmetics, st);
  const gold = cat.find((c) => c.item.id === 'aura_cloud_gold');
  const jade = cat.find((c) => c.item.id === 'aura_jade_ink');

  assert.equal(gold.unlocked, true);
  assert.equal(gold.equipped, true);
  assert.equal(jade.unlocked, false);
  assert.equal(jade.equipped, false);
});
