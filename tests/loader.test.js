import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/core/kernel.js';
import { createContentLoader } from '../js/data/loader.js';

function createMockFetcher() {
  const calls = [];
  const db = {
    './content/content-index.json': {
      packs: [
        {
          packId: 'core',
          itemFiles: [
            { fileId: 'hsk1_p01', topic: 'maclong', path: 'content/core/items/hsk1_p01.json', hash: 'aaa111' },
            { fileId: 'food_p01', topic: 'baotuhung', path: 'content/core/items/food_p01.json', hash: 'bbb222' }
          ]
        }
      ],
      totalItems: 2
    },
    './content/audio-manifest.json': {
      vocab: {
        w_hsk1_shui: { path: 'content/core/audio/vocab/w_hsk1_shui.mp3', hash: 'ccc333' }
      },
      songs: {}
    },
    './content/core/items/hsk1_p01.json': {
      fileId: 'hsk1_p01',
      topic: 'maclong',
      items: [{ id: 'w_hsk1_shui', type: 'vocab', lv: 1, trad: '水', meaning: 'Nước' }]
    },
    './content/core/items/food_p01.json': {
      fileId: 'food_p01',
      topic: 'baotuhung',
      items: [{ id: 'w_food_baozi', type: 'vocab', lv: 1, trad: '包子', meaning: 'Bánh bao' }]
    }
  };

  async function fetchJson(url) {
    calls.push(url);
    const clean = url.split('?')[0];
    if (!db[clean]) throw new Error(`404: ${url}`);
    return db[clean];
  }

  return { fetchJson, calls };
}

test('S11: lazy-loads only requested topic with per-file hash and caches loaded files', async () => {
  const { fetchJson, calls } = createMockFetcher();
  const game = createGame();
  const loader = createContentLoader({ fetchJson });

  await loader.loadIndex(999);
  const loaded1 = await loader.loadTopics(game, ['maclong']);

  assert.deepEqual(loaded1, ['hsk1_p01']);
  assert.equal(game.registry('item').size(), 1);
  assert.equal(game.registry('item').get('w_hsk1_shui').topic, 'maclong');
  assert.ok(calls.includes('./content/core/items/hsk1_p01.json?h=aaa111'));
  assert.ok(!calls.some((u) => u.includes('food_p01')));

  // Calling again for maclong should hit cache (no extra fetch)
  const countBefore = calls.length;
  const loaded2 = await loader.loadTopics(game, ['maclong']);
  assert.deepEqual(loaded2, []);
  assert.equal(calls.length, countBefore);
});

test('S11: audio manifest lookup is O(1) and returns hashed URL or null', async () => {
  const { fetchJson } = createMockFetcher();
  const loader = createContentLoader({ fetchJson });
  await loader.loadIndex(1);

  assert.equal(loader.hasAudio('vocab', 'w_hsk1_shui'), true);
  assert.equal(loader.hasAudio('vocab', 'w_missing'), false);
  assert.equal(
    loader.getAudioUrl('vocab', 'w_hsk1_shui'),
    './content/core/audio/vocab/w_hsk1_shui.mp3?h=ccc333'
  );
  assert.equal(loader.getAudioUrl('vocab', 'w_missing'), null);
});
