import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Check,
  Copy,
  KeyRound,
  MessageCircle,
  ShoppingBag,
  Smartphone,
  User,
  X,
} from 'lucide-react';
import {
  buildLicenseOrderMessage,
  buildLicenseWhatsAppUrl,
  DEFAULT_PURCHASE_DURATION_DAYS,
  DEFAULT_PURCHASE_LICENSE_TYPE,
  formatPriceIdr,
  getLicensePackageSummary,
  LICENSE_PACKAGE_PRICES_IDR,
  LICENSE_TYPE_META,
  PURCHASE_DURATION_OPTIONS,
  PurchaseDurationDays,
  PurchaseLicenseType,
} from '../data/licensePackages';
import { playSoftChime } from '../utils/speech';

interface LicensePurchaseModalProps {
  deviceId: string;
  initialLicenseType?: PurchaseLicenseType;
  initialDurationDays?: PurchaseDurationDays;
  onBackToActivateCode: () => void;
  onClose: () => void;
}

export const LicensePurchaseModal: React.FC<LicensePurchaseModalProps> = ({
  deviceId,
  initialLicenseType = DEFAULT_PURCHASE_LICENSE_TYPE,
  initialDurationDays = DEFAULT_PURCHASE_DURATION_DAYS,
  onBackToActivateCode,
  onClose,
}) => {
  const [selectedType, setSelectedType] =
    useState<PurchaseLicenseType>(initialLicenseType);
  const [selectedDuration, setSelectedDuration] =
    useState<PurchaseDurationDays>(initialDurationDays);
  const [copiedDeviceId, setCopiedDeviceId] = useState(false);
  const [copiedOrder, setCopiedOrder] = useState(false);

  useEffect(() => {
    setSelectedType(initialLicenseType);
  }, [initialLicenseType]);

  useEffect(() => {
    setSelectedDuration(initialDurationDays);
  }, [initialDurationDays]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        playSoftChime('tap');
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  const summary = useMemo(
    () => getLicensePackageSummary(selectedType, selectedDuration),
    [selectedType, selectedDuration]
  );

  const orderMessage = useMemo(
    () =>
      buildLicenseOrderMessage({
        licenseType: selectedType,
        durationDays: selectedDuration,
        deviceId,
      }),
    [selectedType, selectedDuration, deviceId]
  );

  const whatsappUrl = useMemo(
    () => buildLicenseWhatsAppUrl(orderMessage),
    [orderMessage]
  );

  const handleCopyDeviceId = () => {
    playSoftChime('tap');
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(deviceId).catch(() => {
        // Ignore clipboard errors in restricted frames
      });
    }
    setCopiedDeviceId(true);
    window.setTimeout(() => setCopiedDeviceId(false), 1800);
  };

  const handleCopyOrder = () => {
    playSoftChime('tap');
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(orderMessage).catch(() => {
        // Ignore clipboard errors in restricted frames
      });
    }
    setCopiedOrder(true);
    window.setTimeout(() => setCopiedOrder(false), 2000);
  };

  return (
    <motion.div
      key="license-purchase-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => {
        playSoftChime('tap');
        onClose();
      }}
      className="fixed inset-0 z-[70] bg-emerald-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="license-purchase-title"
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 14 }}
        transition={{ type: 'spring', stiffness: 320, damping: 25 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-[#FFFDF5] rounded-[28px] border-4 border-[#4A2210] shadow-[0_10px_0_rgba(74,34,16,0.34),0_26px_54px_rgba(15,23,42,0.45)] p-4 sm:p-6 max-h-[92dvh] overflow-x-hidden overflow-y-auto flex flex-col gap-4"
      >
        {/* Close Button (X) */}
        <button
          type="button"
          onClick={() => {
            playSoftChime('tap');
            onClose();
          }}
          aria-label="Tutup jendela pembelian lisensi"
          className="absolute top-3.5 right-3.5 z-20 w-10 h-10 rounded-2xl bg-rose-500 hover:bg-rose-400 active:translate-y-0.5 text-white border-[2.5px] border-[#4A2210] shadow-[0_3px_0_#4A2210] flex items-center justify-center transition-all cursor-pointer focus-visible:outline-4 focus-visible:outline-amber-400"
        >
          <X className="w-5 h-5 stroke-[3]" aria-hidden="true" />
        </button>

        {/* Header */}
        <div className="pr-11">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 border-2 border-emerald-300 text-emerald-950 font-display font-extrabold text-[11px] sm:text-xs mb-1.5">
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>Transaksi Paket Lisensi</span>
          </div>
          <h2
            id="license-purchase-title"
            className="font-display text-xl sm:text-2xl font-extrabold text-[#4A2210] leading-tight m-0"
          >
            Beli Lisensi Penuh
          </h2>
          <p className="font-body font-bold text-xs sm:text-sm text-slate-600 m-0 mt-1 leading-snug">
            Pilih jenis lisensi dan durasi untuk membuka semua level di Mode Solo
            maupun Mode Kelompok.
          </p>
        </div>

        {/* Step 1: Pilih Jenis Lisensi */}
        <div className="flex flex-col gap-2">
          <span className="font-display font-bold text-xs sm:text-sm text-[#4A2210]">
            1. Pilih Jenis Lisensi
          </span>
          <div
            role="radiogroup"
            aria-label="Pilih Jenis Lisensi"
            className="grid grid-cols-2 gap-2.5"
          >
            {(['publik', 'sekolah'] as PurchaseLicenseType[]).map((typeId) => {
              const meta = LICENSE_TYPE_META[typeId];
              const isSelected = selectedType === typeId;
              const Icon = typeId === 'publik' ? User : Building2;
              return (
                <button
                  key={typeId}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    playSoftChime('tap');
                    setSelectedType(typeId);
                  }}
                  className={`p-3 rounded-2xl border-[2.5px] text-left transition-all cursor-pointer flex flex-col gap-1 focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                    isSelected
                      ? 'bg-amber-100/95 border-[#4A2210] shadow-[0_3px_0_#4A2210] -translate-y-0.5'
                      : 'bg-white hover:bg-amber-50/70 border-amber-200/90 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-display font-extrabold text-sm sm:text-base text-[#4A2210]">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-amber-700' : 'text-slate-500'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{meta.label}</span>
                    </span>
                    <span
                      className={`text-[10px] font-display font-extrabold px-2 py-0.5 rounded-full ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {meta.quotaLabel}
                    </span>
                  </div>
                  <p className="font-body font-semibold text-[11px] text-slate-600 leading-snug m-0">
                    {meta.shortDesc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Pilih Durasi */}
        <div className="flex flex-col gap-2">
          <span className="font-display font-bold text-xs sm:text-sm text-[#4A2210]">
            2. Pilih Durasi Paket
          </span>
          <div
            role="radiogroup"
            aria-label="Pilih Durasi Paket"
            className="grid grid-cols-3 gap-2"
          >
            {PURCHASE_DURATION_OPTIONS.map((days) => {
              const isSelected = selectedDuration === days;
              const price = LICENSE_PACKAGE_PRICES_IDR[selectedType][days];
              return (
                <button
                  key={days}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    playSoftChime('tap');
                    setSelectedDuration(days);
                  }}
                  className={`py-2.5 px-2 rounded-2xl border-[2.5px] transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                    isSelected
                      ? 'bg-emerald-500 border-[#4A2210] text-white shadow-[0_3px_0_#4A2210] -translate-y-0.5'
                      : 'bg-white hover:bg-emerald-50/70 border-amber-200/90 text-[#4A2210]'
                  }`}
                >
                  <span className="font-display font-extrabold text-sm sm:text-base leading-tight">
                    {days} Hari
                  </span>
                  <span
                    className={`font-body font-bold text-[11px] tabular-nums ${
                      isSelected ? 'text-emerald-50' : 'text-slate-600'
                    }`}
                  >
                    {formatPriceIdr(price)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Ringkasan Pesanan */}
        <div className="rounded-2xl bg-amber-50/85 border-2 border-amber-300 p-3.5 sm:p-4 flex flex-col gap-2 text-xs sm:text-sm">
          <div className="font-display font-extrabold text-[#4A2210] text-xs uppercase tracking-wider">
            Ringkasan Paket Terpilih
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="font-body font-semibold text-slate-600">
              Jenis Lisensi
            </span>
            <span className="font-display font-bold text-[#4A2210]">
              {summary.licenseTypeLabel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="font-body font-semibold text-slate-600">
              Durasi
            </span>
            <span className="font-display font-bold text-[#4A2210]">
              {summary.durationLabel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="font-body font-semibold text-slate-600 inline-flex items-center gap-1">
              <Smartphone className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
              <span>Kuota Perangkat</span>
            </span>
            <span className="font-display font-bold text-[#4A2210]">
              {summary.quotaLabel}
            </span>
          </div>

          <div className="pt-2 border-t border-amber-300/70 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-body font-bold text-[10px] uppercase tracking-wider text-amber-900/80">
                ID Perangkat
              </div>
              <div className="font-mono font-bold text-xs sm:text-sm text-[#4A2210] tabular-nums">
                {deviceId}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyDeviceId}
              className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white hover:bg-amber-100/70 border border-amber-300 text-[#4A2210] font-display font-bold text-xs inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              {copiedDeviceId ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Salin ID</span>
                </>
              )}
            </button>
          </div>

          <div className="pt-2 border-t border-amber-300/70 flex items-center justify-between gap-2">
            <span className="font-body font-bold text-[#4A2210]">
              Estimasi Harga
            </span>
            <span className="font-display font-extrabold text-base sm:text-lg text-emerald-700 tabular-nums">
              {summary.priceLabel}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playSoftChime('tap')}
              className="flex-1 min-h-[46px] px-4 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-600 active:translate-y-0.5 text-white font-display font-extrabold text-sm border-[2.5px] border-[#4A2210] shadow-[0_4px_0_#4A2210] active:shadow-[0_1px_0_#4A2210] inline-flex items-center justify-center gap-2 no-underline transition-all focus-visible:outline-4 focus-visible:outline-amber-400"
            >
              <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
              <span>Kirim Pesanan via WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleCopyOrder}
              className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-white hover:bg-amber-50 active:translate-y-0.5 text-[#4A2210] font-display font-bold text-xs sm:text-sm border-[2.5px] border-amber-300 shadow-[0_3px_0_rgba(217,119,6,0.25)] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              {copiedOrder ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>Disalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Salin Pesanan</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              playSoftChime('tap');
              onBackToActivateCode();
            }}
            className="w-full min-h-[42px] px-4 py-2 rounded-2xl bg-amber-100/80 hover:bg-amber-200/85 active:translate-y-0.5 text-[#4A2210] font-display font-bold text-xs sm:text-sm border-2 border-amber-300 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-emerald-700"
          >
            <KeyRound className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
            <span>Sudah Punya Kode? Masukkan Kode</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
