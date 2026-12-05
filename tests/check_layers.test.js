import test from 'node:test';
import assert from 'node:assert/strict';
import { checkSourceViolations, getLayerOfPath } from '../tools/check_layers.mjs';

test('S01: detects layer names correctly', () => {
  assert.equal(getLayerOfPath('js/core/bus.js'), 'core');
  assert.equal(getLayerOfPath('js/domain/srs.js'), 'domain');
  assert.equal(getLayerOfPath('js/ui/quiz.js'), 'ui');
  assert.equal(getLayerOfPath('js/main.js'), null);
});

test('S01: allows valid downward imports (domain -> core, ui -> services)', () => {
  const v1 = checkSourceViolations('js/domain/srs.js', "import { createBus } from '../core/bus.js';\n");
  const v2 = checkSourceViolations('js/ui/quiz.js', "import { save } from '../services/storage.js';\n");
  assert.deepEqual(v1, []);
  assert.deepEqual(v2, []);
});

test('S01: blocks forbidden upward imports (core -> domain, domain -> ui, data -> services)', () => {
  const v1 = checkSourceViolations('js/core/bus.js', "import { srs } from '../domain/srs.js';\n");
  const v2 = checkSourceViolations('js/domain/srs.js', "import { render } from '../ui/quiz.js';\n");
  const v3 = checkSourceViolations('js/data/loader.js', "import { audio } from '../services/audio.js';\n");
  assert.equal(v1.length, 1);
  assert.equal(v2.length, 1);
  assert.equal(v3.length, 1);
  assert.match(v1[0], /forbidden upward import/i);
});

test('S01: flags files exceeding max line limit', () => {
  const big = Array.from({ length: 305 }, () => '// line').join('\n');
  const v = checkSourceViolations('js/core/bus.js', big);
  assert.equal(v.length, 1);
  assert.match(v[0], /exceeds max 300 lines/i);
});
