/**
 * Synthesized, calm Web Audio API soundscape for "The Boat of Peace".
 * Zero external requests required; optional local MP3 overrides supported.
 */

const MUTE_STORAGE_KEY = 'lotw_boat_peace_muted';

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

function readStoredMute() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeStoredMute(muted) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage quota or privacy mode errors safely.
  }
}

export class BoatOfPeaceAudio {
  constructor(options = {}) {
    this._muted = readStoredMute();
    this._ctx = null;
    this._soundOverrides = { ...(options.soundOverrides || {}) };
    this._narrationAudio = null;
    this._narrationUrl = options.narrationUrl || '/assets/games/boat-of-peace/intro.mp3';
    this._destroyed = false;
    this._ambience = null;
    this._ambienceWanted = false;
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
    return this._muted;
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

  setMuted(muted) {
    this._muted = Boolean(muted);
    writeStoredMute(this._muted);
    if (this._muted) {
      this.stopNarration();
      this._teardownAmbienceNodes(false);
    } else if (this._ambienceWanted && !this._destroyed) {
      this.startOceanAmbience();
    }
    return this._muted;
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

  /**
   * Plays the recorded welcome narration audio (intro.mp3) with gentle volume.
   * Falls back softly to speechSynthesis (or playPeaceWave) if playback fails.
   */
  _speakWelcomeFallback(text) {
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

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'en-US';
      utterance.rate = 0.85;
      utterance.pitch = 1.03;
      utterance.volume = 0.85;

      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const calmVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
      if (calmVoice) {
        utterance.voice = calmVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      this.playPeaceWave();
    }
  }

  playWelcomeNarration(text) {
    if (this._muted || this._destroyed) {
      return;
    }

    this.stopNarration();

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
