// js/domain/orbs.js — S31: Pure Map Word-Orb Spawner (Review-First + Digestion-Aware)
import { createRng } from '../core/rng.js';
import { getDueItemIds } from './srs.js';
import { getDigestionStatus } from './digestion.js';

function isFarEnough(x, y, placed, minDist = 11) {
  for (const p of placed) {
    const dx = x - p.x;
    const dy = y - p.y;
    if (Math.hypot(dx, dy) < minDist) return false;
  }
  return true;
}

export function generateMapOrbs({
  items = [],
  srsMap = {},
  digestionState = null,
  nowMs = Date.now(),
  walkBounds = { minX: 18, maxX: 82, minY: 44, maxY: 78 },
  scriptMode = 'trad',
  maxOrbs = 4,
  digestionConfig,
  rng
} = {}) {
  const random = rng || createRng(nowMs);
  const byId = new Map(items.map((it) => [it.id, it]));
  const dueIds = getDueItemIds(items.map((it) => it.id), srsMap, nowMs);
  dueIds.sort((a, b) => (srsMap[a].nextReview || 0) - (srsMap[b].nextReview || 0));

  const digestion = getDigestionStatus(digestionState, dueIds.length, nowMs, digestionConfig);
  const selected = [];

  // 1. Always spawn DUE review orbs first (gold orbs)
  for (const id of dueIds) {
    if (selected.length >= maxOrbs) break;
    selected.push({ item: byId.get(id), kind: 'review' });
  }

  // 2. Fill remaining slots with NEW orbs only if digestion allows
  if (selected.length < maxOrbs && digestion.canLearnNew) {
    const allowedNew = Math.min(
      maxOrbs - selected.length,
      digestion.remainingHourly,
      digestion.remainingDaily
    );
    const unseen = items.filter((it) => !srsMap[it.id]);
    for (let i = 0; i < Math.min(allowedNew, unseen.length); i++) {
      selected.push({ item: unseen[i], kind: 'new' });
    }
  }

  const placed = [{ x: 50, y: 60 }]; // reserve center area for pet
  const orbs = [];

  for (let i = 0; i < selected.length; i++) {
    const { item, kind } = selected[i];
    let x = walkBounds.minX + ((walkBounds.maxX - walkBounds.minX) * (i + 1)) / (selected.length + 1);
    let y = walkBounds.minY + ((walkBounds.maxY - walkBounds.minY) * 0.5);

    for (let tries = 0; tries < 25; tries++) {
      const cx = walkBounds.minX + random.next() * (walkBounds.maxX - walkBounds.minX);
      const cy = walkBounds.minY + random.next() * (walkBounds.maxY - walkBounds.minY);
      if (isFarEnough(cx, cy, placed, 11)) {
        x = cx;
        y = cy;
        break;
      }
    }

    const px = Number(x.toFixed(1));
    const py = Number(y.toFixed(1));
    placed.push({ x: px, y: py });

    orbs.push({
      orbId: `orb_${item.id}`,
      itemId: item.id,
      label: scriptMode === 'simp' ? (item.simp || item.trad) : (item.trad || item.simp),
      kind,
      x: px,
      y: py
    });
  }

  return { orbs, digestion };
}
