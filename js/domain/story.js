// js/domain/story.js — S37: Pure World Story Unlock Engine & NPC Song Playback Resolver
import { evaluateAll } from '../data/conditions.js';
import { resolveStageForExp } from './world-state.js';

export function buildConditionContext(state = {}, petConfig = null) {
  const petId = petConfig?.id || 'maclong';
  const totalExp = Number(state.rewards?.totalExp || 0);
  let lv = 1;
  let maxLv = 6;

  if (Array.isArray(petConfig?.stages) && petConfig.stages.length > 0) {
    lv = resolveStageForExp(petConfig.stages, totalExp).stage.lv;
    maxLv = Math.max(...petConfig.stages.map((s) => Number(s.lv || 1)));
  }

  const srsValues = Object.values(state.srs || {});
  const wordsMastered = srsValues.filter((entry) => Number(entry?.box || 0) >= 2).length;
  const visitedMaps = Array.isArray(state.world?.visitedMaps) && state.world.visitedMaps.length > 0
    ? state.world.visitedMaps
    : [state.world?.activeMapId || 'macvien'];

  return {
    activePetId: petId,
    petLevels: { [petId]: lv },
    petMaxLevels: { [petId]: maxLv },
    wordsMastered,
    visitedMaps,
    streakDays: Number(state.rewards?.streakDays || 0),
    flags: Array.isArray(state.story?.flags) ? state.story.flags : []
  };
}

export function getChapterStatuses(chapters = [], state = {}, petConfig = null) {
  const ctx = buildConditionContext(state, petConfig);
  const readSet = new Set(state.story?.readChapterIds || []);
  const sorted = [...chapters].sort((a, b) => Number(a.order || 0) - Number(b.order || 0));

  return sorted.map((chapter) => {
    const unlocked = evaluateAll(chapter.unlockConditions || [], ctx);
    const read = readSet.has(chapter.id);
    return {
      chapter,
      unlocked,
      read,
      isNew: unlocked && !read
    };
  });
}

export function getNpcUnreadChapters(npcId, chapters = [], state = {}, petConfig = null) {
  if (!npcId) return [];
  return getChapterStatuses(chapters, state, petConfig)
    .filter((entry) => entry.isNew && entry.chapter.speakerNpcId === npcId)
    .map((entry) => entry.chapter);
}

export function markChapterRead(storyState = {}, chapterId) {
  const existing = Array.isArray(storyState?.readChapterIds) ? storyState.readChapterIds : [];
  if (!chapterId || existing.includes(chapterId)) {
    return {
      ...(storyState || {}),
      readChapterIds: [...existing]
    };
  }
  return {
    ...(storyState || {}),
    readChapterIds: [...existing, chapterId]
  };
}

export function resolveNpcSongPlayback(npc, getSongUrl = () => null) {
  const song = npc?.song;
  if (!song || !song.songId) {
    return { hasSong: false };
  }
  const url = typeof getSongUrl === 'function' ? getSongUrl(song.songId) : null;
  if (url) {
    return {
      hasSong: true,
      available: true,
      songId: song.songId,
      url,
      title: song.title,
      lyricsSnippet: song.lyricsSnippet
    };
  }
  return {
    hasSong: true,
    available: false,
    songId: song.songId,
    url: null,
    title: song.title,
    lyricsSnippet: song.lyricsSnippet,
    fallbackText: song.missingFallback
  };
}
