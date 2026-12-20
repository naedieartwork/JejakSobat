import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Crown,
  KeyRound,
  Lock,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import { playSoftChime } from '../utils/speech';

interface LicenseOfferModalProps {
  mode: 'solo' | 'group';
  blockedLevelLabel?: string;
  onOpenLicenseSettings: () => void;
  onOpenPurchase?: () => void;
  onClose: () => void;
}

export const LicenseOfferModal: React.FC<LicenseOfferModalProps> = ({
  mode,
  blockedLevelLabel,
  onOpenLicenseSettings,
  onOpenPurchase,
  onClose,
}) => {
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

  const isSolo = mode === 'solo';
  const titleText = 'Buka Versi Lengkap';

  const descriptionText =
    'Level ini tersedia pada lisensi penuh. Masukkan kode aktivasi untuk membuka semua level di Mode Solo dan Mode Kelompok.';

  const limitBadgeText = blockedLevelLabel
    ? `${blockedLevelLabel} · ${isSolo ? 'Mode Solo gratis s.d. Level 3' : 'Mode Kelompok gratis s.d. Level 1'}`
    : isSolo
    ? 'Batas Gratis Mode Solo · s.d. Level 3'
    : 'Batas Gratis Mode Kelompok · s.d. Level 1';

  return (
    <motion.div
      key="license-offer-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => {
        playSoftChime('tap');
        onClose();
      }}
      className="fixed inset-0 z-[65] bg-emerald-950/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="license-offer-title"
        aria-describedby="license-offer-desc"
        initial={{ opacity: 0, scale: 0.9, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 14 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-[#FFFDF5] rounded-[28px] border-4 border-[#4A2210] shadow-[0_10px_0_rgba(74,34,16,0.34),0_26px_54px_rgba(15,23,42,0.42)] px-5 pt-6 pb-7 sm:px-7 sm:pt-7 sm:pb-8 text-center overflow-x-hidden overflow-y-auto max-h-[92dvh]"
      >
        {/* Top soft warm decorative glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-72 h-32 bg-gradient-to-b from-amber-300/45 to-transparent rounded-full blur-2xl"
        />

        {/* Close Button (X) */}
        <button
          type="button"
          onClick={() => {
            playSoftChime('tap');
            onClose();
          }}
          aria-label="Tutup jendela penawaran lisensi"
          className="absolute top-3.5 right-3.5 z-20 w-10 h-10 rounded-2xl bg-rose-500 hover:bg-rose-400 active:translate-y-0.5 text-white border-[2.5px] border-[#4A2210] shadow-[0_3px_0_#4A2210] flex items-center justify-center transition-all cursor-pointer focus-visible:outline-4 focus-visible:outline-amber-400"
        >
          <X className="w-5 h-5 stroke-[3]" aria-hidden="true" />
        </button>

        {/* Illustrated Icon Emblem */}
        <div className="relative z-10 flex justify-center mb-3">
          <div className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-amber-200 via-yellow-100 to-orange-200 border-[3px] border-[#4A2210] shadow-[0_5px_0_rgba(74,34,16,0.28)] flex items-center justify-center">
            <Crown
              className="w-9 h-9 sm:w-10 sm:h-10 text-amber-700 fill-amber-400"
              aria-hidden="true"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-emerald-500 border-[2.5px] border-[#4A2210] text-white flex items-center justify-center shadow-xs"
            >
              <Lock className="w-4 h-4 stroke-[2.8]" />
            </span>
          </div>
        </div>

        {/* Friendly Limit Label */}
        <div className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border-2 border-amber-400 text-amber-950 font-display font-extrabold text-[11px] sm:text-xs mb-2.5">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
          <span>{limitBadgeText}</span>
        </div>

        {/* Title */}
        <h2
          id="license-offer-title"
          className="relative z-10 font-display text-xl sm:text-2xl font-extrabold text-[#4A2210] leading-snug m-0 mb-2 [text-wrap:balance]"
        >
          {titleText}
        </h2>

        {/* Friendly Description */}
        <p
          id="license-offer-desc"
          className="relative z-10 font-body font-bold text-xs sm:text-sm text-slate-700 leading-relaxed m-0 mb-5 [text-wrap:balance]"
        >
          {descriptionText}
        </p>

        {/* Action Buttons */}
        <div className="relative z-10 flex flex-col gap-2.5">
          <div className="flex flex-col sm:flex-row items-stretch justify-center gap-2.5">
            {onOpenPurchase && (
              <button
                type="button"
                onClick={() => {
                  playSoftChime('tap');
                  onOpenPurchase();
                }}
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-600 active:translate-y-0.5 text-white font-display font-extrabold text-sm sm:text-base border-[2.5px] border-[#4A2210] shadow-[0_4px_0_#4A2210] active:shadow-[0_1px_0_#4A2210] flex items-center justify-center gap-2 cursor-pointer transition-all focus-visible:outline-4 focus-visible:outline-amber-400"
              >
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
                <span>Beli Lisensi</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                playSoftChime('tap');
                onOpenLicenseSettings();
              }}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-400 hover:from-amber-200 hover:to-amber-400 active:translate-y-0.5 text-[#4A2210] font-display font-extrabold text-sm sm:text-base border-[2.5px] border-[#4A2210] shadow-[0_4px_0_#4A2210] active:shadow-[0_1px_0_#4A2210] flex items-center justify-center gap-2 cursor-pointer transition-all focus-visible:outline-4 focus-visible:outline-emerald-700"
            >
              <KeyRound className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
              <span>Masukkan Kode</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              playSoftChime('tap');
              onClose();
            }}
            className="w-full min-h-[44px] px-5 py-2 rounded-2xl bg-white hover:bg-amber-50 active:translate-y-0.5 text-[#4A2210] font-display font-bold text-sm sm:text-base border-[2.5px] border-amber-300 shadow-[0_3px_0_rgba(217,119,6,0.28)] active:shadow-[0_1px_0_rgba(217,119,6,0.28)] flex items-center justify-center cursor-pointer transition-all focus-visible:outline-4 focus-visible:outline-emerald-700"
          >
            Tutup
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
