// Dedicated looping local MP3 music player for the Mission Briefing dialog.
// Strictly plays ONLY while MissionBriefingModal is open across all levels,
// stops & rewinds immediately on "Bantu Sekarang" or modal close, and stays
// balanced at ~36% of the "Musik" slider so local briefing narration stays clear.
import { loadGameSettings, subscribeGameSettings } from './gameSettings';
import { victoryMusic } from './victoryMusic';

const BRIEFING_BGM_SRC = '/assets/aistudio/musik-briefing_1368ec67.mp3';

// 36% of the Music slider (within 35%–40% target) for gentle briefing accompaniment
const BRIEFING_BASE_MAX_VOLUME = 0.36;
// Further gentle ducking while local narration recording plays inside the briefing dialog
const BRIEFING_DUCK_FACTOR = 0.55;

class BriefingMusicPlayer {
  private audio: HTMLAudioElement | null = null;
  private isActive = false;
  private ducked = false;
  private unlockBound = false;
  private rampRafId: number | null = null;

  private volume = loadGameSettings().musicVolume / 100; // 0..1 user preference
  private muted =
    loadGameSettings().musicMuted || loadGameSettings().musicVolume <= 0;

  constructor() {
    subscribeGameSettings((settings) => {
      this.volume = Math.max(0, Math.min(1, settings.musicVolume / 100));
      this.muted = settings.musicMuted || settings.musicVolume <= 0;

      if (!this.isActive) return;

      const audio = this.ensureAudio();
      if (!audio) return;

      if (this.muted || this.volume <= 0) {
        this.cancelRamp();
        if (!audio.paused) {
          audio.pause();
        }
        audio.volume = 0;
      } else {
        this.rampVolume(this.computeTargetVolume(), 120);
        if (audio.paused) {
          void this.tryPlay();
        }
      }
    });
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }

    if (!this.audio) {
      const audio = new Audio(BRIEFING_BGM_SRC);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = this.computeTargetVolume();
      this.audio = audio;
    }

    return this.audio;
  }

  private computeTargetVolume(): number {
    if (this.muted || this.volume <= 0) return 0;
    const duckFactor = this.ducked ? BRIEFING_DUCK_FACTOR : 1;
    return Math.max(
      0,
      Math.min(1, this.volume * BRIEFING_BASE_MAX_VOLUME * duckFactor)
    );
  }

  private cancelRamp(): void {
    if (this.rampRafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.rampRafId);
      this.rampRafId = null;
    }
  }

  private rampVolume(targetVol: number, durationMs = 180): void {
    if (!this.audio || typeof window === 'undefined') return;
    this.cancelRamp();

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
      if (!this.isActive) {
        this.rampRafId = null;
        return;
      }
      const progress = Math.max(0, Math.min(1, (now - startTime) / durationMs));
      audio.volume = Math.max(0, Math.min(1, startVol + delta * progress));
      if (progress < 1) {
        this.rampRafId = window.requestAnimationFrame(tick);
      } else {
        this.rampRafId = null;
      }
    };

    this.rampRafId = window.requestAnimationFrame(tick);
  }

  private handleUnlockGesture = (): void => {
    this.removeUnlockListeners();
    if (!this.isActive || this.muted || this.volume <= 0) return;
    void this.tryPlay();
  };

  private bindUnlockListeners(): void {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;
    window.addEventListener('pointerdown', this.handleUnlockGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener('keydown', this.handleUnlockGesture, {
      capture: true,
      passive: true,
    });
  }

  private removeUnlockListeners(): void {
    if (!this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = false;
    window.removeEventListener('pointerdown', this.handleUnlockGesture, {
      capture: true,
    });
    window.removeEventListener('keydown', this.handleUnlockGesture, {
      capture: true,
    });
  }

  private async tryPlay(): Promise<void> {
    if (!this.isActive || this.muted || this.volume <= 0) return;

    const audio = this.ensureAudio();
    if (!audio) return;

    audio.loop = true;
    audio.volume = this.computeTargetVolume();

    if (!audio.paused) {
      this.removeUnlockListeners();
      return;
    }

    try {
      await audio.play();
      if (!this.isActive) {
        audio.pause();
        audio.currentTime = 0;
        return;
      }
      this.removeUnlockListeners();
    } catch {
      if (this.isActive) {
        this.bindUnlockListeners();
      }
    }
  }

  public start(): void {
    victoryMusic.stop();
    const saved = loadGameSettings();
    this.volume = Math.max(0, Math.min(1, saved.musicVolume / 100));
    this.muted = saved.musicMuted || saved.musicVolume <= 0;
    this.isActive = true;
    this.ducked = false;
    this.cancelRamp();

    const audio = this.ensureAudio();
    if (!audio) return;

    audio.loop = true;
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore seek errors before metadata loads
    }

    if (this.muted || this.volume <= 0) {
      audio.volume = 0;
      if (!audio.paused) {
        audio.pause();
      }
      return;
    }

    void this.tryPlay();
  }

  public stop(): void {
    this.isActive = false;
    this.ducked = false;
    this.removeUnlockListeners();
    this.cancelRamp();

    if (!this.audio) return;
    try {
      this.audio.pause();
      this.audio.currentTime = 0;
    } catch {
      // Ignore audio reset errors
    }
  }

  public setDucked(ducked: boolean): void {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    if (this.isActive && !this.muted && this.volume > 0) {
      this.rampVolume(this.computeTargetVolume(), 180);
    }
  }
}

export const briefingMusic = new BriefingMusicPlayer();
