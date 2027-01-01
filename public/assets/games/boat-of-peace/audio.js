/**
 * Synthesized, calm Web Audio API soundscape for "The Boat of Peace".
 * Zero external requests required; optional local MP3 overrides supported.
 */

import { getSpeechLocale, normalizeLocale, pickSpeechVoice } from '../../shared/i18n.js';

const MUTE_STORAGE_KEY = 'lotw_boat_peace_muted';
const MUSIC_MUTE_STORAGE_KEY = 'lotw_boat_peace_music_muted';
const SFX_MUTE_STORAGE_KEY = 'lotw_boat_peace_sfx_muted';

const PENTATONIC_STARS = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0, // A5
  1046.5, // C6
  1174.66, // D6
  1318.51, // E6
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

export class BoatOfPeaceAudio {
  constructor(options = {}) {
    const legacyMuted = readStoredMute();
    this._musicMuted = readStoredFlag(MUSIC_MUTE_STORAGE_KEY, legacyMuted);
    this._sfxMuted = readStoredFlag(SFX_MUTE_STORAGE_KEY, legacyMuted);
    this._muted = this._sfxMuted;
    this._ctx = null;
    this._soundOverrides = { ...(options.soundOverrides || {}) };
    this._narrationAudio = null;
    this._narrationUrl = options.narrationUrl || '/assets/games/boat-of-peace/intro.mp3';
    this._locale = normalizeLocale(options.locale);
    this._t = typeof options.t === 'function' ? options.t : null;
    this._destroyed = false;
    this._ambience = null;
    this._ambienceWanted = false;
    this._bgmTracks = {
      1: options.bgmTracks?.[1] || '/assets/games/boat-of-peace/bgm-1.mp3',
      2: options.bgmTracks?.[2] || '/assets/games/boat-of-peace/bgm-2.mp3',
      3: options.bgmTracks?.[3] || '/assets/games/boat-of-peace/bgm-3.mp3',
      4: options.bgmTracks?.[4] || '/assets/games/boat-of-peace/bgm-4.mp3',
    };
    this._bgmAudio = null;
    this._bgmChapterId = null;
    this._bgmWanted = false;
    this._bgmPaused = false;
    this._bgmVolume = 0.11;
    this._bgmBufferCache = new Map();
    this._bgmSource = null;
    this._bgmGain = null;
    this._bgmOffset = 0;
    this._bgmStartedAt = 0;
    this._bgmRequestId = 0;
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
      audio.volume = 0.6;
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

  _createSoftOceanNoiseBuffer(ctx, durationSeconds) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSeconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Warm brown-ish noise smoothed so ocean waves feel cozy, never hissy.
    let lastOut = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 2.8;
    }
    // Gentle cross-fade at the loop seam to prevent clicks.
    const fadeSamples = Math.min(Math.floor(ctx.sampleRate * 0.25), Math.floor(length / 4));
    for (let i = 0; i < fadeSamples; i += 1) {
      const ratio = i / fadeSamples;
      const startSample = data[i];
      const endSample = data[length - fadeSamples + i];
      data[length - fadeSamples + i] = endSample * (1 - ratio) + startSample * ratio;
    }
    return buffer;
  }

  _teardownAmbienceNodes(immediate = false) {
    if (!this._ambience) {
      return;
    }
    const { source, lfo, gainNode, filter, lfoGain } = this._ambience;
    this._ambience = null;

    const cleanup = () => {
      try {
        source.stop();
      } catch {
        // Ignore already-stopped source errors.
      }
      try {
        lfo.stop();
      } catch {
        // Ignore already-stopped LFO errors.
      }
      try {
        source.disconnect();
        filter.disconnect();
        gainNode.disconnect();
        lfo.disconnect();
        lfoGain.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
    };

    if (immediate || !this._ctx) {
      cleanup();
      return;
    }

    try {
      const now = this._ctx.currentTime;
      gainNode.gain.cancelScheduledValues(now);
      gainNode.gain.setValueAtTime(Math.max(0.0001, gainNode.gain.value), now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      setTimeout(cleanup, 320);
    } catch {
      cleanup();
    }
  }

  unlock() {
    const ctx = this._ensureContext();
    if (ctx && this._ambienceWanted && !this._muted && !this._ambience) {
      this._beginAmbienceNodes(ctx);
    }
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
      const entry = this._bgmBufferCache.get(this._bgmTracks[this._bgmChapterId]);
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

  async _playBgmGapless(url, chapterId, requestId) {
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
        this._bgmChapterId !== chapterId ||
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

  startBackgroundMusic(chapterId = 1) {
    const id = [1, 2, 3, 4].includes(Number(chapterId)) ? Number(chapterId) : 1;
    const url = this._bgmTracks[id];
    if (!url || this._destroyed) {
      return;
    }
    this._bgmWanted = true;
    this._bgmPaused = false;

    if (this._bgmChapterId !== id) {
      this._stopBgmSource(false);
      this._bgmOffset = 0;
      this._bgmChapterId = id;
    } else if (this._bgmSource && !this._musicMuted) {
      return;
    }

    if (this._musicMuted) {
      return;
    }

    const requestId = ++this._bgmRequestId;
    this._playBgmGapless(url, id, requestId);
  }

  pauseBackgroundMusic() {
    this._bgmPaused = true;
    this._bgmRequestId += 1;
    this._stopBgmSource(true);
  }

  resumeBackgroundMusic() {
    this._bgmPaused = false;
    if (!this._bgmWanted || this._musicMuted || this._destroyed || !this._bgmChapterId) {
      return;
    }
    const url = this._bgmTracks[this._bgmChapterId];
    if (!url || this._bgmSource) {
      return;
    }
    const requestId = ++this._bgmRequestId;
    this._playBgmGapless(url, this._bgmChapterId, requestId);
  }

  stopBackgroundMusic() {
    this._bgmWanted = false;
    this._bgmPaused = false;
    this._bgmRequestId += 1;
    this._stopBgmSource(false);
    this._bgmOffset = 0;
    this._bgmChapterId = null;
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
      this._teardownAmbienceNodes(false);
    } else if (this._ambienceWanted && !this._destroyed) {
      this.startOceanAmbience();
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

  _beginAmbienceNodes(ctx) {
    if (this._ambience || this._muted || this._destroyed) {
      return;
    }
    try {
      const now = ctx.currentTime;
      const buffer = this._createSoftOceanNoiseBuffer(ctx, 6.0);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(290, now);
      filter.Q.setValueAtTime(0.7, now);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.14, now);

      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(115, now);

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.exponentialRampToValueAtTime(0.025, now + 0.9);

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      source.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      source.start(now);
      lfo.start(now);

      this._ambience = { source, lfo, gainNode, filter, lfoGain };
    } catch {
      this._ambience = null;
    }
  }

  startOceanAmbience() {
    if (this._destroyed) {
      return;
    }
    this._ambienceWanted = true;
    if (this._muted) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    this._beginAmbienceNodes(ctx);
  }

  stopOceanAmbience() {
    this._ambienceWanted = false;
    this._teardownAmbienceNodes(false);
  }

  playGentleSplash() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('gentleSplash')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const now = ctx.currentTime;

      // Soft warm low-pass water swish.
      const length = Math.max(1, Math.floor(ctx.sampleRate * 0.36));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(160, now + 0.34);
      filter.Q.setValueAtTime(0.8, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.09, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      noise.connect(filter);
      filter.connect(env);
      env.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.36);

      // Cozy muted water plop underneath.
      const plop = ctx.createOscillator();
      const plopEnv = ctx.createGain();
      plop.type = 'sine';
      plop.frequency.setValueAtTime(220, now);
      plop.frequency.exponentialRampToValueAtTime(115, now + 0.18);
      plopEnv.gain.setValueAtTime(0.0001, now);
      plopEnv.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
      plopEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      plop.connect(plopEnv);
      plopEnv.connect(ctx.destination);
      plop.start(now);
      plop.stop(now + 0.24);
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  playStarChime(comboIndex = 0) {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('starChime')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const now = ctx.currentTime;
      const safeIndex = Math.max(0, Math.floor(Number(comboIndex) || 0));
      const freq = PENTATONIC_STARS[safeIndex % PENTATONIC_STARS.length];

      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const env = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, now);

      const harmonicGain = ctx.createGain();
      harmonicGain.gain.setValueAtTime(0.18, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2600, now);
      filter.frequency.exponentialRampToValueAtTime(1200, now + 0.45);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.11, now + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

      osc.connect(filter);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(filter);
      filter.connect(env);
      env.connect(ctx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 0.55);
      harmonic.stop(now + 0.55);
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  playPeaceWave() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('peaceWave')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const now = ctx.currentTime;
      // Warm golden chord: C4 + G4 + C5 + E5
      const notes = [
        { freq: 261.63, delay: 0.0, peak: 0.055, duration: 1.55 },
        { freq: 392.0, delay: 0.04, peak: 0.05, duration: 1.5 },
        { freq: 523.25, delay: 0.08, peak: 0.048, duration: 1.45 },
        { freq: 659.25, delay: 0.13, peak: 0.042, duration: 1.4 },
      ];

      notes.forEach(({ freq, delay, peak, duration }) => {
        const t0 = now + delay;
        const osc = ctx.createOscillator();
        const shimmer = ctx.createOscillator();
        const shimmerGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const env = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);

        shimmer.type = 'triangle';
        shimmer.frequency.setValueAtTime(freq * 1.003, t0);
        shimmerGain.gain.setValueAtTime(0.28, t0);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, t0);
        filter.frequency.exponentialRampToValueAtTime(1650, t0 + 0.35);
        filter.frequency.exponentialRampToValueAtTime(700, t0 + duration);

        env.gain.setValueAtTime(0.0001, t0);
        env.gain.exponentialRampToValueAtTime(peak, t0 + 0.22);
        env.gain.exponentialRampToValueAtTime(peak * 0.6, t0 + 0.65);
        env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

        osc.connect(filter);
        shimmer.connect(shimmerGain);
        shimmerGain.connect(filter);
        filter.connect(env);
        env.connect(ctx.destination);

        osc.start(t0);
        shimmer.start(t0);
        osc.stop(t0 + duration + 0.04);
        shimmer.stop(t0 + duration + 0.04);
      });
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  playCalmTransform() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('calmTransform')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const now = ctx.currentTime;
      // Delicate sparkling water chime: G5 + B5 + D6
      const notes = [
        { freq: 783.99, delay: 0.0, peak: 0.075, duration: 0.45 },
        { freq: 987.77, delay: 0.06, peak: 0.07, duration: 0.48 },
        { freq: 1174.66, delay: 0.12, peak: 0.065, duration: 0.58 },
      ];

      notes.forEach(({ freq, delay, peak, duration }) => {
        const t0 = now + delay;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2800, t0);

        env.gain.setValueAtTime(0.0001, t0);
        env.gain.exponentialRampToValueAtTime(peak, t0 + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

        osc.connect(filter);
        filter.connect(env);
        env.connect(ctx.destination);

        osc.start(t0);
        osc.stop(t0 + duration + 0.03);
      });
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  playHarborArrival() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('harborArrival')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const now = ctx.currentTime;
      // Soft warm major triad pad: C4 + E4 + G4
      const padFreqs = [261.63, 329.63, 392.0];
      padFreqs.forEach((freq) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1050, now);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.042, now + 0.35);
        env.gain.exponentialRampToValueAtTime(0.03, now + 1.85);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

        osc.connect(filter);
        filter.connect(env);
        env.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 2.85);
      });

      // Joyful 5 ascending peaceful melody notes: C5, E5, G5, B5, C6
      const melody = [
        { freq: 523.25, start: 0.0, duration: 0.58, gain: 0.1 },
        { freq: 659.25, start: 0.16, duration: 0.62, gain: 0.1 },
        { freq: 783.99, start: 0.32, duration: 0.66, gain: 0.11 },
        { freq: 987.77, start: 0.48, duration: 0.72, gain: 0.11 },
        { freq: 1046.5, start: 0.68, duration: 1.35, gain: 0.12 },
      ];

      melody.forEach(({ freq, start, duration, gain }) => {
        const t0 = now + start;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);

        env.gain.setValueAtTime(0.0001, t0);
        env.gain.exponentialRampToValueAtTime(gain, t0 + 0.03);
        env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

        osc.connect(env);
        env.connect(ctx.destination);

        osc.start(t0);
        osc.stop(t0 + duration + 0.04);
      });
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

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
      // Soft descending 2-note warm marimba/harp drop (G4 -> D4)
      const notes = [
        { freq: 392.0, start: 0.0, duration: 0.24, gain: 0.08 },
        { freq: 293.66, start: 0.12, duration: 0.34, gain: 0.07 },
      ];
      notes.forEach(({ freq, start, duration, gain }) => {
        const t0 = now + start;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.94, t0 + duration);
        env.gain.setValueAtTime(0.0001, t0);
        env.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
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

  playWhirlpoolPull() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('whirlpoolPull')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }
    try {
      const now = ctx.currentTime;
      const duration = 0.38;
      const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = (Math.random() * 2 - 1) * 0.6;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(3.2, now);
      filter.frequency.setValueAtTime(340, now);
      filter.frequency.exponentialRampToValueAtTime(720, now + duration * 0.55);
      filter.frequency.exponentialRampToValueAtTime(280, now + duration);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.065, now + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      noise.connect(filter);
      filter.connect(env);
      env.connect(ctx.destination);

      noise.start(now);
      noise.stop(now + duration + 0.03);
    } catch {
      // Ignore synthesis errors gracefully.
    }
  }

  setLocale(locale) {
    this._locale = normalizeLocale(locale);
  }

  setTranslator(t) {
    this._t = typeof t === 'function' ? t : null;
  }

  /**
   * Speaks localized welcome narration via Web Speech API using the active locale's voice.
   * Falls back gently to a calm Peace Wave chime when speech synthesis or a matching voice is unavailable.
   */
  _speakLocalizedNarration(text, locale) {
    const cleanText = typeof text === 'string' ? text.trim() : '';
    if (
      !cleanText ||
      typeof window === 'undefined' ||
      !window.speechSynthesis ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      this.playPeaceWave();
      return;
    }

    const calmVoice = pickSpeechVoice(locale);
    if (!calmVoice) {
      this.playPeaceWave();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = getSpeechLocale(locale);
      utterance.voice = calmVoice;
      utterance.rate = 0.86;
      utterance.pitch = 1.03;
      utterance.volume = 0.88;
      window.speechSynthesis.speak(utterance);
    } catch {
      this.playPeaceWave();
    }
  }

  /**
   * Plays recorded English narration audio (intro.mp3) when locale === 'en',
   * or speaks localized TTS narration (with calm chime fallback) for non-English locales.
   */
  _speakWelcomeFallback(text) {
    this._speakLocalizedNarration(text, this._locale || 'en');
  }

  playWelcomeNarration(text) {
    if (this._muted || this._destroyed) {
      return;
    }

    this.stopNarration();
    this._bgmRequestId += 1;
    this._stopBgmSource(true);

    const locale = normalizeLocale(this._locale);
    if (locale !== 'en') {
      const key = 'adventures.boat_of_peace.audio.intro_narration';
      const localized = this._t ? this._t(key) : '';
      const narrationText =
        typeof localized === 'string' && localized.trim() && localized !== key
          ? localized.trim()
          : text;
      this._speakLocalizedNarration(narrationText, locale);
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
              this._speakWelcomeFallback(text);
            }
          });
        }
        return;
      } catch {
        this._narrationAudio = null;
      }
    }

    this._speakWelcomeFallback(text);
  }

  destroy() {
    this._destroyed = true;
    this._ambienceWanted = false;
    this._teardownAmbienceNodes(true);
    this.stopBackgroundMusic();
    this.stopNarration();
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

export function createBoatAudio(options = {}) {
  return new BoatOfPeaceAudio(options);
}
