import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudioService } from '../js/services/audio.js';

function createMockAudioEl() {
  return {
    src: '',
    playbackRate: 1,
    currentTime: 0,
    paused: true,
    playCalls: 0,
    pauseCalls: 0,
    play() { this.paused = false; this.playCalls += 1; return Promise.resolve(); },
    pause() { this.paused = true; this.pauseCalls += 1; }
  };
}

test('S20: reuses single HTMLAudioElement for MP3 playback and applies 0.8x slow mode', () => {
  const el = createMockAudioEl();
  const svc = createAudioService({
    audioElement: el,
    getAudioUrl: (_kind, id) => (id === 'w1' ? './content/core/audio/vocab/w1.mp3?h=abc' : null)
  });

  svc.setSlowMode(true);
  const res = svc.playItem({ id: 'w1', trad: '水' });
  assert.equal(res.source, 'mp3');
  assert.equal(el.src, './content/core/audio/vocab/w1.mp3?h=abc');
  assert.equal(el.playbackRate, 0.8);
  assert.equal(el.playCalls, 1);

  svc.setMuted(true);
  assert.equal(el.paused, true);
  assert.equal(svc.playItem({ id: 'w1', trad: '水' }).source, 'muted');
});

test('S20: falls back to TTS when MP3 missing and Chinese voice exists', () => {
  const spoken = [];
  class MockUtterance { constructor(text) { this.text = text; } }
  const svc = createAudioService({
    audioElement: createMockAudioEl(),
    getAudioUrl: () => null,
    speech: {
      getVoices: () => [{ lang: 'zh-TW' }],
      cancel: () => {},
      speak: (u) => spoken.push(u)
    },
    Utterance: MockUtterance
  });

  assert.equal(svc.hasChineseTts(), true);
  const res = svc.playItem({ id: 'w2', trad: '火' });
  assert.equal(res.source, 'tts');
  assert.equal(spoken[0].text, '火');
});

test('S20: reports source=none cleanly when both MP3 and Chinese TTS are unavailable', () => {
  const svc = createAudioService({
    audioElement: createMockAudioEl(),
    getAudioUrl: () => null,
    speech: { getVoices: () => [{ lang: 'en-US' }], cancel: () => {}, speak: () => {} },
    Utterance: class {}
  });
  assert.equal(svc.hasChineseTts(), false);
  assert.equal(svc.playItem({ id: 'w3', trad: '山' }).source, 'none');
});
