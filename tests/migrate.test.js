import test from 'node:test';
import assert from 'node:assert/strict';
import { generatePlayerId, createInitialSave, migrateSave, CURRENT_SAVE_VERSION } from '../js/domain/migrate.js';

test('S19: generatePlayerId produces NB-XXXX-XX without ambiguous chars (0/O/1/I/L)', () => {
  const id = generatePlayerId('seed-nabee');
  assert.match(id, /^NB-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{2}$/);
  assert.equal(/[0O1IL]/.test(id.slice(3)), false);
});

test('S19: migrateSave fills missing subfields safely and keeps existing progress', () => {
  const partial = { saveVersion: 1, playerId: 'NB-7K9M-2P', srs: { w1: { box: 2, nextReview: 999 } } };
  const migrated = migrateSave(partial, 5000);
  assert.equal(migrated.saveVersion, CURRENT_SAVE_VERSION);
  assert.equal(migrated.playerId, 'NB-7K9M-2P');
  assert.equal(migrated.srs.w1.box, 2);
  assert.equal(migrated.prefs.scriptMode, 'trad');
  assert.equal(migrated.rewards.totalExp, 0);
});

test('S19: createInitialSave initializes clean v1 structure', () => {
  const s = createInitialSave('NB-2345-67', 12345);
  assert.equal(s.createdAt, 12345);
  assert.equal(s.playerId, 'NB-2345-67');
});
