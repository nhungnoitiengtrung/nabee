// js/core/rng.js — S06: Deterministic Seeded PRNG (Zero DOM, Zero dependencies)

export function hashSeed(seed) {
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    return seed >>> 0;
  }
  const str = String(seed ?? 'nabee');
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function createRng(seed = 1) {
  let state = hashSeed(seed);

  // Mulberry32: fast, deterministic 32-bit PRNG returning float in [0, 1)
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function int(min, max) {
    if (max < min) throw new RangeError('int(min, max): max must be >= min');
    return min + Math.floor(next() * (max - min + 1));
  }

  function pick(items) {
    if (!Array.isArray(items) || items.length === 0) return undefined;
    return items[int(0, items.length - 1)];
  }

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = int(0, i);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function weightedPick(entries) {
    const valid = (entries || []).filter(([, w]) => typeof w === 'number' && w > 0);
    if (valid.length === 0) return undefined;
    const total = valid.reduce((sum, [, w]) => sum + w, 0);
    let r = next() * total;
    for (const [value, w] of valid) {
      r -= w;
      if (r < 0) return value;
    }
    return valid[valid.length - 1][0];
  }

  return { next, int, pick, shuffle, weightedPick };
}
