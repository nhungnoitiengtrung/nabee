// js/world/npc-layer.js — S38: Interactive 2D Map NPC Layer with Story & Music Indicators

export function createNpcLayer(layerEl, opts = {}) {
  const onSelect = typeof opts.onSelect === 'function' ? opts.onSelect : () => {};

  function render(npcs = [], unreadMap = {}) {
    layerEl.innerHTML = '';
    const frag = document.createDocumentFragment();

    npcs.forEach((npc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const hasUnread = Number(unreadMap[npc.id] || 0) > 0;
      btn.className = `world-npc${hasUnread ? ' has-story' : ''}`;
      btn.style.left = `${npc.x}%`;
      btn.style.top = `${npc.y}%`;
      btn.style.zIndex = String(Math.round(Number(npc.y) || 50) + 5);
      btn.dataset.npcId = npc.id;
      btn.setAttribute('aria-label', `Trò chuyện với ${npc.name}`);

      if (hasUnread) {
        const badge = document.createElement('span');
        badge.className = 'npc-story-badge';
        badge.textContent = '!';
        badge.title = 'Có chương cốt truyện mới';
        btn.appendChild(badge);
      } else if (npc.song) {
        const note = document.createElement('span');
        note.className = 'npc-music-badge';
        note.textContent = '♪';
        note.title = npc.song.title || 'Nghe nhạc';
        btn.appendChild(note);
      }

      const shadow = document.createElement('span');
      shadow.className = 'npc-shadow';

      const img = document.createElement('img');
      img.className = 'npc-sprite';
      img.src = npc.sprite;
      img.alt = npc.name;
      img.draggable = false;

      const tag = document.createElement('span');
      tag.className = 'npc-name-tag';
      tag.textContent = npc.name;

      btn.append(shadow, img, tag);
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onSelect(npc, btn);
      });

      frag.appendChild(btn);
    });

    layerEl.appendChild(frag);
  }

  function clear() {
    layerEl.innerHTML = '';
  }

  return { render, clear, destroy: clear };
}
