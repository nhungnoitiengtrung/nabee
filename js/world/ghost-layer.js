// js/world/ghost-layer.js — S52: Gentle Wandering Ghost Pets Layer with Cheer Bubbles
import { clampToWalkBounds } from '../domain/world-state.js';

export function createGhostLayer(layerEl, opts = {}) {
  const onCheer = typeof opts.onCheer === 'function' ? opts.onCheer : () => {};
  let wanderTimer = null;
  let nodes = [];
  let activeBounds = { minX: 18, maxX: 82, minY: 44, maxY: 78 };

  function stopWander() {
    if (wanderTimer) {
      clearInterval(wanderTimer);
      wanderTimer = null;
    }
  }

  function startWander() {
    stopWander();
    if (nodes.length === 0) return;
    wanderTimer = setInterval(() => {
      for (const item of nodes) {
        const nx = item.x + (Math.random() - 0.5) * 10;
        const ny = item.y + (Math.random() - 0.5) * 6;
        const next = clampToWalkBounds(nx, ny, activeBounds);
        item.x = next.x;
        item.y = next.y;
        item.btn.style.left = `${next.x}%`;
        item.btn.style.top = `${next.y}%`;
      }
    }, 5500);
  }

  function render(ghosts = [], walkBounds) {
    stopWander();
    layerEl.innerHTML = '';
    nodes = [];
    if (walkBounds) activeBounds = { ...walkBounds };

    const frag = document.createDocumentFragment();

    ghosts.forEach((ghost, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ghost-pet';
      btn.style.left = `${ghost.x}%`;
      btn.style.top = `${ghost.y}%`;
      btn.dataset.ghostId = ghost.ghostId;
      btn.setAttribute('aria-label', `Bạn học ${ghost.ownerName}`);

      const bubble = document.createElement('span');
      bubble.className = 'ghost-cheer-bubble hidden';
      bubble.textContent = `${ghost.ownerName}: “${ghost.cheer}”`;

      const img = document.createElement('img');
      img.className = 'ghost-sprite';
      img.src = ghost.sprite;
      img.alt = ghost.ownerName;
      img.draggable = false;
      img.style.animationDelay = `${(idx * 0.7).toFixed(1)}s`;

      const tag = document.createElement('span');
      tag.className = 'ghost-tag';
      tag.textContent = `${ghost.ownerName} · Lv.${ghost.lv}`;

      let hideTimer = null;
      btn.append(bubble, img, tag);
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (hideTimer) clearTimeout(hideTimer);
        bubble.classList.remove('hidden');
        hideTimer = setTimeout(() => bubble.classList.add('hidden'), 3200);
        onCheer(ghost);
      });

      nodes.push({ btn, x: ghost.x, y: ghost.y });
      frag.appendChild(btn);
    });

    layerEl.appendChild(frag);
    startWander();
  }

  function clear() {
    stopWander();
    layerEl.innerHTML = '';
    nodes = [];
  }

  return { render, clear, destroy: clear };
}
