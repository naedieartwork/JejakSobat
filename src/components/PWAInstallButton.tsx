import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { playSoftChime } from '../utils/speech';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Automatically suppress when already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = () => {
    playSoftChime('tap');
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          aria-label="Pasang aplikasi Jejak Sobat Kecil di perangkat"
          title="Pasang Aplikasi"
          className="min-h-[44px] px-2.5 sm:px-3 py-2 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 active:translate-y-0.5 border-2 border-[#4A2210] text-[#4A2210] font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-[0_3px_0_rgba(74,34,16,0.28)] transition-all cursor-pointer focus-visible:outline-4 focus-visible:outline-emerald-700"
        >
          <Download className="w-4 h-4 shrink-0 stroke-[2.6]" aria-hidden="true" />
          <span className="hidden sm:inline whitespace-nowrap">Pasang</span>
        </button>
      ) : (
        <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50/80 border-2 border-amber-300 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/aistudio/ico-pwa_fd9127b3.png"
              alt="Ikon Aplikasi Jejak Sobat Kecil"
              className="w-11 h-11 rounded-xl border-2 border-white shadow-sm shrink-0 object-cover"
            />
            <div className="min-w-0">
              <div className="font-display font-bold text-sm text-[#4A2210] leading-tight">
                Pasang di Layar Utama
              </div>
              <p className="font-body font-semibold text-xs text-slate-600 m-0">
                Main lebih cepat seperti aplikasi asli
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleInstallClick}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 active:translate-y-0.5 border-2 border-[#4A2210] text-[#4A2210] font-display font-bold text-xs sm:text-sm shadow-[0_3px_0_#4A2210] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all focus-visible:outline-2 focus-visible:outline-emerald-700"
          >
            <Download className="w-4 h-4 shrink-0 stroke-[2.6]" aria-hidden="true" />
            <span>Pasang</span>
          </button>
        </div>
      )}

      {/* iOS Safari Add to Home Screen Guide */}
      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-guide-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowIOSGuide(false);
          }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-emerald-950/50 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#FFFDF7] border-4 border-[#4A2210] p-5 shadow-[0_12px_32px_rgba(15,23,42,0.3)]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-amber-100 border-2 border-amber-300 text-amber-800 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3
                  id="ios-install-guide-title"
                  className="font-display font-extrabold text-base text-[#4A2210] m-0"
                >
                  Pasang di iPhone / iPad
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Tutup panduan pemasangan"
                className="w-9 h-9 rounded-full bg-rose-100 hover:bg-rose-200 border-2 border-[#4A2210] text-[#4A2210] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[3]" aria-hidden="true" />
              </button>
            </div>

            <ol className="font-body font-bold text-sm text-slate-700 space-y-2.5 pl-5 m-0 leading-relaxed">
              <li>
                Ketuk tombol{' '}
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sky-100 text-sky-900 font-extrabold">
                  <Share className="w-3.5 h-3.5" aria-hidden="true" />
                  Bagikan
                </span>{' '}
                di bilah Safari.
              </li>
              <li>
                Gulir ke bawah lalu pilih{' '}
                <strong className="text-[#4A2210]">
                  Tambahkan ke Layar Utama
                </strong>
                .
              </li>
              <li>
                Ketuk <strong className="text-[#4A2210]">Tambah</strong> di pojok
                kanan atas.
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-2xl bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 border-2 border-[#4A2210] text-[#4A2210] font-display font-bold text-sm shadow-[0_3px_0_#4A2210] cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
};
