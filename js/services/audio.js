// js/services/audio.js — S20: Single-Element Mobile Audio Service + Zero-404 MP3/TTS Fallback

export function createAudioService({
  getAudioUrl = () => null,
  audioElement = typeof globalThis.Audio === 'function' ? new globalThis.Audio() : null,
  speech = globalThis.speechSynthesis || null,
  Utterance = globalThis.SpeechSynthesisUtterance || null
} = {}) {
  let muted = false;
  let slowMode = false;

  function stop() {
    if (audioElement) {
      try {
        audioElement.pause();
        audioElement.currentTime = 0;
      } catch {
        // Ignore audio reset errors on restricted browsers
      }
    }
    if (speech && typeof speech.cancel === 'function') {
      try {
        speech.cancel();
      } catch {
        // Ignore speech cancel errors
      }
    }
  }

  function setMuted(flag) {
    muted = Boolean(flag);
    if (muted) stop();
  }

  function setSlowMode(flag) {
    slowMode = Boolean(flag);
  }

  function hasChineseTts() {
    if (!speech || typeof speech.getVoices !== 'function' || !Utterance) return false;
    try {
      const voices = speech.getVoices() || [];
      return voices.some((v) => /^zh[-_]/i.test(v?.lang || ''));
    } catch {
      return false;
    }
  }

  function playUrl(url) {
    if (muted) return { source: 'muted' };
    if (!url || !audioElement) return { source: 'none' };
    stop();
    try {
      audioElement.src = url;
      audioElement.playbackRate = slowMode ? 0.8 : 1.0;
      const p = audioElement.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      return { source: 'mp3', url };
    } catch {
      return { source: 'none' };
    }
  }

  function playItem(item, { lang = 'zh-TW' } = {}) {
    if (muted) return { source: 'muted' };
    if (!item) return { source: 'none' };

    const mp3Url = getAudioUrl('vocab', item.id);
    if (mp3Url && audioElement) {
      return playUrl(mp3Url);
    }

    const text = item.trad || item.simp || item.pattern || '';
    if (text && speech && Utterance && typeof speech.speak === 'function' && hasChineseTts()) {
      stop();
      try {
        const utter = new Utterance(text);
        utter.lang = lang;
        utter.rate = slowMode ? 0.72 : 0.92;
        speech.speak(utter);
        return { source: 'tts', text };
      } catch {
        return { source: 'none' };
      }
    }

    return { source: 'none' };
  }

  return {
    playItem,
    playUrl,
    stop,
    setMuted,
    setSlowMode,
    isMuted: () => muted,
    isSlowMode: () => slowMode,
    hasChineseTts
  };
}
