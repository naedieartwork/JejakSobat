// Exclusive local audio (.mp3 / .wav) narration player
// Zero online TTS API calls and zero browser speechSynthesis
import {
  getEffectiveNarrationScale,
  subscribeGameSettings,
} from './gameSettings';
import { voiceControl } from './voiceControl';

export interface LocalVoiceOptions {
  isMuted?: boolean;
  volume?: number;
  onMetadataLoaded?: (durationSec: number) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

let activeAudio: HTMLAudioElement | null = null;
let activePlaybackId = 0;
const LOCAL_VOICE_SOURCE_ID = 'localVoice';

subscribeGameSettings((settings) => {
  if (!activeAudio) return;
  if (settings.narrationMuted || settings.narrationVolume <= 0) {
    stopLocalVoice();
  } else {
    activeAudio.volume = Math.max(0, Math.min(1, settings.narrationVolume / 100));
  }
});

export function stopLocalVoice(): void {
  activePlaybackId += 1;
  voiceControl.releaseNarrationPause(LOCAL_VOICE_SOURCE_ID);

  if (activeAudio) {
    try {
      activeAudio.onloadedmetadata = null;
      activeAudio.onplay = null;
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore audio reset errors
    }
    activeAudio = null;
  }
}

export function playLocalVoice(
  audioSrc: string | undefined,
  options?: LocalVoiceOptions
): void {
  const trimmedSrc = audioSrc?.trim();
  const narrationScale = getEffectiveNarrationScale();

  if (
    !trimmedSrc ||
    options?.isMuted ||
    narrationScale <= 0 ||
    typeof window === 'undefined' ||
    typeof Audio === 'undefined'
  ) {
    stopLocalVoice();
    options?.onEnd?.();
    return;
  }

  stopLocalVoice();
  const playbackId = activePlaybackId;

  const audio = new Audio(trimmedSrc);
  audio.preload = 'auto';
  const baseVolume =
    typeof options?.volume === 'number'
      ? Math.max(0, Math.min(1, options.volume))
      : 1;
  audio.volume = Math.max(0, Math.min(1, baseVolume * narrationScale));
  activeAudio = audio;

  audio.onloadedmetadata = () => {
    if (playbackId !== activePlaybackId) return;
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      options?.onMetadataLoaded?.(audio.duration);
    }
  };

  audio.onplay = () => {
    if (playbackId !== activePlaybackId) return;
    voiceControl.acquireNarrationPause(LOCAL_VOICE_SOURCE_ID);
    options?.onStart?.();
  };

  audio.onended = () => {
    voiceControl.releaseNarrationPause(LOCAL_VOICE_SOURCE_ID);
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore reset errors
    }
    if (activeAudio === audio) {
      activeAudio = null;
    }
    if (playbackId === activePlaybackId) {
      options?.onEnd?.();
    }
  };

  audio.onerror = () => {
    voiceControl.releaseNarrationPause(LOCAL_VOICE_SOURCE_ID);
    if (activeAudio === audio) {
      activeAudio = null;
    }
    if (playbackId === activePlaybackId) {
      options?.onError?.();
    }
  };

  try {
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        voiceControl.releaseNarrationPause(LOCAL_VOICE_SOURCE_ID);
        if (activeAudio === audio) {
          activeAudio = null;
        }
        if (playbackId === activePlaybackId) {
          options?.onError?.();
        }
      });
    }
  } catch {
    voiceControl.releaseNarrationPause(LOCAL_VOICE_SOURCE_ID);
    if (activeAudio === audio) {
      activeAudio = null;
    }
    if (playbackId === activePlaybackId) {
      options?.onError?.();
    }
  }
}
