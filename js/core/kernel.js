// js/core/kernel.js — S05: Minimal Plugin Kernel (wires bus + registry + state + clock)
import { createBus } from './bus.js';
import { createRegistryHub } from './registry.js';

export function createGame({ now = () => Date.now(), initialState = {} } = {}) {
  if (typeof now !== 'function') {
    throw new TypeError('Kernel option "now" must be a function');
  }

  const bus = createBus();
  const registries = createRegistryHub();
  const installedNames = new Set();

  const game = {
    bus,
    registries,
    registry: (kind) => registries.of(kind),
    now,
    state: structuredClone(initialState),
    get plugins() {
      return [...installedNames];
    },
    use(plugin) {
      if (!plugin || typeof plugin.install !== 'function') {
        throw new TypeError('Plugin must provide an install(game) function');
      }
      if (plugin.name) {
        if (installedNames.has(plugin.name)) {
          throw new Error(`Plugin '${plugin.name}' is already installed`);
        }
        installedNames.add(plugin.name);
      }
      plugin.install(game);
      if (plugin.name) {
        bus.emit('plugin:installed', { name: plugin.name });
      }
      return game;
    }
  };

  return game;
}
