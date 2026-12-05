import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getQuestStatuses, countClaimableQuests, claimQuestReward } from '../js/domain/quests.js';

const petConfig = JSON.parse(fs.readFileSync('content/core/pets/maclong.json', 'utf8'));
const questsData = JSON.parse(fs.readFileSync('content/core/quests.json', 'utf8'));

test('S42: evaluates quest progress and claimable count accurately', () => {
  const state = {
    rewards: { totalExp: 140, streakDays: 1 },
    srs: { a: { box: 2 }, b: { box: 2 }, c: { box: 3 } },
    world: { activeMapId: 'vandinh', visitedMaps: ['macvien', 'vandinh'] },
    quests: { claimedIds: [] },
    cosmetics: { unlockedIds: [] }
  };

  const statuses = getQuestStatuses(questsData.quests, state, petConfig);
  const byId = Object.fromEntries(statuses.map((s) => [s.quest.id, s]));

  assert.equal(byId.q_first_three_words.claimable, true);
  assert.equal(byId.q_hatch_lv2.claimable, false); // strict gate: 3 words < 10 required for Lv.2
  assert.equal(byId.q_visit_vandinh.claimable, true);
  assert.equal(byId.q_master_ten_words.claimable, false);
  assert.equal(byId.q_master_ten_words.progress.current, 3);
  assert.equal(byId.q_master_ten_words.progress.target, 10);
  assert.equal(countClaimableQuests(questsData.quests, state, petConfig), 2);
});

test('S42: claimQuestReward grants EXP, unlocks cosmetic and blocks duplicate claims', () => {
  const state = {
    rewards: { totalExp: 10, streakDays: 1 },
    srs: { a: { box: 2 }, b: { box: 2 }, c: { box: 2 } },
    world: { activeMapId: 'macvien', visitedMaps: ['macvien'] },
    quests: { claimedIds: [] },
    cosmetics: { unlockedIds: [] }
  };

  const r1 = claimQuestReward(questsData.quests, state, 'q_first_three_words', petConfig);
  assert.equal(r1.ok, true);
  assert.equal(r1.grantedExp, 15);
  assert.equal(r1.unlockedCosmeticId, 'title_ink_scholar');
  assert.equal(r1.nextState.rewards.totalExp, 25);
  assert.deepEqual(r1.nextState.cosmetics.unlockedIds, ['title_ink_scholar']);

  const r2 = claimQuestReward(questsData.quests, r1.nextState, 'q_first_three_words', petConfig);
  assert.equal(r2.ok, false);
  assert.equal(r2.reason, 'already_claimed');
  assert.equal(r2.nextState.rewards.totalExp, 25);
});

test('S42: rejects claiming incomplete quest safely without mutating state', () => {
  const state = {
    rewards: { totalExp: 0, streakDays: 0 },
    srs: {},
    world: { activeMapId: 'macvien', visitedMaps: ['macvien'] }
  };

  const res = claimQuestReward(questsData.quests, state, 'q_streak_three_days', petConfig);
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'not_completed');
  assert.equal(res.nextState.rewards.totalExp, 0);
});
