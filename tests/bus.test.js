import test from 'node:test';
import assert from 'node:assert/strict';
import { createBus } from '../js/core/bus.js';

test('S03: on/emit delivers payload to multiple listeners in order', () => {
  const bus = createBus();
  const log = [];
  bus.on('answer:graded', (p) => log.push('a:' + p.itemId));
  bus.on('answer:graded', (p) => log.push('b:' + p.itemId));
  bus.emit('answer:graded', { itemId: 'w_ml_shui', correct: true });
  assert.deepEqual(log, ['a:w_ml_shui', 'b:w_ml_shui']);
});

test('S03: unsubscribe function and off() remove listener cleanly', () => {
  const bus = createBus();
  let count = 0;
  const unsub = bus.on('ping', () => { count += 1; });
  bus.emit('ping');
  unsub();
  bus.emit('ping');
  assert.equal(count, 1);
  assert.equal(bus.listenerCount('ping'), 0);
});

test('S03: once() triggers exactly one time and does not skip siblings', () => {
  const bus = createBus();
  const log = [];
  bus.once('evo', () => log.push('first'));
  bus.on('evo', () => log.push('second'));
  bus.emit('evo');
  bus.emit('evo');
  assert.deepEqual(log, ['first', 'second', 'second']);
});

test('S03: clear() removes specific event or all events', () => {
  const bus = createBus();
  bus.on('a', () => {});
  bus.on('b', () => {});
  bus.clear('a');
  assert.equal(bus.listenerCount('a'), 0);
  assert.equal(bus.listenerCount('b'), 1);
  bus.clear();
  assert.equal(bus.listenerCount('b'), 0);
});

test('S03: validates event name and handler type', () => {
  const bus = createBus();
  assert.throws(() => bus.on('', () => {}), TypeError);
  assert.throws(() => bus.on('ok', null), TypeError);
});
