import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createGame } from '../js/core/kernel.js';
import { createRng } from '../js/core/rng.js';
import { createSrsPlugin } from '../js/domain/srs.js';
import { createDigestionPlugin } from '../js/domain/digestion.js';
import { createRewardsPlugin } from '../js/domain/rewards.js';
import { meaningChoicePlugin } from '../js/domain/questions/meaning_choice.js';
import { pickPinyinPlugin } from '../js/domain/questions/pick_pinyin.js';
import { createStudySession } from '../js/domain/session.js';
import { createInitialSave } from '../js/domain/migrate.js';
import { travelToMap } from '../js/domain/world-state.js';
import { getChapterStatuses } from '../js/domain/story.js';
import { claimQuestReward } from '../js/domain/quests.js';
import { equipCosmetic, getEquippedEffects } from '../js/domain/cosmetics.js';
import { getBossStatuses, createBossExam, recordBossResult } from '../js/domain/boss.js';
import { createLocalCertificate, parseAndVerifyToken } from '../js/domain/voucher.js';
import { generateGhostPeers } from '../js/domain/ghost-pets.js';

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

test('S55: full v1.0.0 end-to-end game loop (40 words -> SRS review -> quests -> cosmetics -> portal -> boss -> certificate -> ghosts)', async () => {
  const config = readJson('content/core/config.json');
  const maps = readJson('content/core/maps.json');
  const pet = readJson('content/core/pets/maclong.json');
  const story = readJson('content/core/story/world_story.json');
  const quests = readJson('content/core/quests.json');
  const cosmetics = readJson('content/core/cosmetics.json');
  const bosses = readJson('content/core/bosses.json');
  const p1 = readJson('content/core/items/hsk1_p01.json');
  const p2 = readJson('content/core/items/hsk1_p02.json');
  const p3 = readJson('content/core/items/hsk1_p03.json');
  const p4 = readJson('content/core/items/hsk1_p04.json');

  let nowMs = Date.UTC(2026, 11, 5, 10, 0, 0);
  const game = createGame({ initialState: createInitialSave(), now: () => nowMs })
    .use(createSrsPlugin(config.srs))
    .use(createDigestionPlugin(config.digestion))
    .use(createRewardsPlugin(config.rewards))
    .use(meaningChoicePlugin)
    .use(pickPinyinPlugin);

  for (const item of [...p1.items, ...p2.items, ...p3.items, ...p4.items]) {
    game.registry('item').register(item.id, item);
  }
  assert.equal(game.registry('item').all().length, 150);

  const session = createStudySession(game, { config, rng: createRng(101) });

  // 1. Learn 5 new words (Box 1)
  for (let i = 0; i < 5; i++) {
    const turn = session.nextQuestion({ scriptMode: 'trad', showZhuyin: true });
    assert.equal(turn.status, 'ok');
    assert.equal(turn.mode, 'new');
    assert.equal(session.submitAnswer(turn, turn.question.answer).correct, true);
  }

  // 2. Advance 11 minutes & review those 5 due words -> Box 2 (mastered!)
  nowMs += 11 * 60 * 1000;
  for (let i = 0; i < 5; i++) {
    const turn = session.nextQuestion({ scriptMode: 'simp', showZhuyin: false });
    assert.equal(turn.status, 'ok');
    assert.equal(turn.mode, 'review');
    assert.equal(session.submitAnswer(turn, turn.question.answer).correct, true);
  }

  // 3. Claim Quest 1 (3 words mastered) & equip unlocked title
  const claim = claimQuestReward(quests.quests, game.state, 'q_first_three_words', pet);
  assert.equal(claim.ok, true);
  Object.assign(game.state, claim.nextState);

  const eq = equipCosmetic(cosmetics.cosmetics, game.state.cosmetics, 'title_ink_scholar');
  assert.equal(eq.ok, true);
  game.state.cosmetics = eq.nextCosmeticsState;
  assert.equal(getEquippedEffects(cosmetics.cosmetics, game.state.cosmetics).titleText, '🖋️ Thư Sinh Mặc Viên');

  // 4. Travel through portal to Van Dinh & verify story chapter 4 unlocked
  game.state.world = travelToMap(game.state.world, 'vandinh', maps);
  const ch4 = getChapterStatuses(story.chapters, game.state, pet).find((c) => c.chapter.id === 'ch04_van_dinh_thi_tu');
  assert.equal(ch4.unlocked, true);

  // 5. Boss 1 unlocked at 5 mastered words -> clear it & verify NBC1 certificate
  const boss1Status = getBossStatuses(bosses.bosses, game.state, pet)[0];
  assert.equal(boss1Status.unlocked, true);

  const exam = createBossExam(game, boss1Status.boss, { rng: createRng(202) });
  let finalRes = null;
  while (true) {
    const q = exam.getCurrentQuestion();
    if (!q) break;
    finalRes = exam.submitAnswer(q.question.answer);
  }
  assert.equal(finalRes.passed, true);

  const rec = recordBossResult(game.state, boss1Status.boss, finalRes, game.now());
  Object.assign(game.state, rec.nextState);
  assert.equal(rec.firstClear, true);

  const cert = createLocalCertificate({
    playerId: game.state.playerId,
    bossId: boss1Status.boss.id,
    certificateCode: boss1Status.boss.certificateCode,
    percent: finalRes.percent,
    nowMs
  });
  const verified = await parseAndVerifyToken(cert);
  assert.equal(verified.valid, true);
  assert.equal(verified.payload.code, 'HSK1-MV');

  // 6. Ghost Pets on Van Dinh
  const ghosts = generateGhostPeers({
    mapId: 'vandinh',
    walkBounds: maps.maps.vandinh.walkBounds,
    petStages: pet.stages,
    nowMs,
    count: 2
  });
  assert.equal(ghosts.length, 2);
});

test('Guard: index.html is non-empty and loads js/main.js module', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.length > 1000, 'index.html must not be empty or truncated');
  assert.ok(html.includes('./js/main.js'), 'index.html must load ./js/main.js');
});
