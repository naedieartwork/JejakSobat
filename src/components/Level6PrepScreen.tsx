import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Home,
  Lock,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import { LEVEL_1_ASSETS } from '../data/level1Data';
import { LEVEL_2_ASSETS } from '../data/level2Data';
import { LEVEL_3_ASSETS } from '../data/level3Data';
import { LEVEL_4_ASSETS } from '../data/level4Data';
import { LEVEL_5_ASSETS } from '../data/level5Data';
import { LEVEL_6_ASSETS } from '../data/level6Data';
import { LEVEL_7_ASSETS } from '../data/level7Data';
import { LEVEL_8_ASSETS } from '../data/level8Data';
import { LEVEL_9_ASSETS } from '../data/level9Data';
import { LEVEL_BONUS_ASSETS } from '../data/levelBonusData';
import { LEVEL_BONUS2_ASSETS } from '../data/levelBonus2Data';
import { ScreenState } from '../types/prologue';

interface Level6PrepScreenProps {
  totalScore: number;
  isLicensed?: boolean;
  onSelectScreen: (target: ScreenState, carryScore?: number) => void;
  onViewStickerBook: () => void;
}

interface LevelTileItem {
  id: string;
  label: string;
  subtitle: string;
  imageSrc: string;
  screen?: ScreenState;
  isBonus?: boolean;
  isLocked?: boolean;
}

const LEVEL_TILES: LevelTileItem[] = [
  {
    id: 'lvl-1',
    label: 'Level 1',
    subtitle: 'Rusa & Apel',
    imageSrc: LEVEL_1_ASSETS.rusaStandar,
    screen: 'LEVEL_1',
  },
  {
    id: 'lvl-2',
    label: 'Level 2',
    subtitle: 'Kelinci & Wortel',
    imageSrc: LEVEL_2_ASSETS.kelinciStandar,
    screen: 'LEVEL_2',
  },
  {
    id: 'lvl-3',
    label: 'Level 3',
    subtitle: 'Kucing & Ikan',
    imageSrc: LEVEL_3_ASSETS.kucingStandar,
    screen: 'LEVEL_3',
  },
  {
    id: 'lvl-4',
    label: 'Level 4',
    subtitle: 'Kambing & Rumput',
    imageSrc: LEVEL_4_ASSETS.kambingStandar,
    screen: 'LEVEL_4',
  },
  {
    id: 'lvl-5',
    label: 'Level 5',
    subtitle: 'Gajah & Pepaya',
    imageSrc: LEVEL_5_ASSETS.gajahStandar,
    screen: 'LEVEL_5',
  },
  {
    id: 'lvl-bonus',
    label: 'Level Bonus',
    subtitle: 'Pahlawan Kebersihan',
    imageSrc: LEVEL_BONUS_ASSETS.muridMenyapu,
    screen: 'LEVEL_BONUS',
    isBonus: true,
  },
  {
    id: 'lvl-6',
    label: 'Level 6',
    subtitle: 'Jerapah & Akasia',
    imageSrc: LEVEL_6_ASSETS.jerapahStandar,
    screen: 'LEVEL_6',
  },
  {
    id: 'lvl-7',
    label: 'Level 7',
    subtitle: 'Beruang & Madu',
    imageSrc: LEVEL_7_ASSETS.beruangStandar,
    screen: 'LEVEL_7',
  },
  {
    id: 'lvl-8',
    label: 'Level 8',
    subtitle: 'Panda & Bambu',
    imageSrc: LEVEL_8_ASSETS.pandaStandar,
    screen: 'LEVEL_8',
  },
  {
    id: 'lvl-bonus-2',
    label: 'Level Bonus 2',
    subtitle: 'Istirahat & Makan Sehat',
    imageSrc: LEVEL_BONUS2_ASSETS.muridKenyang,
    screen: 'LEVEL_BONUS_2',
    isBonus: true,
  },
  {
    id: 'lvl-9',
    label: 'Level 9',
    subtitle: 'Kuda Nil · Misi Terakhir',
    imageSrc: LEVEL_9_ASSETS.nilStandar,
    screen: 'LEVEL_9',
  },
];

const FREE_PREP_SCREENS = new Set<ScreenState>([
  'COVER',
  'LEVEL_1',
  'LEVEL_2',
  'LEVEL_3',
  'GROUP_MODE',
]);

export const Level6PrepScreen: React.FC<Level6PrepScreenProps> = ({
  totalScore,
  isLicensed = true,
  onSelectScreen,
  onViewStickerBook,
}) => {
  return (
    <main className="relative z-10 w-full min-h-[100dvh] flex items-center justify-center p-3 sm:p-6">
      <motion.section
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        aria-labelledby="level-6-prep-title"
        className="w-full max-w-3xl bg-white/96 backdrop-blur-xs rounded-[28px] border-4 border-amber-300 p-5 sm:p-7 shadow-[0_24px_60px_rgba(6,78,59,0.28)] flex flex-col items-center text-center gap-4"
      >
        {/* Stage 2 / Level 6 Coming Soon Header */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 border-2 border-emerald-300 text-emerald-900 font-display font-bold text-xs sm:text-sm">
          <Compass className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>PERSIAPAN TAHAP 2 · LEVEL 6</span>
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
        </div>

        <h1
          id="level-6-prep-title"
          className="font-display text-2xl sm:text-3xl font-extrabold text-emerald-950 m-0 [text-wrap:balance]"
        >
          Siap Melanjutkan ke Level 6!
        </h1>

        <p className="font-body font-bold text-sm sm:text-base text-slate-700 max-w-xl m-0 leading-relaxed [text-wrap:balance]">
          Luar biasa, Pahlawan Kebersihan! Semua misi Tahap 1 dan Level Bonus
          sudah selesai. Area{' '}
          <span className="text-emerald-700 font-extrabold">Level 6</span>{' '}
          sedang dipersiapkan—sambil menunggu, kamu dapat mengulang level mana
          saja atau melihat koleksi stikermu!
        </p>

        {/* Total Score Banner */}
        <div className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-300 border-2 border-amber-500 px-5 py-2 text-amber-950 font-display font-extrabold text-base sm:text-lg shadow-[0_3px_0_#d97706] tabular-nums">
          <Star
            className="w-5 h-5 fill-amber-500 text-amber-800 shrink-0"
            aria-hidden="true"
          />
          <span>Total Skor Terkumpul: {totalScore}</span>
        </div>

        {/* Level 6 Padang Sabana Highlight Card */}
        <button
          type="button"
          onClick={() => onSelectScreen('LEVEL_6', totalScore)}
          className="w-full rounded-2xl border-3 border-amber-300 bg-gradient-to-r from-amber-50 via-yellow-50/80 to-emerald-50 hover:from-amber-100 hover:to-emerald-100/80 px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-left transition-colors cursor-pointer active:translate-y-0.5 focus-visible:outline-4 focus-visible:outline-emerald-700"
        >
          <div className="flex items-center gap-3">
            <div className="w-13 h-13 rounded-2xl bg-white border-2 border-amber-300 p-1.5 flex items-center justify-center shrink-0 shadow-xs">
              <img
                src={LEVEL_6_ASSETS.jerapahStandar}
                alt="Bayi Jerapah Level 6"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="font-display font-bold text-base sm:text-lg text-emerald-950 flex items-center gap-2 flex-wrap">
                <span>Level 6: Padang Sabana</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-300 text-amber-950 text-xs font-extrabold">
                  {isLicensed ? (
                    'Siap Dimainkan'
                  ) : (
                    <>
                      <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Perlu Lisensi</span>
                    </>
                  )}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-600 m-0">
                Bantu bayi jerapah mengumpulkan daun akasia dan menuju Telaga Air!
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-950 bg-amber-300 border border-amber-500 rounded-xl px-3.5 py-2 shrink-0 shadow-[0_2px_0_#d97706]">
            {isLicensed ? (
              <Play className="w-4 h-4 fill-amber-950 shrink-0" aria-hidden="true" />
            ) : (
              <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{isLicensed ? 'Main Level 6' : 'Buka Lisensi'}</span>
          </div>
        </button>

        {/* Mode Kelompok Highlight Card */}
        <button
          type="button"
          onClick={() => onSelectScreen('GROUP_MODE', 0)}
          className="w-full rounded-2xl border-3 border-sky-400 bg-gradient-to-r from-sky-50 via-cyan-50/90 to-emerald-50 hover:from-sky-100 hover:to-emerald-100/80 px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-left transition-colors cursor-pointer active:translate-y-0.5 focus-visible:outline-4 focus-visible:outline-emerald-700"
        >
          <div className="flex items-center gap-3">
            <div className="w-13 h-13 rounded-2xl bg-white border-2 border-sky-400 p-1.5 flex items-center justify-center shrink-0 shadow-xs">
              <img
                src={LEVEL_9_ASSETS.nilStandar}
                alt="Mode Kelompok Estafet"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="font-display font-bold text-base sm:text-lg text-emerald-950 flex items-center gap-2 flex-wrap">
                <span>Mode Kelompok (2, 4, atau 6 Kelompok)</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-500 text-white text-xs font-extrabold">
                  Estafet 5 Siswa
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-600 m-0">
                Pertandingan estafet kelas di Peta 4×4 seragam dengan pilihan 9 satwa & babak penentuan seri!
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white bg-sky-500 border border-sky-600 rounded-xl px-3.5 py-2 shrink-0 shadow-[0_2px_0_#0369a1]">
            <Play className="w-4 h-4 fill-white shrink-0" aria-hidden="true" />
            <span>Mode Kelompok</span>
          </div>
        </button>

        {/* Level Selection Grid */}
        <div className="w-full">
          <h2 className="font-display font-bold text-sm sm:text-base text-slate-700 mb-2.5 text-left">
            Pilih Level untuk Bermain Lagi:
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {LEVEL_TILES.map((item) => {
              const isTileLocked =
                !isLicensed &&
                Boolean(item.screen) &&
                !FREE_PREP_SCREENS.has(item.screen as ScreenState);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.screen) {
                      onSelectScreen(item.screen, 0);
                    }
                  }}
                  className={`group rounded-2xl border-2 p-2.5 flex items-center gap-2.5 text-left transition-all cursor-pointer active:translate-y-0.5 focus-visible:outline-4 focus-visible:outline-emerald-700 ${
                    isTileLocked
                      ? 'bg-slate-50/90 hover:bg-amber-50 border-amber-300/80'
                      : item.isBonus
                      ? 'bg-amber-50 hover:bg-amber-100 border-amber-300'
                      : 'bg-emerald-50/75 hover:bg-emerald-100/90 border-emerald-200'
                  }`}
                >
                  <div className="relative w-11 h-11 rounded-xl bg-white border border-slate-200/80 p-1 flex items-center justify-center shrink-0 shadow-2xs">
                    <img
                      src={item.imageSrc}
                      alt={item.subtitle}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className={`w-full h-full object-contain ${
                        isTileLocked ? 'opacity-65 grayscale-[30%]' : ''
                      }`}
                    />
                    {isTileLocked && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 border border-[#4A2210] text-[#4A2210] flex items-center justify-center shadow-xs"
                      >
                        <Lock className="w-2.5 h-2.5 stroke-[2.8]" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display font-bold text-xs sm:text-sm text-emerald-950 flex items-center gap-1">
                      <span className="truncate">{item.label}</span>
                      {!isTileLocked && (
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="text-[11px] font-bold text-slate-600 truncate">
                      {item.subtitle}
                    </div>
                  </div>
                  {isTileLocked ? (
                    <Lock
                      className="w-4 h-4 text-amber-700 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <Play
                      className="w-4 h-4 text-emerald-700 opacity-75 group-hover:opacity-100 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="w-full pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => onSelectScreen('COVER', 0)}
            className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 active:translate-y-0.5 text-amber-950 font-display font-bold text-base sm:text-lg shadow-[0_4px_0_#d97706] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700"
          >
            <Home className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Halaman Utama</span>
          </button>

          <button
            type="button"
            onClick={onViewStickerBook}
            className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-white font-display font-bold text-base sm:text-lg shadow-[0_4px_0_#047857] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-4 focus-visible:outline-amber-400"
          >
            <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Lihat Buku Stiker</span>
          </button>
        </div>
      </motion.section>
    </main>
  );
};
