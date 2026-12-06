import type { DriveMode, MissionMusicStyle } from './types';

// Musical frequencies (Hz) for procedural dynamic mission scores
const STEALTH_BASS = [73.42, 0, 73.42, 0, 87.31, 0, 65.41, 0, 73.42, 0, 0, 82.41, 69.3, 0, 65.41, 0];
const ACTION_BASS = [
  82.41, 82.41, 98.0, 82.41, 110.0, 82.41, 98.0, 123.47,
  82.41, 82.41, 98.0, 82.41, 73.42, 73.42, 98.0, 73.42,
];
const ACTION_LEAD = [
  329.63, 0, 0, 392.0, 440.0, 0, 392.0, 0,
  329.63, 0, 293.66, 0, 392.0, 0, 329.63, 0,
];
const RACE_BASS = [
  110.0, 110.0, 220.0, 110.0, 87.31, 87.31, 174.61, 87.31,
  98.0, 98.0, 196.0, 98.0, 130.81, 130.81, 123.47, 98.0,
];
const RACE_ARP = [
  440.0, 523.25, 659.25, 523.25, 349.23, 440.0, 523.25, 440.0,
  392.0, 493.88, 587.33, 493.88, 523.25, 659.25, 783.99, 659.25,
];
const SKY_BASS = [
  98.0, 0, 98.0, 98.0, 116.54, 0, 116.54, 116.54,
  130.81, 0, 130.81, 130.81, 87.31, 0, 98.0, 0,
];
const SKY_LEAD = [
  392.0, 0, 0, 0, 466.16, 0, 587.33, 0,
  523.25, 0, 0, 466.16, 440.0, 0, 392.0, 0,
];

export class StreetAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private breezeGain: GainNode | null = null;
  private kettleGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenPhase = 0;
  private crowdGain: GainNode | null = null;
  private crowdPhase = 0;
  private streetHornTimer = 5.5;
  private enabled = false;
  private userMutedExplicitly = false;
  private nightAmount = 0;
  private birdTimer = 1.8;
  private cricketTimer = 0.4;
  private rotorTimer = 0;
  private noiseBuffer: AudioBuffer | null = null;

  // Dynamic mission score sequencer
  private musicStyle: MissionMusicStyle = 'none';
  private musicStep = 0;
  private musicTimer = 0;

  isEnabled(): boolean {
    return this.enabled;
  }

  setMusicStyle(style: MissionMusicStyle): void {
    if (this.musicStyle === style) return;
    this.musicStyle = style;
    this.musicStep = 0;
    this.musicTimer = 0.05;
  }

  /** Enables audio on user mission-launch gesture unless user explicitly muted it. */
  ensureEnabledForMission(): boolean {
    if (!this.userMutedExplicitly && !this.enabled) {
      this.setEnabled(true, false);
    }
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.42;
      this.musicGain.connect(this.masterGain);

      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 2;
      const buf = this.ctx.createBuffer(1, length, sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0,
        b1 = 0,
        b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.06) * 0.65;
      }
      this.noiseBuffer = buf;

      // Outdoor breeze + river/city ambient hum
      const breezeSrc = this.ctx.createBufferSource();
      breezeSrc.buffer = buf;
      breezeSrc.loop = true;
      const breezeFilter = this.ctx.createBiquadFilter();
      breezeFilter.type = 'lowpass';
      breezeFilter.frequency.value = 340;
      this.breezeGain = this.ctx.createGain();
      this.breezeGain.gain.value = 0.2;
      breezeSrc.connect(breezeFilter);
      breezeFilter.connect(this.breezeGain);
      this.breezeGain.connect(this.masterGain);
      breezeSrc.start();

      // Boiling tea kettle hiss near Mamar Tong Dokan
      const kettleSrc = this.ctx.createBufferSource();
      kettleSrc.buffer = buf;
      kettleSrc.loop = true;
      const kettleFilter = this.ctx.createBiquadFilter();
      kettleFilter.type = 'bandpass';
      kettleFilter.frequency.value = 2600;
      kettleFilter.Q.value = 2.4;
      this.kettleGain = this.ctx.createGain();
      this.kettleGain.gain.value = 0.0;
      kettleSrc.connect(kettleFilter);
      kettleFilter.connect(this.kettleGain);
      this.kettleGain.connect(this.masterGain);
      kettleSrc.start();

      // Continuous procedural engine oscillator (CNG / Car / Supercar / Armored Boat / Heli)
      const engOsc = this.ctx.createOscillator();
      engOsc.type = 'sawtooth';
      engOsc.frequency.value = 65;
      const engFilter = this.ctx.createBiquadFilter();
      engFilter.type = 'lowpass';
      engFilter.frequency.value = 220;
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0.0;
      engOsc.connect(engFilter);
      engFilter.connect(this.engineGain);
      this.engineGain.connect(this.masterGain);
      engOsc.start();
      this.engineOsc = engOsc;
      this.engineFilter = engFilter;

      // Monsoon rain hiss (bandpass-filtered pink noise)
      const rainSrc = this.ctx.createBufferSource();
      rainSrc.buffer = buf;
      rainSrc.loop = true;
      const rainFilter = this.ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 1450;
      rainFilter.Q.value = 0.55;
      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = 0.0;
      rainSrc.connect(rainFilter);
      rainFilter.connect(this.rainGain);
      this.rainGain.connect(this.masterGain);
      rainSrc.start();

      // Police / RAB / BGB emergency siren oscillator
      const sirOsc = this.ctx.createOscillator();
      sirOsc.type = 'triangle';
      sirOsc.frequency.value = 640;
      const sirFilter = this.ctx.createBiquadFilter();
      sirFilter.type = 'bandpass';
      sirFilter.frequency.value = 980;
      sirFilter.Q.value = 1.2;
      this.sirenGain = this.ctx.createGain();
      this.sirenGain.gain.value = 0.0;
      sirOsc.connect(sirFilter);
      sirFilter.connect(this.sirenGain);
      this.sirenGain.connect(this.masterGain);
      sirOsc.start();
      this.sirenOsc = sirOsc;

      // Subtle Bangladeshi bazar/footpath crowd chatter murmur (dual formant bandpass pink noise)
      const crowdSrcA = this.ctx.createBufferSource();
      crowdSrcA.buffer = buf;
      crowdSrcA.loop = true;
      const crowdFilterA = this.ctx.createBiquadFilter();
      crowdFilterA.type = 'bandpass';
      crowdFilterA.frequency.value = 620;
      crowdFilterA.Q.value = 1.5;

      const crowdSrcB = this.ctx.createBufferSource();
      crowdSrcB.buffer = buf;
      crowdSrcB.loop = true;
      const crowdFilterB = this.ctx.createBiquadFilter();
      crowdFilterB.type = 'bandpass';
      crowdFilterB.frequency.value = 1180;
      crowdFilterB.Q.value = 2.1;

      this.crowdGain = this.ctx.createGain();
      this.crowdGain.gain.value = 0.0;
      crowdSrcA.connect(crowdFilterA);
      crowdFilterA.connect(this.crowdGain);
      crowdSrcB.connect(crowdFilterB);
      crowdFilterB.connect(this.crowdGain);
      this.crowdGain.connect(this.masterGain);
      crowdSrcA.start(0, 0.2);
      crowdSrcB.start(0, 1.1);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(next: boolean, explicitUserAction = true): void {
    this.enabled = next;
    if (explicitUserAction) {
      this.userMutedExplicitly = !next;
    }
    if (next) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        const t = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(t);
        this.masterGain.gain.setTargetAtTime(0.42, t, 0.12);
      }
    } else if (this.ctx && this.masterGain) {
      const t = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(t);
      this.masterGain.gain.setTargetAtTime(0.0001, t, 0.1);
    }
  }

  toggle(): boolean {
    this.setEnabled(!this.enabled, true);
    return this.enabled;
  }

  updateAmbient(
    dt: number,
    nightAmount: number,
    distToTong: number,
    driveMode: DriveMode,
    speed: number,
    isSpeedboat: boolean,
    rainAmount = 0,
    wantedStars = 0,
    nearestCopDist = 999,
    crowdDensity = 0
  ): void {
    this.nightAmount = nightAmount;
    if (!this.enabled || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;

    const t = this.ctx.currentTime;
    if (this.kettleGain) {
      const prox = Math.max(0, 1 - distToTong / 14);
      this.kettleGain.gain.setTargetAtTime(prox * prox * 0.12, t, 0.15);
    }

    // Monsoon rain sound bed
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(rainAmount * 0.24, t, 0.35);
    }

    // Bustling footpath / Swarnapatti / Shaheed Minar crowd murmur & occasional distant street horns
    if (this.crowdGain) {
      this.crowdPhase += dt * 1.4;
      const flutter = 0.84 + 0.16 * Math.sin(this.crowdPhase * 2.1) * Math.cos(this.crowdPhase * 0.9);
      const rainDuck = Math.max(0.25, 1 - rainAmount * 0.65);
      const musicDuck = this.musicStyle === 'none' ? 1 : 0.3;
      const nightScale = 1 - nightAmount * 0.28;
      const target = Math.max(0, Math.min(1, crowdDensity)) * 0.068 * flutter * rainDuck * musicDuck * nightScale;
      this.crowdGain.gain.setTargetAtTime(target, t, 0.25);
    }
    if (crowdDensity > 0.25 && this.musicStyle === 'none' && rainAmount < 0.7) {
      this.streetHornTimer -= dt * (0.7 + crowdDensity * 0.6);
      if (this.streetHornTimer <= 0) {
        this.streetHornTimer = 6.5 + Math.random() * 8.5;
        if (Math.random() < 0.58) {
          this.playRickshawBell(19 + Math.random() * 11);
        } else {
          this.playCngHorn(24 + Math.random() * 14);
        }
      }
    }

    // Police / RAB-11 / BGB emergency wail & yelp siren based on proximity & tier
    if (this.sirenOsc && this.sirenGain) {
      if (wantedStars > 0 && nearestCopDist < 120) {
        const rate = wantedStars >= 5 ? 5.6 : wantedStars >= 3 ? 3.8 : 2.1;
        this.sirenPhase += dt * rate;
        const sweep = 0.5 + 0.5 * Math.sin(this.sirenPhase * Math.PI * 2 * 0.42);
        const freq =
          wantedStars >= 3
            ? 620 + sweep * 560 // Urgent RAB/BGB yelp
            : 540 + (sweep > 0.5 ? 290 : 0); // Classic two-tone BD police siren
        const atten = Math.max(0.08, 1 - nearestCopDist / 120);
        this.sirenOsc.frequency.setTargetAtTime(freq, t, 0.04);
        this.sirenGain.gain.setTargetAtTime(atten * atten * 0.095, t, 0.12);
      } else {
        this.sirenGain.gain.setTargetAtTime(0.0, t, 0.18);
      }
    }

    // Duck breeze slightly during intense mission score
    if (this.breezeGain) {
      this.breezeGain.gain.setTargetAtTime(this.musicStyle === 'none' ? 0.2 : 0.09, t, 0.25);
    }

    if (this.engineOsc && this.engineGain && this.engineFilter) {
      if (isSpeedboat || driveMode === 'armored_boat') {
        this.engineOsc.frequency.setTargetAtTime(102 + speed * 4.4, t, 0.08);
        this.engineFilter.frequency.setTargetAtTime(280 + speed * 12, t, 0.08);
        this.engineGain.gain.setTargetAtTime(0.045 + Math.min(0.055, speed * 0.002), t, 0.1);
      } else if (driveMode === 'helicopter') {
        // Low turbine whine + rhythmic chopper blade thump below
        this.engineOsc.frequency.setTargetAtTime(92 + speed * 1.1, t, 0.1);
        this.engineFilter.frequency.setTargetAtTime(240, t, 0.1);
        this.engineGain.gain.setTargetAtTime(0.04, t, 0.12);
        this.rotorTimer -= dt;
        if (this.rotorTimer <= 0) {
          this.rotorTimer = Math.max(0.075, 0.115 - speed * 0.0009);
          this.playRotorThump();
        }
      } else if (driveMode === 'supercar') {
        // Screaming V10 / GT gear-shifting whine
        const gearSpeed = (speed % 16) + speed * 0.42;
        this.engineOsc.frequency.setTargetAtTime(64 + gearSpeed * 4.6, t, 0.06);
        this.engineFilter.frequency.setTargetAtTime(340 + speed * 14, t, 0.06);
        this.engineGain.gain.setTargetAtTime(0.032 + Math.min(0.065, speed * 0.0018), t, 0.08);
      } else if (driveMode === 'cng') {
        this.engineOsc.frequency.setTargetAtTime(58 + speed * 4.8, t, 0.08);
        this.engineFilter.frequency.setTargetAtTime(220, t, 0.08);
        this.engineGain.gain.setTargetAtTime(0.032 + Math.min(0.05, speed * 0.003), t, 0.1);
      } else if (driveMode === 'car') {
        this.engineOsc.frequency.setTargetAtTime(48 + speed * 3.2, t, 0.08);
        this.engineFilter.frequency.setTargetAtTime(250, t, 0.08);
        this.engineGain.gain.setTargetAtTime(0.025 + Math.min(0.055, speed * 0.002), t, 0.1);
      } else {
        this.engineGain.gain.setTargetAtTime(0.0, t, 0.12);
      }
    }

    // Dynamic AAA Mission Background Music Step Sequencer
    if (this.musicStyle !== 'none') {
      const stepDuration =
        this.musicStyle === 'race'
          ? 0.105 // ~143 BPM 16ths
          : this.musicStyle === 'action'
          ? 0.114 // ~132 BPM 16ths
          : this.musicStyle === 'sky'
          ? 0.122 // ~123 BPM 16ths
          : 0.165; // ~91 BPM tense stealth pulse
      this.musicTimer -= dt;
      if (this.musicTimer <= 0) {
        this.musicTimer += stepDuration;
        this.triggerMusicStep(this.musicStyle, this.musicStep, stepDuration);
        this.musicStep = (this.musicStep + 1) % 16;
      }
    } else {
      // Relaxed neighborhood birds & crickets during free roam
      if (this.nightAmount < 0.65) {
        this.birdTimer -= dt;
        if (this.birdTimer <= 0) {
          this.birdTimer = 3.2 + Math.random() * 4.8;
          this.playBirdChirp((1 - this.nightAmount) * 0.055);
        }
      }
      if (this.nightAmount > 0.25) {
        this.cricketTimer -= dt;
        if (this.cricketTimer <= 0) {
          this.cricketTimer = 0.85 + Math.random() * 1.4;
          this.playCricketChirp(this.nightAmount * 0.028);
        }
      }
    }
  }

  private triggerMusicStep(style: MissionMusicStyle, step: number, dur: number): void {
    if (!this.ctx || !this.musicGain) return;
    const t = this.ctx.currentTime;

    if (style === 'stealth') {
      const b = STEALTH_BASS[step];
      if (b > 0) this.synthBass(b, t, dur * 1.5, 0.17, 220, 'triangle');
      if (step % 2 === 1) this.synthHiHat(t, 0.022, 4800);
      if (step === 0 || step === 10) this.synthKick(t, 0.14, 78);
      if (step === 6 || step === 14) {
        this.synthLead(step === 6 ? 587.33 : 523.25, t, 0.28, 0.032, 'sine');
      }
      return;
    }

    if (style === 'action') {
      const b = ACTION_BASS[step];
      this.synthBass(b, t, dur * 0.88, 0.14, 420, 'sawtooth');
      if (step === 0 || step === 4 || step === 8 || step === 10 || step === 12) {
        this.synthKick(t, 0.22, 118);
      }
      if (step === 4 || step === 12) this.synthSnare(t, 0.11);
      if (step % 2 === 0) this.synthHiHat(t, 0.032, 6800);
      const l = ACTION_LEAD[step];
      if (l > 0) this.synthLead(l, t, dur * 1.35, 0.055, 'sawtooth');
      return;
    }

    if (style === 'race') {
      this.synthBass(RACE_BASS[step], t, dur * 0.82, 0.145, 520, 'sawtooth');
      if (step % 4 === 0) this.synthKick(t, 0.24, 130);
      if (step === 4 || step === 12) this.synthSnare(t, 0.12);
      if (step % 2 === 1) this.synthHiHat(t, 0.04, 8200);
      this.synthLead(RACE_ARP[step], t, dur * 0.72, 0.045, 'triangle');
      return;
    }

    if (style === 'sky') {
      const b = SKY_BASS[step];
      if (b > 0) this.synthBass(b, t, dur * 1.1, 0.16, 360, 'sawtooth');
      if (step === 0 || step === 6 || step === 8 || step === 14) this.synthKick(t, 0.2, 108);
      if (step === 4 || step === 12) this.synthSnare(t, 0.09);
      const l = SKY_LEAD[step];
      if (l > 0) this.synthLead(l, t, dur * 2.2, 0.06, 'sawtooth');
    }
  }

  private synthBass(
    freq: number,
    t: number,
    dur: number,
    vol: number,
    cutoff: number,
    type: OscillatorType
  ): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 1.35, t);
    filter.frequency.exponentialRampToValueAtTime(cutoff * 0.5, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private synthLead(
    freq: number,
    t: number,
    dur: number,
    vol: number,
    type: OscillatorType
  ): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    filter.type = 'lowpass';
    filter.frequency.value = 1600;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private synthKick(t: number, vol: number, startFreq: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.11);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  private synthSnare(t: number, vol: number): void {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1850;
    filter.Q.value = 0.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    src.start(t, Math.random() * 1.2, 0.12);
  }

  private synthHiHat(t: number, vol: number, freq: number): void {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    src.start(t, Math.random() * 1.4, 0.04);
  }

  private playRotorThump(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(t, Math.random(), 0.075);
  }

  // =========================================================================
  // CINEMATIC MISSION SFX
  // =========================================================================

  playMissionStart(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    // Deep AAA cinematic brass drop
    for (const freq of [55, 110, 164.81]) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * 1.02, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.2);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, t);
      filter.frequency.exponentialRampToValueAtTime(220, t + 1.15);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 1.3);
    }
  }

  playMissionSuccess(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
    chord.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const st = t + i * 0.085;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.13, st + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.95);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 1.0);
    });
  }

  playMissionFail(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const notes = [220, 196, 164.81, 130.81];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const st = t + i * 0.14;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, st);
      filter.type = 'lowpass';
      filter.frequency.value = 500;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.1, st + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.35);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.38);
    });
  }

  playNitroBoost(): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, t);
    filter.frequency.exponentialRampToValueAtTime(2800, t + 0.38);
    filter.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(t, 0, 0.56);
  }

  playAlarmAlert(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(780, t);
    osc.frequency.linearRampToValueAtTime(1040, t + 0.11);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.065, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  playImpactHit(heavy = false): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = heavy ? 520 : 950;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(heavy ? 0.28 : 0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (heavy ? 0.28 : 0.16));
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(t, Math.random() * 0.8, 0.3);

    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(heavy ? 125 : 170, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.2);
    og.gain.setValueAtTime(heavy ? 0.25 : 0.14, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(og);
    og.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  playWaterCannon(): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, t);
    filter.frequency.exponentialRampToValueAtTime(380, t + 0.28);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(t, Math.random() * 0.5, 0.34);
  }

  playCheckpointPing(idx = 0): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const pitch = 587.33 * Math.pow(1.04, idx % 10);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.setValueAtTime(pitch * 1.25, t + 0.06);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.28);
  }

  // =========================================================================
  // AMBIENT & NEIGHBORHOOD SFX
  // =========================================================================

  private playBirdChirp(volume: number): void {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const base = 1900 + Math.random() * 900;
    const count = Math.random() > 0.4 ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const start = t + i * 0.14;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, start);
      osc.frequency.exponentialRampToValueAtTime(base * 1.38, start + 0.06);
      osc.frequency.exponentialRampToValueAtTime(base * 0.92, start + 0.11);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.13);
    }
  }

  private playCricketChirp(volume: number): void {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const freq = 4200 + Math.random() * 450;
    for (let i = 0; i < 4; i++) {
      const start = t + i * 0.048;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.036);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.04);
    }
  }

  playRickshawBell(distance = 8): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const atten = Math.max(0.05, Math.min(1, 1 - distance / 34));
    const t = this.ctx.currentTime;
    for (let ring = 0; ring < 2; ring++) {
      const st = t + ring * 0.16;
      for (const [freq, amp] of [
        [2480, 0.11],
        [4990, 0.05],
      ] as const) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(amp * atten, st + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.28);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(st);
        osc.stop(st + 0.3);
      }
    }
  }

  playCngHorn(distance = 8): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const atten = Math.max(0.04, Math.min(1, 1 - distance / 42));
    const t = this.ctx.currentTime;
    for (let beep = 0; beep < 2; beep++) {
      const st = t + beep * 0.17;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(495, st);
      filter.type = 'bandpass';
      filter.frequency.value = 980;
      filter.Q.value = 3.2;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.11 * atten, st + 0.015);
      g.gain.setValueAtTime(0.09 * atten, st + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.13);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.14);
    }
  }

  playCarHorn(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    for (const freq of [392, 493.88]) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      filter.type = 'lowpass';
      filter.frequency.value = 1100;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.02);
      g.gain.setValueAtTime(0.075, t + 0.2);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.3);
    }
  }

  playFerryHorn(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    for (const freq of [110, 165]) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.12);
      g.gain.setValueAtTime(0.08, t + 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.92);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.96);
    }
  }

  playFootstep(running: boolean, onGrass: boolean): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = onGrass ? 620 + Math.random() * 140 : 950 + Math.random() * 240;
    filter.Q.value = onGrass ? 1.0 : 1.6;
    const g = this.ctx.createGain();
    const peak = running ? 0.14 : 0.075;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(t, Math.random() * 1.4, 0.08);
  }

  playJump(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(170, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  playLand(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.15, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  playCollect(streak = 1): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const baseShift = Math.min(streak - 1, 5) * 0.06;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      if (!this.ctx || !this.masterGain) return;
      const st = t + i * 0.055;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n * (1 + baseShift), st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.12, st + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.34);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.36);
    });
  }

  playChaaSip(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const st = t + i * 0.09;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2850 + i * 320, st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.11, st + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.14);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.16);
    }
    for (const freq of [392, 493.88, 587.33, 783.99]) {
      const st = t + 0.16;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.065, st + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.55);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.58);
    }
  }

  playGarageRepair(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    // Double metallic wrench ratchet click + bright confirmation chord
    for (let i = 0; i < 3; i++) {
      const st = t + i * 0.075;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(920 + i * 160, st);
      osc.frequency.exponentialRampToValueAtTime(320, st + 0.045);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.09, st + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.055);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.06);
    }
    for (const freq of [523.25, 659.25, 783.99]) {
      const st = t + 0.24;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.08, st + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.42);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.45);
    }
  }

  playSprayPaint(): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(3600, t);
    f.frequency.exponentialRampToValueAtTime(5200, t + 0.35);
    f.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
    src.connect(f);
    f.connect(g);
    g.connect(this.masterGain);
    src.start(t);
    src.stop(t + 0.52);
  }

  playWantedStarUp(stars: number): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const base = 180 + stars * 34;
    for (let i = 0; i < 2; i++) {
      const st = t + i * 0.11;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(base * (i === 0 ? 1 : 1.25), st);
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 950;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.11, st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.28);
      osc.connect(filt);
      filt.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.3);
    }
  }

  playBustedGavel(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    // Heavy wooden gavel knock + deep drop
    for (let i = 0; i < 2; i++) {
      const st = t + i * 0.22;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195 - i * 35, st);
      osc.frequency.exponentialRampToValueAtTime(48, st + 0.18);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.28, st + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.26);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.28);
    }
  }

  playBailCleared(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    [392.0, 493.88, 587.33, 783.99].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const st = t + i * 0.065;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.1, st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.45);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.48);
    });
  }

  playStoreAlarm(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const st = t + i * 0.22;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(i === 0 ? 1120 : 860, st);
      osc.frequency.linearRampToValueAtTime(i === 0 ? 1380 : 1080, st + 0.16);
      filter.type = 'bandpass';
      filter.frequency.value = 1450;
      filter.Q.value = 1.6;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.115, st + 0.012);
      g.gain.setValueAtTime(0.095, st + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.19);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.21);
    }
  }

  playLootBagTick(progress = 0): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const pitch = 1850 + Math.min(1, progress) * 780;
    for (let i = 0; i < 2; i++) {
      const st = t + i * 0.055;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch * (i === 0 ? 1 : 1.24), st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.075, st + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.11);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.12);
    }
  }

  playLootBanked(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const st = t + i * 0.065;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.13, st + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.65);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(st);
      osc.stop(st + 0.68);
    });
  }

  playTrainHorn(distance = 30): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const atten = Math.max(0.04, Math.min(1, 1 - distance / 135));
    const t = this.ctx.currentTime;
    // Classic Bangladesh Railway dual-chime diesel locomotive horn
    for (const freq of [146.83, 185.0, 220.0]) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      filter.type = 'lowpass';
      filter.frequency.value = 580;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.068 * atten, t + 0.12);
      g.gain.setValueAtTime(0.062 * atten, t + 0.72);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 1.2);
    }
  }

  playCrossingBell(distance = 16): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const atten = Math.max(0.03, Math.min(1, 1 - distance / 42));
    const t = this.ctx.currentTime;
    for (const [freq, amp] of [
      [1320, 0.085],
      [2640, 0.035],
    ] as const) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp * atten, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.36);
    }
  }

  dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.breezeGain = null;
      this.kettleGain = null;
      this.engineOsc = null;
      this.engineFilter = null;
      this.engineGain = null;
      this.rainGain = null;
      this.sirenOsc = null;
      this.sirenGain = null;
      this.crowdGain = null;
      this.noiseBuffer = null;
    }
  }
}

export function triggerHaptic(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore restricted haptic environments
  }
}
