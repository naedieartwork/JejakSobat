import React from 'react';
import { CheckCircle2, RotateCcw, Home } from 'lucide-react';
import { CharacterSlot } from './CharacterSlot';

interface ReadyScreenProps {
  wasSkipped: boolean;
  onReplayPrologue: () => void;
  onBackToCover: () => void;
}

export const ReadyScreen: React.FC<ReadyScreenProps> = ({
  wasSkipped,
  onReplayPrologue,
  onBackToCover,
}) => {
  return (
    <main className="flex-1 flex flex-col justify-between items-center w-full max-w-3xl mx-auto px-4 py-8 sm:py-12">
      {/* Three Cheering Characters */}
      <section
        aria-label="Tim Petualang Hexago Park"
        className="w-full flex items-end justify-center gap-2 sm:gap-6 md:gap-8 mt-2"
      >
        <CharacterSlot
          characterId="guru"
          expression="bahagia"
          sizeClassName="w-24 sm:w-32 md:w-36"
        />
        <CharacterSlot
          characterId="murid"
          expression="semangat"
          isSpeaking
          sizeClassName="w-24 sm:w-32 md:w-36"
        />
        <CharacterSlot
          characterId="zookeeper"
          expression="bahagia"
          sizeClassName="w-24 sm:w-32 md:w-36"
        />
      </section>

      {/* Confirmation Card */}
      <section className="animate-pop-in w-full max-w-xl bg-white/95 rounded-3xl border-4 border-emerald-300 p-6 sm:p-8 text-center shadow-[0_14px_34px_rgba(4,120,87,0.14)] my-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
          <CheckCircle2 className="w-10 h-10" strokeWidth={2.5} aria-hidden="true" />
        </div>

        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-emerald-950 [text-wrap:balance]">
          {wasSkipped ? 'Prolog Dilewati!' : 'Prolog Selesai!'}
        </h2>

        <p className="text-slate-700 font-bold text-base sm:text-lg leading-relaxed mt-2.5">
          Hebat! Kamu sudah siap melanjutkan ke tahap gameplay untuk mengumpulkan buah apel dan mengantarkan Rusa kecil pulang ke sarangnya di Hexago Park.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReplayPrologue}
            className="min-h-[52px] px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 active:translate-y-0.5 text-amber-950 font-display font-bold text-lg shadow-[0_4px_0_#d97706] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 whitespace-nowrap"
          >
            <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Ulangi Prolog</span>
          </button>

          <button
            type="button"
            onClick={onBackToCover}
            className="min-h-[52px] px-6 py-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-300 text-emerald-900 font-display font-bold text-lg flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 whitespace-nowrap"
          >
            <Home className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Kembali ke Awal</span>
          </button>
        </div>
      </section>
    </main>
  );
};
