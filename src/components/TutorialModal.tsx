import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Gamepad2,
  Heart,
  HelpCircle,
  Keyboard,
  Lightbulb,
  Mic,
  Pause,
  Settings,
  ShieldAlert,
  Sparkles,
  Timer,
  Touchpad,
  User,
  Users,
  X,
} from 'lucide-react';
import { LEVEL_1_ASSETS } from '../data/level1Data';
import { GameAssetImage } from './GameAssetImage';
import { playSoftChime } from '../utils/speech';

interface TutorialModalProps {
  onClose: () => void;
}

type TutorialStepId = 'tujuan' | 'kontrol' | 'aturan';

interface TutorialStepMeta {
  id: TutorialStepId;
  shortLabel: string;
  fullTitle: string;
  icon: React.ReactNode;
}

const TUTORIAL_STEPS: TutorialStepMeta[] = [
  {
    id: 'tujuan',
    shortLabel: '1. Tujuan',
    fullTitle: 'Tujuan Permainan',
    icon: <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />,
  },
  {
    id: 'kontrol',
    shortLabel: '2. Kontrol',
    fullTitle: 'Cara Bermain & Kontrol',
    icon: <Gamepad2 className="w-4 h-4 shrink-0" aria-hidden="true" />,
  },
  {
    id: 'aturan',
    shortLabel: '3. Aturan & Mode',
    fullTitle: 'Aturan Main & Fitur Bantu',
    icon: <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />,
  },
];

export const TutorialModal: React.FC<TutorialModalProps> = ({ onClose }) => {
  const [stepIndex, setStepIndex] = useState(0);

  const activeStep = TUTORIAL_STEPS[stepIndex];
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === TUTORIAL_STEPS.length - 1;

  // Allow closing cleanly with Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        playSoftChime('tap');
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSelectStep = (idx: number) => {
    if (idx === stepIndex) return;
    playSoftChime('tap');
    setStepIndex(idx);
  };

  const handlePrev = () => {
    if (isFirstStep) return;
    playSoftChime('tap');
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextOrClose = () => {
    playSoftChime('tap');
    if (isLastStep) {
      onClose();
      return;
    }
    setStepIndex((prev) => Math.min(TUTORIAL_STEPS.length - 1, prev + 1));
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          playSoftChime('tap');
          onClose();
        }
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-emerald-950/55 backdrop-blur-md overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="relative z-10 w-full max-w-2xl max-h-[92dvh] flex flex-col bg-[#FFFDF7] rounded-3xl border-4 border-amber-300 shadow-[0_24px_60px_rgba(15,23,42,0.34)] overflow-hidden"
      >
        {/* Top Close Button */}
        <button
          type="button"
          onClick={() => {
            playSoftChime('tap');
            onClose();
          }}
          aria-label="Tutup Panduan Tutorial"
          title="Tutup Panduan"
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-20 min-h-[44px] min-w-[44px] rounded-2xl bg-white hover:bg-rose-50 border-2 border-amber-200 hover:border-rose-300 text-slate-700 hover:text-rose-700 flex items-center justify-center shadow-xs transition-colors cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700"
        >
          <X className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
        </button>

        {/* Header & Step Tabs */}
        <div className="shrink-0 px-4 pt-4 pb-3 sm:px-7 sm:pt-5 sm:pb-3.5 bg-gradient-to-b from-amber-50/90 to-[#FFFDF7] border-b-2 border-amber-200/75">
          <div className="text-center pr-10 sm:pr-0">
            <div className="inline-flex items-center justify-center gap-1.5 text-amber-700 font-display font-bold text-xs sm:text-sm mb-0.5">
              <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
              <span>Panduan Bermain · Hexago Park</span>
            </div>

            <h2
              id="tutorial-modal-title"
              className="font-display text-xl sm:text-2xl font-extrabold text-emerald-950 [text-wrap:balance] m-0"
            >
              Cara Bermain Jejak Sobat Kecil
            </h2>
          </div>

          {/* Step Navigation Tabs */}
          <div
            role="tablist"
            aria-label="Bagian Panduan Tutorial"
            className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2"
          >
            {TUTORIAL_STEPS.map((step, idx) => {
              const isActive = idx === stepIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectStep(idx)}
                  className={`min-h-[40px] px-2 sm:px-3 py-1.5 rounded-2xl border-2 font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700 ${
                    isActive
                      ? 'bg-emerald-500 border-emerald-700 text-white shadow-[0_3px_0_#047857]'
                      : 'bg-white hover:bg-amber-50 border-amber-200 text-emerald-950'
                  }`}
                >
                  {step.icon}
                  <span className="truncate">{step.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Step Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-7 sm:py-5">
          <AnimatePresence mode="wait">
            {activeStep.id === 'tujuan' && (
              <motion.div
                key="step-tujuan"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.2 }}
                className="space-y-3.5"
              >
                {/* Storybook Hero Strip */}
                <div className="rounded-3xl bg-gradient-to-br from-emerald-50 via-lime-50/70 to-amber-50 border-2 border-emerald-200 p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-3.5">
                  <div className="flex items-end justify-center gap-1.5 shrink-0">
                    <div className="w-14 h-16 sm:w-16 sm:h-20 flex items-end justify-center">
                      <GameAssetImage
                        src={LEVEL_1_ASSETS.guruSemangat}
                        alt="Bu Guru"
                        fallbackLabel="Bu Guru"
                        fallbackClassName="bg-amber-100 text-amber-900 border-amber-300"
                      />
                    </div>
                    <div className="w-16 h-18 sm:w-20 sm:h-22 flex items-end justify-center">
                      <GameAssetImage
                        src={LEVEL_1_ASSETS.rusaBahagia}
                        alt="Satwa kecil Hexago Park"
                        fallbackLabel="Satwa"
                        fallbackClassName="bg-orange-100 text-orange-900 border-orange-300"
                      />
                    </div>
                    <div className="w-14 h-16 sm:w-16 sm:h-20 flex items-end justify-center">
                      <GameAssetImage
                        src={LEVEL_1_ASSETS.zookeeperSemangat}
                        alt="Pak Naedie"
                        fallbackLabel="Pak Naedie"
                        fallbackClassName="bg-emerald-100 text-emerald-900 border-emerald-300"
                      />
                    </div>
                  </div>

                  <div className="text-center sm:text-left flex-1 min-w-0">
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-emerald-950 m-0 leading-tight">
                      Menolong & Merawat Satwa Kecil!
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm font-bold text-slate-700 leading-relaxed m-0">
                      Bantu <span className="text-emerald-800">Bu Guru</span> dan{' '}
                      <span className="text-amber-800">Pak Naedie</span> mengantarkan
                      satwa kecil di <span className="text-emerald-800">Hexago Park</span>{' '}
                      melewati labirin agar kembali sehat dan bahagia!
                    </p>
                  </div>
                </div>

                {/* 3 Visual Mission Steps */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                  <div className="rounded-2xl bg-amber-50/85 border-2 border-amber-200 p-3 flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2">
                    <div className="w-14 h-14 shrink-0 rounded-2xl bg-white border-2 border-amber-300 p-1.5 flex items-center justify-center shadow-2xs">
                      <GameAssetImage
                        src={LEVEL_1_ASSETS.buahApel}
                        alt="Makanan satwa"
                        fallbackLabel="Apel"
                        fallbackClassName="bg-rose-100 text-rose-900 border-rose-300"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-sm sm:text-base text-amber-950">
                        1. Kumpulkan Makanan
                      </div>
                      <p className="mt-0.5 text-xs font-bold text-slate-600 leading-snug m-0">
                        Ambil semua makanan kesukaan satwa (apel, wortel, ikan, madu, dan lainnya).
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-rose-50/80 border-2 border-rose-200 p-3 flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2">
                    <div className="w-14 h-14 shrink-0 rounded-2xl bg-white border-2 border-rose-300 p-1.5 flex items-center justify-center shadow-2xs">
                      <GameAssetImage
                        src={LEVEL_1_ASSETS.semakBerduri}
                        alt="Rintangan labirin"
                        fallbackLabel="Rintangan"
                        fallbackClassName="bg-rose-100 text-rose-900 border-rose-300"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-sm sm:text-base text-rose-950">
                        2. Hindari Rintangan
                      </div>
                      <p className="mt-0.5 text-xs font-bold text-slate-600 leading-snug m-0">
                        Berjalanlah hati-hati agar tidak menabrak semak berduri, pagar, atau batu.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-emerald-50/85 border-2 border-emerald-200 p-3 flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2">
                    <div className="w-14 h-14 shrink-0 rounded-2xl bg-white border-2 border-emerald-300 p-1.5 flex items-center justify-center shadow-2xs">
                      <GameAssetImage
                        src={LEVEL_1_ASSETS.pohonCemara}
                        alt="Tujuan akhir satwa"
                        fallbackLabel="Tujuan"
                        fallbackClassName="bg-emerald-100 text-emerald-900 border-emerald-300"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-sm sm:text-base text-emerald-950">
                        3. Antar ke Tujuan
                      </div>
                      <p className="mt-0.5 text-xs font-bold text-slate-600 leading-snug m-0">
                        Setelah semua makanan terkumpul, antar satwa sampai ke rumah atau kandangnya!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Reward Strip */}
                <div className="rounded-2xl bg-gradient-to-r from-amber-100/80 via-yellow-50 to-amber-100/80 border-2 border-amber-300 px-3.5 py-2.5 flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="w-10 h-10 shrink-0 rounded-xl bg-amber-400 border-2 border-white text-amber-950 flex items-center justify-center shadow-xs"
                  >
                    <Award className="w-5 h-5" />
                  </span>
                  <p className="m-0 text-xs sm:text-sm font-bold text-amber-950 leading-snug">
                    Selesaikan misi untuk mengoleksi semua <span className="font-extrabold">9 Stiker Satwa</span> di{' '}
                    <span className="inline-flex items-center gap-0.5 font-extrabold text-emerald-900">
                      <BookOpen className="w-3.5 h-3.5 inline" aria-hidden="true" /> Buku Koleksi
                    </span>{' '}
                    dan raih <span className="font-extrabold">Badge Prestasi</span>!
                  </p>
                </div>
              </motion.div>
            )}

            {activeStep.id === 'kontrol' && (
              <motion.div
                key="step-kontrol"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.2 }}
                className="space-y-3"
              >
                <p className="m-0 text-center text-xs sm:text-sm font-bold text-slate-600">
                  Pilih cara bermain yang paling nyaman untuk si kecil. Semua kontrol bisa
                  diatur kapan saja!
                </p>

                <div className="grid grid-cols-1 gap-2.5">
                  {/* Touch / D-Pad Card */}
                  <div className="rounded-2xl bg-emerald-50/80 border-2 border-emerald-200 p-3.5 flex items-center gap-3.5">
                    <div className="w-16 h-16 shrink-0 rounded-2xl bg-white border-2 border-emerald-300 flex flex-col items-center justify-center gap-0.5 text-emerald-700 shadow-2xs">
                      <ArrowUp className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
                      <div className="flex items-center gap-2">
                        <ArrowLeft className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
                        <Touchpad className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                        <ArrowRight className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
                      </div>
                      <ArrowDown className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display font-extrabold text-base sm:text-lg text-emerald-950 m-0 leading-tight">
                        Layar Sentuh (Touch / D-Pad)
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm font-bold text-slate-700 leading-snug m-0">
                        Ketuk tombol panah <span className="text-emerald-800">Atas, Bawah, Kiri, Kanan</span>{' '}
                        di samping papan labirin. Sangat ramah untuk layar HP & tablet.
                      </p>
                    </div>
                  </div>

                  {/* Keyboard Card */}
                  <div className="rounded-2xl bg-sky-50/85 border-2 border-sky-200 p-3.5 flex items-center gap-3.5">
                    <div className="w-16 h-16 shrink-0 rounded-2xl bg-white border-2 border-sky-300 flex flex-col items-center justify-center gap-1 text-sky-800 shadow-2xs">
                      <Keyboard className="w-6 h-6 text-sky-600" aria-hidden="true" />
                      <span className="text-[10px] font-display font-extrabold tracking-wide bg-sky-100 px-1.5 py-0.5 rounded-md">
                        WASD / ↑↓←→
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display font-extrabold text-base sm:text-lg text-sky-950 m-0 leading-tight">
                        Keyboard (Laptop / Komputer)
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm font-bold text-slate-700 leading-snug m-0">
                        Tekan tombol <span className="text-sky-800">Panah (↑ ↓ ← →)</span> atau{' '}
                        <span className="text-sky-800">W A S D</span> untuk melangkahkan satwa
                        satu kotak setiap kali ditekan.
                      </p>
                    </div>
                  </div>

                  {/* Voice Control Card */}
                  <div className="rounded-2xl bg-amber-50/85 border-2 border-amber-300 p-3.5 flex items-center gap-3.5">
                    <div className="w-16 h-16 shrink-0 rounded-2xl bg-white border-2 border-amber-300 flex flex-col items-center justify-center gap-0.5 text-amber-700 shadow-2xs">
                      <span className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-2xs">
                        <Mic className="w-5 h-5" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display font-extrabold text-base sm:text-lg text-amber-950 m-0 leading-tight">
                        Kontrol Suara (Voice Command)
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm font-bold text-slate-700 leading-snug m-0">
                        Aktifkan ikon <span className="text-emerald-800">Mikrofon</span>, lalu
                        ucapkan dengan lantang:{' '}
                        <span className="inline-block px-1.5 py-0.5 rounded-lg bg-white border border-amber-300 text-amber-950 text-[11px] font-extrabold">
                          &ldquo;Atas&rdquo;
                        </span>{' '}
                        <span className="inline-block px-1.5 py-0.5 rounded-lg bg-white border border-amber-300 text-amber-950 text-[11px] font-extrabold">
                          &ldquo;Bawah&rdquo;
                        </span>{' '}
                        <span className="inline-block px-1.5 py-0.5 rounded-lg bg-white border border-amber-300 text-amber-950 text-[11px] font-extrabold">
                          &ldquo;Kiri&rdquo;
                        </span>{' '}
                        <span className="inline-block px-1.5 py-0.5 rounded-lg bg-white border border-amber-300 text-amber-950 text-[11px] font-extrabold">
                          &ldquo;Kanan&rdquo;
                        </span>{' '}
                        atau{' '}
                        <span className="inline-block px-1.5 py-0.5 rounded-lg bg-white border border-amber-300 text-amber-950 text-[11px] font-extrabold">
                          &ldquo;Oke&rdquo;
                        </span>
                        .
                      </p>
                    </div>
                  </div>
                </div>

                {/* Parent / Teacher Settings Hint */}
                <div className="rounded-2xl bg-slate-100/90 border border-slate-200 px-3.5 py-2.5 flex items-center gap-2.5">
                  <Settings className="w-5 h-5 text-sky-700 shrink-0" aria-hidden="true" />
                  <p className="m-0 text-xs font-bold text-slate-700 leading-snug">
                    <span className="text-emerald-900 font-extrabold">Tips Guru & Orang Tua:</span>{' '}
                    Pilih kombinasi kontrol (Touch, Keyboard, atau Suara) serta atur volume
                    musik & narasi melalui tombol <span className="font-extrabold">Pengaturan</span> (ikon gerigi).
                  </p>
                </div>
              </motion.div>
            )}

            {activeStep.id === 'aturan' && (
              <motion.div
                key="step-aturan"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.2 }}
                className="space-y-3.5"
              >
                {/* 4 Gameplay Rules & Helpers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="rounded-2xl bg-emerald-50/80 border-2 border-emerald-200 p-3 flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 shrink-0 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-2xs"
                    >
                      <Timer className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display font-extrabold text-sm sm:text-base text-emerald-950 m-0">
                        Waktu Bermain (Timer)
                      </h3>
                      <p className="mt-0.5 text-xs font-bold text-slate-600 leading-snug m-0">
                        Selesaikan misi sebelum waktu habis. Timer otomatis berhenti saat membuka
                        Pengaturan, Tutorial, atau Jeda.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-rose-50/80 border-2 border-rose-200 p-3 flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 shrink-0 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-2xs"
                    >
                      <Heart className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display font-extrabold text-sm sm:text-base text-rose-950 m-0">
                        5 Kesempatan (Nyawa)
                      </h3>
                      <p className="mt-0.5 text-xs font-bold text-slate-600 leading-snug m-0">
                        Menabrak rintangan mengurangi 1 nyawa. Selesaikan semua level tanpa terkena
                        rintangan untuk membuka <span className="text-amber-800">Badge Prestasi</span>!
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-amber-50/85 border-2 border-amber-200 p-3 flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 shrink-0 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center shadow-2xs"
                    >
                      <Lightbulb className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display font-extrabold text-sm sm:text-base text-amber-950 m-0">
                        Petunjuk & Fakta Unik
                      </h3>
                      <p className="mt-0.5 text-xs font-bold text-slate-600 leading-snug m-0">
                        Ketuk tombol <span className="text-amber-800">Lampu Petunjuk</span> bila
                        butuh arah jalan, atau ketuk <span className="text-emerald-800">satwa / karakter</span>{' '}
                        untuk membaca fakta unik seru!
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-sky-50/85 border-2 border-sky-200 p-3 flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 shrink-0 rounded-xl bg-sky-500 text-white flex items-center justify-center shadow-2xs"
                    >
                      <Pause className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display font-extrabold text-sm sm:text-base text-sky-950 m-0">
                        Istirahat & Rintangan
                      </h3>
                      <p className="mt-0.5 text-xs font-bold text-slate-600 leading-snug m-0">
                        Tekan <span className="text-sky-800">Pause</span> untuk istirahat sejenak.
                        Amati jalur aman sebelum melangkah agar terhindar dari{' '}
                        <ShieldAlert className="w-3.5 h-3.5 inline text-rose-500" aria-hidden="true" />{' '}
                        rintangan.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Solo vs Group Mode Comparison */}
                <div className="rounded-3xl bg-white border-2 border-amber-200 p-3.5 shadow-2xs">
                  <div className="font-display font-extrabold text-sm sm:text-base text-emerald-950 mb-2 text-center">
                    Dua Mode Bermain di Hexago Park
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-3">
                      <div className="inline-flex items-center gap-1.5 text-emerald-800 font-display font-extrabold text-sm">
                        <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Petualangan Solo</span>
                      </div>
                      <p className="mt-1 text-xs font-bold text-slate-700 leading-snug m-0">
                        Bermain sendiri mengikuti cerita seru Level 1–9 + Level Bonus, mengumpulkan
                        9 Stiker Satwa, Piagam Pahlawan Satwa, dan Badge Prestasi.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-amber-50/95 border border-amber-300 p-3">
                      <div className="inline-flex items-center gap-1.5 text-amber-900 font-display font-extrabold text-sm">
                        <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Kelompok Petualang (Estafet)</span>
                      </div>
                      <p className="mt-1 text-xs font-bold text-slate-700 leading-snug m-0">
                        Cocok untuk kegiatan kelas! 2, 4, atau 6 tim bermain estafet bergantian
                        (60 detik per siswa) untuk meraih total skor tim tertinggi.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Step Controls */}
        <div className="shrink-0 px-4 py-3 sm:px-7 sm:py-3.5 bg-amber-50/75 border-t-2 border-amber-200/75 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={isFirstStep}
            className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-2xl border-2 font-display font-bold text-sm sm:text-base flex items-center justify-center gap-1 transition-all focus-visible:outline-4 focus-visible:outline-emerald-700 ${
              isFirstStep
                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-white hover:bg-amber-50 border-amber-300 text-amber-950 cursor-pointer active:translate-y-0.5'
            }`}
          >
            <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          {/* Progress Dots */}
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {TUTORIAL_STEPS.map((step, idx) => (
              <span
                key={step.id}
                className={`h-2.5 rounded-full transition-all duration-200 ${
                  idx === stepIndex
                    ? 'w-7 bg-emerald-500'
                    : 'w-2.5 bg-amber-300/80'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNextOrClose}
            className="min-h-[44px] px-4 sm:px-6 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-white font-display font-bold text-sm sm:text-base shadow-[0_4px_0_#047857] flex items-center justify-center gap-1 cursor-pointer focus-visible:outline-4 focus-visible:outline-amber-400 whitespace-nowrap"
          >
            <span>{isLastStep ? 'Siap Bermain!' : 'Lanjut'}</span>
            {!isLastStep && (
              <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
