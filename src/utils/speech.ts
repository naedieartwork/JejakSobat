// Gentle local Web Audio UI chimes
import { getEffectiveSfxScale } from './gameSettings';

let audioCtx: AudioContext | null = null;

function scheduleSoftChime(
  ctx: AudioContext,
  kind: 'tap' | 'celebrate',
  scale: number
): void {
  const now = ctx.currentTime;
  const notes = kind === 'celebrate' ? [523.25, 659.25, 783.99] : [587.33, 783.99];
  const peakGain = Math.max(0.002, 0.07 * scale);

  notes.forEach((freq, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + index * 0.08);

    gain.gain.setValueAtTime(0.001, now + index * 0.08);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + index * 0.08 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.08 + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + index * 0.08);
    osc.stop(now + index * 0.08 + 0.2);
  });
}

export function playSoftChime(kind: 'tap' | 'celebrate' = 'tap'): void {
  if (typeof window === 'undefined') return;
  const scale = getEffectiveSfxScale();
  if (scale <= 0) return;

  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextClass) return;

  try {
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    const ctx = audioCtx;
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          scheduleSoftChime(ctx, kind, scale);
        })
        .catch(() => {
          // Audio playback is optional; ignore errors cleanly
        });
      return;
    }

    scheduleSoftChime(ctx, kind, scale);
  } catch {
    // Audio playback is optional; ignore errors cleanly
  }
}
