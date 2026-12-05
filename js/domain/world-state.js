// js/domain/world-state.js — S30+V1.2: World Movement, Portal Travel & SRS-Simulated Evolution Gates

export function clampToWalkBounds(x, y, bounds = { minX: 15, maxX: 85, minY: 45, maxY: 80 }) {
  const cx = Math.min(bounds.maxX, Math.max(bounds.minX, Number(x) || 50));
  const cy = Math.min(bounds.maxY, Math.max(bounds.minY, Number(y) || 60));
  return { x: Number(cx.toFixed(2)), y: Number(cy.toFixed(2)) };
}

export function countSrsStats(srsMap = {}) {
  const entries = Object.values(srsMap || {});
  let box2Plus = 0;
  let box4Plus = 0;
  for (const e of entries) {
    const b = Number(e?.box || 0);
    if (b >= 2) box2Plus += 1;
    if (b >= 4) box4Plus += 1;
  }
  return { seen: entries.length, box2Plus, box4Plus };
}

export function countMasteredWords(srsMap = {}) {
  return countSrsStats(srsMap).box2Plus;
}

export function resolveStageForExp(stages = [], totalExp = 0, progress = null) {
  if (!Array.isArray(stages) || stages.length === 0) {
    throw new Error('Pet stages array must not be empty');
  }
  const exp = Math.max(0, Number(totalExp) || 0);
  const hasProgress = progress !== null && progress !== undefined;
  const stats = typeof progress === 'number'
    ? { seen: progress, box2Plus: progress, box4Plus: progress }
    : hasProgress
      ? {
          seen: Math.max(0, Number(progress.seen || 0)),
          box2Plus: Math.max(0, Number(progress.box2Plus || 0)),
          box4Plus: Math.max(0, Number(progress.box4Plus || 0))
        }
      : null;

  const sorted = [...stages].sort((a, b) => a.minTotalExp - b.minTotalExp);

  let idx = 0;
  for (let i = 0; i < sorted.length; i++) {
    const s = sorted[i];
    const okExp = exp >= Number(s.minTotalExp || 0);
    const okSeen = !stats || stats.seen >= Number(s.minSeen || 0);
    const okBox4 = !stats || stats.box4Plus >= Number(s.minBox4 || 0);
    const okWords = !stats || stats.box2Plus >= Number(s.minWordsMastered || 0);
    if (okExp && okSeen && okBox4 && okWords) {
      idx = i;
    } else {
      break;
    }
  }

  const stage = sorted[idx];
  const nextStage = sorted[idx + 1] || null;
  const isMaxStage = !nextStage;

  let progressPct = 100;
  let missingExp = 0;
  let missingSeen = 0;
  let missingBox4 = 0;
  let missingWords = 0;

  if (nextStage) {
    const pcts = [];
    const expSpan = Math.max(1, nextStage.minTotalExp - stage.minTotalExp);
    pcts.push(Math.min(100, Math.max(0, Math.round(((exp - stage.minTotalExp) / expSpan) * 100))));
    missingExp = Math.max(0, nextStage.minTotalExp - exp);

    if (stats) {
      if (Number(nextStage.minSeen || 0) > 0) {
        const span = Math.max(1, nextStage.minSeen - Number(stage.minSeen || 0));
        pcts.push(Math.min(100, Math.max(0, Math.round(((stats.seen - Number(stage.minSeen || 0)) / span) * 100))));
        missingSeen = Math.max(0, nextStage.minSeen - stats.seen);
      }
      if (Number(nextStage.minBox4 || 0) > 0) {
        const span = Math.max(1, nextStage.minBox4 - Number(stage.minBox4 || 0));
        pcts.push(Math.min(100, Math.max(0, Math.round(((stats.box4Plus - Number(stage.minBox4 || 0)) / span) * 100))));
        missingBox4 = Math.max(0, nextStage.minBox4 - stats.box4Plus);
      }
      if (Number(nextStage.minWordsMastered || 0) > 0) {
        const span = Math.max(1, nextStage.minWordsMastered - Number(stage.minWordsMastered || 0));
        pcts.push(Math.min(100, Math.max(0, Math.round(((stats.box2Plus - Number(stage.minWordsMastered || 0)) / span) * 100))));
        missingWords = Math.max(0, nextStage.minWordsMastered - stats.box2Plus);
      }
    }
    progressPct = Math.min(...pcts);
  }

  return { stage, nextStage, progressPct, isMaxStage, missingExp, missingSeen, missingBox4, missingWords };
}

export function travelToMap(worldState = {}, targetMapId, mapsConfig) {
  const target = mapsConfig?.maps?.[targetMapId];
  if (!target) {
    throw new Error(`Unknown map '${targetMapId}'`);
  }
  const b = target.walkBounds;
  const centerX = Number(((b.minX + b.maxX) / 2).toFixed(2));
  const centerY = Number(((b.minY + b.maxY) / 2).toFixed(2));
  const visited = new Set([...(worldState.visitedMaps || []), targetMapId]);

  return {
    ...worldState,
    activeMapId: targetMapId,
    petX: centerX,
    petY: centerY,
    visitedMaps: [...visited]
  };
}
