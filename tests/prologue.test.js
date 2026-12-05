import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { selectCharacterInState } from '../js/ui/prologue-modal.js';

const charsData = JSON.parse(fs.readFileSync('content/core/characters.json', 'utf8'));

test('Prologue: selectCharacterInState saves player profile, sets character flag and marks ch00 read', () => {
  const all = charsData.characters;
  const lamMac = all.find((c) => c.id === 'lam_mac');
  const haVan = all.find((c) => c.id === 'ha_van');

  const init = {
    story: { readChapterIds: [], flags: ['met_nabee'] }
  };

  const s1 = selectCharacterInState(init, lamMac, all);
  assert.equal(s1.player.characterId, 'lam_mac');
  assert.equal(s1.player.name, 'Lâm Mặc');
  assert.ok(s1.story.flags.includes('char_lam_mac'));
  assert.ok(s1.story.flags.includes('met_nabee'));
  assert.ok(s1.story.readChapterIds.includes('ch00_thien_dia_giao_gioi'));

  // Switching character cleanly swaps char_* flag while keeping non-character flags
  const s2 = selectCharacterInState(s1, haVan, all);
  assert.equal(s2.player.characterId, 'ha_van');
  assert.ok(s2.story.flags.includes('char_ha_van'));
  assert.ok(!s2.story.flags.includes('char_lam_mac'));
  assert.ok(s2.story.flags.includes('met_nabee'));
  assert.equal(s2.story.readChapterIds.filter((id) => id === 'ch00_thien_dia_giao_gioi').length, 1);
});
