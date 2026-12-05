// js/core/bus.js — S03: Pure Event Bus (Zero DOM, Zero dependencies)

export function createBus() {
  const listeners = new Map();

  function on(event, handler) {
    if (typeof event !== 'string' || !event) {
      throw new TypeError('Event name must be a non-empty string');
    }
    if (typeof handler !== 'function') {
      throw new TypeError('Event handler must be a function');
    }
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(handler);
    return () => off(event, handler);
  }

  function off(event, handler) {
    const set = listeners.get(event);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) listeners.delete(event);
  }

  function once(event, handler) {
    if (typeof handler !== 'function') {
      throw new TypeError('Event handler must be a function');
    }
    const wrapped = (payload) => {
      off(event, wrapped);
      handler(payload);
    };
    return on(event, wrapped);
  }

  function emit(event, payload) {
    const set = listeners.get(event);
    if (!set) return;
    // Snapshot so unsubscribing inside a handler never skips sibling listeners
    for (const fn of [...set]) {
      fn(payload);
    }
  }

  function clear(event) {
    if (event === undefined) {
      listeners.clear();
    } else {
      listeners.delete(event);
    }
  }

  function listenerCount(event) {
    return listeners.get(event)?.size || 0;
  }

  return { on, off, once, emit, clear, listenerCount };
}
