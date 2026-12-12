// Dedicated looping local MP3 ambient soundscape controller for Hexago Park levels
// Runs at a very soft background-noise level underneath music and voice narration.

export type AmbientLevelKey = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 'bonus' | 'bonus2';

export const LEVEL_AMBIENT_TRACKS: Record<AmbientLevelKey, string> = {
  1: '/assets/audio/ambient-level-1.mp3',
  2: '/assets/audio/ambient-level-2.mp3',
  3: '/assets/audio/ambient-level-3.mp3',
  4: '/assets/audio/ambient-level-4.mp3',
  5: '/assets/audio/ambient-level-5.mp3',
  6: '/assets/audio/ambient-level-6.mp3',
  7: '/assets/audio/ambient-level-7.mp3',
  8: '/assets/audio/ambient-level-1.mp3',
  9: '/assets/audio/ambient-level-6.mp3',
  bonus: '/assets/audio/ambient-level-bonus.mp3',
  bonus2: '/assets/audio/ambient-level-bonus.mp3',
};

// Keep ambient ceiling deliberately very gentle (~16% linear gain at 100% slider)
const MAX_AMBIENT_GAIN = 0.16;

class AmbientAudioController {
  private audio: HTMLAudioElement | null = null;
  private currentSrc: string | null = null;
  private volumePercent = 45;
  private muted = false;
  private shouldBePlaying = false;
  private unlockBound = false;

  private getTargetVolume(): number {
    if (this.muted || this.volumePercent <= 0) return 0;
    const normalized = Math.max(0, Math.min(1, this.volumePercent / 100));
    return Math.max(0, Math.min(1, normalized * MAX_AMBIENT_GAIN));
  }

  private ensureAudio(src: string): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;

    if (!this.audio) {
      this.audio = new Audio(src);
      this.audio.loop = true;
      this.audio.preload = 'auto';
      this.currentSrc = src;
    } else if (this.currentSrc !== src) {
      this.audio.pause();
      this.audio.src = src;
      this.audio.loop = true;
      this.audio.currentTime = 0;
      this.currentSrc = src;
    }

    this.audio.volume = this.getTargetVolume();
    return this.audio;
  }

  private handleFirstUserGesture = (): void => {
    this.removeUnlockListeners();
    if (!this.shouldBePlaying || this.muted || this.volumePercent <= 0) return;
    if (!this.currentSrc) return;
    void this.tryPlay(this.currentSrc);
  };

  private bindUnlockListeners(): void {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    window.addEventListener('pointerdown', this.handleFirstUserGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener('keydown', this.handleFirstUserGesture, {
      capture: true,
      passive: true,
    });
  }

  private removeUnlockListeners(): void {
    if (!this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = false;
    window.removeEventListener('pointerdown', this.handleFirstUserGesture, {
      capture: true,
    });
    window.removeEventListener('keydown', this.handleFirstUserGesture, {
      capture: true,
    });
  }

  private async tryPlay(src: string): Promise<void> {
    const audio = this.ensureAudio(src);
    if (!audio || !this.shouldBePlaying || this.muted || this.volumePercent <= 0) {
      return;
    }

    audio.volume = this.getTargetVolume();
    if (!audio.paused) {
      this.removeUnlockListeners();
      return;
    }

    try {
      await audio.play();
      if (!this.shouldBePlaying || this.muted || this.volumePercent <= 0) {
        audio.pause();
        audio.currentTime = 0;
        return;
      }
      this.removeUnlockListeners();
    } catch {
      // Autoplay waiting for interaction; retry cleanly on next gesture while active
      if (this.shouldBePlaying) {
        this.bindUnlockListeners();
      }
    }
  }

  public start(level: AmbientLevelKey): void {
    const src = LEVEL_AMBIENT_TRACKS[level];
    this.shouldBePlaying = true;
    this.currentSrc = src;

    if (this.muted || this.volumePercent <= 0) {
      const audio = this.ensureAudio(src);
      if (audio) {
        audio.pause();
        audio.volume = 0;
      }
      return;
    }

    void this.tryPlay(src);
  }

  public stop(): void {
    this.shouldBePlaying = false;
    this.removeUnlockListeners();

    if (!this.audio) return;
    try {
      this.audio.pause();
      this.audio.currentTime = 0;
    } catch {
      // Ignore media element state errors during unmount
    }
  }

  public setVolumePercent(nextVal: number): void {
    const clamped = Math.max(0, Math.min(100, Math.round(nextVal)));
    this.volumePercent = clamped;

    if (clamped === 0) {
      this.muted = true;
      if (this.audio) {
        this.audio.volume = 0;
        this.audio.pause();
      }
      return;
    }

    if (this.muted) {
      this.muted = false;
    }

    if (this.audio) {
      this.audio.volume = this.getTargetVolume();
    }

    if (this.shouldBePlaying && this.currentSrc) {
      void this.tryPlay(this.currentSrc);
    }
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;

    if (!this.audio) {
      if (!nextMuted && this.shouldBePlaying && this.currentSrc && this.volumePercent > 0) {
        void this.tryPlay(this.currentSrc);
      }
      return;
    }

    if (nextMuted) {
      this.audio.volume = 0;
      this.audio.pause();
    } else {
      this.audio.volume = this.getTargetVolume();
      if (this.shouldBePlaying && this.currentSrc && this.volumePercent > 0) {
        void this.tryPlay(this.currentSrc);
      }
    }
  }

  public getVolumePercent(): number {
    return this.volumePercent;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}

export const ambientAudio = new AmbientAudioController();
