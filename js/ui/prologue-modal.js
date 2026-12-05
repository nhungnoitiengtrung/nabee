// js/ui/prologue-modal.js — Màn hình Thiên Địa Giao Giới & Chọn 4 nhân vật trọng sinh
const PROLOGUE_CHAPTER_ID = 'ch00_thien_dia_giao_gioi';

export function selectCharacterInState(state, character, allCharacters = []) {
  const charFlags = new Set(allCharacters.map((c) => c.storyFlag).filter(Boolean));
  const prevFlags = Array.isArray(state?.story?.flags) ? state.story.flags : [];
  const nextFlags = prevFlags.filter((f) => !charFlags.has(f));
  if (character.storyFlag && !nextFlags.includes(character.storyFlag)) {
    nextFlags.push(character.storyFlag);
  }
  const prevRead = Array.isArray(state?.story?.readChapterIds) ? state.story.readChapterIds : [];
  const readChapterIds = prevRead.includes(PROLOGUE_CHAPTER_ID)
    ? prevRead
    : [...prevRead, PROLOGUE_CHAPTER_ID];

  return {
    ...state,
    player: {
      characterId: character.id,
      name: character.name,
      hanziName: character.hanziName,
      title: character.title,
      avatar: character.avatar
    },
    story: {
      ...(state.story || {}),
      flags: nextFlags,
      readChapterIds
    }
  };
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function mountPrologueUI({ game, charactersData, storage, onSelected }) {
  const modal = document.getElementById('prologueModal');
  const btnChar = document.getElementById('btnCharacter');
  const prologue = charactersData?.prologue || {};
  const characters = Array.isArray(charactersData?.characters) ? charactersData.characters : [];

  let phase = 'intro'; // 'intro' | 'select'
  let selectedId = game.state.player?.characterId || characters[0]?.id || '';
  let allowClose = false;

  function updateTopbarButton() {
    if (!btnChar) return;
    const chosen = characters.find((c) => c.id === game.state.player?.characterId);
    if (!chosen) {
      btnChar.textContent = '🐾 Linh thú';
      return;
    }
    btnChar.innerHTML = `<img class="char-btn-img" src="./${esc(chosen.avatar)}" alt="${esc(chosen.name)}" /><span>${esc(chosen.name)}</span>`;
  }

  function close() {
    modal?.classList.add('hidden');
  }

  function render() {
    if (!modal || !characters.length) return;
    const selected = characters.find((c) => c.id === selectedId) || characters[0];
    const bgUrl = prologue.backdrop ? `./${prologue.backdrop}` : '';
    const introHtml = (prologue.introLines || []).map((line) => `<p>${esc(line)}</p>`).join('');

    const cardsHtml = characters.map((c) => {
      const isSel = c.id === selected.id;
      return `
        <button type="button" class="char-card ${isSel ? 'selected' : ''}" data-char-id="${esc(c.id)}">
          <img class="char-avatar" src="./${esc(c.avatar)}" alt="${esc(c.name)}" />
          <div class="char-info">
            <div class="char-name-row">
              <span class="char-name">${esc(c.name)}</span>
              <span class="char-hanzi">${esc(c.hanziName)}</span>
            </div>
            <div class="char-role">${esc(c.title)}</div>
            <p class="char-motto">${esc(c.motto)}</p>
            <p class="char-origin">${esc(c.originStory)}</p>
          </div>
        </button>`;
    }).join('');

    const bodyHtml = phase === 'intro'
      ? `
        <div class="prologue-story-box">${introHtml}</div>
        <div class="prologue-actions">
          <button type="button" id="btnPrologueNext" class="prologue-cta">🐾 Chọn Linh Thú Bản Mệnh →</button>
        </div>`
      : `
        <div class="char-grid">${cardsHtml}</div>
        <div class="prologue-preview">
          <strong>🐝 Cô Nhung (Nabee):</strong> “${esc(selected.welcomeLine)}”
        </div>
        <div class="prologue-actions">
          <button type="button" id="btnPrologueIntro" class="prologue-sec">📜 Xem lại lời dẫn</button>
          <button type="button" id="btnPrologueConfirm" class="prologue-cta">⚡ Kết khế ước & Giáng lâm cùng ${esc(selected.name)}</button>
        </div>`;

    modal.innerHTML = `
      <div class="prologue-card">
        <div class="prologue-hero" style="background-image:url('${esc(bgUrl)}')">
          ${allowClose ? '<button type="button" id="btnPrologueClose" class="prologue-close">✕ Đóng</button>' : ''}
          <div class="prologue-hero-inner">
            <span class="prologue-badge">☁️ Chương Mở Đầu • Giữa Trời &amp; Đất</span>
            <h2 class="prologue-title">${esc(prologue.title || 'Thiên Địa Giao Giới')}</h2>
            <div class="prologue-hanzi">${esc(prologue.hanziTitle || '天地交界')}</div>
          </div>
        </div>
        <div class="prologue-body">${bodyHtml}</div>
      </div>`;

    modal.querySelector('#btnPrologueClose')?.addEventListener('click', close);
    modal.querySelector('#btnPrologueNext')?.addEventListener('click', () => {
      phase = 'select';
      render();
    });
    modal.querySelector('#btnPrologueIntro')?.addEventListener('click', () => {
      phase = 'intro';
      render();
    });
    modal.querySelectorAll('[data-char-id]').forEach((el) => {
      el.addEventListener('click', () => {
        selectedId = el.getAttribute('data-char-id');
        render();
      });
    });
    modal.querySelector('#btnPrologueConfirm')?.addEventListener('click', () => {
      const chosen = characters.find((c) => c.id === selectedId) || characters[0];
      game.state = selectCharacterInState(game.state, chosen, characters);
      storage.save(game.state);
      updateTopbarButton();
      close();
      onSelected?.(chosen);
    });
  }

  function open({ startPhase = 'select', closable = true } = {}) {
    if (!characters.length) return;
    phase = startPhase;
    allowClose = closable;
    selectedId = game.state.player?.characterId || characters[0].id;
    render();
    modal?.classList.remove('hidden');
  }

  btnChar?.addEventListener('click', () => open({ startPhase: 'select', closable: true }));
  updateTopbarButton();

  return {
    open,
    updateTopbarButton,
    maybeOpenOnBoot() {
      if (!characters.length) return false;
      const validId = characters.some((c) => c.id === game.state.player?.characterId);
      if (!validId) {
        open({ startPhase: 'intro', closable: false });
        return true;
      }
      return false;
    }
  };
}
