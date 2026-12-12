import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
} from 'lucide-react';
import { playDpadPressSound } from '../utils/soundFx';
import { triggerHapticFeedback } from '../utils/haptics';
import {
  ControlMode,
  isTouchControlEnabled,
  loadGameSettings,
  subscribeGameSettings,
} from '../utils/gameSettings';
import { voiceControl } from '../utils/voiceControl';

interface DirectionPadProps {
  ariaLabel: string;
  onMove: (dRow: number, dCol: number) => void;
  disabled?: boolean;
  isSoundMuted?: boolean;
}

export const DirectionPad: React.FC<DirectionPadProps> = ({
  ariaLabel,
  onMove,
  disabled = false,
  isSoundMuted = false,
}) => {
  const [controlMode, setControlMode] = useState<ControlMode>(
    () => loadGameSettings().controlMode
  );

  const onMoveRef = useRef(onMove);
  const disabledRef = useRef(disabled);
  const isSoundMutedRef = useRef(isSoundMuted);

  useEffect(() => {
    onMoveRef.current = onMove;
    disabledRef.current = disabled;
    isSoundMutedRef.current = isSoundMuted;
  }, [onMove, disabled, isSoundMuted]);

  useEffect(() => {
    return subscribeGameSettings((next) => {
      setControlMode(next.controlMode);
    });
  }, []);

  // Notify VoiceControlManager when the maze board is visible & unlocked (after Briefing & Staggered Pop-In)
  useEffect(() => {
    voiceControl.notifyMazeBoardReady(!disabled);
    return () => {
      voiceControl.notifyMazeBoardReady(false);
    };
  }, [disabled]);

  // Connect directional Voice Control ("Atas", "Bawah", "Kanan", "Kiri")
  // Automatically ignored when disabled === true (e.g., during Staggered Bounce-Out Pop-In or modals)
  useEffect(() => {
    return voiceControl.registerDirectionHandler(
      (dRow, dCol) => {
        if (disabledRef.current) return;
        triggerHapticFeedback(20);
        if (!isSoundMutedRef.current) {
          playDpadPressSound();
        }
        onMoveRef.current(dRow, dCol);
      },
      () => disabledRef.current
    );
  }, []);

  const touchEnabled = isTouchControlEnabled(controlMode);

  const handlePress = (dRow: number, dCol: number) => {
    if (disabled || !touchEnabled) return;
    triggerHapticFeedback(20);
    if (!isSoundMuted) {
      playDpadPressSound();
    }
    onMove(dRow, dCol);
  };

  // Hide D-Pad completely when "Suara & Keyboard" mode is selected so the maze board has more room
  if (!touchEnabled) {
    return null;
  }

  return (
    <div className="level-dpad-panel bg-white/60 backdrop-blur-md border-2 border-white/85 rounded-3xl p-2 sm:p-2.5 shadow-[0_10px_28px_rgba(6,78,59,0.16)]">
      <div
        role="group"
        aria-label={ariaLabel}
        className="grid grid-cols-4 gap-2 sm:gap-2.5 w-full items-center justify-items-stretch"
      >
        <button
          type="button"
          disabled={disabled}
          onClick={() => handlePress(0, -1)}
          aria-label="Gerak ke Kiri"
          className="level1-dpad-btn w-full min-h-[54px] sm:min-h-[60px] rounded-2xl bg-yellow-400 hover:bg-yellow-300 active:translate-y-[3px] border-2 border-amber-900/90 text-amber-950 shadow-[0_4px_0_#92400e,0_6px_12px_rgba(15,23,42,0.18)] active:shadow-[0_1px_0_#92400e] flex items-center justify-center cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 transition-all duration-100 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <ArrowLeft
            className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.25] drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]"
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => handlePress(-1, 0)}
          aria-label="Gerak ke Atas"
          className="level1-dpad-btn w-full min-h-[54px] sm:min-h-[60px] rounded-2xl bg-yellow-400 hover:bg-yellow-300 active:translate-y-[3px] border-2 border-amber-900/90 text-amber-950 shadow-[0_4px_0_#92400e,0_6px_12px_rgba(15,23,42,0.18)] active:shadow-[0_1px_0_#92400e] flex items-center justify-center cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 transition-all duration-100 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <ArrowUp
            className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.25] drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]"
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => handlePress(1, 0)}
          aria-label="Gerak ke Bawah"
          className="level1-dpad-btn w-full min-h-[54px] sm:min-h-[60px] rounded-2xl bg-yellow-400 hover:bg-yellow-300 active:translate-y-[3px] border-2 border-amber-900/90 text-amber-950 shadow-[0_4px_0_#92400e,0_6px_12px_rgba(15,23,42,0.18)] active:shadow-[0_1px_0_#92400e] flex items-center justify-center cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 transition-all duration-100 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <ArrowDown
            className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.25] drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]"
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => handlePress(0, 1)}
          aria-label="Gerak ke Kanan"
          className="level1-dpad-btn w-full min-h-[54px] sm:min-h-[60px] rounded-2xl bg-yellow-400 hover:bg-yellow-300 active:translate-y-[3px] border-2 border-amber-900/90 text-amber-950 shadow-[0_4px_0_#92400e,0_6px_12px_rgba(15,23,42,0.18)] active:shadow-[0_1px_0_#92400e] flex items-center justify-center cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 transition-all duration-100 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <ArrowRight
            className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3.25] drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
};
