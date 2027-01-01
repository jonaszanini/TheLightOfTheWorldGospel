/**
 * Synthesized, calm Web Audio API soundscape for "Follow the Star"
 * (Matthew 2:1-12, Psalm 119:105, Luke 2:11 — NIrV).
 * Zero external requests, CDNs, or third-party assets.
 */

import { getSpeechLocale, normalizeLocale, pickSpeechVoice } from '../../shared/i18n.js';

const MUTE_STORAGE_KEY = 'lotw_follow_star_muted';
const MUSIC_MUTE_STORAGE_KEY = 'lotw_follow_star_music_muted';
const SFX_MUTE_STORAGE_KEY = 'lotw_follow_star_sfx_muted';

// Warm D-major pentatonic harp scale (joyful, peaceful desert night chime).
const DESERT_PENTATONIC = [
  587.33, // D5
  659.25, // E5
  739.99, // F#5
  880.0, // A5
  987.77, // B5
  1174.66, // D6
  1318.51, // E6
  1479.98, // F#6
];

// Royal 3-note plucked fanfare voicings for Gold, Frankincense, and Myrrh.
const GIFT_FANFARES = [
  [587.33, 739.99, 880.0], // D5 - F#5 - A5
  [659.25, 880.0, 987.77], // E5 - A5 - B5
  [880.0, 1174.66, 1479.98], // A5 - D6 - F#6
];

function readStoredFlag(key, fallback = false) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return raw === 'true';
  } catch {
    return fallback;
  }
}

function writeStoredFlag(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(key, value ? 'true' : 'false');
  } catch {
    // Ignore storage quota or privacy mode errors safely.
  }
}

function readStoredMute() {
  return readStoredFlag(MUTE_STORAGE_KEY, false);
}

function writeStoredMute(muted) {
  writeStoredFlag(MUTE_STORAGE_KEY, muted);
}

export class FollowTheStarAudio {
  constructor(options = {}) {
    const legacyMuted = readStoredMute();
    this._musicMuted = readStoredFlag(MUSIC_MUTE_STORAGE_KEY, legacyMuted);
    this._sfxMuted = readStoredFlag(SFX_MUTE_STORAGE_KEY, legacyMuted);
    this._muted = this._sfxMuted;
    this._ctx = null;
    this._soundOverrides = { ...(options.soundOverrides || {}) };
    this._narrationAudio = null;
    this._narrationUrl = options.narrationUrl || '/assets/games/follow-the-star/intro.mp3';
    this._bgmTracks = {
      1: '/assets/games/follow-the-star/bgm-1.mp3',
      2: '/assets/games/follow-the-star/bgm-2.mp3',
      3: '/assets/games/follow-the-star/bgm-3.mp3',
      4: '/assets/games/follow-the-star/bgm-4.mp3',
      ...(options.bgmTracks || {}),
    };
    this._bgmAudio = null;
    this._bgmSceneryId = null;
    this._bgmWanted = false;
    this._bgmPaused = false;
    this._bgmVolume = 0.11;
    this._bgmBufferCache = new Map();
    this._bgmSource = null;
    this._bgmGain = null;
    this._bgmOffset = 0;
    this._bgmStartedAt = 0;
    this._bgmRequestId = 0;
    this._destroyed = false;
    this._lastStepAt = 0;
    this._stepToggle = 0;
    this._locale = normalizeLocale(options.locale);
    this._t = typeof options.t === 'function' ? options.t : null;
  }

  setLocale(locale, t = null) {
    this._locale = normalizeLocale(locale);
    if (typeof t === 'function') {
      this._t = t;
    }
  }

  _getAudioContextConstructor() {
    if (typeof window === 'undefined') {
      return null;
    }
    return window.AudioContext || window.webkitAudioContext || null;
  }

  _ensureContext() {
    if (this._destroyed) {
      return null;
    }
    if (!this._ctx) {
      const AudioCtx = this._getAudioContextConstructor();
      if (!AudioCtx) {
        return null;
      }
      try {
        this._ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this._ctx && this._ctx.state === 'suspended') {
      this._ctx.resume().catch(() => {});
    }
    return this._ctx;
  }

  _tryPlayOverride(key) {
    const url = this._soundOverrides[key];
    if (!url || typeof Audio === 'undefined') {
      return false;
    }
    try {
      const audio = new Audio(url);
      audio.volume = 0.55;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  _cancelSpeech() {
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore synthesis cancellation errors.
    }
  }

  _playSoftNoiseBurst(ctx, { duration, startFreq, endFreq, peakGain, q = 0.9 }) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(startFreq, now);
    if (endFreq && endFreq !== startFreq) {
      filter.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    filter.Q.setValueAtTime(q, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(peakGain, now + Math.min(0.015, duration * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(env);
    env.connect(ctx.destination);

    source.start(now);
    source.stop(now + duration + 0.01);
  }

  _playHarpPluck(ctx, freq, delay, peakGain, duration) {
    const t0 = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, t0);
    overtoneGain.gain.setValueAtTime(0.18, t0);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, t0);
    filter.frequency.exponentialRampToValueAtTime(1100, t0 + duration);

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(peakGain, t0 + 0.016);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(ctx.destination);

    osc.start(t0);
    overtone.start(t0);
    osc.stop(t0 + duration + 0.04);
    overtone.stop(t0 + duration + 0.04);
  }

  _playWarmHarpArpeggio() {
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const notes = [587.33, 739.99, 880.0, 1174.66]; // D5, F#5, A5, D6
      notes.forEach((freq, idx) => {
        this._playHarpPluck(ctx, freq, idx * 0.09, 0.075, 0.65);
      });
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  unlock() {
    this._ensureContext();
  }

  isMuted() {
    return this._musicMuted && this._sfxMuted;
  }

  isMusicMuted() {
    return this._musicMuted;
  }

  isSfxMuted() {
    return this._sfxMuted;
  }

  stopNarration() {
    if (this._narrationAudio) {
      try {
        this._narrationAudio.pause();
        this._narrationAudio.currentTime = 0;
      } catch {
        // Ignore media stop errors.
      }
      this._narrationAudio = null;
    }
    this._cancelSpeech();
  }

  /**
   * Plays the recorded welcome story narration (intro.mp3) in English,
   * or speaks the localized intro narration via Web Speech API in pt-BR / es
   * with a gentle calm harp chime fallback when no matching voice is available.
   */
  playStoryNarration(fallbackText) {
    if (this._muted || this._destroyed) {
      return;
    }

    this.stopNarration();
    this._bgmRequestId += 1;
    this._stopBgmSource(true);

    if (this._locale !== 'en') {
      const translatedIntro = this._t ? this._t('adventures.follow_the_star.audio.intro_narration') : '';
      const introText =
        translatedIntro && translatedIntro !== 'adventures.follow_the_star.audio.intro_narration'
          ? translatedIntro
          : fallbackText;
      this.playGuideNarration(introText);
      return;
    }

    if (this._narrationUrl && typeof Audio !== 'undefined') {
      try {
        const narration = new Audio(this._narrationUrl);
        narration.volume = 0.9;
        this._narrationAudio = narration;

        const clearIfCurrent = () => {
          if (this._narrationAudio === narration) {
            try {
              narration.currentTime = 0;
            } catch {
              // Ignore reset errors.
            }
            this._narrationAudio = null;
          }
        };

        narration.addEventListener('ended', clearIfCurrent, { once: true });

        const playPromise = narration.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            if (this._narrationAudio === narration) {
              this._narrationAudio = null;
            }
            if (!this._muted && !this._destroyed) {
              this.playGuideNarration(fallbackText);
            }
          });
        }
        return;
      } catch {
        this._narrationAudio = null;
      }
    }

    this.playGuideNarration(fallbackText);
  }

  _detectBgmLoopBounds(buffer) {
    const sampleRate = buffer.sampleRate;
    const length = buffer.length;
    const channels = buffer.numberOfChannels;
    const threshold = 0.005;
    let startSample = 0;
    let endSample = length - 1;

    for (let i = 0; i < length; i += 1) {
      let loud = false;
      for (let c = 0; c < channels; c += 1) {
        if (Math.abs(buffer.getChannelData(c)[i]) > threshold) {
          loud = true;
          break;
        }
      }
      if (loud) {
        startSample = i;
        break;
      }
    }

    for (let i = length - 1; i > startSample; i -= 1) {
      let loud = false;
      for (let c = 0; c < channels; c += 1) {
        if (Math.abs(buffer.getChannelData(c)[i]) > threshold) {
          loud = true;
          break;
        }
      }
      if (loud) {
        endSample = i;
        break;
      }
    }

    const loopStart = startSample / sampleRate;
    const loopEnd = Math.max(loopStart + 0.5, (endSample + 1) / sampleRate);
    return { loopStart, loopEnd: Math.min(buffer.duration, loopEnd) };
  }

  _stopBgmSource(recordOffset = false) {
    if (recordOffset && this._bgmSource && this._ctx) {
      const entry = this._bgmBufferCache.get(this._bgmTracks[this._bgmSceneryId]);
      if (entry) {
        const span = Math.max(0.1, entry.loopEnd - entry.loopStart);
        const elapsed = Math.max(0, this._ctx.currentTime - this._bgmStartedAt);
        const rawOffset = this._bgmOffset + elapsed;
        this._bgmOffset = entry.loopStart + ((rawOffset - entry.loopStart) % span + span) % span;
      }
    }
    if (this._bgmSource) {
      try {
        this._bgmSource.stop();
        this._bgmSource.disconnect();
      } catch {
        // Ignore already-stopped source errors.
      }
      this._bgmSource = null;
    }
    if (this._bgmGain) {
      try {
        this._bgmGain.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
      this._bgmGain = null;
    }
  }

  async _playBgmGapless(url, sceneryId, requestId) {
    const ctx = this._ensureContext();
    if (!ctx || typeof fetch !== 'function') {
      return;
    }
    try {
      let entry = this._bgmBufferCache.get(url);
      if (!entry) {
        const response = await fetch(url);
        if (!response.ok) {
          return;
        }
        const arrayBuffer = await response.arrayBuffer();
        const buffer = await ctx.decodeAudioData(arrayBuffer);
        const { loopStart, loopEnd } = this._detectBgmLoopBounds(buffer);
        entry = { buffer, loopStart, loopEnd };
        this._bgmBufferCache.set(url, entry);
      }

      if (
        this._destroyed ||
        !this._bgmWanted ||
        this._bgmPaused ||
        this._musicMuted ||
        this._bgmSceneryId !== sceneryId ||
        this._bgmRequestId !== requestId
      ) {
        return;
      }

      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }

      this._stopBgmSource(false);

      const source = ctx.createBufferSource();
      source.buffer = entry.buffer;
      source.loop = true;
      source.loopStart = entry.loopStart;
      source.loopEnd = entry.loopEnd;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(this._bgmVolume, ctx.currentTime);

      source.connect(gain);
      gain.connect(ctx.destination);

      const span = Math.max(0.1, entry.loopEnd - entry.loopStart);
      const startOffset =
        this._bgmOffset >= entry.loopStart && this._bgmOffset < entry.loopEnd
          ? this._bgmOffset
          : entry.loopStart;

      this._bgmOffset = startOffset;
      this._bgmStartedAt = ctx.currentTime;
      this._bgmSource = source;
      this._bgmGain = gain;
      source.start(0, startOffset);
      if (span < 0.1) {
        source.loop = false;
      }
    } catch {
      // Ignore fetch/decode errors gracefully.
    }
  }

  startBackgroundMusic(sceneryId = 1) {
    if (this._destroyed) {
      return;
    }
    const id = Math.max(1, Math.min(4, Math.floor(Number(sceneryId) || 1)));
    const nextUrl = this._bgmTracks[id];
    if (!nextUrl) {
      return;
    }
    this._bgmWanted = true;
    this._bgmPaused = false;

    if (this._bgmSceneryId !== id) {
      this._stopBgmSource(false);
      this._bgmOffset = 0;
      this._bgmSceneryId = id;
    } else if (this._bgmSource && !this._musicMuted) {
      return;
    }

    if (this._musicMuted) {
      return;
    }

    const requestId = ++this._bgmRequestId;
    this._playBgmGapless(nextUrl, id, requestId);
  }

  pauseBackgroundMusic() {
    this._bgmPaused = true;
    this._bgmRequestId += 1;
    this._stopBgmSource(true);
  }

  resumeBackgroundMusic() {
    this._bgmPaused = false;
    if (!this._bgmWanted || this._musicMuted || this._destroyed || !this._bgmSceneryId) {
      return;
    }
    const url = this._bgmTracks[this._bgmSceneryId];
    if (!url || this._bgmSource) {
      return;
    }
    const requestId = ++this._bgmRequestId;
    this._playBgmGapless(url, this._bgmSceneryId, requestId);
  }

  stopBackgroundMusic() {
    this._bgmWanted = false;
    this._bgmPaused = false;
    this._bgmRequestId += 1;
    this._stopBgmSource(false);
    this._bgmOffset = 0;
    this._bgmSceneryId = null;
  }

  setMusicMuted(muted) {
    this._musicMuted = Boolean(muted);
    writeStoredFlag(MUSIC_MUTE_STORAGE_KEY, this._musicMuted);
    writeStoredMute(this._musicMuted && this._sfxMuted);
    if (this._musicMuted) {
      this._bgmRequestId += 1;
      this._stopBgmSource(true);
    } else if (this._bgmWanted && !this._bgmPaused && !this._destroyed) {
      this.resumeBackgroundMusic();
    }
    return this._musicMuted;
  }

  toggleMusicMute() {
    return this.setMusicMuted(!this._musicMuted);
  }

  setSfxMuted(muted) {
    this._sfxMuted = Boolean(muted);
    this._muted = this._sfxMuted;
    writeStoredFlag(SFX_MUTE_STORAGE_KEY, this._sfxMuted);
    writeStoredMute(this._musicMuted && this._sfxMuted);
    if (this._sfxMuted) {
      this.stopNarration();
    }
    return this._sfxMuted;
  }

  toggleSfxMute() {
    return this.setSfxMuted(!this._sfxMuted);
  }

  setMuted(muted) {
    const next = Boolean(muted);
    this.setMusicMuted(next);
    this.setSfxMuted(next);
    return this.isMuted();
  }

  toggleMute() {
    return this.setMuted(!this._muted);
  }

  /**
   * Soft muted hoof/sand tap while trotting across dunes and stone paths.
   */
  playStep() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('step')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    const now = ctx.currentTime;
    if (now - this._lastStepAt < 0.09) {
      return;
    }
    this._lastStepAt = now;
    this._stepToggle = 1 - this._stepToggle;

    try {
      this._playSoftNoiseBurst(ctx, {
        duration: 0.055,
        startFreq: this._stepToggle === 0 ? 480 : 420,
        endFreq: 190,
        peakGain: 0.026,
        q: 0.8,
      });

      const tap = ctx.createOscillator();
      const tapEnv = ctx.createGain();
      tap.type = 'sine';
      const base = this._stepToggle === 0 ? 118 : 104;
      tap.frequency.setValueAtTime(base, now);
      tap.frequency.exponentialRampToValueAtTime(68, now + 0.045);

      tapEnv.gain.setValueAtTime(0.0001, now);
      tapEnv.gain.exponentialRampToValueAtTime(0.022, now + 0.008);
      tapEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

      tap.connect(tapEnv);
      tapEnv.connect(ctx.destination);
      tap.start(now);
      tap.stop(now + 0.06);
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  /**
   * Playful gentle upward camel hop.
   */
  playJump() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('jump')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(415, now + 0.14);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now);
      filter.frequency.exponentialRampToValueAtTime(1800, now + 0.14);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.075, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

      osc.connect(filter);
      filter.connect(env);
      env.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.21);
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  /**
   * Soft sandy cushion thud on landing.
   */
  playLand() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('land')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const now = ctx.currentTime;
      this._playSoftNoiseBurst(ctx, {
        duration: 0.09,
        startFreq: 380,
        endFreq: 130,
        peakGain: 0.036,
        q: 0.7,
      });

      const thud = ctx.createOscillator();
      const env = ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(132, now);
      thud.frequency.exponentialRampToValueAtTime(64, now + 0.095);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.055, now + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      thud.connect(env);
      env.connect(ctx.destination);
      thud.start(now);
      thud.stop(now + 0.12);
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  /**
   * Cute, gentle soft wooden boop — never harsh or scary.
   */
  playBump() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('bump')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(265, now);
      osc.frequency.exponentialRampToValueAtTime(188, now + 0.13);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(760, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.072, now + 0.014);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      osc.connect(filter);
      filter.connect(env);
      env.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  /**
   * Warm ascending desert pentatonic harp chime for collectible star sparkles.
   */
  playSparkle(comboIndex = 0) {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('sparkle')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const safeIndex = Math.max(0, Math.floor(Number(comboIndex) || 0));
      const freq = DESERT_PENTATONIC[safeIndex % DESERT_PENTATONIC.length];
      this._playHarpPluck(ctx, freq, 0, 0.095, 0.54);
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  /**
   * Warm royal 3-note plucked fanfare when collecting Gold, Frankincense, or Myrrh.
   */
  playGift(giftIndex = 0) {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('gift')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const safeIndex = Math.max(0, Math.floor(Number(giftIndex) || 0));
      const chord = GIFT_FANFARES[safeIndex % GIFT_FANFARES.length];
      chord.forEach((freq, idx) => {
        this._playHarpPluck(ctx, freq, idx * 0.085, 0.092, 0.72 + idx * 0.12);
      });
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  /**
   * Peaceful uplifting golden chord progression when arriving at the stage landmark.
   */
  playStageComplete() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('stageComplete')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const now = ctx.currentTime;
      // Soft golden D major triad pad: D4 + F#4 + A4
      const padFreqs = [293.66, 369.99, 440.0];
      padFreqs.forEach((freq) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const env = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1020, now);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.042, now + 0.34);
        env.gain.exponentialRampToValueAtTime(0.028, now + 1.85);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 2.75);

        osc.connect(filter);
        filter.connect(env);
        env.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.8);
      });

      // Gentle uplifting harp progression: D5 -> F#5 -> A5 -> B5 -> D6
      const melody = [
        { freq: 587.33, delay: 0.0, gain: 0.09, duration: 0.62 },
        { freq: 739.99, delay: 0.16, gain: 0.092, duration: 0.66 },
        { freq: 880.0, delay: 0.32, gain: 0.098, duration: 0.7 },
        { freq: 987.77, delay: 0.48, gain: 0.1, duration: 0.76 },
        { freq: 1174.66, delay: 0.68, gain: 0.11, duration: 1.38 },
      ];
      melody.forEach(({ freq, delay, gain, duration }) => {
        this._playHarpPluck(ctx, freq, delay, gain, duration);
      });
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  /**
   * Gentle descending 2-note drop when brushing a prickly cactus and losing a star.
   */
  playStarLoss() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('starLoss')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const now = ctx.currentTime;
      const notes = [
        { freq: 440.0, start: 0.0, duration: 0.22, gain: 0.082 }, // A4
        { freq: 329.63, start: 0.11, duration: 0.34, gain: 0.072 }, // E4
      ];
      notes.forEach(({ freq, start, duration, gain }) => {
        const t0 = now + start;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.94, t0 + duration);
        env.gain.setValueAtTime(0.0001, t0);
        env.gain.exponentialRampToValueAtTime(gain, t0 + 0.018);
        env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
        osc.connect(env);
        env.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + duration + 0.03);
      });
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  /**
   * Warm guide narration via Web Speech API (rate 0.85), falling back softly
   * to a peaceful harp arpeggio if speech synthesis is unavailable.
   */
  playGuideNarration(text) {
    if (this._muted || this._destroyed) {
      return;
    }

    this.stopNarration();

    const cleanText = typeof text === 'string' ? text.trim() : '';
    if (
      !cleanText ||
      typeof window === 'undefined' ||
      !window.speechSynthesis ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      this._playWarmHarpArpeggio();
      return;
    }

    const calmVoice = pickSpeechVoice(this._locale);
    if (this._locale !== 'en' && !calmVoice) {
      this._playWarmHarpArpeggio();
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = getSpeechLocale(this._locale);
      utterance.rate = 0.85;
      utterance.pitch = 1.02;
      utterance.volume = 0.85;

      if (calmVoice) {
        utterance.voice = calmVoice;
      }

      utterance.onerror = () => {
        if (!this._muted && !this._destroyed) {
          this._playWarmHarpArpeggio();
        }
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      this._playWarmHarpArpeggio();
    }
  }

  destroy() {
    this._destroyed = true;
    this.stopNarration();
    this.stopBackgroundMusic();
    if (this._ctx) {
      try {
        if (this._ctx.state !== 'closed' && typeof this._ctx.close === 'function') {
          this._ctx.close().catch(() => {});
        }
      } catch {
        // Ignore teardown errors.
      }
      this._ctx = null;
    }
  }
}

export function createStarAudio(options = {}) {
  return new FollowTheStarAudio(options);
}
