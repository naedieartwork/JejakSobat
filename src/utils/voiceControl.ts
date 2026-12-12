// Optional Indonesian ("id-ID") Voice Control Engine using native browser Web Speech API
// (SpeechRecognition / webkitSpeechRecognition).
// Strictly coexists with Touch & OTG Keyboard controls and complies with the 100% local MP3 audio rule
// (NO online TTS, NO Gemini API Audio, NO browser speechSynthesis).

import { bgMusic } from './bgMusic';
import {
  isKeyboardControlEnabled,
  isVoiceControlAllowed,
  loadGameSettings,
  subscribeGameSettings,
} from './gameSettings';

export type VoiceCommandType = 'up' | 'down' | 'right' | 'left' | 'ok';

export interface VoiceBadgeFeedback {
  id: number;
  command: VoiceCommandType;
  label: '🎙️ Atas!' | '🎙️ Bawah!' | '🎙️ Kanan!' | '🎙️ Kiri!' | '🎙️ Oke!';
}

export interface VoiceToastFeedback {
  id: number;
  message: string;
}

export interface VoiceControlSnapshot {
  isAllowedByControlMode: boolean;
  isEnabled: boolean;
  isListening: boolean;
  isPausedForNarration: boolean;
  activeBadge: VoiceBadgeFeedback | null;
  activeToast: VoiceToastFeedback | null;
  showMazeVoiceTip: boolean;
}

interface DirectionHandlerRegistration {
  id: number;
  onMove: (dRow: number, dCol: number) => void;
  isDisabled: () => boolean;
}

interface PrimaryActionRegistration {
  id: number;
  onAction: () => void;
  isDisabled?: () => boolean;
}

const COOLDOWN_MS = 700;
const BADGE_DISPLAY_MS = 1350;
const TOAST_DISPLAY_MS = 4200;
const MAZE_VOICE_TIP_DISPLAY_MS = 6500;
const UNAVAILABLE_TOAST_MESSAGE =
  'Kontrol suara tidak tersedia saat ini, gunakan tombol sentuh atau keyboard.';

// Early Childhood Pronunciation Dictionary (exact word-boundary matching)
const DICTIONARY_UP = new Set(['atas', 'naik', 'aik', 'tas']);
const DICTIONARY_DOWN = new Set(['bawah', 'awah', 'turun', 'uyun']);
const DICTIONARY_RIGHT = new Set(['kanan', 'enan']);
const DICTIONARY_LEFT = new Set(['kiri', 'kili', 'kiyi']);
const DICTIONARY_OK = new Set([
  'oke',
  'ote',
  'mulai',
  'muyai',
  'lanjut',
  'anjut',
  'iya',
]);

const BADGE_LABELS: Record<
  VoiceCommandType,
  '🎙️ Atas!' | '🎙️ Bawah!' | '🎙️ Kanan!' | '🎙️ Kiri!' | '🎙️ Oke!'
> = {
  up: '🎙️ Atas!',
  down: '🎙️ Bawah!',
  right: '🎙️ Kanan!',
  left: '🎙️ Kiri!',
  ok: '🎙️ Oke!',
};

function matchWordToCommand(word: string): VoiceCommandType | null {
  const clean = word.trim().toLowerCase();
  if (!clean) return null;
  if (DICTIONARY_UP.has(clean)) return 'up';
  if (DICTIONARY_DOWN.has(clean)) return 'down';
  if (DICTIONARY_RIGHT.has(clean)) return 'right';
  if (DICTIONARY_LEFT.has(clean)) return 'left';
  if (DICTIONARY_OK.has(clean)) return 'ok';
  return null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

class VoiceControlManager {
  private isAllowedByControlMode = isVoiceControlAllowed(
    loadGameSettings().controlMode
  );
  private isEnabled = false;
  private isListening = false;
  private narrationPauseSources = new Set<string>();

  private recognition: SpeechRecognitionInstance | null = null;
  private restartTimerId: number | null = null;
  private isStarting = false;
  private isStoppingIntentionally = false;

  private lastExecutedAt = 0;
  private processedWordCounts = new Map<number, number>();
  private lastConsumedWordByResult = new Map<number, string>();

  private badgeIdCounter = 0;
  private activeBadge: VoiceBadgeFeedback | null = null;
  private badgeTimerId: number | null = null;

  private toastIdCounter = 0;
  private activeToast: VoiceToastFeedback | null = null;
  private toastTimerId: number | null = null;

  private isMazeBoardReady = false;
  private hasShownTipForVoiceMode = false;
  private hasShownTipForMicEnabled = false;
  private showMazeVoiceTip = false;
  private mazeVoiceTipTimerId: number | null = null;

  private directionHandlers: DirectionHandlerRegistration[] = [];
  private primaryActions: PrimaryActionRegistration[] = [];
  private regIdCounter = 0;

  private listeners = new Set<(snapshot: VoiceControlSnapshot) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('offline', () => {
        if (this.isEnabled) {
          this.handleFatalUnavailable();
        }
      });

      // Synchronize with ControlMode changes in real time
      subscribeGameSettings((nextSettings) => {
        const nextAllowed = isVoiceControlAllowed(nextSettings.controlMode);
        const changed = nextAllowed !== this.isAllowedByControlMode;
        this.isAllowedByControlMode = nextAllowed;

        if (!nextAllowed) {
          // Force-stop SpeechRecognition & hide mic when "Touch & Keyboard" (Opsi 1) is selected
          this.dismissMazeVoiceTip();
          if (this.isEnabled || this.isListening) {
            this.disable();
            return;
          }
          if (this.activeBadge) {
            this.activeBadge = null;
          }
        } else {
          this.maybeTriggerMazeVoiceTip();
        }

        if (changed) {
          this.notify();
        }
      });

      // Global capture-phase keyboard synchronizer:
      // - Disables Arrow/WASD/Enter/Space when "Suara + Touch" (Opsi 3) is active
      // - Enables Enter/Space primary action shortcut on Briefing/Prologue/Dialogs when Keyboard modes (Opsi 1, 2, 4) are active
      window.addEventListener(
        'keydown',
        (e: KeyboardEvent) => {
          const target = e.target as HTMLElement | null;
          const tagName = target?.tagName?.toUpperCase() || '';
          const isTextInput =
            tagName === 'INPUT' ||
            tagName === 'TEXTAREA' ||
            tagName === 'SELECT' ||
            Boolean(target?.isContentEditable);

          if (isTextInput) {
            return;
          }

          const keyboardEnabled = isKeyboardControlEnabled(
            loadGameSettings().controlMode
          );

          const isMovementOrActionKey =
            e.key === 'ArrowUp' ||
            e.key === 'ArrowDown' ||
            e.key === 'ArrowLeft' ||
            e.key === 'ArrowRight' ||
            e.key === 'w' ||
            e.key === 'W' ||
            e.key === 'a' ||
            e.key === 'A' ||
            e.key === 's' ||
            e.key === 'S' ||
            e.key === 'd' ||
            e.key === 'D' ||
            e.key === 'Enter' ||
            e.key === ' ' ||
            e.key === 'Spacebar';

          if (!keyboardEnabled) {
            if (isMovementOrActionKey) {
              e.preventDefault();
              e.stopImmediatePropagation();
            }
            return;
          }

          // When Keyboard mode is active and user presses Enter or Space outside a focused button/link,
          // trigger the active primary action on Briefing / Prologue / Action dialogs.
          if (
            (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') &&
            !e.repeat &&
            tagName !== 'BUTTON' &&
            tagName !== 'A'
          ) {
            if (this.triggerPrimaryActionFromKeyboard()) {
              e.preventDefault();
            }
          }
        },
        true
      );
    }
  }

  public getSnapshot(): VoiceControlSnapshot {
    return {
      isAllowedByControlMode: this.isAllowedByControlMode,
      isEnabled: this.isEnabled,
      isListening: this.isListening,
      isPausedForNarration: this.narrationPauseSources.size > 0,
      activeBadge: this.activeBadge,
      activeToast: this.activeToast,
      showMazeVoiceTip: this.showMazeVoiceTip,
    };
  }

  public notifyMazeBoardReady(ready: boolean): void {
    const prev = this.isMazeBoardReady;
    this.isMazeBoardReady = ready;
    if (ready && !prev) {
      this.maybeTriggerMazeVoiceTip();
    }
  }

  private maybeTriggerMazeVoiceTip(): void {
    if (!this.isMazeBoardReady || !this.isAllowedByControlMode) {
      return;
    }

    const shouldShowForMode = !this.hasShownTipForVoiceMode;
    const shouldShowForMic = this.isEnabled && !this.hasShownTipForMicEnabled;

    if (!shouldShowForMode && !shouldShowForMic) {
      return;
    }

    this.hasShownTipForVoiceMode = true;
    if (this.isEnabled) {
      this.hasShownTipForMicEnabled = true;
    }

    if (this.mazeVoiceTipTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.mazeVoiceTipTimerId);
    }

    this.showMazeVoiceTip = true;
    this.notify();

    if (typeof window !== 'undefined') {
      this.mazeVoiceTipTimerId = window.setTimeout(() => {
        this.mazeVoiceTipTimerId = null;
        if (this.showMazeVoiceTip) {
          this.showMazeVoiceTip = false;
          this.notify();
        }
      }, MAZE_VOICE_TIP_DISPLAY_MS);
    }
  }

  public dismissMazeVoiceTip(): void {
    if (this.mazeVoiceTipTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.mazeVoiceTipTimerId);
      this.mazeVoiceTipTimerId = null;
    }
    if (this.showMazeVoiceTip) {
      this.showMazeVoiceTip = false;
      this.notify();
    }
  }

  public subscribe(
    listener: (snapshot: VoiceControlSnapshot) => void
  ): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private showBadge(command: VoiceCommandType): void {
    if (this.badgeTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.badgeTimerId);
    }
    this.badgeIdCounter += 1;
    this.activeBadge = {
      id: this.badgeIdCounter,
      command,
      label: BADGE_LABELS[command],
    };
    this.notify();

    if (typeof window !== 'undefined') {
      this.badgeTimerId = window.setTimeout(() => {
        this.badgeTimerId = null;
        this.activeBadge = null;
        this.notify();
      }, BADGE_DISPLAY_MS);
    }
  }

  public showToast(message: string = UNAVAILABLE_TOAST_MESSAGE): void {
    if (this.toastTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.toastTimerId);
    }
    this.toastIdCounter += 1;
    this.activeToast = {
      id: this.toastIdCounter,
      message,
    };
    this.notify();

    if (typeof window !== 'undefined') {
      this.toastTimerId = window.setTimeout(() => {
        this.toastTimerId = null;
        this.activeToast = null;
        this.notify();
      }, TOAST_DISPLAY_MS);
    }
  }

  public dismissToast(): void {
    if (this.toastTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.toastTimerId);
      this.toastTimerId = null;
    }
    if (this.activeToast) {
      this.activeToast = null;
      this.notify();
    }
  }

  /**
   * Registers the active maze directional movement handler (from DirectionPad).
   */
  public registerDirectionHandler(
    onMove: (dRow: number, dCol: number) => void,
    isDisabled: () => boolean
  ): () => void {
    this.regIdCounter += 1;
    const id = this.regIdCounter;
    this.directionHandlers.push({ id, onMove, isDisabled });
    return () => {
      this.directionHandlers = this.directionHandlers.filter(
        (item) => item.id !== id
      );
    };
  }

  /**
   * Registers a primary action handler for "Oke / Mulai / Lanjut" voice commands.
   * The most recently mounted component/modal takes priority (LIFO stack).
   */
  public registerPrimaryAction(
    onAction: () => void,
    isDisabled?: () => boolean
  ): () => void {
    this.regIdCounter += 1;
    const id = this.regIdCounter;
    this.primaryActions.push({ id, onAction, isDisabled });
    return () => {
      this.primaryActions = this.primaryActions.filter(
        (item) => item.id !== id
      );
    };
  }

  /**
   * Called when local narration (.mp3) starts playing (briefing, prologue, award certificate, etc.)
   * so the microphone pauses and does not pick up the game's own audio.
   */
  public acquireNarrationPause(sourceId: string): void {
    const wasPaused = this.narrationPauseSources.size > 0;
    this.narrationPauseSources.add(sourceId);
    if (!wasPaused && this.narrationPauseSources.size > 0) {
      if (this.isEnabled) {
        this.stopRecognitionInternal();
      }
      this.notify();
    }
  }

  /**
   * Called when local narration (.mp3) stops or finishes, automatically resuming microphone listening if ON.
   */
  public releaseNarrationPause(sourceId: string): void {
    if (!this.narrationPauseSources.has(sourceId)) return;
    this.narrationPauseSources.delete(sourceId);
    if (this.narrationPauseSources.size === 0) {
      if (this.isEnabled) {
        this.scheduleRestart(160);
      }
      this.notify();
    }
  }

  public toggle(): void {
    if (!isVoiceControlAllowed(loadGameSettings().controlMode)) {
      this.disable();
      return;
    }
    if (this.isEnabled) {
      this.disable();
    } else {
      this.enable();
    }
  }

  public enable(): void {
    if (!isVoiceControlAllowed(loadGameSettings().controlMode)) {
      this.isAllowedByControlMode = false;
      this.disable();
      return;
    }
    if (this.isEnabled) return;

    const Ctor = getSpeechRecognitionCtor();
    const isOffline =
      typeof navigator !== 'undefined' && navigator.onLine === false;

    if (!Ctor || isOffline) {
      this.isEnabled = false;
      bgMusic.setVoiceControlDucked(false);
      this.showToast(UNAVAILABLE_TOAST_MESSAGE);
      return;
    }

    this.isEnabled = true;
    // Duck gameplay background music (audio-level.mp3) to 35% while Mic is ON
    bgMusic.setVoiceControlDucked(true);
    this.maybeTriggerMazeVoiceTip();
    this.notify();

    if (this.narrationPauseSources.size === 0) {
      this.startRecognitionInternal();
    }
  }

  public disable(): void {
    if (!this.isEnabled && !this.isListening) return;
    this.isEnabled = false;
    bgMusic.setVoiceControlDucked(false);
    this.clearRestartTimer();
    this.stopRecognitionInternal();
    this.notify();
  }

  private triggerPrimaryActionFromKeyboard(): boolean {
    for (let i = this.primaryActions.length - 1; i >= 0; i--) {
      const candidate = this.primaryActions[i];
      if (!candidate.isDisabled || !candidate.isDisabled()) {
        candidate.onAction();
        return true;
      }
    }
    const domBtn = this.findVisiblePrimaryActionButton();
    if (domBtn) {
      domBtn.click();
      return true;
    }
    return false;
  }

  private handleFatalUnavailable(): void {
    this.isEnabled = false;
    this.isListening = false;
    bgMusic.setVoiceControlDucked(false);
    this.clearRestartTimer();
    this.stopRecognitionInternal();
    this.showToast(UNAVAILABLE_TOAST_MESSAGE);
  }

  private clearRestartTimer(): void {
    if (this.restartTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.restartTimerId);
      this.restartTimerId = null;
    }
  }

  private scheduleRestart(delayMs = 200): void {
    this.clearRestartTimer();
    if (
      !this.isEnabled ||
      this.narrationPauseSources.size > 0 ||
      typeof window === 'undefined'
    ) {
      return;
    }

    this.restartTimerId = window.setTimeout(() => {
      this.restartTimerId = null;
      if (this.isEnabled && this.narrationPauseSources.size === 0) {
        this.startRecognitionInternal();
      }
    }, delayMs);
  }

  private stopRecognitionInternal(): void {
    this.clearRestartTimer();
    this.isStarting = false;
    this.processedWordCounts.clear();
    this.lastConsumedWordByResult.clear();

    if (this.recognition) {
      this.isStoppingIntentionally = true;
      const rec = this.recognition;
      this.recognition = null;
      try {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        rec.onstart = null;
        rec.stop();
      } catch {
        // Ignore stop errors
      }
    }
    this.isListening = false;
  }

  private startRecognitionInternal(): void {
    if (
      !this.isEnabled ||
      this.narrationPauseSources.size > 0 ||
      this.isListening ||
      this.isStarting
    ) {
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    const isOffline =
      typeof navigator !== 'undefined' && navigator.onLine === false;

    if (!Ctor || isOffline) {
      this.handleFatalUnavailable();
      return;
    }

    this.stopRecognitionInternal();
    this.isStarting = true;
    this.isStoppingIntentionally = false;

    try {
      const rec = new Ctor();
      rec.lang = 'id-ID';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 3;

      rec.onstart = () => {
        this.isStarting = false;
        this.isListening = true;
        this.processedWordCounts.clear();
        this.lastConsumedWordByResult.clear();
        this.notify();
      };

      rec.onresult = (event: SpeechRecognitionEventLike) => {
        this.handleRecognitionResult(event);
      };

      rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
        this.isStarting = false;
        const err = (event?.error || '').toLowerCase();

        // Non-fatal silence or intentional abort during narration pause
        if (err === 'no-speech' || err === 'aborted') {
          return;
        }

        // Fatal permission, hardware, or offline/network errors
        if (
          err === 'not-allowed' ||
          err === 'service-not-allowed' ||
          err === 'audio-capture' ||
          err === 'network' ||
          err === 'language-not-supported'
        ) {
          this.handleFatalUnavailable();
        }
      };

      rec.onend = () => {
        this.isStarting = false;
        this.isListening = false;
        this.processedWordCounts.clear();
        this.lastConsumedWordByResult.clear();
        this.notify();

        if (
          this.isEnabled &&
          !this.isStoppingIntentionally &&
          this.narrationPauseSources.size === 0
        ) {
          this.scheduleRestart(220);
        }
      };

      this.recognition = rec;
      rec.start();
    } catch {
      this.isStarting = false;
      this.handleFatalUnavailable();
    }
  }

  private handleRecognitionResult(event: SpeechRecognitionEventLike): void {
    if (!this.isEnabled || this.narrationPauseSources.size > 0) return;

    const now = Date.now();
    let matchedCommand: VoiceCommandType | null = null;

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (!result || result.length === 0) continue;

      // Combine transcript from primary alternative (and check alternatives if needed)
      const rawTranscript = (result[0]?.transcript || '').toLowerCase();
      const words = rawTranscript
        .replace(/[^a-z0-9\s]/gi, ' ')
        .split(/\s+/)
        .filter(Boolean);

      const prevCount = this.processedWordCounts.get(i) ?? 0;
      const startIdx = words.length >= prevCount ? prevCount : Math.max(0, words.length - 1);
      this.processedWordCounts.set(i, words.length);

      // Inspect newly added words from the latest token
      for (let wIdx = startIdx; wIdx < words.length; wIdx++) {
        const cmd = matchWordToCommand(words[wIdx]);
        if (cmd) {
          matchedCommand = cmd;
          this.lastConsumedWordByResult.set(i, `${wIdx}:${words[wIdx]}`);
        }
      }

      // If no match in new slice of primary alternative, check if the final word of alternative[0..2] is a fresh command
      if (!matchedCommand && words.length > 0) {
        const lastIdx = words.length - 1;
        const lastTokenSig = `${lastIdx}:${words[lastIdx]}`;
        if (this.lastConsumedWordByResult.get(i) !== lastTokenSig) {
          const cmd = matchWordToCommand(words[lastIdx]);
          if (cmd) {
            matchedCommand = cmd;
            this.lastConsumedWordByResult.set(i, lastTokenSig);
          }
        }
      }
    }

    if (!matchedCommand) return;

    // 700ms Cooldown Guard: prevent one spoken word from jumping two tiles
    if (now - this.lastExecutedAt < COOLDOWN_MS) {
      return;
    }

    this.executeCommand(matchedCommand, now);
  }

  private executeCommand(command: VoiceCommandType, timestamp: number): void {
    if (
      command === 'up' ||
      command === 'down' ||
      command === 'left' ||
      command === 'right'
    ) {
      const activeDir =
        this.directionHandlers[this.directionHandlers.length - 1];
      // Ignore directional voice commands if no board is active or while Staggered Pop-In / Modal locks controls
      if (!activeDir || activeDir.isDisabled()) {
        return;
      }

      this.lastExecutedAt = timestamp;
      this.dismissMazeVoiceTip();
      this.showBadge(command);

      if (command === 'up') activeDir.onMove(-1, 0);
      else if (command === 'down') activeDir.onMove(1, 0);
      else if (command === 'left') activeDir.onMove(0, -1);
      else if (command === 'right') activeDir.onMove(0, 1);
      return;
    }

    if (command === 'ok') {
      // 1. Check registered primary action stack (LIFO)
      for (let i = this.primaryActions.length - 1; i >= 0; i--) {
        const candidate = this.primaryActions[i];
        if (!candidate.isDisabled || !candidate.isDisabled()) {
          this.lastExecutedAt = timestamp;
          this.showBadge('ok');
          candidate.onAction();
          return;
        }
      }

      // 2. Fallback: find visible primary action button in DOM
      const domBtn = this.findVisiblePrimaryActionButton();
      if (domBtn) {
        this.lastExecutedAt = timestamp;
        this.showBadge('ok');
        domBtn.click();
      }
    }
  }

  private findVisiblePrimaryActionButton(): HTMLButtonElement | null {
    if (typeof document === 'undefined') return null;

    // First priority: explicit data-voice-primary="true" buttons (searching from last in DOM for topmost modal)
    const explicitBtns = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        'button[data-voice-primary="true"]:not([disabled])'
      )
    );
    for (let i = explicitBtns.length - 1; i >= 0; i--) {
      const btn = explicitBtns[i];
      if (btn.offsetParent !== null) {
        return btn;
      }
    }

    // Second priority: visible buttons matching primary action keywords
    const actionPatterns = [
      'bantu sekarang',
      'lanjut',
      'mulai petualangan',
      'mulai estafet',
      'mulai babak',
      'mulai solo',
      'main lagi',
      'coba lagi',
      'lihat hasil',
      'selesai babak',
    ];
    const allButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('button:not([disabled])')
    );
    for (let i = allButtons.length - 1; i >= 0; i--) {
      const btn = allButtons[i];
      if (btn.offsetParent === null) continue;
      const text = (btn.textContent || '').trim().toLowerCase();
      if (actionPatterns.some((pat) => text.includes(pat))) {
        return btn;
      }
    }

    return null;
  }
}

export const voiceControl = new VoiceControlManager();
