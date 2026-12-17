class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume = 0.14,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, volume = 0.12, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;

    const gain = ctx.createGain();
    gain.gain.value = volume;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(ctx.currentTime + delay);
  }

  playClick() {
    this.playTone(620, 780, 0.06, 'triangle', 0.08);
  }

  playSlash() {
    this.playNoise(0.14, 0.16);
    this.playTone(460, 120, 0.15, 'sawtooth', 0.1);
  }

  playShield() {
    this.playTone(320, 540, 0.14, 'triangle', 0.12);
    this.playTone(640, 880, 0.18, 'sine', 0.09, 0.05);
  }

  playSkill() {
    this.playTone(280, 620, 0.18, 'sawtooth', 0.11);
    this.playTone(540, 920, 0.22, 'square', 0.07, 0.08);
    this.playNoise(0.24, 0.14, 0.12);
  }

  playDragonSummon() {
    this.playTone(150, 480, 0.28, 'sawtooth', 0.14);
    this.playTone(320, 140, 0.35, 'triangle', 0.13, 0.12);
    this.playNoise(0.32, 0.16, 0.1);
  }

  playUltimateCutIn() {
    this.playTone(330, 660, 0.16, 'triangle', 0.14, 0);
    this.playTone(493.88, 987.77, 0.26, 'sawtooth', 0.11, 0.08);
    this.playTone(659.25, 1318.5, 0.35, 'triangle', 0.14, 0.16);
  }

  playUltimateExplosion(isCrit: boolean) {
    this.playNoise(0.45, 0.24);
    this.playTone(160, 42, 0.48, 'sawtooth', 0.18);
    if (isCrit) {
      this.playTone(523.25, 523.25, 0.12, 'triangle', 0.14, 0.04);
      this.playTone(659.25, 659.25, 0.12, 'triangle', 0.14, 0.12);
      this.playTone(783.99, 783.99, 0.16, 'triangle', 0.15, 0.2);
      this.playTone(1046.5, 1046.5, 0.35, 'square', 0.11, 0.28);
    }
  }

  playHurt() {
    this.playTone(210, 75, 0.16, 'square', 0.12);
    this.playNoise(0.12, 0.13);
  }

  playQuizTick() {
    this.playTone(880, 880, 0.04, 'sine', 0.06);
  }

  playQuizCorrect() {
    this.playTone(523.25, 523.25, 0.1, 'triangle', 0.14, 0);
    this.playTone(659.25, 659.25, 0.1, 'triangle', 0.14, 0.08);
    this.playTone(783.99, 1046.5, 0.24, 'triangle', 0.16, 0.16);
  }

  playQuizWrong() {
    this.playTone(240, 140, 0.18, 'sawtooth', 0.12, 0);
    this.playTone(180, 110, 0.24, 'sawtooth', 0.12, 0.14);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.playTone(f, f, i === 3 ? 0.45 : 0.12, 'triangle', 0.14, i * 0.11);
    });
  }

  playDefeat() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((f, i) => {
      this.playTone(f, f * 0.96, 0.24, 'sawtooth', 0.09, i * 0.16);
    });
  }

  playLevelUp() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((f, i) => {
      this.playTone(f, f, 0.18, 'triangle', 0.13, i * 0.08);
    });
  }
}

export const soundEngine = new SoundEngine();
