// Subtle Web Audio API synthesized crystalline chimes & scan effects (respects mute state)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(value: boolean): void {
    this.muted = value;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.045,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click(): void {
    this.playTone(540, 0.08, 'triangle', 0.028);
  }

  public hint(): void {
    this.playTone(620, 0.16, 'sine', 0.032, 0);
    this.playTone(830, 0.22, 'sine', 0.025, 0.07);
  }

  public levelOpen(): void {
    this.playTone(293.66, 0.28, 'sine', 0.026, 0);
    this.playTone(440, 0.32, 'sine', 0.024, 0.07);
    this.playTone(659.25, 0.42, 'triangle', 0.02, 0.14);
  }

  public scan(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.48);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.022, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.54);
  }

  public correct(): void {
    this.playTone(523.25, 0.18, 'sine', 0.04, 0);
    this.playTone(659.25, 0.2, 'sine', 0.04, 0.08);
    this.playTone(783.99, 0.34, 'sine', 0.042, 0.16);
  }

  public wrong(): void {
    this.playTone(260, 0.2, 'triangle', 0.04, 0);
    this.playTone(215, 0.3, 'triangle', 0.035, 0.1);
  }

  public unlock(): void {
    this.playTone(440, 0.2, 'sine', 0.038, 0);
    this.playTone(554.37, 0.22, 'sine', 0.038, 0.09);
    this.playTone(659.25, 0.25, 'sine', 0.04, 0.18);
    this.playTone(880, 0.45, 'sine', 0.045, 0.27);
  }
}

export const soundFX = new SoundEngine();
