import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getStarterProgress,
  checkAccessGate,
  isPlayerSignedIn
} from '../js/domain/auth-gate.js';

test('AuthGate: tracks 3-step starter tutorial accurately', () => {
  const fresh = { srs: {}, player: null, account: null };
  const p0 = getStarterProgress(fresh);
  assert.equal(p0.allDone, false);
  assert.equal(p0.steps[0].done, false);

  const after3 = {
    player: { characterId: 'baotuhung' },
    srs: { w1: { box: 2 }, w2: { box: 2 }, w3: { box: 2 } },
    account: null
  };
  const p1 = getStarterProgress(after3);
  assert.equal(p1.hasPet, true);
  assert.equal(p1.tutorialDone, true);
  assert.equal(p1.signedIn, false);
  assert.equal(p1.allDone, false);

  const signed = { ...after3, account: { name: 'Nhung', email: 'nhung@example.com' } };
  assert.equal(getStarterProgress(signed).allDone, true);
});

test('AuthGate: blocks portal to vandinh, boss arena, and word #7 until signed in', () => {
  const guestState = {
    player: { characterId: 'maclong' },
    srs: { w1: {}, w2: {}, w3: {}, w4: {}, w5: {}, w6: {} }
  };

  assert.equal(isPlayerSignedIn(guestState), false);
  assert.equal(checkAccessGate('portal', guestState, { targetMap: 'macvien' }).allowed, true);
  assert.equal(checkAccessGate('portal', guestState, { targetMap: 'vandinh' }).allowed, false);
  assert.equal(checkAccessGate('boss', guestState).allowed, false);
  assert.equal(checkAccessGate('study_new', guestState, { trialWordCap: 6 }).allowed, false);

  const earlyGuest = { player: { characterId: 'maclong' }, srs: { w1: {}, w2: {} } };
  assert.equal(checkAccessGate('study_new', earlyGuest, { trialWordCap: 6 }).allowed, true);

  // Cloud Google session unlocks everything
  const cloudSession = { userId: 'u-123', email: 'hocvien@gmail.com' };
  assert.equal(checkAccessGate('portal', guestState, { cloudSession, targetMap: 'vandinh' }).allowed, true);
  assert.equal(checkAccessGate('boss', guestState, { cloudSession }).allowed, true);
  assert.equal(checkAccessGate('study_new', guestState, { cloudSession, trialWordCap: 6 }).allowed, true);
});
