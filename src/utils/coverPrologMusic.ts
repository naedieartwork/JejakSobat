// Dedicated looping MP3 background music controller for Cover & Prologue screens

const BGM_SRC = '/assets/audio/bgm-cover-prolog.mp3';

class CoverPrologMusicPlayer {
  private audio: HTMLAudioElement | null = null;
  private volume = 0.55; // Comfortable default ~55%
  private muted = false;
  private ducked = false;
  private shouldBePlaying = false;
  private blockedByAutoplay = false;

  private fadeRafId: number | null = null;
  private duckRafId: number | null = null;
  private unlockBound = false;

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;

    if (!this.audio) {
      this.audio = new Audio(BGM_SRC);
      this.audio.loop = true;
      this.audio.preload = 'auto';
      this.audio.volume = this.getTargetVolume();
    }

    return this.audio;
  }

  private getTargetVolume(): number {
    if (this.muted) return 0;
    const clamped = Math.max(0, Math.min(1, this.volume));
    // Duck smoothly to ~20%-25% while voiceover MP3 plays so narration stays crisp
    const duckedTarget = Math.min(clamped * 0.42, 0.23);
    return Math.max(0, Math.min(1, this.ducked ? duckedTarget : clamped));
  }

  private cancelFade(): void {
    if (this.fadeRafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
  }

  private cancelDuckRamp(): void {
    if (this.duckRafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.duckRafId);
      this.duckRafId = null;
    }
  }

  private rampVolume(targetVol: number, durationMs = 180): void {
    if (!this.audio || typeof window === 'undefined') return;
    this.cancelDuckRamp();

    const audio = this.audio;
    const clampedTarget = Math.max(0, Math.min(1, targetVol));
    const startVol = Math.max(0, Math.min(1, audio.volume));
    const delta = clampedTarget - startVol;
    if (Math.abs(delta) < 0.005 || durationMs <= 0) {
      audio.volume = clampedTarget;
      return;
    }

    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = Math.max(0, Math.min(1, (now - startTime) / durationMs));
      audio.volume = Math.max(0, Math.min(1, startVol + delta * progress));
      if (progress < 1) {
        this.duckRafId = window.requestAnimationFrame(tick);
      } else {
        this.duckRafId = null;
      }
    };

    this.duckRafId = window.requestAnimationFrame(tick);
  }

  private handleFirstUserGesture = (): void => {
    this.removeUnlockListeners();
    if (!this.shouldBePlaying || this.muted) return;
    void this.tryPlay();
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

  private async tryPlay(): Promise<boolean> {
    const audio = this.ensureAudio();
    if (!audio) return false;

    this.cancelFade();
    audio.volume = this.getTargetVolume();

    if (!audio.paused) {
      this.blockedByAutoplay = false;
      this.removeUnlockListeners();
      return true;
    }

    try {
      await audio.play();
      this.blockedByAutoplay = false;
      this.removeUnlockListeners();
      return true;
    } catch {
      // Browser blocked autoplay prior to user interaction; retry on first gesture
      this.blockedByAutoplay = true;
      this.bindUnlockListeners();
      return false;
    }
  }

  public start(): void {
    this.shouldBePlaying = true;
    if (this.muted) {
      const audio = this.ensureAudio();
      if (audio) {
        audio.volume = 0;
      }
      return;
    }
    void this.tryPlay();
  }

  public unlockAndPlay(): void {
    this.shouldBePlaying = true;
    this.muted = false;
    void this.tryPlay();
  }

  public isWaitingForInteraction(): boolean {
    return (
      this.shouldBePlaying &&
      !this.muted &&
      (this.blockedByAutoplay || Boolean(this.audio?.paused))
    );
  }

  public stopWithFade(fadeMs = 300): void {
    this.shouldBePlaying = false;
    this.blockedByAutoplay = false;
    this.ducked = false;
    this.removeUnlockListeners();
    this.cancelDuckRamp();
    this.cancelFade();

    const audio = this.audio;
    if (!audio) return;

    if (audio.paused || fadeMs <= 0) {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = this.getTargetVolume();
      return;
    }

    const startVol = Math.max(0, Math.min(1, audio.volume));
    const startTime = performance.now();

    const step = (now: number) => {
      if (this.shouldBePlaying) {
        // Playback was restarted before fade completed; abort reset
        this.fadeRafId = null;
        return;
      }

      const progress = Math.max(0, Math.min(1, (now - startTime) / fadeMs));
      audio.volume = Math.max(0, Math.min(1, startVol * (1 - progress)));

      if (progress < 1) {
        this.fadeRafId = window.requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
        audio.pause();
        audio.currentTime = 0;
        audio.volume = this.getTargetVolume();
      }
    };

    this.fadeRafId = window.requestAnimationFrame(step);
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.volume > 0 && this.muted) {
      this.muted = false;
    }

    const audio = this.ensureAudio();
    if (!audio) return;

    if (this.shouldBePlaying && !this.muted && audio.paused) {
      void this.tryPlay();
    } else {
      this.rampVolume(this.getTargetVolume(), 100);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    const audio = this.ensureAudio();
    if (!audio) return;

    if (muted) {
      this.rampVolume(0, 120);
    } else if (this.shouldBePlaying) {
      if (audio.paused) {
        void this.tryPlay();
      } else {
        this.rampVolume(this.getTargetVolume(), 140);
      }
    }
  }

  public setDucked(ducked: boolean): void {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    if (this.shouldBePlaying && !this.muted) {
      this.rampVolume(this.getTargetVolume(), 200);
    }
  }
}

export const coverPrologMusic = new CoverPrologMusicPlayer();
