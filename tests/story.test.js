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
    story: { readChapterIds: [], flags: [] }
  };

  const s1 = Object.fromEntries(getChapterStatuses(storyData.chapters, freshState, petConfig).map((x) => [x.chapter.id, x]));
  assert.equal(s1.ch00_thien_dia_giao_gioi.unlocked, true);
  assert.equal(s1.ch01_mac_vien_khoi_nguyen.unlocked, true);
  assert.equal(s1.ch_origin_maclong.unlocked, false);
  assert.equal(s1.ch02_nam_chu_dau_tien.unlocked, false);
  assert.equal(s1.ch03_dao_hoa_chi_am.unlocked, false);
  assert.equal(s1.ch04_van_dinh_thi_tu.unlocked, false);
  assert.equal(s1.ch05_bi_mat_mac_than_long.unlocked, false);

  const midState = {
    rewards: { totalExp: 500, streakDays: 3 },
    srs: Object.fromEntries(Array.from({ length: 100 }, (_, i) => [`w${i}`, { box: i < 15 ? 4 : 2 }])),
    world: { activeMapId: 'vandinh', visitedMaps: ['macvien', 'vandinh'] },
    story: { readChapterIds: ['ch01_mac_vien_khoi_nguyen'], flags: ['pet_maclong'] }
  };

  const s2 = Object.fromEntries(getChapterStatuses(storyData.chapters, midState, petConfig).map((x) => [x.chapter.id, x]));
  assert.equal(s2.ch01_mac_vien_khoi_nguyen.isNew, false);
  assert.equal(s2.ch_origin_maclong.unlocked, true);
  assert.equal(s2.ch_origin_baotuhung.unlocked, false);
  assert.equal(s2.ch02_nam_chu_dau_tien.isNew, true);
  assert.equal(s2.ch05_bi_mat_mac_than_long.unlocked, true);
});

test('S37: getNpcUnreadChapters and markChapterRead track unread badge cleanly', () => {
  const state = {
    rewards: { totalExp: 0 },
    srs: {},
    world: { activeMapId: 'macvien', visitedMaps: ['macvien'] },
    story: { readChapterIds: [], flags: [] }
  };

  const unreadBefore = getNpcUnreadChapters('nabee', storyData.chapters, state, petConfig);
  assert.ok(unreadBefore.some((c) => c.id === 'ch01_mac_vien_khoi_nguyen'));
  state.story = markChapterRead(state.story, 'ch00_thien_dia_giao_gioi');

  state.story = markChapterRead(state.story, 'ch01_mac_vien_khoi_nguyen');
  state.story = markChapterRead(state.story, 'ch01_mac_vien_khoi_nguyen'); // idempotent
  assert.deepEqual(state.story.readChapterIds, ['ch00_thien_dia_giao_gioi', 'ch01_mac_vien_khoi_nguyen']);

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
