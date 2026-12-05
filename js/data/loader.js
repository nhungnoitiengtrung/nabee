// js/data/loader.js — S11: Content Index Loader, Topic Lazy-Loader & Audio Manifest O(1) Lookup

export function createContentLoader({ fetchJson, baseUrl = '.' } = {}) {
  if (typeof fetchJson !== 'function') {
    throw new TypeError('createContentLoader requires a fetchJson(url) function');
  }

  const cleanBase = baseUrl.replace(/\/+$/, '');
  const loadedFiles = new Set();
  let contentIndex = null;
  let audioManifest = { vocab: {}, songs: {} };

  function joinUrl(relPath, query) {
    const cleanPath = relPath.replace(/^\/+/, '');
    return query ? `${cleanBase}/${cleanPath}?${query}` : `${cleanBase}/${cleanPath}`;
  }

  async function loadIndex(bustToken = Date.now()) {
    const [idx, audio] = await Promise.all([
      fetchJson(joinUrl('content/content-index.json', `t=${bustToken}`)),
      fetchJson(joinUrl('content/audio-manifest.json', `t=${bustToken}`)).catch(() => ({
        vocab: {},
        songs: {}
      }))
    ]);
    contentIndex = idx;
    audioManifest = {
      vocab: audio?.vocab || {},
      songs: audio?.songs || {}
    };
    return { contentIndex, audioManifest };
  }

  async function loadTopics(game, topics) {
    if (!contentIndex) {
      throw new Error('Content index not loaded yet. Call loadIndex() first.');
    }
    const topicSet = topics ? new Set(topics) : null;
    const itemBucket = game.registry('item');
    const newlyLoaded = [];

    for (const pack of contentIndex.packs || []) {
      for (const entry of pack.itemFiles || []) {
        if (topicSet && !topicSet.has(entry.topic)) continue;
        if (loadedFiles.has(entry.path)) continue;

        const data = await fetchJson(joinUrl(entry.path, `h=${entry.hash}`));
        for (const rawItem of data.items || []) {
          itemBucket.register(rawItem.id, {
            ...rawItem,
            topic: data.topic,
            packId: pack.packId,
            fileId: data.fileId
          });
        }
        loadedFiles.add(entry.path);
        newlyLoaded.push(entry.fileId);
        game.bus.emit('content:file_loaded', {
          packId: pack.packId,
          fileId: entry.fileId,
          topic: data.topic,
          count: (data.items || []).length
        });
      }
    }
    return newlyLoaded;
  }

  async function loadAll(game) {
    return loadTopics(game, null);
  }

  function hasAudio(kind, id) {
    return Boolean(audioManifest[kind]?.[id]);
  }

  function getAudioUrl(kind, id) {
    const entry = audioManifest[kind]?.[id];
    if (!entry) return null;
    return joinUrl(entry.path, `h=${entry.hash}`);
  }

  return {
    loadIndex,
    loadTopics,
    loadAll,
    hasAudio,
    getAudioUrl,
    getIndex: () => contentIndex
  };
}
