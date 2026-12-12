import React from 'react';
import { HelpCircle, Lightbulb } from 'lucide-react';
import { FUN_FACT_SPEAKERS, FunFactSpeaker } from '../data/funFactsData';

interface AvatarFunFactBarProps {
  onSelectSpeaker: (speaker: FunFactSpeaker) => void;
}

const SPEAKER_BUTTON_LABELS: Record<FunFactSpeaker, string> = {
  guru: 'PENGETAHUAN',
  zookeeper: 'FAKTA UNIK',
};

export const AvatarFunFactBar: React.FC<AvatarFunFactBarProps> = ({
  onSelectSpeaker,
}) => {
  const speakers: FunFactSpeaker[] = ['guru', 'zookeeper'];

  return (
    <div
      role="group"
      aria-label="Pengetahuan dan Fakta Unik Satwa"
      className="flex items-stretch justify-start gap-1.5 sm:gap-2.5"
    >
      {speakers.map((speakerId) => {
        const meta = FUN_FACT_SPEAKERS[speakerId];
        const isGuru = speakerId === 'guru';
        const bottomLabel = SPEAKER_BUTTON_LABELS[speakerId];

        return (
          <button
            key={speakerId}
            type="button"
            onClick={() => onSelectSpeaker(speakerId)}
            aria-label={`${bottomLabel} dari ${meta.name}`}
            title={`${bottomLabel} — ${meta.name}`}
            className="group flex flex-col items-center justify-center gap-1 px-2 py-1.5 sm:px-2.5 rounded-2xl bg-white/75 hover:bg-white/90 backdrop-blur-md shadow-[0_6px_18px_rgba(6,78,59,0.16)] hover:shadow-[0_8px_22px_rgba(245,158,11,0.28)] cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 transition-all duration-150 hover:scale-[1.03] active:scale-95 shrink-0"
          >
            {/* Top Row: Avatar Circle + Companion Icon */}
            <div className="inline-flex items-center justify-center gap-1 sm:gap-1.5">
              <div
                className={`level-avatar-circle w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full overflow-hidden ${meta.accentBg} flex items-center justify-center shrink-0`}
              >
                <img
                  src={meta.avatarSrc}
                  alt={meta.name}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-full object-cover"
                />
              </div>

              <span
                aria-hidden="true"
                className={`level-avatar-badge w-5 h-5 sm:w-6 sm:h-6 rounded-full ${meta.accentBadge} flex items-center justify-center shrink-0`}
              >
                {isGuru ? (
                  <Lightbulb className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.75]" />
                ) : (
                  <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.75]" />
                )}
              </span>
            </div>

            {/* High-Contrast Bold Uppercase Label Inside Unified Container */}
            <span className="font-display font-bold uppercase tracking-wide text-[9px] sm:text-[10px] leading-none text-slate-800 whitespace-nowrap">
              {bottomLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
};
