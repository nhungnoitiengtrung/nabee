import test from 'node:test';
import assert from 'node:assert/strict';
import { clampToWalkBounds, resolveStageForExp, travelToMap } from '../js/domain/world-state.js';

const stages = [
  { lv: 1, name: 'Lv1', minTotalExp: 0 },
  { lv: 2, name: 'Lv2', minTotalExp: 40 },
  { lv: 3, name: 'Lv3', minTotalExp: 100 }
];

const mapsCfg = {
  defaultMapId: 'macvien',
  maps: {
    macvien: { walkBounds: { minX: 20, maxX: 80, minY: 40, maxY: 80 } },
    vandinh: { walkBounds: { minX: 10, maxX: 90, minY: 50, maxY: 70 } }
  }
};

test('S30: clampToWalkBounds keeps coordinates strictly inside map bounds', () => {
  const p = clampToWalkBounds(5, 99, mapsCfg.maps.macvien.walkBounds);
  assert.deepEqual(p, { x: 20, y: 80 });
});

test('S30: resolveStageForExp computes dynamic stage and progress without hardcoding Lv.6', () => {
  const s1 = resolveStageForExp(stages, 20);
  assert.equal(s1.stage.lv, 1);
  assert.equal(s1.nextStage.lv, 2);
  assert.equal(s1.progressPct, 50);
  assert.equal(s1.isMaxStage, false);

  const sMax = resolveStageForExp(stages, 250);
  assert.equal(sMax.stage.lv, 3);
  assert.equal(sMax.isMaxStage, true);
  assert.equal(sMax.progressPct, 100);
});

test('S30: travelToMap moves pet to center of target map and records visitedMaps', () => {
  const next = travelToMap({ activeMapId: 'macvien', visitedMaps: ['macvien'] }, 'vandinh', mapsCfg);
  assert.equal(next.activeMapId, 'vandinh');
  assert.equal(next.petX, 50);
  assert.equal(next.petY, 60);
  assert.deepEqual(next.visitedMaps, ['macvien', 'vandinh']);
  assert.throws(() => travelToMap({}, 'missing', mapsCfg), /Unknown map/);
});

test('V1.1: resolveStageForExp enforces strict EXP + minWordsMastered gate when wordsMastered provided', () => {
  const stages = [
    { lv: 1, name: 'Egg', minTotalExp: 0, minWordsMastered: 0 },
    { lv: 2, name: 'Baby', minTotalExp: 120, minWordsMastered: 10 },
    { lv: 3, name: 'Scholar', minTotalExp: 320, minWordsMastered: 22 }
  ];
  // Plenty of EXP (500) but only 4 mastered words -> stays Lv.1!
  const blocked = resolveStageForExp(stages, 500, 4);
  assert.equal(blocked.stage.lv, 1);
  assert.equal(blocked.missingWords, 6);
  assert.equal(blocked.missingExp, 0);

  // Meets both 120 EXP & 10 words -> evolves to Lv.2
  const ok = resolveStageForExp(stages, 150, 10);
  assert.equal(ok.stage.lv, 2);
});
