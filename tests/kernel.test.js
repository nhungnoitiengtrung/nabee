import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/core/kernel.js';

test('S05: createGame wires bus, registry, state and injectable clock', () => {
  let fakeNow = 1700000000000;
  const game = createGame({ now: () => fakeNow, initialState: { exp: 5 } });

  assert.equal(game.now(), 1700000000000);
  fakeNow += 5000;
  assert.equal(game.now(), 1700000005000);
  assert.equal(game.state.exp, 5);

  game.registry('fx').register('ink', () => 'splash');
  assert.equal(game.registry('fx').get('ink')(), 'splash');
});

test('S05: use(plugin) supports chaining, emits plugin:installed and connects via bus', () => {
  const game = createGame();
  const events = [];
  game.bus.on('plugin:installed', (e) => events.push(e.name));

  const pluginA = {
    name: 'plugin-a',
    install(g) {
      g.bus.on('ping', (v) => { g.state.pong = v * 2; });
    }
  };
  const pluginB = {
    name: 'plugin-b',
    install(g) {
      g.registry('question').register('demo', { ok: true });
    }
  };

  const ret = game.use(pluginA).use(pluginB);
  assert.equal(ret, game);
  assert.deepEqual(game.plugins, ['plugin-a', 'plugin-b']);
  assert.deepEqual(events, ['plugin-a', 'plugin-b']);

  game.bus.emit('ping', 21);
  assert.equal(game.state.pong, 42);
});

test('S05: blocks duplicate named plugin and invalid plugin objects', () => {
  const game = createGame();
  const p = { name: 'srs', install() {} };
  game.use(p);
  assert.throws(() => game.use(p), /already installed/i);
  assert.throws(() => game.use({}), TypeError);
  assert.throws(() => createGame({ now: 123 }), TypeError);
});
