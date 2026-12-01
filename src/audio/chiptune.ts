interface Note {
  freq: number;
  duration: number;
  delay?: number;
  wave?: OscillatorType;
  gain?: number;
  slideTo?: number;
}

class ChiptuneEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playSequence(notes: Note[]): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const startTime = ctx.currentTime;
    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const offset = note.delay ?? 0;
      const t0 = startTime + offset;
      const t1 = t0 + note.duration;

      osc.type = note.wave ?? 'square';
      osc.frequency.setValueAtTime(note.freq, t0);
      if (note.slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, note.slideTo), t1);
      }

      const peak = note.gain ?? 0.08;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t1 + 0.015);
    }
  }

  public click(): void {
    this.playSequence([{ freq: 540, duration: 0.04, wave: 'square', gain: 0.04 }]);
  }

  public pet(): void {
    this.playSequence([
      { freq: 660, duration: 0.06, delay: 0, wave: 'triangle', gain: 0.09 },
      { freq: 880, duration: 0.09, delay: 0.05, wave: 'triangle', gain: 0.09 },
    ]);
  }

  public whip(): void {
    // Crisp cartoon whip snap + comedic boing
    this.playSequence([
      { freq: 950, slideTo: 240, duration: 0.09, delay: 0, wave: 'sawtooth', gain: 0.08 },
      { freq: 220, slideTo: 520, duration: 0.11, delay: 0.06, wave: 'triangle', gain: 0.08 },
    ]);
  }

  public boing(): void {
    this.playSequence([
      { freq: 240, slideTo: 720, duration: 0.16, wave: 'triangle', gain: 0.09 },
    ]);
  }

  public bounce(): void {
    this.playSequence([{ freq: 340, slideTo: 210, duration: 0.05, wave: 'triangle', gain: 0.05 }]);
  }

  public snack(): void {
    this.playSequence([
      { freq: 440, duration: 0.05, delay: 0, wave: 'square', gain: 0.06 },
      { freq: 587, duration: 0.06, delay: 0.06, wave: 'square', gain: 0.06 },
      { freq: 784, duration: 0.08, delay: 0.12, wave: 'square', gain: 0.06 },
    ]);
  }

  public coin(): void {
    this.playSequence([
      { freq: 988, duration: 0.05, delay: 0, wave: 'square', gain: 0.055 },
      { freq: 1319, duration: 0.11, delay: 0.05, wave: 'square', gain: 0.055 },
    ]);
  }

  public adopt(): void {
    this.playSequence([
      { freq: 523, duration: 0.08, delay: 0, wave: 'triangle', gain: 0.09 },
      { freq: 659, duration: 0.08, delay: 0.08, wave: 'triangle', gain: 0.09 },
      { freq: 784, duration: 0.08, delay: 0.16, wave: 'triangle', gain: 0.09 },
      { freq: 1046, duration: 0.16, delay: 0.24, wave: 'triangle', gain: 0.1 },
    ]);
  }

  public focusDone(): void {
    this.playSequence([
      { freq: 523, duration: 0.1, delay: 0, wave: 'triangle', gain: 0.09 },
      { freq: 659, duration: 0.1, delay: 0.1, wave: 'triangle', gain: 0.09 },
      { freq: 784, duration: 0.1, delay: 0.2, wave: 'triangle', gain: 0.09 },
      { freq: 1046, duration: 0.22, delay: 0.3, wave: 'triangle', gain: 0.1 },
    ]);
  }

  public bonk(): void {
    this.playSequence([{ freq: 200, slideTo: 110, duration: 0.09, wave: 'sawtooth', gain: 0.06 }]);
  }
}

export const chiptune = new ChiptuneEngine();
