import React, { useEffect, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import {
  voiceControl,
  VoiceControlSnapshot,
} from '../utils/voiceControl';
import { playSoftChime } from '../utils/speech';

interface VoiceControlToggleButtonProps {
  showLabel?: boolean;
  size?: 'compact' | 'standard';
  className?: string;
}

export const VoiceControlToggleButton: React.FC<
  VoiceControlToggleButtonProps
> = ({ showLabel = false, size = 'standard', className = '' }) => {
  const [snapshot, setSnapshot] = useState<VoiceControlSnapshot>(() =>
    voiceControl.getSnapshot()
  );

  useEffect(() => {
    return voiceControl.subscribe(setSnapshot);
  }, []);

  const handleToggle = () => {
    playSoftChime('tap');
    voiceControl.toggle();
  };

  const { isAllowedByControlMode, isEnabled, isPausedForNarration } = snapshot;

  // Hide microphone switch when "Touch & Keyboard" (Opsi 1) is selected
  if (!isAllowedByControlMode) {
    return null;
  }

  const sizeClasses =
    size === 'compact'
      ? 'min-h-[38px] min-w-[38px] sm:min-h-[42px] sm:min-w-[42px] px-2 py-1.5'
      : 'min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] px-2.5 py-1.5';

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isEnabled}
      aria-label={
        isEnabled
          ? 'Matikan Mode Kontrol Suara (Mikrofon Aktif)'
          : 'Aktifkan Mode Kontrol Suara (Mikrofon Nonaktif)'
      }
      title={
        isEnabled
          ? isPausedForNarration
            ? 'Kontrol Suara ON (Menunggu narasi selesai...)'
            : 'Kontrol Suara ON (Ucapkan: Atas, Bawah, Kanan, Kiri, Oke)'
          : 'Kontrol Suara OFF (Ketuk untuk mengaktifkan mikrofon)'
      }
      className={`relative rounded-2xl border-2 font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 shadow-xs shrink-0 ${sizeClasses} ${
        isEnabled
          ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-700 text-white shadow-[0_3px_0_#047857]'
          : 'bg-white/95 hover:bg-emerald-50 border-slate-200 text-slate-600'
      } ${className}`}
    >
      {/* Soft pulsing indicator ring when ON */}
      {isEnabled && (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-1 rounded-2xl animate-ping opacity-35 ${
              isPausedForNarration ? 'bg-amber-400' : 'bg-emerald-400'
            }`}
            style={{ animationDuration: '1.9s' }}
          />
          <span
            aria-hidden="true"
            className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white shadow-2xs ${
              isPausedForNarration
                ? 'bg-amber-400'
                : 'bg-rose-500 animate-pulse'
            }`}
          />
        </>
      )}

      {isEnabled ? (
        <Mic className="relative z-10 w-5 h-5 stroke-[2.5] shrink-0" aria-hidden="true" />
      ) : (
        <MicOff className="relative z-10 w-5 h-5 stroke-[2.25] shrink-0" aria-hidden="true" />
      )}

      {showLabel && (
        <span className="relative z-10 hidden sm:inline whitespace-nowrap">
          {isEnabled ? 'Suara ON' : 'Suara OFF'}
        </span>
      )}
    </button>
  );
};
