import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  getChapterStatuses,
  getNpcUnreadChapters,
  markChapterRead,
  resolveNpcSongPlayback
} from '../js/domain/story.js';

const petConfig = JSON.parse(fs.readFileSync('content/core/pets/maclong.json', 'utf8'));
const storyData = JSON.parse(fs.readFileSync('content/core/story/world_story.json', 'utf8'));
const npcsData = JSON.parse(fs.readFileSync('content/core/npcs.json', 'utf8'));

test('S37: unlocks chapters progressively based on wordsMastered, pet stage and visitedMaps', () => {
  const freshState = {
    rewards: { totalExp: 0, streakDays: 0 },
    srs: {},
    world: { activeMapId: 'macvien', visitedMaps: ['macvien'] },
    story: { readChapterIds: [] }
  };

  const s1 = getChapterStatuses(storyData.chapters, freshState, petConfig);
  assert.equal(s1[0].unlocked, true);  // Ch1 open immediately
  assert.equal(s1[1].unlocked, false); // Ch2 needs 3 words mastered
  assert.equal(s1[2].unlocked, false); // Ch3 needs Lv.2 (40 EXP)
  assert.equal(s1[3].unlocked, false); // Ch4 needs visited vandinh
  assert.equal(s1[4].unlocked, false); // Ch5 needs Lv.3 + vandinh

  const midState = {
    rewards: { totalExp: 500, streakDays: 3 },
    srs: Object.fromEntries(Array.from({ length: 100 }, (_, i) => [`w${i}`, { box: i < 15 ? 4 : 2 }])),
    world: { activeMapId: 'vandinh', visitedMaps: ['macvien', 'vandinh'] },
    story: { readChapterIds: ['ch01_mac_vien_khoi_nguyen'] }
  };

  const s2 = getChapterStatuses(storyData.chapters, midState, petConfig);
  assert.equal(s2.every((x) => x.unlocked), true);
  assert.equal(s2[0].isNew, false);
  assert.equal(s2[1].isNew, true);
});

test('S37: getNpcUnreadChapters and markChapterRead track unread badge cleanly', () => {
  const state = {
    rewards: { totalExp: 0 },
    srs: {},
    world: { activeMapId: 'macvien', visitedMaps: ['macvien'] },
    story: { readChapterIds: [] }
  };

  const unreadBefore = getNpcUnreadChapters('nabee', storyData.chapters, state, petConfig);
  assert.equal(unreadBefore.length, 1);
  assert.equal(unreadBefore[0].id, 'ch01_mac_vien_khoi_nguyen');

  state.story = markChapterRead(state.story, 'ch01_mac_vien_khoi_nguyen');
  state.story = markChapterRead(state.story, 'ch01_mac_vien_khoi_nguyen'); // idempotent
  assert.deepEqual(state.story.readChapterIds, ['ch01_mac_vien_khoi_nguyen']);

  const unreadAfter = getNpcUnreadChapters('nabee', storyData.chapters, state, petConfig);
  assert.equal(unreadAfter.length, 0);
});

test('S37: resolveNpcSongPlayback plays hashed MP3 when present and returns funny fallback when missing', () => {
  const lyBach = npcsData.npcs.find((n) => n.id === 'ly_bach');
  const nabee = npcsData.npcs.find((n) => n.id === 'nabee');

  const noSong = resolveNpcSongPlayback(nabee, () => null);
  assert.equal(noSong.hasSong, false);

  const missing = resolveNpcSongPlayback(lyBach, () => null);
  assert.equal(missing.hasSong, true);
  assert.equal(missing.available, false);
  assert.ok(missing.fallbackText.includes('MP3'));

  const available = resolveNpcSongPlayback(lyBach, (id) => `content/core/audio/songs/${id}.mp3?v=abc123`);
  assert.equal(available.hasSong, true);
  assert.equal(available.available, true);
  assert.equal(available.url, 'content/core/audio/songs/ly_bach_tinh_da_tu.mp3?v=abc123');
});
