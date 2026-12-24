/* Web Audio Procedural Holiday Music Box & Fireworks SFX Engine (100% self-contained) */
(function () {
  const GCT = (window.GCT = window.GCT || {});

  const NOTE_FREQ = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77,
    C6: 1046.5, D6: 1174.66, E6: 1318.51
  };

  // [noteName, beats, velocity]  (null = rest)
  const ARRANGEMENTS = {
    jingle: {
      bpm: 132,
      melody: [
        ['E5', 1, 0.9], ['E5', 1, 0.8], ['E5', 2, 0.95],
        ['E5', 1, 0.9], ['E5', 1, 0.8], ['E5', 2, 0.95],
        ['E5', 1, 0.9], ['G5', 1, 0.95], ['C5', 1.5, 0.9], ['D5', 0.5, 0.7], ['E5', 4, 1.0],
        ['F5', 1, 0.9], ['F5', 1, 0.85], ['F5', 1.5, 0.9], ['F5', 0.5, 0.7],
        ['F5', 1, 0.85], ['E5', 1, 0.85], ['E5', 1, 0.8], ['E5', 0.5, 0.7], ['E5', 0.5, 0.75],
        ['E5', 1, 0.9], ['D5', 1, 0.85], ['D5', 1, 0.85], ['E5', 1, 0.9], ['D5', 2, 0.95], ['G5', 2, 0.95],
        ['E5', 1, 0.9], ['E5', 1, 0.8], ['E5', 2, 0.95],
        ['E5', 1, 0.9], ['E5', 1, 0.8], ['E5', 2, 0.95],
        ['E5', 1, 0.9], ['G5', 1, 0.95], ['C5', 1.5, 0.9], ['D5', 0.5, 0.7], ['E5', 4, 1.0],
        ['F5', 1, 0.9], ['F5', 1, 0.85], ['F5', 1.5, 0.9], ['F5', 0.5, 0.7],
        ['F5', 1, 0.85], ['E5', 1, 0.85], ['E5', 1, 0.8], ['E5', 0.5, 0.7], ['E5', 0.5, 0.75],
        ['G5', 1, 0.95], ['G5', 1, 0.85], ['F5', 1, 0.85], ['D5', 1, 0.85], ['C5', 4, 1.0]
      ],
      chords: [
        [['C4', 'E4', 'G4'], 4], [['C4', 'E4', 'G4'], 4],
        [['C4', 'E4', 'G4'], 4], [['C4', 'E4', 'G4'], 4],
        [['F3', 'A3', 'C4'], 4], [['C4', 'E4', 'G4'], 4],
        [['D3', 'F3', 'A3'], 4], [['G3', 'B3', 'D4'], 4],
        [['C4', 'E4', 'G4'], 4], [['C4', 'E4', 'G4'], 4],
        [['C4', 'E4', 'G4'], 4], [['C4', 'E4', 'G4'], 4],
        [['F3', 'A3', 'C4'], 4], [['C4', 'E4', 'G4'], 4],
        [['G3', 'B3', 'D4'], 4], [['C4', 'E4', 'G4'], 4]
      ],
      bellBeats: true
    },
    silent: {
      bpm: 84,
      melody: [
        ['G5', 1.5, 0.9], ['A5', 0.5, 0.7], ['G5', 1, 0.8], ['E5', 3, 0.95],
        ['G5', 1.5, 0.9], ['A5', 0.5, 0.7], ['G5', 1, 0.8], ['E5', 3, 0.95],
        ['D6', 2, 0.95], ['D6', 1, 0.85], ['B5', 3, 0.9],
        ['C6', 2, 0.95], ['C6', 1, 0.85], ['G5', 3, 0.9],
        ['A5', 2, 0.9], ['A5', 1, 0.8], ['C6', 1.5, 0.95], ['B5', 0.5, 0.7], ['A5', 1, 0.8],
        ['G5', 1.5, 0.9], ['A5', 0.5, 0.7], ['G5', 1, 0.8], ['E5', 3, 0.95],
        ['D6', 2, 0.95], ['D6', 1, 0.8], ['F5', 1.5, 0.85], ['D6', 0.5, 0.8], ['B5', 1, 0.85],
        ['C6', 3, 1.0], ['E6', 3, 0.95],
        ['C6', 1, 0.85], ['G5', 1, 0.78], ['E5', 1, 0.75], ['G5', 1.5, 0.88], ['F5', 0.5, 0.7], ['D5', 1, 0.75],
        ['C5', 6, 0.95]
      ],
      chords: [
        [['C4', 'E4', 'G4'], 6], [['C4', 'E4', 'G4'], 6],
        [['G3', 'B3', 'D4'], 3], [['G3', 'B3', 'D4'], 3],
        [['C4', 'E4', 'G4'], 6],
        [['F3', 'A3', 'C4'], 6], [['C4', 'E4', 'G4'], 6],
        [['G3', 'B3', 'D4'], 6], [['C4', 'E4', 'G4'], 6],
        [['C4', 'E4', 'G4'], 3], [['G3', 'B3', 'D4'], 3],
        [['C4', 'E4', 'G4'], 6]
      ],
      bellBeats: false
    },
    wish: {
      bpm: 138,
      melody: [
        ['G4', 1, 0.85],
        ['C5', 1, 0.9], ['C5', 0.5, 0.7], ['D5', 0.5, 0.75], ['C5', 0.5, 0.78], ['B4', 0.5, 0.72],
        ['A4', 1, 0.85], ['A4', 1, 0.8], ['A4', 1, 0.85],
        ['D5', 1, 0.92], ['D5', 0.5, 0.75], ['E5', 0.5, 0.78], ['D5', 0.5, 0.78], ['C5', 0.5, 0.72],
        ['B4', 1, 0.85], ['G4', 1, 0.8], ['G4', 1, 0.85],
        ['E5', 1, 0.95], ['E5', 0.5, 0.75], ['F5', 0.5, 0.78], ['E5', 0.5, 0.78], ['D5', 0.5, 0.72],
        ['C5', 1, 0.9], ['A4', 1, 0.8], ['G4', 0.5, 0.75], ['G4', 0.5, 0.75],
        ['A4', 1, 0.85], ['D5', 1, 0.9], ['B4', 1, 0.85], ['C5', 2, 1.0]
      ],
      chords: [
        [['C4', 'E4', 'G4'], 1],
        [['C4', 'E4', 'G4'], 3], [['F3', 'A3', 'C4'], 3],
        [['D3', 'Fs5', 'A3'], 3], [['G3', 'B3', 'D4'], 3],
        [['E3', 'G3', 'B3'], 3], [['A3', 'C4', 'E4'], 3],
        [['F3', 'A3', 'C4'], 2], [['G3', 'B3', 'D4'], 1], [['C4', 'E4', 'G4'], 2]
      ],
      bellBeats: true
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
      this.trackIndex = GCT.loadStorage(GCT.STORAGE_KEYS.track, 0) % GCT.TRACKS.length;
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
        this.master.gain.value = 0.72;
        this.master.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.42;
        this.musicGain.connect(this.master);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.65;
        this.sfxGain.connect(this.master);

        // Pre-build white noise buffer for sleigh bells, lift whistles & fireworks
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
      return GCT.TRACKS[this.trackIndex];
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        if (this.ensureContext()) this.startMusic();
      } else {
        this.stopMusic();
      }
      return this.enabled;
    }

    enableIfNeeded() {
      if (!this.enabled) {
        this.enabled = true;
        if (this.ensureContext()) this.startMusic();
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
      if (!this.ctx || !this.enabled) return;
      this.stopMusic();
      this.isPlayingMusic = true;
      this.melodyStep = 0;
      this.chordStep = 0;
      this._scheduleMelody();
      this._scheduleChord();
    }

    stopMusic() {
      this.isPlayingMusic = false;
      if (this.melodyTimer) clearTimeout(this.melodyTimer);
      if (this.chordTimer) clearTimeout(this.chordTimer);
      this.melodyTimer = null;
      this.chordTimer = null;
    }

    _scheduleMelody() {
      if (!this.isPlayingMusic || !this.ctx) return;
      const track = this.getCurrentTrack();
      const arr = ARRANGEMENTS[track.id] || ARRANGEMENTS.jingle;
      const [note, beats, vel] = arr.melody[this.melodyStep % arr.melody.length];
      const beatSec = 60 / arr.bpm;
      const dur = beats * beatSec;

      if (note && NOTE_FREQ[note]) {
        this._playMusicBoxNote(NOTE_FREQ[note], dur * 1.4, vel * 0.28);
      }
      if (arr.bellBeats && this.melodyStep % 2 === 0) {
        this._playSleighTick(0.055);
      }

      this.melodyStep++;
      this.melodyTimer = setTimeout(() => this._scheduleMelody(), Math.max(80, dur * 1000));
    }

    _scheduleChord() {
      if (!this.isPlayingMusic || !this.ctx) return;
      const track = this.getCurrentTrack();
      const arr = ARRANGEMENTS[track.id] || ARRANGEMENTS.jingle;
      const [notes, beats] = arr.chords[this.chordStep % arr.chords.length];
      const beatSec = 60 / arr.bpm;
      const dur = beats * beatSec;

      notes.forEach((n, idx) => {
        const freq = NOTE_FREQ[n];
        if (!freq) return;
        this._playWarmPad(freq > 440 ? freq * 0.5 : freq, dur * 1.05, 0.048 / (idx * 0.15 + 1));
      });

      this.chordStep++;
      this.chordTimer = setTimeout(() => this._scheduleChord(), Math.max(200, dur * 1000));
    }

    _playMusicBoxNote(freq, dur, gainLevel) {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.value = 0.2;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(gainLevel, now + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.28, dur));

      osc1.connect(env);
      osc2.connect(overtoneGain);
      overtoneGain.connect(env);
      env.connect(this.musicGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.05);
      osc2.stop(now + dur + 0.05);
    }

    _playWarmPad(freq, dur, gainLevel) {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainLevel, now + 0.28);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.25);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + dur + 0.35);
    }

    _playSleighTick(vol) {
      if (!this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6200;
      const env = this.ctx.createGain();
      env.gain.setValueAtTime(vol, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
      src.connect(hp);
      hp.connect(env);
      env.connect(this.musicGain);
      src.start(now);
      src.stop(now + 0.1);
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

      // Low boom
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

      // Air burst noise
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
