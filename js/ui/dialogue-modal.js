// js/ui/dialogue-modal.js — S39: NPC Portrait Dialogue, Song Player & World Story Book UI
import {
  getChapterStatuses,
  getNpcUnreadChapters,
  markChapterRead,
  resolveNpcSongPlayback
} from '../domain/story.js';

export function mountNpcAndStoryUI({
  game,
  chapters = [],
  petConfig = null,
  getSongUrl = () => null,
  storage = null,
  onStoryUpdated = () => {}
} = {}) {
  const $ = (id) => document.getElementById(id);
  const el = {
    npcModal: $('npcModal'),
    npcPortrait: $('npcPortrait'),
    npcName: $('npcModalName'),
    npcHanzi: $('npcModalHanzi'),
    npcRole: $('npcModalRole'),
    npcStorySlot: $('npcStorySlot'),
    npcGreeting: $('npcGreeting'),
    npcTipBox: $('npcTipBox'),
    btnNextTip: $('btnNextTip'),
    npcSongBox: $('npcSongBox'),
    npcSongTitle: $('npcSongTitle'),
    npcSongLyrics: $('npcSongLyrics'),
    btnPlaySong: $('btnPlaySong'),
    npcSongNote: $('npcSongNote'),
    btnCloseNpc: $('btnCloseNpc'),
    storyModal: $('storyModal'),
    storyList: $('storyList'),
    btnCloseStory: $('btnCloseStory')
  };

  let activeNpc = null;
  let tipIndex = 0;
  let songAudio = null;
  let playingSong = false;

  function stopSong() {
    if (songAudio) {
      songAudio.pause();
      songAudio.currentTime = 0;
    }
    playingSong = false;
    if (el.btnPlaySong) el.btnPlaySong.textContent = '🎵 Nghe nhạc';
  }

  function renderTip() {
    if (!activeNpc || !el.npcTipBox) return;
    const tips = activeNpc.tips || [];
    if (tips.length === 0) {
      el.npcTipBox.classList.add('hidden');
      return;
    }
    el.npcTipBox.classList.remove('hidden');
    el.npcTipBox.textContent = `💡 Mẹo (${tipIndex + 1}/${tips.length}): ${tips[tipIndex]}`;
  }

  function renderStoryCardForNpc(npc) {
    if (!el.npcStorySlot) return;
    el.npcStorySlot.innerHTML = '';
    const unread = getNpcUnreadChapters(npc.id, chapters, game.state, petConfig);
    if (unread.length === 0) {
      el.npcStorySlot.classList.add('hidden');
      return;
    }

    const ch = unread[0];
    el.npcStorySlot.classList.remove('hidden');

    const card = document.createElement('div');
    card.className = 'npc-story-card';

    const title = document.createElement('div');
    title.className = 'npc-story-title';
    title.textContent = `✨ Chương mới: ${ch.title}`;
    card.appendChild(title);

    for (const line of ch.lines || []) {
      const p = document.createElement('p');
      p.className = 'npc-story-line';
      p.textContent = `${line.speaker}: “${line.text}”`;
      card.appendChild(p);
    }

    el.npcStorySlot.appendChild(card);

    // Mark chapter read once opened so the ! badge clears cleanly
    game.state.story = markChapterRead(game.state.story, ch.id);
    if (storage) storage.save(game.state);
    onStoryUpdated();
  }

  function renderSongSection(npc) {
    if (!el.npcSongBox) return;
    stopSong();
    const songInfo = resolveNpcSongPlayback(npc, getSongUrl);
    if (!songInfo.hasSong) {
      el.npcSongBox.classList.add('hidden');
      return;
    }

    el.npcSongBox.classList.remove('hidden');
    el.npcSongTitle.textContent = `🎶 ${songInfo.title}`;
    el.npcSongLyrics.textContent = songInfo.lyricsSnippet || '';
    el.npcSongNote.classList.add('hidden');
    el.npcSongNote.textContent = '';

    el.btnPlaySong.onclick = () => {
      if (!songInfo.available) {
        el.npcSongNote.textContent = songInfo.fallbackText;
        el.npcSongNote.classList.remove('hidden');
        return;
      }
      if (playingSong) {
        stopSong();
        return;
      }
      if (!songAudio && typeof Audio !== 'undefined') {
        songAudio = new Audio();
        songAudio.addEventListener('ended', stopSong);
      }
      if (!songAudio) return;
      songAudio.src = songInfo.url;
      playingSong = true;
      el.btnPlaySong.textContent = '⏹ Dừng nhạc';
      songAudio.play().catch(() => stopSong());
    };
  }

  function openNpc(npc) {
    if (!npc || !el.npcModal) return;
    activeNpc = npc;
    tipIndex = 0;

    el.npcPortrait.src = npc.portrait || npc.sprite;
    el.npcPortrait.alt = npc.name;
    el.npcName.textContent = npc.name;
    el.npcHanzi.textContent = npc.hanziTitle || '';
    el.npcRole.textContent = npc.role || '';
    el.npcGreeting.textContent = npc.greeting || '';

    renderStoryCardForNpc(npc);
    renderTip();
    renderSongSection(npc);
    el.npcModal.classList.remove('hidden');
  }

  function closeNpc() {
    stopSong();
    if (el.npcModal) el.npcModal.classList.add('hidden');
  }

  function openStoryBook() {
    if (!el.storyModal || !el.storyList) return;
    el.storyList.innerHTML = '';
    const statuses = getChapterStatuses(chapters, game.state, petConfig);

    for (const st of statuses) {
      const item = document.createElement('div');
      item.className = `story-item${st.unlocked ? '' : ' locked'}`;

      const head = document.createElement('div');
      head.className = 'story-item-head';
      const statusTag = !st.unlocked ? '🔒 Chưa mở' : st.isNew ? '✨ Mới' : '✓ Đã mở';
      head.innerHTML = `<span>${st.chapter.title}</span><span>${statusTag}</span>`;
      item.appendChild(head);

      if (!st.unlocked) {
        const note = document.createElement('div');
        note.className = 'story-item-note';
        note.textContent = st.chapter.rewardNote || 'Tiếp tục học và tiến hóa Mặc Long để mở khóa.';
        item.appendChild(note);
      } else {
        const linesWrap = document.createElement('div');
        linesWrap.className = 'story-item-lines';
        for (const ln of st.chapter.lines || []) {
          const div = document.createElement('div');
          div.textContent = `${ln.speaker}: “${ln.text}”`;
          linesWrap.appendChild(div);
        }
        item.appendChild(linesWrap);

        if (st.isNew) {
          game.state.story = markChapterRead(game.state.story, st.chapter.id);
          if (storage) storage.save(game.state);
          onStoryUpdated();
        }
      }

      el.storyList.appendChild(item);
    }

    el.storyModal.classList.remove('hidden');
  }

  function closeStoryBook() {
    if (el.storyModal) el.storyModal.classList.add('hidden');
  }

  function getUnreadCount() {
    return getChapterStatuses(chapters, game.state, petConfig).filter((s) => s.isNew).length;
  }

  if (el.btnNextTip) {
    el.btnNextTip.addEventListener('click', () => {
      if (!activeNpc || !activeNpc.tips?.length) return;
      tipIndex = (tipIndex + 1) % activeNpc.tips.length;
      renderTip();
    });
  }
  if (el.btnCloseNpc) el.btnCloseNpc.addEventListener('click', closeNpc);
  if (el.npcModal) {
    el.npcModal.addEventListener('click', (ev) => {
      if (ev.target === el.npcModal) closeNpc();
    });
  }
  if (el.btnCloseStory) el.btnCloseStory.addEventListener('click', closeStoryBook);
  if (el.storyModal) {
    el.storyModal.addEventListener('click', (ev) => {
      if (ev.target === el.storyModal) closeStoryBook();
    });
  }

  return { openNpc, closeNpc, openStoryBook, closeStoryBook, getUnreadCount };
}
