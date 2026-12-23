import type { SoundId } from '../types';

/**
 * Real-time client-side Web Audio API synthesizer for Ben's Study Space.
 * Generates 9 simultaneous layered ambient channels with zero broken external URLs.
 */
class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private channels = new Map<
    SoundId,
    { gain: GainNode; active: boolean; volume: number; baseScale: number }
  >();
  private initialized = false;
  private masterVolume = 0.78;
  private muted = false;

  // Timers for generative events
  private chordTimer: number | null = null;
  private chordStep = 0;
  private thunderTimer: number | null = null;
  private typingTimer: number | null = null;
  private crackleTimer: number | null = null;

  private ensureContext(): boolean {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.initialized) {
      this.setupChannels();
      this.initialized = true;
    }
    return true;
  }

  private createNoiseBuffer(type: 'white' | 'pink' | 'brown' | 'cafe', seconds = 4): AudioBuffer {
    const ctx = this.ctx!;
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = ctx.createBuffer(2, len, sr);

    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      if (type === 'white') {
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.28;
      } else if (type === 'pink' || type === 'cafe') {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.153852;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.016898;
          let sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.06;
          if (type === 'cafe') {
            sample *= 0.85 + Math.sin(i / (sr * 0.35 + ch * 1400)) * 0.25;
          }
          data[i] = sample;
          b6 = w * 0.115926;
        }
      } else {
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          data[i] = ((last + 0.02 * w) / 1.02) * 2.2;
          last = data[i] / 2.2;
        }
      }
    }
    return buf;
  }

  private registerChannel(id: SoundId, baseScale: number): GainNode {
    const gain = this.ctx!.createGain();
    gain.gain.value = 0;
    gain.connect(this.masterGain!);
    this.channels.set(id, { gain, active: false, volume: 0.5, baseScale });
    return gain;
  }

  private setupChannels() {
    const ctx = this.ctx!;

    // 1. Lo-fi beats bus (warm Rhodes chords + gentle soft vinyl bed)
    const lofiGain = this.registerChannel('lofi', 0.48);
    const lofiFilter = ctx.createBiquadFilter();
    lofiFilter.type = 'lowpass';
    lofiFilter.frequency.value = 780;
    lofiFilter.connect(lofiGain);
    this.startLofiLoop(lofiFilter);

    // 2. Rain (band-filtered pink noise)
    const rainGain = this.registerChannel('rain', 0.65);
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.createNoiseBuffer('pink', 4);
    rainSrc.loop = true;
    const rainHp = ctx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 260;
    const rainLp = ctx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.value = 1400;
    rainSrc.connect(rainHp);
    rainHp.connect(rainLp);
    rainLp.connect(rainGain);
    rainSrc.start();

    // 3. Thunder (low distant rumble bed + occasional rolls)
    const thunderGain = this.registerChannel('thunder', 0.72);
    const thunderLp = ctx.createBiquadFilter();
    thunderLp.type = 'lowpass';
    thunderLp.frequency.value = 120;
    thunderLp.connect(thunderGain);
    this.startThunderLoop(thunderLp);

    // 4. Café ambience (warm modulated murmur)
    const cafeGain = this.registerChannel('cafe', 0.55);
    const cafeSrc = ctx.createBufferSource();
    cafeSrc.buffer = this.createNoiseBuffer('cafe', 5);
    cafeSrc.loop = true;
    const cafeBp = ctx.createBiquadFilter();
    cafeBp.type = 'bandpass';
    cafeBp.frequency.value = 620;
    cafeBp.Q.value = 0.55;
    cafeSrc.connect(cafeBp);
    cafeBp.connect(cafeGain);
    cafeSrc.start();

    // 5. Fireplace (warm brown rumble + crackling pops)
    const fireGain = this.registerChannel('fireplace', 0.58);
    const fireSrc = ctx.createBufferSource();
    fireSrc.buffer = this.createNoiseBuffer('brown', 4);
    fireSrc.loop = true;
    const fireLp = ctx.createBiquadFilter();
    fireLp.type = 'lowpass';
    fireLp.frequency.value = 280;
    fireSrc.connect(fireLp);
    fireLp.connect(fireGain);
    fireSrc.start();
    this.startCrackleLoop(fireGain);

    // 6. Forest sounds (soft breeze through leaves)
    const forestGain = this.registerChannel('forest', 0.52);
    const forestSrc = ctx.createBufferSource();
    forestSrc.buffer = this.createNoiseBuffer('pink', 5);
    forestSrc.loop = true;
    const forestBp = ctx.createBiquadFilter();
    forestBp.type = 'bandpass';
    forestBp.frequency.value = 900;
    forestBp.Q.value = 1.1;
    const forestLfo = ctx.createOscillator();
    forestLfo.frequency.value = 0.12;
    const forestLfoDepth = ctx.createGain();
    forestLfoDepth.gain.value = 340;
    forestLfo.connect(forestLfoDepth);
    forestLfoDepth.connect(forestBp.frequency);
    forestLfo.start();
    forestSrc.connect(forestBp);
    forestBp.connect(forestGain);
    forestSrc.start();

    // 7. Ocean waves (slow sweeping LFO surf)
    const oceanGain = this.registerChannel('ocean', 0.62);
    const oceanSrc = ctx.createBufferSource();
    oceanSrc.buffer = this.createNoiseBuffer('brown', 5);
    oceanSrc.loop = true;
    const oceanLp = ctx.createBiquadFilter();
    oceanLp.type = 'lowpass';
    oceanLp.frequency.value = 360;
    const oceanLfo = ctx.createOscillator();
    oceanLfo.frequency.value = 0.14;
    const oceanDepth = ctx.createGain();
    oceanDepth.gain.value = 260;
    oceanLfo.connect(oceanDepth);
    oceanDepth.connect(oceanLp.frequency);
    oceanLfo.start();
    oceanSrc.connect(oceanLp);
    oceanLp.connect(oceanGain);
    oceanSrc.start();

    // 8. Keyboard typing (soft mechanical clicks)
    const typingGain = this.registerChannel('typing', 0.45);
    this.startTypingLoop(typingGain);

    // 9. White noise (gentle velvet high-rolled white noise)
    const whiteGain = this.registerChannel('white-noise', 0.24);
    const whiteSrc = ctx.createBufferSource();
    whiteSrc.buffer = this.createNoiseBuffer('white', 4);
    whiteSrc.loop = true;
    const whiteLp = ctx.createBiquadFilter();
    whiteLp.type = 'lowpass';
    whiteLp.frequency.value = 2600;
    whiteSrc.connect(whiteLp);
    whiteLp.connect(whiteGain);
    whiteSrc.start();
  }

  private startLofiLoop(destination: AudioNode) {
    const chords = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
    ];

    const playBeat = () => {
      const ch = this.channels.get('lofi');
      if (!this.ctx || !ch || !ch.active) return;

      const now = this.ctx.currentTime;
      const notes = chords[this.chordStep % chords.length];
      this.chordStep += 1;

      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const env = this.ctx!.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((Math.random() - 0.5) * 10, now);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.09, now + 0.35 + idx * 0.05);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

        osc.connect(env);
        env.connect(destination);
        osc.start(now + idx * 0.04);
        osc.stop(now + 3.5);
      });

      // Soft lo-fi muted kick pulse
      [0, 1.85].forEach((offset) => {
        const kick = this.ctx!.createOscillator();
        const kEnv = this.ctx!.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(98, now + offset);
        kick.frequency.exponentialRampToValueAtTime(42, now + offset + 0.14);
        kEnv.gain.setValueAtTime(0.0001, now + offset);
        kEnv.gain.exponentialRampToValueAtTime(0.18, now + offset + 0.015);
        kEnv.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.28);
        kick.connect(kEnv);
        kEnv.connect(destination);
        kick.start(now + offset);
        kick.stop(now + offset + 0.3);
      });
    };

    this.chordTimer = window.setInterval(playBeat, 3600);
  }

  private startThunderLoop(destination: AudioNode) {
    const triggerRumble = () => {
      const ch = this.channels.get('thunder');
      if (!this.ctx || !ch || !ch.active) return;

      const now = this.ctx.currentTime;
      const buf = this.createNoiseBuffer('brown', 3.5);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.55, now + 0.55);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

      src.connect(env);
      env.connect(destination);
      src.start(now);
      src.stop(now + 3.5);
    };

    this.thunderTimer = window.setInterval(() => {
      if (Math.random() > 0.35) triggerRumble();
    }, 5200);
  }

  private startCrackleLoop(destination: AudioNode) {
    this.crackleTimer = window.setInterval(() => {
      const ch = this.channels.get('fireplace');
      if (!this.ctx || !ch || !ch.active || Math.random() < 0.35) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(900 + Math.random() * 1800, now);
      env.gain.setValueAtTime(0.06, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
      osc.connect(env);
      env.connect(destination);
      osc.start(now);
      osc.stop(now + 0.03);
    }, 220);
  }

  private startTypingLoop(destination: AudioNode) {
    this.typingTimer = window.setInterval(() => {
      const ch = this.channels.get('typing');
      if (!this.ctx || !ch || !ch.active || Math.random() < 0.32) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320 + Math.random() * 260, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.03);
      env.gain.setValueAtTime(0.14, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
      osc.connect(env);
      env.connect(destination);
      osc.start(now);
      osc.stop(now + 0.045);
    }, 150);
  }

  syncChannel(id: SoundId, active: boolean, volume: number) {
    if (active && !this.ensureContext()) return;
    const ch = this.channels.get(id);
    if (!ch || !this.ctx) return;

    ch.active = active;
    ch.volume = Math.max(0, Math.min(1, volume));
    const target = active ? ch.volume * ch.baseScale : 0;
    ch.gain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
  }

  setMaster(volume: number, muted: boolean) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.1);
    }
  }

  playNotificationChime(kind: 'focus' | 'break' = 'focus') {
    if (!this.ensureContext() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freqs = kind === 'focus' ? [523.25, 659.25, 783.99] : [392.0, 523.25];
    freqs.forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      const env = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.15);
      env.gain.setValueAtTime(0.0001, now + i * 0.15);
      env.gain.exponentialRampToValueAtTime(0.15, now + i * 0.15 + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.15 + 1.4);
      osc.connect(env);
      env.connect(this.ctx!.destination);
      osc.start(now + i * 0.15);
      osc.stop(now + i * 0.15 + 1.45);
    });
  }

  dispose() {
    if (this.chordTimer) clearInterval(this.chordTimer);
    if (this.thunderTimer) clearInterval(this.thunderTimer);
    if (this.typingTimer) clearInterval(this.typingTimer);
    if (this.crackleTimer) clearInterval(this.crackleTimer);
  }
}

export const audioEngine = new StudioAudioEngine();
