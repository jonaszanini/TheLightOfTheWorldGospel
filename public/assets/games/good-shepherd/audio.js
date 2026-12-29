/**
 * Synthesized, calm Web Audio API soundscape for "The Good Shepherd's Path".
 * Zero external requests required; optional local MP3 overrides supported.
 */

const MUTE_STORAGE_KEY = 'lotw_good_shepherd_muted';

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

export class GoodShepherdAudio {
  constructor(options = {}) {
    this._muted = readStoredMute();
    this._ctx = null;
    this._soundOverrides = { ...(options.soundOverrides || {}) };
    this._narrationAudio = null;
    this._narrationUrl = options.narrationUrl || '/assets/games/good-shepherd/intro.mp3';
    this._activeBuffers = [];
    this._destroyed = false;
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
      audio.volume = 0.65;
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

  stopNarration() {
    if (this._narrationAudio) {
      try {
        this._narrationAudio.pause();
        this._narrationAudio.currentTime = 0;
      } catch {
        // Ignore media teardown errors.
      }
      this._narrationAudio = null;
    }
    this._cancelSpeech();
  }

  unlock() {
    this._ensureContext();
  }

  isMuted() {
    return this._muted;
  }

  setMuted(muted) {
    this._muted = Boolean(muted);
    writeStoredMute(this._muted);
    if (this._muted) {
      this.stopNarration();
    }
    return this._muted;
  }

  toggleMute() {
    return this.setMuted(!this._muted);
  }

  _createBreathNoiseBuffer(ctx, durationSeconds) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSeconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    return buffer;
  }

  /**
   * Warm sine + soft triangle 3-note ascending pentatonic phrase (G4 -> A4 -> D5)
   * with gentle attack/release envelope and subtle breath warmth.
   */
  playFluteCall() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('flute')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime + 0.01;
    const notes = [
      { freq: 392.0, start: 0.0, duration: 0.34, gain: 0.14 }, // G4
      { freq: 440.0, start: 0.24, duration: 0.34, gain: 0.15 }, // A4
      { freq: 587.33, start: 0.48, duration: 0.62, gain: 0.17 }, // D5
    ];

    notes.forEach(({ freq, start, duration, gain }) => {
      const t0 = now + start;
      const tPeak = t0 + 0.075;
      const tEnd = t0 + duration;

      const oscSine = ctx.createOscillator();
      const oscTri = ctx.createOscillator();
      const toneGain = ctx.createGain();
      const triGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      oscSine.type = 'sine';
      oscSine.frequency.setValueAtTime(freq, t0);

      oscTri.type = 'triangle';
      oscTri.frequency.setValueAtTime(freq, t0);
      triGain.gain.setValueAtTime(0.28, t0);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, t0);
      filter.Q.setValueAtTime(0.7, t0);

      toneGain.gain.setValueAtTime(0.0001, t0);
      toneGain.gain.exponentialRampToValueAtTime(gain, tPeak);
      toneGain.gain.exponentialRampToValueAtTime(gain * 0.72, tEnd - 0.12);
      toneGain.gain.exponentialRampToValueAtTime(0.0001, tEnd);

      oscSine.connect(filter);
      oscTri.connect(triGain);
      triGain.connect(filter);
      filter.connect(toneGain);
      toneGain.connect(ctx.destination);

      oscSine.start(t0);
      oscTri.start(t0);
      oscSine.stop(tEnd + 0.02);
      oscTri.stop(tEnd + 0.02);

      // Subtle breath warmth under each flute tone.
      const breath = ctx.createBufferSource();
      breath.buffer = this._createBreathNoiseBuffer(ctx, duration);
      const breathFilter = ctx.createBiquadFilter();
      breathFilter.type = 'bandpass';
      breathFilter.frequency.setValueAtTime(freq * 2.1, t0);
      breathFilter.Q.setValueAtTime(2.8, t0);
      const breathGain = ctx.createGain();
      breathGain.gain.setValueAtTime(0.0001, t0);
      breathGain.gain.exponentialRampToValueAtTime(0.014, tPeak);
      breathGain.gain.exponentialRampToValueAtTime(0.0001, tEnd);

      breath.connect(breathFilter);
      breathFilter.connect(breathGain);
      breathGain.connect(ctx.destination);
      breath.start(t0);
      breath.stop(tEnd + 0.01);
    });
  }

  /**
   * Gentle low-pass filtered friendly lamb reply (~320Hz -> 270Hz glide)
   * with subtle vibrato/tremolo.
   */
  playSheepBaa() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('baa')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }

    const t0 = ctx.currentTime + 0.01;
    const duration = 0.48;
    const tEnd = t0 + duration;

    const carrier = ctx.createOscillator();
    carrier.type = 'sawtooth';
    carrier.frequency.setValueAtTime(320, t0);
    carrier.frequency.exponentialRampToValueAtTime(302, t0 + 0.14);
    carrier.frequency.exponentialRampToValueAtTime(270, tEnd);

    const vibrato = ctx.createOscillator();
    const vibratoDepth = ctx.createGain();
    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(6.5, t0);
    vibratoDepth.gain.setValueAtTime(7.5, t0);
    vibrato.connect(vibratoDepth);
    vibratoDepth.connect(carrier.frequency);

    const formant = ctx.createBiquadFilter();
    formant.type = 'lowpass';
    formant.frequency.setValueAtTime(860, t0);
    formant.frequency.exponentialRampToValueAtTime(640, tEnd);
    formant.Q.setValueAtTime(2.4, t0);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(0.11, t0 + 0.055);
    env.gain.exponentialRampToValueAtTime(0.085, t0 + 0.24);
    env.gain.exponentialRampToValueAtTime(0.0001, tEnd);

    const tremolo = ctx.createOscillator();
    const tremoloDepth = ctx.createGain();
    tremolo.type = 'sine';
    tremolo.frequency.setValueAtTime(7.2, t0);
    tremoloDepth.gain.setValueAtTime(0.022, t0);
    tremolo.connect(tremoloDepth);
    tremoloDepth.connect(env.gain);

    carrier.connect(formant);
    formant.connect(env);
    env.connect(ctx.destination);

    carrier.start(t0);
    vibrato.start(t0);
    tremolo.start(t0);
    carrier.stop(tEnd + 0.02);
    vibrato.stop(tEnd + 0.02);
    tremolo.stop(tEnd + 0.02);
  }

  /**
   * Warm golden harp arpeggio (C5, E5, G5).
   */
  playRescueChime() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('rescue')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime + 0.01;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5

    notes.forEach((freq, index) => {
      const t0 = now + index * 0.11;
      const tEnd = t0 + 0.68;

      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const harmonicGain = ctx.createGain();
      const env = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);

      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, t0);
      harmonicGain.gain.setValueAtTime(0.18, t0);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(0.13, t0 + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, tEnd);

      osc.connect(env);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(env);
      env.connect(ctx.destination);

      osc.start(t0);
      harmonic.start(t0);
      osc.stop(tEnd + 0.02);
      harmonic.stop(tEnd + 0.02);
    });
  }

  /**
   * Cozy resonant bell tone (D5 + A5 harmonic).
   */
  playSafeChime() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('safe')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }

    const t0 = ctx.currentTime + 0.01;
    const partials = [
      { freq: 587.33, gain: 0.15, duration: 1.05 }, // D5
      { freq: 880.0, gain: 0.075, duration: 0.85 }, // A5
      { freq: 1174.66, gain: 0.032, duration: 0.62 }, // D6 shimmer
    ];

    partials.forEach(({ freq, gain, duration }) => {
      const tEnd = t0 + duration;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(gain, t0 + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, tEnd);

      osc.connect(env);
      env.connect(ctx.destination);

      osc.start(t0);
      osc.stop(tEnd + 0.02);
    });
  }

  /**
   * Peaceful 4-note uplifting major progression (C5, E5, G5, C6 over soft triad).
   */
  playLevelComplete() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('complete')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime + 0.02;

    // Soft warm triad pad underneath.
    const padFreqs = [261.63, 329.63, 392.0]; // C4, E4, G4
    padFreqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.048, now + 0.25);
      env.gain.exponentialRampToValueAtTime(0.036, now + 1.15);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

      osc.connect(filter);
      filter.connect(env);
      env.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 1.95);
    });

    // 4-note ascending chime melody (C5, E5, G5, C6).
    const melody = [
      { freq: 523.25, start: 0.0, duration: 0.58, gain: 0.13 },
      { freq: 659.25, start: 0.2, duration: 0.62, gain: 0.13 },
      { freq: 783.99, start: 0.4, duration: 0.68, gain: 0.14 },
      { freq: 1046.5, start: 0.64, duration: 1.15, gain: 0.15 },
    ];

    melody.forEach(({ freq, start, duration, gain }) => {
      const t0 = now + start;
      const tEnd = t0 + duration;

      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(gain, t0 + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, tEnd);

      osc.connect(env);
      env.connect(ctx.destination);

      osc.start(t0);
      osc.stop(tEnd + 0.02);
    });
  }

  /**
   * Soft warm wind-chime triad (A4 -> C#5 -> E5) when Flute calms shy sheep or settles a flock.
   */
  playCalmChime() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('calm')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime + 0.015;
    const notes = [
      { freq: 440.0, start: 0.0, duration: 0.65, gain: 0.09 },
      { freq: 554.37, start: 0.11, duration: 0.72, gain: 0.09 },
      { freq: 659.25, start: 0.22, duration: 0.9, gain: 0.1 },
    ];

    notes.forEach(({ freq, start, duration, gain }) => {
      const t0 = now + start;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(gain, t0 + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.03);
    });
  }

  /**
   * Gentle wooden post-bell chime (E5 + B5 harmonic + soft warm click) when a gate opens.
   */
  playGateOpen() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('gate')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime + 0.015;
    const bell = [
      { freq: 659.25, start: 0.0, duration: 0.95, gain: 0.11 },
      { freq: 987.77, start: 0.0, duration: 0.72, gain: 0.06 },
      { freq: 1318.5, start: 0.14, duration: 0.65, gain: 0.05 },
    ];

    bell.forEach(({ freq, start, duration, gain }) => {
      const t0 = now + start;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.03);
    });

    // Soft low wooden latch tap
    const tapOsc = ctx.createOscillator();
    const tapEnv = ctx.createGain();
    tapOsc.type = 'triangle';
    tapOsc.frequency.setValueAtTime(195, now + 0.08);
    tapOsc.frequency.exponentialRampToValueAtTime(110, now + 0.2);
    tapEnv.gain.setValueAtTime(0.0001, now + 0.08);
    tapEnv.gain.exponentialRampToValueAtTime(0.08, now + 0.095);
    tapEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    tapOsc.connect(tapEnv);
    tapEnv.connect(ctx.destination);
    tapOsc.start(now + 0.08);
    tapOsc.stop(now + 0.26);
  }

  /**
   * Cute, very gentle soft flute pip-boop when a sleepy fox or breeze nudges a sheep.
   */
  playGentleStartle() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('startle')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime + 0.01;
    const pip = [
      { freq: 783.99, start: 0.0, duration: 0.14, gain: 0.075 },
      { freq: 659.25, start: 0.11, duration: 0.2, gain: 0.065 },
    ];
    pip.forEach(({ freq, start, duration, gain }) => {
      const t0 = now + start;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    });
  }

  /**
   * Radiant 6-note warm starlight finale arpeggio + chord shimmer for Level 20.
   */
  playGrandFinale() {
    if (this._muted || this._destroyed) {
      return;
    }
    if (this._tryPlayOverride('finale')) {
      return;
    }
    const ctx = this._ensureContext();
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime + 0.02;
    const padFreqs = [261.63, 329.63, 392.0, 493.88];
    padFreqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.044, now + 0.35);
      env.gain.exponentialRampToValueAtTime(0.032, now + 1.8);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      osc.connect(filter);
      filter.connect(env);
      env.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.85);
    });

    const melody = [
      { freq: 523.25, start: 0.0, duration: 0.6, gain: 0.12 },
      { freq: 659.25, start: 0.16, duration: 0.62, gain: 0.12 },
      { freq: 783.99, start: 0.32, duration: 0.66, gain: 0.13 },
      { freq: 987.77, start: 0.48, duration: 0.72, gain: 0.13 },
      { freq: 1046.5, start: 0.66, duration: 0.95, gain: 0.14 },
      { freq: 1318.5, start: 0.9, duration: 1.5, gain: 0.13 },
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
      osc.stop(t0 + duration + 0.03);
    });
  }

  /**
   * Plays the recorded welcome narration audio (intro.mp3) with gentle volume.
   * Falls back to speechSynthesis (or playFluteCall) if Audio is unavailable or playback fails.
   */
  _speakWelcomeFallback(text) {
    const cleanText = typeof text === 'string' ? text.trim() : '';
    if (
      !cleanText ||
      typeof window === 'undefined' ||
      !window.speechSynthesis ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      this.playFluteCall();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'en-US';
      utterance.rate = 0.92;
      utterance.pitch = 1.04;
      utterance.volume = 0.85;

      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const calmVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
      if (calmVoice) {
        utterance.voice = calmVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      this.playFluteCall();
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

export function createAudioEngine(options = {}) {
  return new GoodShepherdAudio(options);
}
