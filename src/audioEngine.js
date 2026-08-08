/**
 * AudioEngine Module
 * Web Audio API synthesizer for futuristic vehicle transformation soundscapes,
 * engine pitch modulation based on scroll velocity, and UI micro-interactions.
 */

export class AudioEngine {
  constructor() {
    this.audioCtx = null;
    this.masterGain = null;
    this.osc1 = null;
    this.osc2 = null;
    this.filter = null;
    this.isMuted = true;
    this.isInitialized = false;
    this.lastScrollTime = performance.now();
    this.lastProgress = 0;
  }

  init() {
    if (this.isInitialized) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContextClass();

      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.audioCtx.currentTime);

      this.filter = this.audioCtx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(320, this.audioCtx.currentTime);

      // Low frequency hum
      this.osc1 = this.audioCtx.createOscillator();
      this.osc1.type = 'sawtooth';
      this.osc1.frequency.setValueAtTime(55, this.audioCtx.currentTime); // Sub A1

      // Harmonating sine
      this.osc2 = this.audioCtx.createOscillator();
      this.osc2.type = 'sine';
      this.osc2.frequency.setValueAtTime(110, this.audioCtx.currentTime); // A2

      this.osc1.connect(this.filter);
      this.osc2.connect(this.filter);
      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.audioCtx.destination);

      this.osc1.start();
      this.osc2.start();

      this.isInitialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported or blocked', e);
    }
  }

  toggle() {
    if (!this.isInitialized) {
      this.init();
    }

    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    this.isMuted = !this.isMuted;

    if (this.masterGain && this.audioCtx) {
      const targetGain = this.isMuted ? 0 : 0.08;
      this.masterGain.gain.setTargetAtTime(targetGain, this.audioCtx.currentTime, 0.1);
    }

    this.playClick();
    return !this.isMuted;
  }

  updateVelocity(progress) {
    if (this.isMuted || !this.isInitialized || !this.audioCtx) return;

    const now = performance.now();
    const dt = Math.max(1, now - this.lastScrollTime);
    const dProg = Math.abs(progress - this.lastProgress);
    const velocity = (dProg / dt) * 1000; // units per sec

    this.lastScrollTime = now;
    this.lastProgress = progress;

    // Pitch modulation: Base frequency rises with progress + velocity boost
    const baseFreq = 50 + progress * 90;
    const boost = Math.min(120, velocity * 40);
    const freq = baseFreq + boost;

    const filterFreq = 300 + progress * 800 + boost * 3;

    this.osc1.frequency.setTargetAtTime(freq, this.audioCtx.currentTime, 0.08);
    this.osc2.frequency.setTargetAtTime(freq * 1.5, this.audioCtx.currentTime, 0.08);
    this.filter.frequency.setTargetAtTime(filterFreq, this.audioCtx.currentTime, 0.08);
  }

  playClick() {
    if (this.isMuted || !this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, this.audioCtx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.05, this.audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.05);
    } catch (e) {
      // ignore
    }
  }
}
