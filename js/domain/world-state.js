// js/domain/world-state.js — S30: Pure World Movement, Portal Travel & Dynamic Stage Resolution

export function clampToWalkBounds(x, y, bounds = { minX: 15, maxX: 85, minY: 45, maxY: 80 }) {
  const cx = Math.min(bounds.maxX, Math.max(bounds.minX, Number(x) || 50));
  const cy = Math.min(bounds.maxY, Math.max(bounds.minY, Number(y) || 60));
  return { x: Number(cx.toFixed(2)), y: Number(cy.toFixed(2)) };
}

export function resolveStageForExp(stages = [], totalExp = 0) {
  if (!Array.isArray(stages) || stages.length === 0) {
    throw new Error('Pet stages array must not be empty');
  }
  const exp = Math.max(0, Number(totalExp) || 0);
  const sorted = [...stages].sort((a, b) => a.minTotalExp - b.minTotalExp);

  let idx = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (exp >= sorted[i].minTotalExp) idx = i;
  }

  const stage = sorted[idx];
  const nextStage = sorted[idx + 1] || null;
  const isMaxStage = !nextStage;

  let progressPct = 100;
  if (nextStage) {
    const span = Math.max(1, nextStage.minTotalExp - stage.minTotalExp);
    progressPct = Math.min(100, Math.max(0, Math.round(((exp - stage.minTotalExp) / span) * 100)));
  }

  return { stage, nextStage, progressPct, isMaxStage };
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
