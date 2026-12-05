// js/domain/ghost-pets.js — S51: Pure Ghost Pets Generator (Fellow Learners Strolling on 2D Map)
import { createRng } from '../core/rng.js';
import { toVnDateKey } from '../core/clock.js';
import { clampToWalkBounds, resolveStageForExp } from './world-state.js';

const COMMUNITY_PEERS = [
  { id: 'peer_minh_anh', name: 'Minh Anh', exp: 55, cheer: 'Cố lên nhé! 加油 (jiāyóu)!' },
  { id: 'peer_gia_huy', name: 'Gia Huy', exp: 135, cheer: 'Mình vừa ôn hết viên vàng SRS hôm nay rồi!' },
  { id: 'peer_thao_nhi', name: 'Thảo Nhi', exp: 20, cheer: 'Chữ tượng hình học kiểu này nhớ siêu nhanh!' },
  { id: 'peer_khanh_linh', name: 'Khánh Linh', exp: 260, cheer: 'Cùng giữ chuỗi ngày học (Streak) nhé!' },
  { id: 'peer_tuan_kiet', name: 'Tuấn Kiệt', exp: 90, cheer: 'Lên Vân Đỉnh nghe Lý Bạch ngâm thơ vui lắm!' },
  { id: 'peer_bao_ngoc', name: 'Bảo Ngọc', exp: 430, cheer: 'Mặc Long của bạn dễ thương quá đi!' }
];

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

export function generateGhostPeers({
  mapId = 'macvien',
  walkBounds = { minX: 18, maxX: 82, minY: 44, maxY: 78 },
  petStages = [],
  nowMs = Date.now(),
  count = 2,
  enabled = true,
  remotePeers = []
} = {}) {
  if (!enabled || count <= 0 || !Array.isArray(petStages) || petStages.length === 0) {
    return [];
  }

  const dayKey = toVnDateKey(nowMs);
  const rng = createRng(hashSeed(`${dayKey}:${mapId}`));
  const pool = [...remotePeers, ...rng.shuffle(COMMUNITY_PEERS)];
  const selected = pool.slice(0, Math.min(count, pool.length));

  return selected.map((peer, idx) => {
    const evo = resolveStageForExp(petStages, Number(peer.exp || 0));
    const rawX = walkBounds.minX + rng.next() * (walkBounds.maxX - walkBounds.minX);
    const rawY = walkBounds.minY + rng.next() * (walkBounds.maxY - walkBounds.minY);
    const pos = clampToWalkBounds(rawX, rawY, walkBounds);

    return {
      ghostId: peer.id || `ghost_${idx}`,
      ownerName: peer.name || 'Bạn học Nabee',
      lv: evo.stage.lv,
      stageName: evo.stage.name,
      sprite: evo.stage.sprite,
      cheer: peer.cheer || 'Học mỗi ngày một chút nhé! 加油!',
      x: pos.x,
      y: pos.y
    };
  });
}
