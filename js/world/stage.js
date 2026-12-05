// js/world/stage.js — S33: 2D Hand-Painted Map Stage, Smooth Pet Movement & Resting State
import { clampToWalkBounds } from '../domain/world-state.js';

const DEFAULT_BOUNDS = { minX: 18, maxX: 82, minY: 44, maxY: 78 };

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

export function createWorldStage(containerEl, opts = {}) {
  const onTap = typeof opts.onTap === 'function' ? opts.onTap : () => {};
  const onMove = typeof opts.onMove === 'function' ? opts.onMove : () => {};

  containerEl.innerHTML = '';
  containerEl.classList.add('world-stage');

  const bgImg = el('img', 'world-bg');
  bgImg.alt = 'Bản đồ thế giới Nabee';
  bgImg.draggable = false;

  const fxCanvas = el('canvas', 'world-fx-canvas');
  const portalsEl = el('div', 'world-portals-layer');
  const orbsEl = el('div', 'world-orbs-layer');

  const petWrap = el('div', 'world-pet');
  const bubbleEl = el('div', 'pet-bubble hidden');
  const restBadge = el('div', 'pet-rest-badge hidden');
  restBadge.textContent = '💤 Đang tiêu hóa';
  const shadowEl = el('div', 'pet-shadow');
  const spriteImg = el('img', 'pet-sprite');
  spriteImg.alt = 'Mặc Long';
  spriteImg.draggable = false;
  const tagEl = el('div', 'pet-name-tag');

  petWrap.append(bubbleEl, restBadge, shadowEl, spriteImg, tagEl);
  containerEl.append(bgImg, fxCanvas, portalsEl, orbsEl, petWrap);

  let bounds = { ...DEFAULT_BOUNDS };
  let curX = 50;
  let curY = 64;
  let targetX = 50;
  let targetY = 64;
  let facingLeft = false;
  let walking = false;
  let rafId = null;
  let lastTs = 0;
  let bubbleTimer = null;
  let celebrateTimer = null;

  function applyPetDom() {
    petWrap.style.left = `${curX.toFixed(2)}%`;
    petWrap.style.top = `${curY.toFixed(2)}%`;
    petWrap.style.zIndex = String(Math.round(curY) + 10);
    petWrap.classList.toggle('facing-left', facingLeft);
    petWrap.classList.toggle('is-walking', walking);
  }

  function step(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    const dx = targetX - curX;
    const dy = targetY - curY;
    const dist = Math.hypot(dx, dy);

    if (dist > 0.35) {
      const speedPctPerSec = 26;
      const stepDist = Math.min(dist, speedPctPerSec * dt);
      curX += (dx / dist) * stepDist;
      curY += (dy / dist) * stepDist;
      if (Math.abs(dx) > 0.25) facingLeft = dx < 0;
      walking = true;
      applyPetDom();
      rafId = requestAnimationFrame(step);
    } else {
      curX = targetX;
      curY = targetY;
      walking = false;
      applyPetDom();
      rafId = null;
      lastTs = 0;
    }
  }

  function ensureLoop() {
    if (!rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(step);
    }
  }

  function moveTo(xPct, yPct) {
    const clamped = clampToWalkBounds(xPct, yPct, bounds);
    targetX = clamped.x;
    targetY = clamped.y;
    ensureLoop();
    onMove(clamped);
    return clamped;
  }

  function setMap(mapConfig, pos) {
    if (!mapConfig) return;
    bounds = mapConfig.walkBounds ? { ...mapConfig.walkBounds } : { ...DEFAULT_BOUNDS };
    if (mapConfig.bg) {
      bgImg.src = mapConfig.bg;
      bgImg.alt = mapConfig.name || 'Bản đồ Nabee';
    }
    const startX = pos?.x ?? (bounds.minX + bounds.maxX) / 2;
    const startY = pos?.y ?? (bounds.minY + bounds.maxY) / 2;
    const clamped = clampToWalkBounds(startX, startY, bounds);
    curX = clamped.x;
    curY = clamped.y;
    targetX = clamped.x;
    targetY = clamped.y;
    walking = false;
    applyPetDom();
  }

  function setPet(info = {}) {
    if (info.sprite) spriteImg.src = info.sprite;
    if (info.name) spriteImg.alt = info.name;
    const lvLabel = info.lv ? `Lv.${info.lv}` : '';
    const stageText = info.stageName || info.name || 'Mặc Long';
    tagEl.textContent = lvLabel ? `${lvLabel} · ${stageText}` : stageText;

    const isResting = Boolean(info.resting);
    petWrap.classList.toggle('is-resting', isResting);
    restBadge.classList.toggle('hidden', !isResting);
  }

  function say(text, durationMs = 2800) {
    if (bubbleTimer) clearTimeout(bubbleTimer);
    if (!text) {
      bubbleEl.classList.add('hidden');
      return;
    }
    bubbleEl.textContent = text;
    bubbleEl.classList.remove('hidden');
    bubbleTimer = setTimeout(() => {
      bubbleEl.classList.add('hidden');
      bubbleTimer = null;
    }, durationMs);
  }

  function celebrate() {
    if (celebrateTimer) clearTimeout(celebrateTimer);
    petWrap.classList.remove('is-celebrating');
    void petWrap.offsetWidth;
    petWrap.classList.add('is-celebrating');
    celebrateTimer = setTimeout(() => {
      petWrap.classList.remove('is-celebrating');
      celebrateTimer = null;
    }, 650);
  }

  function getPetScreenPos() {
    const rect = containerEl.getBoundingClientRect();
    return {
      x: (curX / 100) * rect.width,
      y: (curY / 100) * rect.height
    };
  }

  function getPosition() {
    return { x: Number(curX.toFixed(2)), y: Number(curY.toFixed(2)) };
  }

  function handleStageClick(ev) {
    if (ev.target.closest('.word-orb, .world-portal, button, a')) return;
    const rect = containerEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const relX = ev.clientX - rect.left;
    const relY = ev.clientY - rect.top;
    const xPct = (relX / rect.width) * 100;
    const yPct = (relY / rect.height) * 100;
    const clamped = moveTo(xPct, yPct);
    onTap(relX, relY, clamped);
  }

  containerEl.addEventListener('click', handleStageClick);
  applyPetDom();

  function destroy() {
    if (rafId) cancelAnimationFrame(rafId);
    if (bubbleTimer) clearTimeout(bubbleTimer);
    if (celebrateTimer) clearTimeout(celebrateTimer);
    containerEl.removeEventListener('click', handleStageClick);
  }

  return {
    setMap,
    setPet,
    moveTo,
    say,
    celebrate,
    getPetScreenPos,
    getPosition,
    destroy,
    layers: {
      root: containerEl,
      fxCanvas,
      orbs: orbsEl,
      portals: portalsEl,
      pet: petWrap
    }
  };
}
