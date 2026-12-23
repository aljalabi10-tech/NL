export type SoundscapeMood = 'nightclub' | 'lounge' | 'bar' | 'terrace';

export interface SoundscapeProfile {
  id: SoundscapeMood;
  label: string;
  subtitle: string;
  bpm: number;
  baseFreq: number;
  chordRatios: number[];
  filterCutoff: number;
  noiseLevel: number;
  pulseDepth: number;
  oudPluck?: boolean;
}

export const GENRE_QUICK_PRESETS: Array<{
  id: SoundscapeMood;
  label: string;
  shortLabel: string;
  bpm: number;
}> = [
  { id: 'nightclub', label: 'Deep House', shortLabel: 'Deep House', bpm: 122 },
  { id: 'lounge', label: 'Arabic Oud Mix', shortLabel: 'Arabic Oud', bpm: 90 },
  { id: 'terrace', label: 'Rooftop Lounge', shortLabel: 'Rooftop', bpm: 98 },
];

export interface EqBandDef {
  id: string;
  label: string;
  freq: number;
  type: BiquadFilterType;
}

export const EQ_BANDS: EqBandDef[] = [
  { id: 'sub', label: '60Hz', freq: 60, type: 'lowshelf' },
  { id: 'low', label: '230Hz', freq: 230, type: 'peaking' },
  { id: 'mid', label: '910Hz', freq: 910, type: 'peaking' },
  { id: 'pres', label: '3.6k', freq: 3600, type: 'peaking' },
  { id: 'air', label: '10k', freq: 10000, type: 'highshelf' },
];

export type EqPresetId = 'flat' | 'bass' | 'club' | 'vocal' | 'air';

export interface EqPreset {
  id: EqPresetId;
  label: string;
  gains: [number, number, number, number, number];
}

export const EQ_PRESETS: EqPreset[] = [
  { id: 'flat', label: 'Flat', gains: [0, 0, 0, 0, 0] },
  { id: 'bass', label: 'Bass Lounge', gains: [6, 3, -1, 0, 1] },
  { id: 'club', label: 'Nightclub', gains: [7, 2, -2, 3, 5] },
  { id: 'vocal', label: 'Warm Mid', gains: [-2, 1, 4, 3, 0] },
  { id: 'air', label: 'Rooftop Air', gains: [-1, 0, 1, 4, 7] },
];

export function getProfileByGenre(mood: SoundscapeMood): SoundscapeProfile {
  if (mood === 'nightclub') {
    return {
      id: 'nightclub',
      label: 'Deep House',
      subtitle: '122 BPM rolling bass & velvet chords',
      bpm: 122,
      baseFreq: 110, // A2 minor
      chordRatios: [1, 1.1892, 1.4983, 1.7818], // Am7
      filterCutoff: 740,
      noiseLevel: 0.028,
      pulseDepth: 0.62,
      oudPluck: false,
    };
  }

  if (mood === 'lounge') {
    return {
      id: 'lounge',
      label: 'Arabic Oud Mix',
      subtitle: 'Hijaz maqam oud plucks & warm drone',
      bpm: 90,
      baseFreq: 146.83, // D3 Hijaz
      chordRatios: [1, 1.0595, 1.2599, 1.4983], // D Phrygian Dominant / Hijaz
      filterCutoff: 620,
      noiseLevel: 0.018,
      pulseDepth: 0.24,
      oudPluck: true,
    };
  }

  if (mood === 'terrace') {
    return {
      id: 'terrace',
      label: 'Rooftop Lounge',
      subtitle: 'Open-air breeze & sunset Cmaj7 groove',
      bpm: 98,
      baseFreq: 130.81, // C3
      chordRatios: [1, 1.2599, 1.4983, 1.8877], // Cmaj7
      filterCutoff: 780,
      noiseLevel: 0.042,
      pulseDepth: 0.3,
      oudPluck: false,
    };
  }

  return {
    id: 'bar',
    label: 'Amber Cocktail',
    subtitle: 'Soft Rhodes swells & vinyl room tone',
    bpm: 86,
    baseFreq: 123.47, // B2
    chordRatios: [1, 1.1892, 1.4983, 1.8877], // Bm(maj7)
    filterCutoff: 560,
    noiseLevel: 0.022,
    pulseDepth: 0.24,
    oudPluck: false,
  };
}

export function getSoundscapeProfile(
  venueType: string,
  themeVariant?: string
): SoundscapeProfile {
  const t = venueType.toLowerCase();
  const v = (themeVariant || '').toLowerCase();
  if (t.includes('nightclub') || v === 'indigo') return getProfileByGenre('nightclub');
  if (t.includes('lounge') || v === 'plum') return getProfileByGenre('lounge');
  if (t.includes('sports') || v === 'emerald') return getProfileByGenre('terrace');
  return getProfileByGenre('bar');
}

// D Hijaz scale intervals for authentic Arabic Oud melodic ornament plucks
const HIJAZ_RATIOS = [1, 1.0595, 1.2599, 1.3348, 1.4983, 1.5874, 1.8877, 2];

/**
 * 100% procedural Web Audio API ambient lounge soundscape generator
 * with live genre switching (Deep House, Arabic Oud Mix, Rooftop Lounge),
 * real 5-band parametric/shelving EQ, and AnalyserNode spectrum readout.
 */
export class VenueSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private eqInput: GainNode | null = null;
  private eqFilters: BiquadFilterNode[] = [];
  private analyser: AnalyserNode | null = null;
  private padGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private noiseSource: AudioBufferSourceNode | null = null;
  private lfo: OscillatorNode | null = null;
  private beatTimer: number | null = null;
  private playing = false;
  private volume = 0.5;
  private bandGains: number[] = [0, 0, 0, 0, 0];
  private profile: SoundscapeProfile;
  private chordStep = 0;

  constructor(venueType: string, themeVariant?: string) {
    this.profile = getSoundscapeProfile(venueType, themeVariant);
  }

  public getProfile(): SoundscapeProfile {
    return this.profile;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public getVolume(): number {
    return this.volume;
  }

  public getBandGains(): number[] {
    return [...this.bandGains];
  }

  public setVolume(next: number): void {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.ctx && this.masterGain && this.playing) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.3, this.ctx.currentTime, 0.1);
    }
  }

  public setBandGain(bandIndex: number, gainDb: number): void {
    if (bandIndex < 0 || bandIndex >= EQ_BANDS.length) return;
    const clamped = Math.max(-12, Math.min(12, gainDb));
    this.bandGains[bandIndex] = clamped;
    const filter = this.eqFilters[bandIndex];
    if (filter && this.ctx) {
      filter.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.05);
    }
  }

  public setAllBandGains(gains: number[]): void {
    EQ_BANDS.forEach((_, idx) => {
      this.setBandGain(idx, gains[idx] ?? 0);
    });
  }

  /**
   * Smoothly switch genres live without audio pops or resetting user EQ sliders.
   */
  public setGenre(mood: SoundscapeMood): SoundscapeProfile {
    this.profile = getProfileByGenre(mood);
    if (this.playing && this.ctx) {
      const now = this.ctx.currentTime;
      if (this.filterNode) {
        this.filterNode.frequency.setTargetAtTime(this.profile.filterCutoff * 2.1, now, 0.25);
      }
      if (this.noiseGain) {
        this.noiseGain.gain.setTargetAtTime(this.profile.noiseLevel * 0.9, now, 0.25);
      }
      this.oscillators.forEach((osc, idx) => {
        if (idx < this.profile.chordRatios.length) {
          osc.frequency.setTargetAtTime(
            this.profile.baseFreq * this.profile.chordRatios[idx],
            now,
            0.35
          );
        } else {
          osc.frequency.setTargetAtTime(this.profile.baseFreq * 0.5, now, 0.35);
        }
      });
      if (this.beatTimer !== null) {
        window.clearInterval(this.beatTimer);
      }
      const beatMs = Math.round(
        (60 / this.profile.bpm) * 1000 * (this.profile.id === 'nightclub' ? 1 : 1.5)
      );
      this.chordStep = 0;
      this.triggerSubPulse();
      this.beatTimer = window.setInterval(() => {
        this.triggerSubPulse();
      }, beatMs);
    }
    return this.profile;
  }

  public getSpectrumData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.playing) return false;
    this.analyser.getByteFrequencyData(target);
    return true;
  }

  public getFrequencyBinCount(): number {
    return this.analyser ? this.analyser.frequencyBinCount : 64;
  }

  private createReverbImpulse(ctx: AudioContext, seconds = 2.4, decay = 2.6): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return impulse;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(1, length, rate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 2.4;
    }
    return buf;
  }

  /** Synthesize warm plucked string timbre reminiscent of an Arabic Oud */
  private triggerOudPluck(): void {
    if (!this.ctx || !this.eqInput || !this.playing) return;
    const now = this.ctx.currentTime;
    const idx = [0, 2, 3, 4, 2, 1, 0, 5, 4, 3, 2, 1][this.chordStep % 12];
    const freq = this.profile.baseFreq * 2 * HIJAZ_RATIOS[idx % HIJAZ_RATIOS.length];

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 1.003, now); // Slight double-course oud detune

    const filt = this.ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(2400, now);
    filt.frequency.exponentialRampToValueAtTime(340, now + 0.65);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);

    osc1.connect(filt);
    osc2.connect(filt);
    filt.connect(env);
    env.connect(this.eqInput);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.85);
    osc2.stop(now + 0.85);
  }

  private triggerSubPulse(): void {
    if (!this.ctx || !this.eqInput || !this.playing) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.profile.id === 'nightclub' ? 108 : 78, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.16);

    const peak = this.profile.pulseDepth * 0.25;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    osc.connect(env);
    env.connect(this.eqInput);
    osc.start(now);
    osc.stop(now + 0.38);

    if (this.profile.oudPluck) {
      this.triggerOudPluck();
    }

    this.chordStep = (this.chordStep + 1) % 16;
    if (this.chordStep % 8 === 0 && this.oscillators.length > 0) {
      const shift = this.chordStep === 0 ? 1 : this.profile.id === 'lounge' ? 0.9438 : 0.8909;
      this.oscillators.forEach((padOsc, idx) => {
        const ratio = this.profile.chordRatios[idx % this.profile.chordRatios.length];
        const octave = idx >= 4 ? 0.5 : 1;
        padOsc.frequency.setTargetAtTime(
          this.profile.baseFreq * ratio * shift * octave,
          now,
          1.4
        );
      });
    }
  }

  public async start(): Promise<boolean> {
    if (this.playing) return true;

    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
      }

      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      this.stopNodesOnly();

      const ctx = this.ctx;
      const now = ctx.currentTime;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.setTargetAtTime(this.volume * 0.3, now, 0.32);
      masterGain.connect(ctx.destination);
      this.masterGain = masterGain;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;
      analyser.connect(masterGain);
      this.analyser = analyser;

      const eqInput = ctx.createGain();
      eqInput.gain.setValueAtTime(1.0, now);
      this.eqInput = eqInput;

      let prevNode: AudioNode = eqInput;
      const eqNodes: BiquadFilterNode[] = EQ_BANDS.map((def, idx) => {
        const biquad = ctx.createBiquadFilter();
        biquad.type = def.type;
        biquad.frequency.setValueAtTime(def.freq, now);
        if (def.type === 'peaking') {
          biquad.Q.setValueAtTime(1.0, now);
        }
        biquad.gain.setValueAtTime(this.bandGains[idx] ?? 0, now);
        prevNode.connect(biquad);
        prevNode = biquad;
        return biquad;
      });
      prevNode.connect(analyser);
      this.eqFilters = eqNodes;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(this.profile.filterCutoff * 2.1, now);
      filter.Q.setValueAtTime(0.95, now);
      this.filterNode = filter;

      const convolver = ctx.createConvolver();
      convolver.buffer = this.createReverbImpulse(ctx);
      const reverbGain = ctx.createGain();
      reverbGain.gain.setValueAtTime(0.45, now);
      filter.connect(reverbGain);
      reverbGain.connect(convolver);
      convolver.connect(eqInput);

      const padGain = ctx.createGain();
      padGain.gain.setValueAtTime(0.58, now);
      filter.connect(padGain);
      padGain.connect(eqInput);
      this.padGain = padGain;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.09, now);
      lfoGain.gain.setValueAtTime(240, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start(now);
      this.lfo = lfo;

      const oscs: OscillatorNode[] = [];
      this.profile.chordRatios.forEach((ratio, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(this.profile.baseFreq * ratio, now);
        osc.detune.setValueAtTime((idx - 1.5) * 6, now);
        oscGain.gain.setValueAtTime((idx % 2 === 0 ? 0.045 : 0.1) / (idx * 0.25 + 1), now);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start(now);
        oscs.push(osc);
      });

      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(this.profile.baseFreq * 0.5, now);
      subGain.gain.setValueAtTime(0.2, now);
      sub.connect(subGain);
      subGain.connect(filter);
      sub.start(now);
      oscs.push(sub);
      this.oscillators = oscs;

      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx);
      noise.loop = true;
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(1800, now);
      noiseFilter.Q.setValueAtTime(0.45, now);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(this.profile.noiseLevel * 0.9, now);
      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(eqInput);
      noise.start(now);
      this.noiseSource = noise;
      this.noiseGain = noiseGain;

      this.playing = true;
      this.chordStep = 0;

      const beatMs = Math.round(
        (60 / this.profile.bpm) * 1000 * (this.profile.id === 'nightclub' ? 1 : 1.5)
      );
      this.triggerSubPulse();
      this.beatTimer = window.setInterval(() => {
        this.triggerSubPulse();
      }, beatMs);

      return true;
    } catch {
      this.playing = false;
      return false;
    }
  }

  private stopNodesOnly(): void {
    if (this.beatTimer !== null) {
      window.clearInterval(this.beatTimer);
      this.beatTimer = null;
    }
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    });
    this.oscillators = [];

    if (this.lfo) {
      try {
        this.lfo.stop();
        this.lfo.disconnect();
      } catch {
        // ignore
      }
      this.lfo = null;
    }

    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
        this.noiseSource.disconnect();
      } catch {
        // ignore
      }
      this.noiseSource = null;
    }

    if (this.noiseGain) {
      try {
        this.noiseGain.disconnect();
      } catch {
        // ignore
      }
      this.noiseGain = null;
    }

    if (this.filterNode) {
      try {
        this.filterNode.disconnect();
      } catch {
        // ignore
      }
      this.filterNode = null;
    }

    if (this.padGain) {
      try {
        this.padGain.disconnect();
      } catch {
        // ignore
      }
      this.padGain = null;
    }

    this.eqFilters.forEach((f) => {
      try {
        f.disconnect();
      } catch {
        // ignore
      }
    });
    this.eqFilters = [];

    if (this.eqInput) {
      try {
        this.eqInput.disconnect();
      } catch {
        // ignore
      }
      this.eqInput = null;
    }

    if (this.analyser) {
      try {
        this.analyser.disconnect();
      } catch {
        // ignore
      }
      this.analyser = null;
    }
  }

  public stop(): void {
    if (!this.playing) return;
    this.playing = false;
    if (this.beatTimer !== null) {
      window.clearInterval(this.beatTimer);
      this.beatTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
      window.setTimeout(() => {
        if (!this.playing) this.stopNodesOnly();
      }, 360);
    } else {
      this.stopNodesOnly();
    }
  }

  public dispose(): void {
    this.playing = false;
    this.stopNodesOnly();
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // ignore
      }
      this.masterGain = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
