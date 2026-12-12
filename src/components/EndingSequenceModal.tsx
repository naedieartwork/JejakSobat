import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Bus,
  FastForward,
  Home,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { playLocalVoice, stopLocalVoice } from '../utils/localVoice';
import { victoryMusic } from '../utils/victoryMusic';
import { bgMusic } from '../utils/bgMusic';
import { briefingMusic } from '../utils/briefingMusic';
import { ambientAudio } from '../utils/ambientAudio';
import { playSoftChime } from '../utils/speech';
import {
  getEffectiveNarrationScale,
  subscribeGameSettings,
} from '../utils/gameSettings';
import { TapHintCursor } from './TapHintCursor';
import { VoiceControlToggleButton } from './VoiceControlToggleButton';
import { voiceControl } from '../utils/voiceControl';

/**
 * Daftar kredit penutup resmi (mudah diedit di satu tempat).
 */
export interface CreditEntry {
  role: string;
  names: ReadonlyArray<string>;
}

export const CREDITS_LIST: ReadonlyArray<CreditEntry> = [
  {
    role: 'Game Director, Programmer & Story Script',
    names: ['Naedie Zunaedien'],
  },
  {
    role: 'Character Design & Graphic Asset',
    names: ['Naedie Zunaedien'],
  },
  {
    role: 'Voice Over',
    names: [
      'Kak Citra (Ibu Guru)',
      'Kak Kira (Murid)',
      'Kak Genus (Pak Naedie)',
    ],
  },
  {
    role: 'Musik & Efek Suara',
    names: ['Naedie Zunaedien'],
  },
  {
    role: 'Hak Cipta / Distribusi',
    names: ['© 2026 Hexago Media Creative'],
  },
];

// Aset visual & audio rangkaian adegan penutup
const ENDING_HUG_GIF_SRC = `${import.meta.env.BASE_URL}ending-peluk.gif`;
const ENDING_NARRATION_AUDIO_SRC = '/assets/aistudio/narrasi-akhir_7e5fc638.mp3';
const ENDING_CERTIFICATE_IMAGE_SRC =
  '/assets/aistudio/1795208662604_b67aba1f.jpg'; // 82692.jpg (Murid & Piagam Pahlawan Satwa)
const ENDING_BUS_GIF_SRC = `${import.meta.env.BASE_URL}ending-bus.gif`;

// Durasi jeda layar Piagam Pahlawan Satwa (7 detik: di rentang 6–8 detik agar guru/orang tua sempat memotret layar)
const CERTIFICATE_AUTO_ADVANCE_MS = 7000;
// Durasi animasi rolling credits di area langit atas (32 detik, stabil & nyaman dibaca) sebelum kalimat penutup tampil
const ROLLING_CREDITS_DURATION_SEC = 32;

export type EndingStage = 'MEET_TEACHER' | 'HERO_CERTIFICATE' | 'BUS_CREDITS';

interface EndingSequenceModalProps {
  totalScore: number;
  isVoiceMuted: boolean;
  onExitToHome: () => void;
}

const CERTIFICATE_CONFETTI = [
  { left: '6%', color: 'bg-amber-400', delay: 0, duration: 3.1 },
  { left: '15%', color: 'bg-emerald-400', delay: 0.25, duration: 3.3 },
  { left: '25%', color: 'bg-rose-400', delay: 0.1, duration: 2.9 },
  { left: '37%', color: 'bg-sky-400', delay: 0.4, duration: 3.2 },
  { left: '50%', color: 'bg-amber-300', delay: 0.15, duration: 3.0 },
  { left: '63%', color: 'bg-emerald-500', delay: 0.35, duration: 3.4 },
  { left: '76%', color: 'bg-rose-500', delay: 0.2, duration: 2.8 },
  { left: '88%', color: 'bg-sky-500', delay: 0.45, duration: 3.1 },
];

export const EndingSequenceModal: React.FC<EndingSequenceModalProps> = ({
  totalScore,
  isVoiceMuted,
  onExitToHome,
}) => {
  const [stage, setStage] = useState<EndingStage>('MEET_TEACHER');

  const [isNarrationPlaying, setIsNarrationPlaying] = useState(false);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [isNarrationSettingMuted, setIsNarrationSettingMuted] = useState(
    () => getEffectiveNarrationScale() <= 0
  );

  // State untuk tahap 3 (Rolling Credits -> Pesan Penutup)
  const [creditsFinished, setCreditsFinished] = useState(false);

  const certTimerRef = useRef<number | null>(null);
  const creditsTimerRef = useRef<number | null>(null);

  const isNarrationMuted = isVoiceMuted || isNarrationSettingMuted;

  // Sinkronisasi pengaturan mute narasi secara live
  useEffect(() => {
    return subscribeGameSettings((settings) => {
      const nextMuted =
        settings.narrationMuted || settings.narrationVolume <= 0;
      setIsNarrationSettingMuted(nextMuted);
      if (nextMuted) {
        setIsNarrationPlaying(false);
        victoryMusic.setDucked(false);
      }
    });
  }, []);

  const stopEndingNarration = useCallback(() => {
    stopLocalVoice();
    setIsNarrationPlaying(false);
    victoryMusic.setDucked(false);
  }, []);

  const playEndingNarration = useCallback(() => {
    if (isNarrationMuted) {
      stopEndingNarration();
      return;
    }

    playLocalVoice(ENDING_NARRATION_AUDIO_SRC, {
      isMuted: isNarrationMuted,
      onStart: () => {
        setIsNarrationPlaying(true);
        // Audio ducking: turunkan BGM ke ~28% (25-30%) saat narasi berbicara
        victoryMusic.setDucked(true);
      },
      onEnd: () => {
        setIsNarrationPlaying(false);
        // Naikkan kembali BGM perlahan (smooth ramp 420ms) setelah narasi selesai
        victoryMusic.setDucked(false);
      },
      onError: () => {
        setIsNarrationPlaying(false);
        setAudioUnavailable(true);
        victoryMusic.setDucked(false);
      },
    });
  }, [isNarrationMuted, stopEndingNarration]);

  // Pastikan tidak ada BGM gameplay/briefing/ambient yang bocor saat masuk ke Ending Sequence
  useEffect(() => {
    bgMusic.stop();
    briefingMusic.stop();
    ambientAudio.stop();
    victoryMusic.start();

    return () => {
      if (certTimerRef.current !== null) {
        window.clearTimeout(certTimerRef.current);
      }
      if (creditsTimerRef.current !== null) {
        window.clearTimeout(creditsTimerRef.current);
      }
      stopLocalVoice();
      victoryMusic.setDucked(false);
      victoryMusic.stop();
    };
  }, []);

  // Tahap 1: Putar narasi penutup otomatis saat adegan "Temui Ibu Guru" tampil
  useEffect(() => {
    if (stage !== 'MEET_TEACHER') return;

    if (!isNarrationMuted) {
      const timer = window.setTimeout(() => {
        playEndingNarration();
      }, 220);

      return () => {
        window.clearTimeout(timer);
        stopEndingNarration();
      };
    }

    stopEndingNarration();
    return undefined;
  }, [stage, isNarrationMuted, playEndingNarration, stopEndingNarration]);

  // Tahap 2: Jeda 7 detik (6-8 detik) sebelum otomatis fade-out menuju Tahap 3
  useEffect(() => {
    if (stage !== 'HERO_CERTIFICATE') return;

    certTimerRef.current = window.setTimeout(() => {
      setStage('BUS_CREDITS');
    }, CERTIFICATE_AUTO_ADVANCE_MS);

    return () => {
      if (certTimerRef.current !== null) {
        window.clearTimeout(certTimerRef.current);
        certTimerRef.current = null;
      }
    };
  }, [stage]);

  // Tahap 3: Jalankan timer rolling credits hingga selesai lalu tampilkan kalimat penutup
  useEffect(() => {
    if (stage !== 'BUS_CREDITS') return;
    setCreditsFinished(false);

    // Pastikan BGM penutup berada pada volume normal tanpa ducking
    victoryMusic.setDucked(false);

    creditsTimerRef.current = window.setTimeout(() => {
      setCreditsFinished(true);
    }, ROLLING_CREDITS_DURATION_SEC * 1000 + 200);

    return () => {
      if (creditsTimerRef.current !== null) {
        window.clearTimeout(creditsTimerRef.current);
        creditsTimerRef.current = null;
      }
    };
  }, [stage]);

  // Handler Tahap 1 -> Tahap 2 ("🏅 Dapatkan Medali")
  const handleGetMedal = useCallback(() => {
    stopEndingNarration();
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
    setStage('HERO_CERTIFICATE');
  }, [isVoiceMuted, stopEndingNarration]);

  // Handler Tahap 2 -> Tahap 3 ("Naik Bus Pulang")
  const handleBoardBus = useCallback(() => {
    if (certTimerRef.current !== null) {
      window.clearTimeout(certTimerRef.current);
      certTimerRef.current = null;
    }
    stopEndingNarration();
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
    setStage('BUS_CREDITS');
  }, [isVoiceMuted, stopEndingNarration]);

  // Handler Lewati Rolling Credits
  const handleSkipCredits = useCallback(() => {
    if (creditsTimerRef.current !== null) {
      window.clearTimeout(creditsTimerRef.current);
      creditsTimerRef.current = null;
    }
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
    setCreditsFinished(true);
  }, [isVoiceMuted]);

  // Handler Kembali ke Halaman Utama (hentikan semua audio penutup secara tuntas)
  const handleReturnHome = useCallback(() => {
    if (certTimerRef.current !== null) {
      window.clearTimeout(certTimerRef.current);
      certTimerRef.current = null;
    }
    if (creditsTimerRef.current !== null) {
      window.clearTimeout(creditsTimerRef.current);
      creditsTimerRef.current = null;
    }
    stopEndingNarration();
    bgMusic.stop();
    briefingMusic.stop();
    ambientAudio.stop();
    victoryMusic.stop();
    onExitToHome();
  }, [onExitToHome, stopEndingNarration]);

  // Integrasi perintah suara ("Oke!") untuk tombol aksi utama tiap tahap
  useEffect(() => {
    if (stage === 'MEET_TEACHER') {
      return voiceControl.registerPrimaryAction(handleGetMedal);
    }
    if (stage === 'HERO_CERTIFICATE') {
      return voiceControl.registerPrimaryAction(handleBoardBus);
    }
    if (stage === 'BUS_CREDITS') {
      return voiceControl.registerPrimaryAction(
        creditsFinished ? handleReturnHome : handleSkipCredits
      );
    }
    return undefined;
  }, [
    stage,
    creditsFinished,
    handleGetMedal,
    handleBoardBus,
    handleReturnHome,
    handleSkipCredits,
  ]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Adegan Penutup Petualangan Hexago Park"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-emerald-950/70 backdrop-blur-sm overflow-hidden select-none"
    >
      <AnimatePresence mode="wait">
        {/* =====================================================================
            TAHAP 1: ADEGAN "TEMUI IBU GURU" (Pelukan & Narasi Audio)
           ===================================================================== */}
        {stage === 'MEET_TEACHER' && (
          <motion.div
            key="stage-meet-teacher"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -14 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[95dvh] overflow-x-hidden overflow-y-auto rounded-[28px] bg-gradient-to-b from-amber-50 via-white to-emerald-50 border-4 border-amber-300 shadow-[0_24px_64px_rgba(6,78,59,0.42)] px-5 pt-4 pb-8 sm:px-6 sm:pt-5 sm:pb-9 flex flex-col items-center gap-3 sm:gap-3.5"
          >
            {/* Baris Atas: Badge & Tombol Ulangi Narasi */}
            <div className="w-full flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 border-2 border-emerald-300 text-emerald-900 font-display font-extrabold text-xs sm:text-sm">
                <Sparkles
                  className="w-4 h-4 text-emerald-600 shrink-0"
                  aria-hidden="true"
                />
                <span>MISI SELESAI · KEMBALI KE IBU GURU</span>
              </div>

              <div className="flex items-center gap-1.5">
                <VoiceControlToggleButton size="compact" />
                {!audioUnavailable && (
                  <button
                    type="button"
                    onClick={playEndingNarration}
                    disabled={isNarrationMuted}
                    aria-label={
                      isNarrationMuted
                        ? 'Suara narasi sedang dimatikan'
                        : 'Putar ulang narasi Ibu Guru dan Pak Naedie'
                    }
                    title={
                      isNarrationMuted
                        ? 'Suara narasi dimatikan'
                        : 'Putar ulang suara narasi'
                    }
                    className={`min-w-[42px] min-h-[42px] rounded-2xl border-2 flex items-center justify-center shadow-xs transition-all active:scale-95 cursor-pointer ${
                      isNarrationMuted
                        ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                        : isNarrationPlaying
                          ? 'bg-sky-500 border-sky-600 text-white ring-4 ring-sky-200'
                          : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-800'
                    }`}
                  >
                    <Volume2
                      className={`w-5 h-5 stroke-[2.5] ${
                        isNarrationPlaying ? 'animate-pulse' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>
            </div>

            {/* Area Ilustrasi Animasi Pelukan Ibu Guru & Murid bersama Pak Naedie (public/ending-peluk.gif) */}
            <div className="relative w-full rounded-2xl overflow-hidden border-3 border-amber-200 bg-gradient-to-b from-sky-100 via-amber-50/40 to-emerald-50 shadow-inner flex items-center justify-center p-1.5 sm:p-2">
              <img
                src={ENDING_HUG_GIF_SRC}
                alt="Pelukan hangat Ibu Guru dan murid bersama Pak Naedie"
                draggable={false}
                className="w-full h-auto max-h-[30dvh] sm:max-h-[36dvh] object-contain rounded-xl mx-auto select-none"
              />
            </div>

            {/* Kotak Dialog Persis Sesuai Audio Narasi */}
            <div className="w-full flex flex-col gap-2.5 text-left">
              {/* Dialog Ibu Guru */}
              <motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.12, duration: 0.35 }}
                className="rounded-2xl bg-amber-50/95 border-2 border-amber-300 px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xs flex items-start gap-3"
              >
                <img
                  src="/assets/ui/avatar-guru.png"
                  alt="Ibu Guru"
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-amber-200 border-2 border-amber-400 object-cover shrink-0 mt-0.5"
                />
                <div className="min-w-0 flex-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-500 text-white font-display font-extrabold text-xs mb-1">
                    <span>Ibu Guru</span>
                  </div>
                  <p className="font-body font-bold text-slate-800 text-xs sm:text-sm leading-relaxed m-0">
                    &ldquo;Anak hebatnya Bu Guru sudah kembali rupanya. Ibu
                    bangga sekali, kamu sudah berani dan menolong semua satwa
                    kecil di taman satwa ini.&rdquo;
                  </p>
                </div>
              </motion.div>

              {/* Dialog Pak Naedie */}
              <motion.div
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.24, duration: 0.35 }}
                className="rounded-2xl bg-emerald-50/95 border-2 border-emerald-300 px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xs flex items-start gap-3"
              >
                <img
                  src="/assets/ui/avatar-zookeeper.png"
                  alt="Pak Naedie"
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-emerald-200 border-2 border-emerald-400 object-cover shrink-0 mt-0.5"
                />
                <div className="min-w-0 flex-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-600 text-white font-display font-extrabold text-xs mb-1">
                    <span>Pak Naedie</span>
                  </div>
                  <p className="font-body font-bold text-slate-800 text-xs sm:text-sm leading-relaxed m-0">
                    &ldquo;Terima kasih ya sobat kecil! Berkat bantuanmu, semua
                    satwa selamat dan bahagia. Ini ada hadiah spesial
                    untukmu.&rdquo;
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Tombol Aksi Utama Tahap 1: "🏅 Dapatkan Medali" */}
            <div className="relative w-full pt-1 mb-3">
              <button
                type="button"
                data-voice-primary="true"
                onClick={handleGetMedal}
                className="w-full min-h-[54px] px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-300 active:translate-y-0.5 text-amber-950 font-display font-extrabold text-lg sm:text-xl border-2 border-amber-500 shadow-[0_5px_0_#d97706,0_10px_20px_rgba(217,119,6,0.28)] flex items-center justify-center gap-2.5 cursor-pointer transition-all"
              >
                <span aria-hidden="true" className="text-2xl leading-none">
                  🏅
                </span>
                <span>Dapatkan Medali</span>
              </button>
              <TapHintCursor />
            </div>
          </motion.div>
        )}

        {/* =====================================================================
            TAHAP 2: ADEGAN "PIAGAM PAHLAWAN SATWA" (82692.jpg + Confetti Ringan)
           ===================================================================== */}
        {stage === 'HERO_CERTIFICATE' && (
          <motion.div
            key="stage-hero-certificate"
            initial={{ opacity: 0, scale: 0.84, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -16 }}
            transition={{ type: 'spring', stiffness: 290, damping: 22 }}
            className="relative z-10 w-full max-w-xl max-h-[95dvh] overflow-x-hidden overflow-y-auto rounded-[30px] bg-white border-4 border-amber-300 shadow-[0_24px_64px_rgba(6,78,59,0.45)] px-5 pt-5 pb-8 sm:px-7 sm:pt-6 sm:pb-9 text-center flex flex-col items-center gap-3 sm:gap-3.5"
          >
            {/* Efek Confetti Ringan di Dalam Layar Penghargaan */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[26px]"
            >
              {CERTIFICATE_CONFETTI.map((piece, idx) => (
                <motion.div
                  key={idx}
                  initial={{ y: -20, opacity: 0, rotate: 0 }}
                  animate={{
                    y: ['0%', '920%'],
                    opacity: [0, 0.9, 0.9, 0],
                    rotate: [0, 180, 360],
                  }}
                  transition={{
                    duration: piece.duration,
                    delay: piece.delay,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  style={{ left: piece.left }}
                  className={`absolute top-0 w-3 h-4 rounded-xs ${piece.color} shadow-2xs`}
                />
              ))}
            </div>

            {/* Badge Penghargaan Puncak */}
            <div className="relative z-10 inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-900 font-display font-extrabold text-xs sm:text-sm">
              <Award
                className="w-4 h-4 text-amber-600 shrink-0"
                aria-hidden="true"
              />
              <span>PENGHARGAAN TERTINGGI HEXAGO PARK</span>
              <Sparkles
                className="w-4 h-4 text-amber-600 shrink-0"
                aria-hidden="true"
              />
            </div>

            <h2 className="relative z-10 font-display text-2xl sm:text-3xl font-extrabold text-emerald-950 tracking-tight m-0">
              PIAGAM PAHLAWAN SATWA
            </h2>

            {/* Bingkai / Kartu Bersih Gambar Murid & Piagam (82692.jpg) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.78, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                type: 'spring',
                stiffness: 320,
                damping: 19,
                delay: 0.08,
              }}
              className="relative z-10 w-full max-w-[360px] sm:max-w-[420px] rounded-2xl bg-gradient-to-b from-amber-50/80 via-white to-emerald-50/70 border-3 border-amber-200 p-3 sm:p-4 flex items-center justify-center shadow-inner"
            >
              <img
                src={ENDING_CERTIFICATE_IMAGE_SRC}
                alt="Murid mengenakan medali bersama Piagam Pahlawan Satwa"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full max-h-[34dvh] sm:max-h-[40dvh] object-contain rounded-xl select-none drop-shadow-[0_6px_14px_rgba(15,23,42,0.12)]"
              />
            </motion.div>

            {/* Total Skor Akhir */}
            <div className="relative z-10 inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-300 border-2 border-amber-500 px-4 py-1.5 text-amber-950 font-display font-extrabold text-base sm:text-lg shadow-[0_3px_0_#d97706] tabular-nums">
              <Star
                className="w-5 h-5 fill-amber-500 text-amber-800 shrink-0"
                aria-hidden="true"
              />
              <span>Total Skor Petualangan: {totalScore}</span>
            </div>

            {/* Bar Progres Visual Halus 7 Detik (Waktu Foto Guru/Orang Tua) */}
            <div className="relative z-10 w-full max-w-xs flex flex-col items-center gap-1">
              <span className="text-[11px] sm:text-xs font-bold text-slate-500">
                📸 Momen Foto Piagam · Otomatis naik bus sebentar lagi...
              </span>
              <div className="w-full h-1.5 rounded-full bg-amber-100 overflow-hidden border border-amber-200">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{
                    duration: CERTIFICATE_AUTO_ADVANCE_MS / 1000,
                    ease: 'linear',
                  }}
                  className="h-full bg-amber-400 rounded-full"
                />
              </div>
            </div>

            {/* Tombol Opsional: "Naik Bus Pulang" */}
            <div className="relative z-10 w-full pt-1 mb-3">
              <button
                type="button"
                data-voice-primary="true"
                onClick={handleBoardBus}
                className="w-full min-h-[52px] px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-white font-display font-extrabold text-lg sm:text-xl shadow-[0_5px_0_#047857,0_10px_20px_rgba(4,120,87,0.24)] flex items-center justify-center gap-2.5 cursor-pointer transition-all"
              >
                <Bus className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" aria-hidden="true" />
                <span>Naik Bus Pulang</span>
              </button>
              <TapHintCursor />
            </div>
          </motion.div>
        )}

        {/* =====================================================================
            TAHAP 3: ADEGAN PENUTUP BUS SEKOLAH & ROLLING CREDITS (82701.gif)
           ===================================================================== */}
        {stage === 'BUS_CREDITS' && (
          <motion.div
            key="stage-bus-credits"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-3xl h-[86dvh] max-h-[680px] min-h-[460px] rounded-[30px] overflow-hidden border-4 border-amber-300 shadow-[0_24px_70px_rgba(6,78,59,0.5)] bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-200 flex flex-col justify-between"
          >
            {/* Latar / Adegan Bus Sekolah Asli (public/ending-bus.gif) dengan Animasi Masuk Slide Kiri ke Kanan */}
            <div className="absolute inset-0 w-full h-full pointer-events-none flex items-end justify-center overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100">
              <motion.img
                src={ENDING_BUS_GIF_SRC}
                alt="Bus sekolah kuning melaju pulang dari Hexago Park"
                draggable={false}
                initial={{ x: '-42%', opacity: 0, scale: 0.95 }}
                animate={
                  creditsFinished
                    ? {
                        x: ['0%', '6%', '2%'],
                        y: [0, -2, 0],
                        opacity: 1,
                        scale: 1.02,
                      }
                    : {
                        x: '0%',
                        y: [0, -2, 0],
                        opacity: 1,
                        scale: 1,
                      }
                }
                transition={
                  creditsFinished
                    ? {
                        x: { duration: 1.6, ease: [0.22, 1, 0.36, 1] },
                        scale: { duration: 1.2, ease: 'easeOut' },
                        y: {
                          duration: 1.4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        },
                      }
                    : {
                        x: {
                          duration: 1.35,
                          ease: [0.22, 1, 0.36, 1],
                        },
                        opacity: { duration: 0.75, ease: 'easeOut' },
                        scale: { duration: 1.2, ease: 'easeOut' },
                        y: {
                          duration: 1.8,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: 1.35,
                        },
                      }
                }
                className="w-full h-full object-contain object-bottom select-none will-change-transform"
              />
            </div>

            {/* =================================================================
                AREA LANGIT ATAS (EKSKLUSIF UNTUK ROLLING CREDITS & TOMBOL AKHIR)
                Dibatasi hanya di ~44% bagian atas agar TIDAK menutupi bus & karakter di bawah!
               ================================================================= */}
            <div className="relative z-20 w-full h-[46%] min-h-[200px] max-h-[285px] px-4 pt-3 pb-2 flex flex-col justify-between">
              {/* Baris Atas: Badge Langit & Tombol Kecil "Lewati" di Pojok Kanan Atas */}
              <div className="w-full flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 backdrop-blur-xs border-2 border-amber-300 text-amber-950 font-display font-extrabold text-xs shadow-xs">
                  <Sparkles
                    className="w-3.5 h-3.5 text-amber-600 shrink-0"
                    aria-hidden="true"
                  />
                  <span>HEXAGO PARK · JEJAK SOBAT KECIL</span>
                </div>

                {!creditsFinished && (
                  <button
                    type="button"
                    onClick={handleSkipCredits}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/85 hover:bg-white border-2 border-slate-300 text-slate-800 font-display font-extrabold text-xs shadow-xs cursor-pointer active:scale-95 transition-all"
                  >
                    <span>Lewati</span>
                    <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Jendela Rolling Credits / Kalimat Penutup di Area Langit */}
              <div className="relative w-full flex-1 overflow-hidden flex items-center justify-center my-1">
                <AnimatePresence mode="wait">
                  {!creditsFinished ? (
                    <motion.div
                      key="rolling-credits-track"
                      initial={{ opacity: 0, filter: 'blur(8px)' }}
                      animate={{ opacity: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, filter: 'blur(8px)' }}
                      transition={{ duration: 0.7, ease: 'easeInOut' }}
                      className="relative w-full h-full overflow-hidden flex justify-center"
                    >
                      {/* Lapisan gulir kredit dengan masker pudar halus di tepi atas & bawah */}
                      <div
                        className="relative w-full h-full overflow-hidden flex justify-center"
                        style={{
                          maskImage:
                            'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
                          WebkitMaskImage:
                            'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
                        }}
                      >
                        <motion.div
                          initial={{ y: 0 }}
                          animate={{ y: '-100%' }}
                          transition={{
                            duration: ROLLING_CREDITS_DURATION_SEC,
                            ease: 'linear',
                          }}
                          className="w-full max-w-lg h-max self-start flex flex-col items-center text-center gap-6 pt-[175px] pb-6"
                        >
                          <div className="px-4 py-1.5 rounded-full bg-white/75 backdrop-blur-xs border border-amber-300/90 shadow-[0_3px_12px_rgba(15,23,42,0.12)]">
                            <span className="font-display font-extrabold text-xs sm:text-sm uppercase tracking-wider text-amber-950 [text-shadow:0_1px_4px_rgba(255,255,255,0.95),0_2px_8px_rgba(15,23,42,0.18)] drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]">
                              ★ Tim Kreator Petualangan ★
                            </span>
                          </div>

                          {CREDITS_LIST.map((item, index) => (
                            <div
                              key={index}
                              className="px-5 py-2.5 rounded-2xl bg-white/75 backdrop-blur-xs border border-white/90 shadow-[0_4px_14px_rgba(15,23,42,0.1)] flex flex-col items-center gap-1"
                            >
                              <span className="font-display font-extrabold text-[11px] sm:text-xs uppercase tracking-wide text-emerald-950 [text-shadow:0_1px_4px_rgba(255,255,255,1),0_1px_6px_rgba(15,23,42,0.16)] drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]">
                                {item.role}
                              </span>
                              <div className="flex flex-col items-center gap-0.5">
                                {item.names.map((personName, nameIdx) => (
                                  <span
                                    key={nameIdx}
                                    className="font-display font-extrabold text-base sm:text-lg text-slate-950 leading-snug [text-shadow:0_1px_6px_rgba(255,255,255,1),0_2px_10px_rgba(15,23,42,0.22)] drop-shadow-[0_2px_4px_rgba(255,255,255,0.95)]"
                                  >
                                    {personName}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      </div>

                      {/* Efek blur lembut saat teks muncul dari bawah & menghilang di atas */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-10 backdrop-blur-[3px]"
                        style={{
                          maskImage:
                            'linear-gradient(to bottom, black 0%, transparent 100%)',
                          WebkitMaskImage:
                            'linear-gradient(to bottom, black 0%, transparent 100%)',
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 backdrop-blur-[3px]"
                        style={{
                          maskImage:
                            'linear-gradient(to top, black 0%, transparent 100%)',
                          WebkitMaskImage:
                            'linear-gradient(to top, black 0%, transparent 100%)',
                        }}
                      />
                    </motion.div>
                  ) : (
                    /* Akhir Kredit: Tampilkan Kalimat Penutup & Tombol Kembali ke Halaman Utama */
                    <motion.div
                      key="closing-credits-card"
                      initial={{
                        opacity: 0,
                        scale: 0.92,
                        y: 8,
                        filter: 'blur(8px)',
                      }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        y: 0,
                        filter: 'blur(0px)',
                      }}
                      exit={{ opacity: 0, filter: 'blur(8px)' }}
                      transition={{
                        duration: 0.65,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="w-full max-w-md rounded-2xl bg-white/90 backdrop-blur-xs border-3 border-amber-300 px-5 pt-3.5 pb-7 sm:px-6 sm:pt-4 sm:pb-8 text-center shadow-[0_10px_28px_rgba(15,23,42,0.2)] flex flex-col items-center gap-2.5"
                    >
                      <motion.p
                        animate={{
                          scale: [1, 1.04, 1],
                          opacity: [0.92, 1, 0.92],
                        }}
                        transition={{
                          duration: 2.6,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="font-display font-extrabold text-base sm:text-lg text-slate-950 leading-snug [text-shadow:0_1px_4px_rgba(255,255,255,0.95),0_2px_6px_rgba(15,23,42,0.16)] drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)] m-0"
                      >
                        Terima kasih sudah berpetualang di Hexago Park!
                      </motion.p>

                      <div className="flex flex-col items-center gap-0.5">
                        <span className="font-display font-extrabold text-[10px] sm:text-[11px] uppercase tracking-wider text-emerald-900">
                          Hak Cipta / Distribusi
                        </span>
                        <span className="font-display font-extrabold text-xs sm:text-sm text-slate-800">
                          © 2026 Hexago Media Creative
                        </span>
                      </div>

                      <div className="relative w-full sm:w-auto inline-flex justify-center mb-2">
                        <button
                          type="button"
                          data-voice-primary="true"
                          onClick={handleReturnHome}
                          className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-white font-display font-extrabold text-base sm:text-lg shadow-[0_4px_0_#047857] flex items-center justify-center gap-2 cursor-pointer transition-all"
                        >
                          <Home className="w-5 h-5 shrink-0" aria-hidden="true" />
                          <span>Kembali ke Halaman Utama</span>
                        </button>
                        <TapHintCursor />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
