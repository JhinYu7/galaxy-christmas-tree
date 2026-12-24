/* Dual-Mode Holiday & Romantic Audio Engine: Supports MP3/M4A files + Bespoke Web Audio Vintage Music-Box Arrangements + Fireworks SFX */
(function () {
  const GCT = (window.GCT = window.GCT || {});

  const NOTE_FREQ = {
    E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Gs2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
    C3: 130.81, Cs3: 138.59, D3: 146.83, Ds3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Gs3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
    C6: 1046.5, Cs6: 1108.73, D6: 1174.66, E6: 1318.51
  };

  // Bespoke dreamy vintage 1950s/60s celesta & Rhodes-pad arrangements inspired by each track's tonality & vibe
  const ARRANGEMENTS = {
    // Inspired by Stephen Sanchez - "Send My Heart With a Kiss" (F Major, ~90 BPM, slow 6/8 doo-wop ballad: F - Dm - Bb - C)
    sendMyHeart: {
      bpm: 92,
      melody: [
        // Bar 1-2: F Major
        ['A4', 1.5, 0.85], ['C5', 0.5, 0.72], ['F5', 2, 0.96], ['E5', 1, 0.82], ['C5', 1, 0.78],
        // Bar 3-4: Dm
        ['D5', 1.5, 0.9], ['C5', 0.5, 0.75], ['A4', 2, 0.88], ['F4', 1, 0.72], ['A4', 1, 0.8],
        // Bar 5-6: Bb Major
        ['Bb4', 1.5, 0.92], ['D5', 0.5, 0.78], ['F5', 1.5, 0.96], ['D5', 0.5, 0.8], ['C5', 2, 0.86],
        // Bar 7-8: C7 -> resolve
        ['G4', 1, 0.78], ['A4', 1, 0.84], ['Bb4', 1, 0.86], ['A4', 1, 0.82], ['G4', 2, 0.84],
        // Bar 9-10: F Major soaring chorus feel
        ['C5', 1, 0.85], ['F5', 1.5, 0.98], ['G5', 0.5, 0.86], ['A5', 2, 1.0], ['G5', 1, 0.88],
        // Bar 11-12: Dm tenderness
        ['F5', 1.5, 0.92], ['E5', 0.5, 0.82], ['D5', 2, 0.9], ['C5', 1, 0.8], ['A4', 1, 0.78],
        // Bar 13-14: Bb warm swell
        ['D5', 1.5, 0.9], ['C5', 0.5, 0.8], ['Bb4', 1.5, 0.88], ['A4', 0.5, 0.78], ['G4', 2, 0.84],
        // Bar 15-16: C -> F cadence
        ['A4', 1, 0.82], ['G4', 1, 0.8], ['E4', 1, 0.76], ['G4', 1, 0.82], ['F4', 2, 0.92]
      ],
      chords: [
        [['F3', 'A3', 'C4'], 3], [['F3', 'C4', 'F4'], 3],
        [['D3', 'A3', 'D4'], 3], [['D3', 'F3', 'A3'], 3],
        [['Bb2', 'F3', 'Bb3'], 3], [['Bb2', 'D3', 'F3'], 3],
        [['C3', 'G3', 'C4'], 3], [['C3', 'E3', 'Bb3'], 3],
        [['F3', 'A3', 'C4'], 3], [['F3', 'A3', 'F4'], 3],
        [['D3', 'F3', 'A3'], 3], [['D3', 'A3', 'D4'], 3],
        [['Bb2', 'F3', 'D4'], 3], [['Bb2', 'D3', 'F3'], 3],
        [['C3', 'G3', 'Bb3'], 3], [['F3', 'A3', 'C4'], 3]
      ],
      bellBeats: false,
      warmVoice: true
    },

    // Inspired by Stephen Sanchez - "Only Girl" (E Major, ~132 BPM, retro 60s romantic sway: E - C#m - F#m - B7 - A - B)
    onlyGirl: {
      bpm: 132,
      melody: [
        // Bar 1-2: E Major bright motif
        ['Gs4', 1, 0.86], ['B4', 1, 0.9], ['E5', 1.5, 0.98], ['Ds5', 0.5, 0.8], ['B4', 2, 0.88], ['Gs4', 2, 0.82],
        // Bar 3-4: C#m
        ['Cs5', 1, 0.88], ['E5', 1, 0.92], ['Gs5', 1.5, 0.98], ['Fs5', 0.5, 0.84], ['E5', 2, 0.9], ['Cs5', 2, 0.82],
        // Bar 5-6: F#m -> A
        ['A4', 1, 0.84], ['Cs5', 1, 0.88], ['Fs5', 1.5, 0.96], ['E5', 0.5, 0.84], ['Ds5', 2, 0.88], ['Cs5', 2, 0.84],
        // Bar 7-8: B7 sway
        ['B4', 1, 0.86], ['Ds5', 1, 0.9], ['Fs5', 1.5, 0.95], ['E5', 0.5, 0.82], ['Ds5', 2, 0.88], ['B4', 2, 0.84],
        // Bar 9-10: E Major soaring lift
        ['E5', 1, 0.92], ['Fs5', 1, 0.94], ['Gs5', 2, 1.0], ['B5', 1.5, 0.98], ['Gs5', 0.5, 0.84], ['Fs5', 2, 0.9],
        // Bar 11-12: A Major warmth
        ['E5', 1.5, 0.92], ['Ds5', 0.5, 0.8], ['Cs5', 2, 0.88], ['A4', 1, 0.82], ['Cs5', 1, 0.86], ['E5', 2, 0.92],
        // Bar 13-14: F#m -> B7
        ['Fs5', 1.5, 0.94], ['E5', 0.5, 0.82], ['Ds5', 1.5, 0.9], ['Cs5', 0.5, 0.8], ['B4', 2, 0.88], ['Ds5', 2, 0.9],
        // Bar 15-16: E Major warm resolution
        ['E5', 2, 0.96], ['Gs5', 1, 0.9], ['Fs5', 1, 0.86], ['E5', 4, 0.98]
      ],
      chords: [
        [['E3', 'Gs3', 'B3'], 4], [['E3', 'B3', 'E4'], 4],
        [['Cs3', 'Gs3', 'Cs4'], 4], [['Cs3', 'E3', 'Gs3'], 4],
        [['Fs3', 'A3', 'Cs4'], 4], [['A2', 'E3', 'A3'], 4],
        [['B2', 'Fs3', 'B3'], 4], [['B2', 'Ds3', 'A3'], 4],
        [['E3', 'Gs3', 'B3'], 4], [['E3', 'Gs3', 'E4'], 4],
        [['A2', 'E3', 'A3'], 4], [['A2', 'Cs3', 'E3'], 4],
        [['Fs3', 'A3', 'Cs4'], 4], [['B2', 'Fs3', 'A3'], 4],
        [['E3', 'Gs3', 'B3'], 4], [['E3', 'Gs3', 'B3'], 4]
      ],
      bellBeats: true,
      warmVoice: true
    },

    // Legacy fallback Christmas arrangement
    jingle: {
      bpm: 132,
      melody: [
        ['E5', 1, 0.9], ['E5', 1, 0.8], ['E5', 2, 0.95],
        ['E5', 1, 0.9], ['E5', 1, 0.8], ['E5', 2, 0.95],
        ['E5', 1, 0.9], ['G5', 1, 0.95], ['C5', 1.5, 0.9], ['D5', 0.5, 0.7], ['E5', 4, 1.0]
      ],
      chords: [[['C4', 'E4', 'G4'], 4], [['F3', 'A3', 'C4'], 4], [['G3', 'B3', 'D4'], 4]],
      bellBeats: true,
      warmVoice: false
    }
  };

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;
      this.enabled = false;
      this.htmlAudio = null;
      this.usingFileAudio = false;
      const savedIdx = Number(GCT.loadStorage(GCT.STORAGE_KEYS.track, 0)) || 0;
      this.trackIndex = savedIdx % Math.max(1, GCT.TRACKS.length);
      this.melodyTimer = null;
      this.chordTimer = null;
      this.melodyStep = 0;
      this.chordStep = 0;
      this.isPlayingMusic = false;
    }

    ensureContext() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.74;
        this.master.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.46;
        this.musicGain.connect(this.master);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.65;
        this.sfxGain.connect(this.master);

        const len = this.ctx.sampleRate * 1.5;
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    getCurrentTrack() {
      return GCT.TRACKS[this.trackIndex % GCT.TRACKS.length] || GCT.TRACKS[0];
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.ensureContext();
        this.startMusic();
      } else {
        this.stopMusic();
      }
      return this.enabled;
    }

    enableIfNeeded() {
      if (!this.enabled) {
        this.enabled = true;
        this.ensureContext();
        this.startMusic();
      }
    }

    nextTrack() {
      this.trackIndex = (this.trackIndex + 1) % GCT.TRACKS.length;
      GCT.saveStorage(GCT.STORAGE_KEYS.track, this.trackIndex);
      if (this.enabled) {
        this.stopMusic();
        this.ensureContext();
        this.startMusic();
      }
      return this.getCurrentTrack();
    }

    startMusic() {
      if (!this.enabled) return;
      this.stopMusic();
      this.isPlayingMusic = true;
      const track = this.getCurrentTrack();

      // If user configured a local/repo MP3 or M4A audio file in customize.js, play it directly
      if (track && track.src && track.src.trim()) {
        this._startFileAudio(track.src.trim());
        return;
      }

      this._startSynthMusic();
    }

    _startFileAudio(src) {
      if (!this.htmlAudio) {
        this.htmlAudio = new Audio();
        this.htmlAudio.loop = true;
        this.htmlAudio.preload = 'auto';
      }
      this.usingFileAudio = true;
      this.htmlAudio.src = src;
      this.htmlAudio.volume = 0.85;
      this.htmlAudio.onerror = () => {
        // Gracefully fall back to bespoke Web Audio arrangement if file is missing
        if (this.isPlayingMusic && this.usingFileAudio) {
          this.usingFileAudio = false;
          this._startSynthMusic();
        }
      };
      this.htmlAudio.play().catch(() => {
        if (this.isPlayingMusic && this.usingFileAudio) {
          this.usingFileAudio = false;
          this._startSynthMusic();
        }
      });
    }

    _startSynthMusic() {
      if (!this.ensureContext() || !this.isPlayingMusic) return;
      this.melodyStep = 0;
      this.chordStep = 0;
      this._scheduleMelody();
      this._scheduleChord();
    }

    stopMusic() {
      this.isPlayingMusic = false;
      this.usingFileAudio = false;
      if (this.htmlAudio) {
        this.htmlAudio.onerror = null;
        this.htmlAudio.pause();
      }
      if (this.melodyTimer) clearTimeout(this.melodyTimer);
      if (this.chordTimer) clearTimeout(this.chordTimer);
      this.melodyTimer = null;
      this.chordTimer = null;
    }

    _scheduleMelody() {
      if (!this.isPlayingMusic || !this.ctx || this.usingFileAudio) return;
      const track = this.getCurrentTrack();
      const arr = ARRANGEMENTS[track.id] || ARRANGEMENTS.sendMyHeart;
      const [note, beats, vel] = arr.melody[this.melodyStep % arr.melody.length];
      const beatSec = 60 / arr.bpm;
      const dur = beats * beatSec;

      if (note && NOTE_FREQ[note]) {
        this._playVintageVoice(NOTE_FREQ[note], dur * 1.45, vel * 0.28, arr.warmVoice);
      }
      if (arr.bellBeats && this.melodyStep % 2 === 0) {
        this._playSoftBrush(0.042);
      }

      this.melodyStep++;
      this.melodyTimer = setTimeout(() => this._scheduleMelody(), Math.max(80, dur * 1000));
    }

    _scheduleChord() {
      if (!this.isPlayingMusic || !this.ctx || this.usingFileAudio) return;
      const track = this.getCurrentTrack();
      const arr = ARRANGEMENTS[track.id] || ARRANGEMENTS.sendMyHeart;
      const [notes, beats] = arr.chords[this.chordStep % arr.chords.length];
      const beatSec = 60 / arr.bpm;
      const dur = beats * beatSec;

      notes.forEach((n, idx) => {
        const freq = NOTE_FREQ[n];
        if (!freq) return;
        this._playWarmPad(freq, dur * 1.08, 0.055 / (idx * 0.14 + 1));
      });

      this.chordStep++;
      this.chordTimer = setTimeout(() => this._scheduleChord(), Math.max(200, dur * 1000));
    }

    // Lush vintage celesta + warm electric piano timbre (1950s ballad shimmer)
    _playVintageVoice(freq, dur, gainLevel, warm) {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * (warm ? 2 : 3), now);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.value = warm ? 0.16 : 0.22;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(warm ? 2400 : 3600, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(gainLevel, now + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.35, dur));

      osc1.connect(filter);
      osc2.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(env);
      env.connect(this.musicGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.08);
      osc2.stop(now + dur + 0.08);
    }

    _playWarmPad(freq, dur, gainLevel) {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(560, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainLevel, now + 0.34);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.32);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + dur + 0.4);
    }

    _playSoftBrush(vol) {
      if (!this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5800;
      const env = this.ctx.createGain();
      env.gain.setValueAtTime(vol, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      src.connect(hp);
      hp.connect(env);
      env.connect(this.musicGain);
      src.start(now);
      src.stop(now + 0.09);
    }

    playSparkle() {
      if (!this.enabled || !this.ensureContext()) return;
      const notes = [1046.5, 1318.5, 1568, 2093];
      const now = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        const t = now + i * 0.045;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[Math.floor(Math.random() * notes.length)] * (0.98 + Math.random() * 0.05), t);
        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.085, t + 0.01);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
        osc.connect(env);
        env.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.4);
      }
    }

    playIntroWhoosh() {
      if (!this.enabled || !this.ensureContext() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 2.6;
      bp.frequency.setValueAtTime(280, now);
      bp.frequency.exponentialRampToValueAtTime(2200, now + 1.8);
      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.11, now + 0.8);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      src.connect(bp);
      bp.connect(env);
      env.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 2.5);
    }

    playModeSwitch(toNebula) {
      if (!this.enabled || !this.ensureContext()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(toNebula ? 360 : 880, now);
      osc.frequency.exponentialRampToValueAtTime(toNebula ? 920 : 320, now + 0.45);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.09, now + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.56);
    }

    playFireworkLift() {
      if (!this.enabled || !this.ensureContext() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 5.5;
      bp.frequency.setValueAtTime(520, now);
      bp.frequency.exponentialRampToValueAtTime(2400, now + 0.65);
      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.11, now + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      src.connect(bp);
      bp.connect(env);
      env.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.76);
    }

    playFireworkBurst(scale = 1) {
      if (!this.enabled || !this.ensureContext() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;

      const boom = this.ctx.createOscillator();
      const boomEnv = this.ctx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(118 * scale, now);
      boom.frequency.exponentialRampToValueAtTime(34, now + 0.42);
      boomEnv.gain.setValueAtTime(0.28 * Math.min(1.2, scale), now);
      boomEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      boom.connect(boomEnv);
      boomEnv.connect(this.sfxGain);
      boom.start(now);
      boom.stop(now + 0.5);

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2800, now);
      lp.frequency.exponentialRampToValueAtTime(380, now + 0.9);
      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.26 * Math.min(1.2, scale), now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      src.connect(lp);
      lp.connect(env);
      env.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 1.0);
    }

    playFireworkCrackle() {
      if (!this.enabled || !this.ensureContext() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const pops = 5 + Math.floor(Math.random() * 5);
      for (let i = 0; i < pops; i++) {
        const t = now + Math.random() * 0.65;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 3400 + Math.random() * 1800;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.065, t);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
        src.connect(hp);
        hp.connect(env);
        env.connect(this.sfxGain);
        src.start(t);
        src.stop(t + 0.06);
      }
    }
  }

  GCT.audio = new SoundEngine();
})();
