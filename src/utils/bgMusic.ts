// Local gameplay background music player using the bundled MP3 track.
// Strict playback policy: plays on loop ONLY during active maze gameplay
// (after clicking "Bantu Sekarang"), pauses during Pause / Fun Fact dialogs,
// and stops on Cover, Mission Briefing, Victory, and Game Over screens.
import { loadGameSettings, subscribeGameSettings } from './gameSettings';
import { briefingMusic } from './briefingMusic';
import { victoryMusic } from './victoryMusic';

const GAMEPLAY_BGM_SRC = '/assets/aistudio/audio-level_b9b3e079.mp3';

// Balanced maximum gain so background music remains warm and never masks
// step SFX (langkah.mp3), obstacle SFX (tertabrak.mp3), or local voice cues.
const BASE_MAX_VOLUME = 0.34;
const DUCK_FACTOR = 0.42;
const VOICE_CONTROL_DUCK_FACTOR = 0.35;

export type GameplayMusicMode = 'play' | 'pause' | 'stop';

class BackgroundMusicPlayer {
  private audio: HTMLAudioElement | null = null;

  private isSessionActive = false;
  private isPausedState = false;

  private volume = loadGameSettings().musicVolume / 100; // 0..1 user preference
  private muted =
    loadGameSettings().musicMuted || loadGameSettings().musicVolume <= 0;
  private ducked = false;
  private voiceControlDucked = false;

  constructor() {
    subscribeGameSettings((settings) => {
      this.volume = Math.max(0, Math.min(1, settings.musicVolume / 100));
      this.muted = settings.musicMuted || settings.musicVolume <= 0;
      this.applyVolume();

      if (!this.audio) return;

      if (this.muted || this.volume <= 0) {
        if (!this.audio.paused) {
          this.audio.pause();
        }
      } else if (this.isSessionActive && !this.isPausedState && this.audio.paused) {
        this.safePlay();
      }
    });
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }

    if (!this.audio) {
      const audio = new Audio(GAMEPLAY_BGM_SRC);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = this.computeTargetVolume();
      this.audio = audio;
    }

    return this.audio;
  }

  private computeTargetVolume(): number {
    if (this.muted || this.volume <= 0) return 0;
    let factor = 1;
    if (this.voiceControlDucked) {
      factor = Math.min(factor, VOICE_CONTROL_DUCK_FACTOR);
    }
    if (this.ducked) {
      factor = Math.min(factor, DUCK_FACTOR);
    }
    return Math.max(0, Math.min(1, this.volume * BASE_MAX_VOLUME * factor));
  }

  private applyVolume(): void {
    if (!this.audio) return;
    this.audio.volume = this.computeTargetVolume();
  }

  private safePlay(): void {
    if (!this.isSessionActive || this.isPausedState || this.muted || this.volume <= 0) {
      return;
    }

    const audio = this.ensureAudio();
    if (!audio) return;

    audio.loop = true;
    this.applyVolume();

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore autoplay restriction errors if triggered outside a user gesture
        });
      }
    } catch {
      // Ignore playback errors
    }
  }

  public preload(): void {
    const audio = this.ensureAudio();
    if (!audio) return;
    try {
      audio.load();
    } catch {
      // Ignore preload errors
    }
  }

  /**
   * Starts gameplay background music for an active maze session.
   * Resets to 0:00 if starting a fresh session (not already playing).
   */
  public start(): void {
    briefingMusic.stop();
    victoryMusic.stop();
    const audio = this.ensureAudio();
    const wasActive = this.isSessionActive;

    this.isSessionActive = true;
    this.isPausedState = false;

    if (!audio) return;

    if (!wasActive) {
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata loads
      }
    }

    this.applyVolume();

    if (this.muted || this.volume <= 0) {
      if (!audio.paused) {
        audio.pause();
      }
      return;
    }

    if (audio.paused) {
      this.safePlay();
    }
  }

  /**
   * Completely stops gameplay music and rewinds to 0:00.
   * Used on Cover, Mission Briefing, Victory, Game Over, and level exit.
   */
  public stop(): void {
    this.isSessionActive = false;
    this.isPausedState = false;
    this.ducked = false;

    if (!this.audio) return;
    try {
      this.audio.pause();
      this.audio.currentTime = 0;
    } catch {
      // Ignore audio reset errors
    }
  }

  /**
   * Pauses gameplay music without losing the current timestamp.
   * Used when opening "Istirahat Dulu" (Pause) or "Pengetahuan / Fakta Unik".
   */
  public pause(): void {
    if (!this.isSessionActive) return;
    this.isPausedState = true;
    if (this.audio && !this.audio.paused) {
      try {
        this.audio.pause();
      } catch {
        // Ignore pause errors
      }
    }
  }

  /**
   * Resumes gameplay music from the paused position if a gameplay session is active.
   */
  public resume(): void {
    if (!this.isSessionActive) return;
    this.isPausedState = false;
    this.applyVolume();
    if (!this.muted && this.volume > 0 && this.audio?.paused) {
      this.safePlay();
    }
  }

  /**
   * Declarative lifecycle synchronizer called by level components.
   */
  public syncGameplayState(mode: GameplayMusicMode): void {
    if (mode === 'stop') {
      this.stop();
      return;
    }

    if (mode === 'pause') {
      if (this.isSessionActive) {
        this.pause();
      } else {
        this.stop();
      }
      return;
    }

    // mode === 'play'
    if (!this.isSessionActive) {
      this.start();
    } else if (this.isPausedState) {
      this.resume();
    } else {
      this.applyVolume();
      if (!this.muted && this.volume > 0 && this.audio?.paused) {
        this.safePlay();
      }
    }
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.volume <= 0) {
      if (this.audio && !this.audio.paused) {
        this.audio.pause();
      }
    } else {
      this.applyVolume();
      if (
        !this.muted &&
        this.isSessionActive &&
        !this.isPausedState &&
        this.audio?.paused
      ) {
        this.safePlay();
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyVolume();
    if (this.muted) {
      if (this.audio && !this.audio.paused) {
        this.audio.pause();
      }
    } else if (
      this.volume > 0 &&
      this.isSessionActive &&
      !this.isPausedState &&
      this.audio?.paused
    ) {
      this.safePlay();
    }
  }

  public setDucked(ducked: boolean): void {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    this.applyVolume();
  }

  public setVoiceControlDucked(ducked: boolean): void {
    if (this.voiceControlDucked === ducked) return;
    this.voiceControlDucked = ducked;
    this.applyVolume();
  }
}

export const bgMusic = new BackgroundMusicPlayer();
