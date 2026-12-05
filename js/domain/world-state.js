// js/domain/world-state.js — S30+V1.1: World Movement, Portal Travel & Strict Mastery+EXP Evolution

export function clampToWalkBounds(x, y, bounds = { minX: 15, maxX: 85, minY: 45, maxY: 80 }) {
  const cx = Math.min(bounds.maxX, Math.max(bounds.minX, Number(x) || 50));
  const cy = Math.min(bounds.maxY, Math.max(bounds.minY, Number(y) || 60));
  return { x: Number(cx.toFixed(2)), y: Number(cy.toFixed(2)) };
}

export function countMasteredWords(srsMap = {}) {
  return Object.values(srsMap || {}).filter((entry) => Number(entry?.box || 0) >= 2).length;
}

export function resolveStageForExp(stages = [], totalExp = 0, wordsMastered = null) {
  if (!Array.isArray(stages) || stages.length === 0) {
    throw new Error('Pet stages array must not be empty');
  }
  const exp = Math.max(0, Number(totalExp) || 0);
  const checkMastery = wordsMastered !== null && wordsMastered !== undefined;
  const mastered = checkMastery ? Math.max(0, Number(wordsMastered) || 0) : Infinity;
  const sorted = [...stages].sort((a, b) => a.minTotalExp - b.minTotalExp);

  let idx = 0;
  for (let i = 0; i < sorted.length; i++) {
    const reqExp = Number(sorted[i].minTotalExp || 0);
    const reqWords = Number(sorted[i].minWordsMastered || 0);
    if (exp >= reqExp && mastered >= reqWords) {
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
  let missingWords = 0;

  if (nextStage) {
    const expSpan = Math.max(1, nextStage.minTotalExp - stage.minTotalExp);
    const expPct = Math.min(100, Math.max(0, Math.round(((exp - stage.minTotalExp) / expSpan) * 100)));
    missingExp = Math.max(0, nextStage.minTotalExp - exp);

    if (checkMastery && Number(nextStage.minWordsMastered || 0) > 0) {
      const baseWords = Number(stage.minWordsMastered || 0);
      const reqWords = Number(nextStage.minWordsMastered || 0);
      const wSpan = Math.max(1, reqWords - baseWords);
      const wPct = Math.min(100, Math.max(0, Math.round(((mastered - baseWords) / wSpan) * 100)));
      missingWords = Math.max(0, reqWords - mastered);
      progressPct = Math.min(expPct, wPct);
    } else {
      progressPct = expPct;
    }
  }

  return { stage, nextStage, progressPct, isMaxStage, missingExp, missingWords };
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
