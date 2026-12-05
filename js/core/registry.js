// js/core/registry.js — S04: Typed Registry Hub (Zero DOM, Zero dependencies)

function createBucket(kind) {
  const entries = new Map();

  function register(id, value, { override = false } = {}) {
    if (typeof id !== 'string' || !id.trim()) {
      throw new TypeError(`[registry:${kind}] id must be a non-empty string`);
    }
    if (!override && entries.has(id)) {
      throw new Error(`[registry:${kind}] duplicate id '${id}'`);
    }
    entries.set(id, value);
    return value;
  }

  function get(id) {
    return entries.get(id);
  }

  function has(id) {
    return entries.has(id);
  }

  function remove(id) {
    return entries.delete(id);
  }

  function all() {
    return [...entries.values()];
  }

  function ids() {
    return [...entries.keys()];
  }

  function size() {
    return entries.size;
  }

  function clear() {
    entries.clear();
  }

  return { kind, register, get, has, remove, all, ids, size, clear };
}

export function createRegistryHub() {
  const buckets = new Map();

  function of(kind) {
    if (typeof kind !== 'string' || !kind.trim()) {
      throw new TypeError('Registry kind must be a non-empty string');
    }
    if (!buckets.has(kind)) buckets.set(kind, createBucket(kind));
    return buckets.get(kind);
  }

  function kinds() {
    return [...buckets.keys()];
  }

  return { of, kinds };
}
