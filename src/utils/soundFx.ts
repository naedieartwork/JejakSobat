// Gentle, child-friendly Web Audio API sound effects & voice triggers
import { bgMusic } from './bgMusic';
import {
  getEffectiveNarrationScale,
  getEffectiveSfxScale,
  subscribeGameSettings,
} from './gameSettings';

const OBSTACLE_WARNING_SRC = '/assets/audio/ups-hati-hati.mp3';
const HINT_GUIDE_VOICE_SRC = '/assets/audio/ayo-lewat-sini.mp3';
const STEP_SFX_SRC = '/assets/aistudio/langkah_b04fd6fa.mp3';
const OBSTACLE_HIT_SFX_SRC = '/assets/aistudio/tertabrak_3577a89d.mp3';
const GAME_OVER_SFX_SRC = '/assets/aistudio/kalah_837c4c8f.mp3';
const GAME_OVER_NARRATION_SRC = '/assets/aistudio/narasi-kalah_08cdde32.mp3';
const POP_SFX_SRC = '/assets/audio/pop-sync.mp3';

let fxCtx: AudioContext | null = null;
let sfxMasterGain: GainNode | null = null;
let warningAudio: HTMLAudioElement | null = null;
let isWarningPlaying = false;
let isWarningMuted = false;

let hintVoiceAudio: HTMLAudioElement | null = null;
let isHintVoicePlaying = false;
let isHintVoiceMuted = false;

let stepSfxAudio: HTMLAudioElement | null = null;
let obstacleHitSfxAudio: HTMLAudioElement | null = null;
let gameOverSfxAudio: HTMLAudioElement | null = null;
let gameOverNarrationAudio: HTMLAudioElement | null = null;
let popSfxTemplate: HTMLAudioElement | null = null;
const POP_SFX_POOL_SIZE = 10;
const popSfxPool: HTMLAudioElement[] = [];
let popSfxPoolCursor = 0;
const activePopClones = new Set<HTMLAudioElement>();
let gameOverNarrationTimer: number | null = null;
let gameOverSequenceId = 0;

function stopHtmlAudio(audio: HTMLAudioElement | null): void {
  if (!audio) return;
  try {
    audio.pause();
    audio.currentTime = 0;
  } catch {
    // Ignore audio reset errors
  }
}

subscribeGameSettings((settings) => {
  const sfxScale =
    settings.sfxMuted || settings.sfxVolume <= 0
      ? 0
      : settings.sfxVolume / 100;

  if (fxCtx && sfxMasterGain) {
    sfxMasterGain.gain.setTargetAtTime(sfxScale, fxCtx.currentTime, 0.02);
  }

  [
    stepSfxAudio,
    obstacleHitSfxAudio,
    gameOverSfxAudio,
    popSfxTemplate,
    ...popSfxPool,
  ].forEach((audio) => {
    if (!audio) return;
    if (sfxScale <= 0) {
      stopHtmlAudio(audio);
      audio.volume = 0;
    } else {
      audio.volume = Math.min(1, sfxScale);
    }
  });

  activePopClones.forEach((clone) => {
    if (sfxScale <= 0) {
      stopHtmlAudio(clone);
      clone.volume = 0;
      activePopClones.delete(clone);
    } else {
      clone.volume = Math.min(1, sfxScale);
    }
  });

  const narrationScale =
    settings.narrationMuted || settings.narrationVolume <= 0
      ? 0
      : settings.narrationVolume / 100;
  isWarningMuted = narrationScale <= 0;
  isHintVoiceMuted = narrationScale <= 0;
  if (warningAudio) {
    if (narrationScale <= 0) {
      stopObstacleWarningVoice();
    } else {
      warningAudio.volume = Math.min(1, 0.95 * narrationScale);
    }
  }
  if (hintVoiceAudio) {
    if (narrationScale <= 0) {
      stopHintGuideVoice();
    } else {
      hintVoiceAudio.volume = Math.min(1, 0.95 * narrationScale);
    }
  }
  if (gameOverNarrationAudio) {
    if (narrationScale <= 0) {
      stopHtmlAudio(gameOverNarrationAudio);
      gameOverNarrationAudio.volume = 0;
    } else {
      gameOverNarrationAudio.volume = Math.max(0, Math.min(1, narrationScale));
    }
  }
});

function syncMusicDucking(): void {
  bgMusic.setDucked(isWarningPlaying || isHintVoicePlaying);
}

function ensureWarningAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return null;
  }
  if (!warningAudio) {
    warningAudio = new Audio(OBSTACLE_WARNING_SRC);
    warningAudio.preload = 'auto';
    warningAudio.volume = 0.95;

    warningAudio.addEventListener('play', () => {
      isWarningPlaying = true;
      syncMusicDucking();
    });

    const handleFinish = () => {
      isWarningPlaying = false;
      syncMusicDucking();
    };

    warningAudio.addEventListener('ended', handleFinish);
    warningAudio.addEventListener('error', handleFinish);
    warningAudio.addEventListener('pause', () => {
      if (warningAudio && (warningAudio.ended || warningAudio.currentTime === 0)) {
        handleFinish();
      }
    });
  }
  return warningAudio;
}

export function preloadObstacleWarningVoice(): void {
  const audio = ensureWarningAudio();
  if (audio) {
    try {
      audio.load();
    } catch {
      // Ignore preload errors
    }
  }
}

export function stopObstacleWarningVoice(): void {
  const audio = warningAudio;
  if (audio) {
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // Ignore audio reset errors
    }
  }
  isWarningPlaying = false;
  syncMusicDucking();
}

export function setObstacleWarningMuted(muted: boolean): void {
  isWarningMuted = muted;
  if (muted) {
    stopObstacleWarningVoice();
  }
}

export function playObstacleWarningVoice(mutedOverride = false): void {
  const narrationScale = getEffectiveNarrationScale();
  if (mutedOverride || isWarningMuted || narrationScale <= 0) return;

  const audio = ensureWarningAudio();
  if (!audio) return;

  // Prevent overlapping or restarting if already playing
  if (isWarningPlaying || (!audio.paused && !audio.ended)) {
    return;
  }

  try {
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = Math.min(1, 0.95 * narrationScale);
    isWarningPlaying = true;
    syncMusicDucking();
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        isWarningPlaying = false;
        syncMusicDucking();
      });
    }
  } catch {
    isWarningPlaying = false;
    syncMusicDucking();
  }
}

function ensureHintVoiceAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return null;
  }
  if (!hintVoiceAudio) {
    hintVoiceAudio = new Audio(HINT_GUIDE_VOICE_SRC);
    hintVoiceAudio.preload = 'auto';
    hintVoiceAudio.volume = 0.95;

    hintVoiceAudio.addEventListener('play', () => {
      isHintVoicePlaying = true;
      syncMusicDucking();
    });

    const handleFinish = () => {
      isHintVoicePlaying = false;
      syncMusicDucking();
    };

    hintVoiceAudio.addEventListener('ended', handleFinish);
    hintVoiceAudio.addEventListener('error', handleFinish);
    hintVoiceAudio.addEventListener('pause', () => {
      if (
        hintVoiceAudio &&
        (hintVoiceAudio.ended || hintVoiceAudio.currentTime === 0)
      ) {
        handleFinish();
      }
    });
  }
  return hintVoiceAudio;
}

export function preloadHintGuideVoice(): void {
  const audio = ensureHintVoiceAudio();
  if (audio) {
    try {
      audio.load();
    } catch {
      // Ignore preload errors
    }
  }
}

export function stopHintGuideVoice(): void {
  const audio = hintVoiceAudio;
  if (audio) {
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // Ignore audio reset errors
    }
  }
  isHintVoicePlaying = false;
  syncMusicDucking();
}

export function setHintGuideMuted(muted: boolean): void {
  isHintVoiceMuted = muted;
  if (muted) {
    stopHintGuideVoice();
  }
}

export function playHintGuideVoice(mutedOverride = false): void {
  const narrationScale = getEffectiveNarrationScale();
  if (mutedOverride || isHintVoiceMuted || narrationScale <= 0) return;

  const audio = ensureHintVoiceAudio();
  if (!audio) return;

  // Prevent overlapping or restarting if already playing
  if (isHintVoicePlaying || (!audio.paused && !audio.ended)) {
    return;
  }

  // Stop any lingering obstacle warning so voices never overlap
  stopObstacleWarningVoice();

  try {
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = Math.min(1, 0.95 * narrationScale);
    isHintVoicePlaying = true;
    syncMusicDucking();
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        isHintVoicePlaying = false;
        syncMusicDucking();
      });
    }
  } catch {
    isHintVoicePlaying = false;
    syncMusicDucking();
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (getEffectiveSfxScale() <= 0) return null;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    if (!fxCtx) {
      fxCtx = new AudioCtx();
      sfxMasterGain = fxCtx.createGain();
      sfxMasterGain.gain.setValueAtTime(
        getEffectiveSfxScale(),
        fxCtx.currentTime
      );
      sfxMasterGain.connect(fxCtx.destination);
    } else if (sfxMasterGain) {
      sfxMasterGain.gain.setValueAtTime(
        getEffectiveSfxScale(),
        fxCtx.currentTime
      );
    }
    if (fxCtx.state === 'suspended') {
      void fxCtx.resume();
    }
    return fxCtx;
  } catch {
    return null;
  }
}

function getSfxDestination(ctx: AudioContext): AudioNode {
  return sfxMasterGain ?? ctx.destination;
}

function ensureStepSfxAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return null;
  }
  if (!stepSfxAudio) {
    stepSfxAudio = new Audio(STEP_SFX_SRC);
    stepSfxAudio.preload = 'auto';
  }
  return stepSfxAudio;
}

function ensureObstacleHitSfxAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return null;
  }
  if (!obstacleHitSfxAudio) {
    obstacleHitSfxAudio = new Audio(OBSTACLE_HIT_SFX_SRC);
    obstacleHitSfxAudio.preload = 'auto';
  }
  return obstacleHitSfxAudio;
}

function ensureGameOverSfxAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return null;
  }
  if (!gameOverSfxAudio) {
    gameOverSfxAudio = new Audio(GAME_OVER_SFX_SRC);
    gameOverSfxAudio.preload = 'auto';
  }
  return gameOverSfxAudio;
}

function ensureGameOverNarrationAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return null;
  }
  if (!gameOverNarrationAudio) {
    gameOverNarrationAudio = new Audio(GAME_OVER_NARRATION_SRC);
    gameOverNarrationAudio.preload = 'auto';
  }
  return gameOverNarrationAudio;
}

function ensurePopSfxTemplate(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return null;
  }
  if (!popSfxTemplate) {
    popSfxTemplate = new Audio(POP_SFX_SRC);
    popSfxTemplate.preload = 'auto';
  }
  return popSfxTemplate;
}

function ensurePopSfxPool(): HTMLAudioElement[] {
  const template = ensurePopSfxTemplate();
  if (!template) return popSfxPool;

  while (popSfxPool.length < POP_SFX_POOL_SIZE) {
    const slot = template.cloneNode(true) as HTMLAudioElement;
    slot.preload = 'auto';
    popSfxPool.push(slot);
  }
  return popSfxPool;
}

export function preloadCoreSfx(): void {
  const pool = ensurePopSfxPool();
  [
    ensureStepSfxAudio(),
    ensureObstacleHitSfxAudio(),
    ensureGameOverSfxAudio(),
    ensureGameOverNarrationAudio(),
    ensurePopSfxTemplate(),
    ...pool,
  ].forEach((audio) => {
    if (!audio) return;
    try {
      if (audio.readyState < 2) {
        audio.load();
      }
    } catch {
      // Ignore preload errors
    }
  });
}

export function stopPopSounds(): void {
  popSfxPool.forEach((slot) => {
    stopHtmlAudio(slot);
  });
  activePopClones.forEach((clone) => {
    stopHtmlAudio(clone);
  });
  activePopClones.clear();
  stopHtmlAudio(popSfxTemplate);
}

export function playPopSound(mutedOverride = false): void {
  const sfxScale = getEffectiveSfxScale();
  if (mutedOverride || sfxScale <= 0) return;

  const template = ensurePopSfxTemplate();
  if (!template) return;

  const volume = Math.max(0, Math.min(1, sfxScale));
  const pool = ensurePopSfxPool();

  // Prefer a pre-warmed idle clone from the pool so there is zero decode/fetch lag
  let target: HTMLAudioElement | null = null;
  for (let i = 0; i < pool.length; i++) {
    const idx = (popSfxPoolCursor + i) % pool.length;
    const candidate = pool[idx];
    if (candidate.paused || candidate.ended) {
      target = candidate;
      popSfxPoolCursor = (idx + 1) % pool.length;
      break;
    }
  }

  let isEphemeralClone = false;
  if (!target) {
    try {
      target = template.cloneNode(true) as HTMLAudioElement;
      isEphemeralClone = true;
      activePopClones.add(target);
    } catch {
      target = pool[popSfxPoolCursor] ?? template;
      popSfxPoolCursor = (popSfxPoolCursor + 1) % Math.max(1, pool.length);
    }
  }

  try {
    target.pause();
    target.currentTime = 0;
    target.muted = false;
    target.volume = volume;

    const cleanup = () => {
      if (isEphemeralClone && target) {
        activePopClones.delete(target);
      }
    };

    if (isEphemeralClone) {
      target.addEventListener('ended', cleanup, { once: true });
      target.addEventListener('error', cleanup, { once: true });
    }

    const playPromise = target.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        cleanup();
      });
    }
  } catch {
    if (isEphemeralClone && target) {
      activePopClones.delete(target);
    }
  }
}

export function stopStepSound(): void {
  stopHtmlAudio(stepSfxAudio);
}

export function stopObstacleHitSound(): void {
  stopHtmlAudio(obstacleHitSfxAudio);
}

export function stopGameOverSound(): void {
  gameOverSequenceId += 1;
  if (gameOverNarrationTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(gameOverNarrationTimer);
    gameOverNarrationTimer = null;
  }
  if (gameOverSfxAudio) {
    gameOverSfxAudio.onended = null;
    gameOverSfxAudio.onerror = null;
  }
  stopHtmlAudio(gameOverSfxAudio);
  stopHtmlAudio(gameOverNarrationAudio);
}

export function playStepSound(mutedOverride = false): void {
  const sfxScale = getEffectiveSfxScale();
  if (mutedOverride || sfxScale <= 0) return;

  const audio = ensureStepSfxAudio();
  if (!audio) return;

  try {
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = Math.min(1, sfxScale);
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore browser autoplay restrictions
      });
    }
  } catch {
    // Ignore optional audio errors
  }
}

export function playObstacleHitSound(mutedOverride = false): void {
  const sfxScale = getEffectiveSfxScale();
  if (mutedOverride || sfxScale <= 0) return;

  const audio = ensureObstacleHitSfxAudio();
  if (!audio) return;

  try {
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = Math.min(1, sfxScale);
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore browser autoplay restrictions
      });
    }
  } catch {
    // Ignore optional audio errors
  }
}

export function playGameOverSound(mutedOverride = false): void {
  // Immediately halt gameplay music and any lingering gameplay sounds/voices
  bgMusic.stop();
  stopStepSound();
  stopObstacleWarningVoice();
  stopHintGuideVoice();
  stopGameOverSound();

  const seqId = gameOverSequenceId;
  let narrationTriggered = false;

  const playEncouragingNarration = () => {
    if (narrationTriggered || seqId !== gameOverSequenceId) return;
    narrationTriggered = true;

    if (gameOverNarrationTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(gameOverNarrationTimer);
      gameOverNarrationTimer = null;
    }

    // Narration volume & mute are controlled exclusively by "Narasi" settings
    const narrationScale = getEffectiveNarrationScale();
    if (mutedOverride || narrationScale <= 0) return;

    const narrationAudio = ensureGameOverNarrationAudio();
    if (!narrationAudio) return;

    try {
      narrationAudio.pause();
      narrationAudio.currentTime = 0;
      narrationAudio.muted = false;
      narrationAudio.volume = Math.max(0, Math.min(1, narrationScale));
      const playPromise = narrationAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore browser autoplay restrictions
        });
      }
    } catch {
      // Ignore optional audio errors
    }
  };

  const scheduleNarration = (delayMs: number) => {
    if (
      narrationTriggered ||
      seqId !== gameOverSequenceId ||
      typeof window === 'undefined'
    ) {
      return;
    }
    if (gameOverNarrationTimer !== null) {
      window.clearTimeout(gameOverNarrationTimer);
    }
    gameOverNarrationTimer = window.setTimeout(() => {
      gameOverNarrationTimer = null;
      playEncouragingNarration();
    }, delayMs);
  };

  // Game Over SFX (kalah.mp3) is controlled exclusively by "Efek Suara" settings
  const sfxScale = getEffectiveSfxScale();
  const audio = ensureGameOverSfxAudio();

  if (mutedOverride || sfxScale <= 0 || !audio) {
    scheduleNarration(600);
    return;
  }

  try {
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = Math.max(0, Math.min(1, sfxScale));

    audio.onended = () => {
      audio.onended = null;
      audio.onerror = null;
      scheduleNarration(120);
    };

    audio.onerror = () => {
      audio.onended = null;
      audio.onerror = null;
      scheduleNarration(600);
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        audio.onended = null;
        audio.onerror = null;
        scheduleNarration(600);
      });
    }
  } catch {
    scheduleNarration(600);
  }
}

export function playDpadPressSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Soft tactile wooden button pop
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.032);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

    osc.connect(gain);
    gain.connect(getSfxDestination(ctx));
    osc.start(now);
    osc.stop(now + 0.045);
  } catch {
    // Ignore optional audio errors
  }
}

export function playEdgeTapSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Gentle muted thud when bumping grid boundary
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.06);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    osc.connect(gain);
    gain.connect(getSfxDestination(ctx));
    osc.start(now);
    osc.stop(now + 0.08);
  } catch {
    // Ignore optional audio errors
  }
}

export function playFunFactOpenSound(speaker: 'guru' | 'zookeeper'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    if (speaker === 'guru') {
      // Bright "aha!" curiosity bell sparkle (G5 -> B5 -> D6)
      const notes = [783.99, 987.77, 1174.66];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.08, t + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);

        osc.connect(gain);
        gain.connect(getSfxDestination(ctx));
        osc.start(t);
        osc.stop(t + 0.26);
      });
    } else {
      // Warm playful marimba safari pop (C5 -> E5 -> G5)
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.06;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.085, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

        osc.connect(gain);
        gain.connect(getSfxDestination(ctx));
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }
  } catch {
    // Ignore optional audio errors
  }
}

export function playAppleCollectSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    // Bright cheerful "ting!" bell chime
    const notes = [880, 1318.51]; // A5 -> E6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);

      gain.gain.setValueAtTime(0.001, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.07 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.32);

      osc.connect(gain);
      gain.connect(getSfxDestination(ctx));
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.34);
    });
  } catch {
    // Ignore optional audio errors
  }
}

export function playBushBumpSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    // Playful, funny cartoon "boing/bonk" sound
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(195, now + 0.24);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.34);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(gain);
    gain.connect(getSfxDestination(ctx));
    osc.start(now);
    osc.stop(now + 0.38);
  } catch {
    // Ignore optional audio errors
  }
}

export function playLockedHintSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [349.23, 293.66]; // F4 -> D4 soft nudge
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);

      gain.gain.setValueAtTime(0.001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.09 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.16);

      osc.connect(gain);
      gain.connect(getSfxDestination(ctx));
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.18);
    });
  } catch {
    // Ignore optional audio errors
  }
}

export function playVictoryFanfare(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.1);

      gain.gain.setValueAtTime(0.001, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.1 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.38);

      osc.connect(gain);
      gain.connect(getSfxDestination(ctx));
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.4);
    });
  } catch {
    // Ignore optional audio errors
  }
}

export function playStartAdventureSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const trigger = () => {
    try {
      const now = ctx.currentTime;

      // Soft warm wooden-bubble tactile click transient
      const clickOsc = ctx.createOscillator();
      const clickFilter = ctx.createBiquadFilter();
      const clickGain = ctx.createGain();
      clickOsc.type = 'sine';
      clickOsc.frequency.setValueAtTime(460, now);
      clickOsc.frequency.exponentialRampToValueAtTime(680, now + 0.036);

      clickFilter.type = 'lowpass';
      clickFilter.frequency.setValueAtTime(1400, now);

      clickGain.gain.setValueAtTime(0.001, now);
      clickGain.gain.exponentialRampToValueAtTime(0.055, now + 0.008);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

      clickOsc.connect(clickFilter);
      clickFilter.connect(clickGain);
      clickGain.connect(getSfxDestination(ctx));
      clickOsc.start(now);
      clickOsc.stop(now + 0.055);

      // Gentle harmonized G-major sparkle tail (B5 -> D6) complementing playSoftChime('tap')
      const sparkleNotes = [987.77, 1174.66];
      sparkleNotes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + 0.14 + idx * 0.075;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.048, t + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);

        osc.connect(gain);
        gain.connect(getSfxDestination(ctx));
        osc.start(t);
        osc.stop(t + 0.26);
      });
    } catch {
      // Ignore optional audio errors
    }
  };

  if (ctx.state === 'suspended') {
    void ctx
      .resume()
      .then(trigger)
      .catch(() => {
        // Ignore optional audio errors
      });
    return;
  }

  trigger();
}


