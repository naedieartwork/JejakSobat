import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Copy,
  Gamepad2,
  Info,
  KeyRound,
  Keyboard,
  Loader2,
  Lock,
  Mic,
  Music,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ControlMode,
  formatLicenseTypeSummary,
  GameSettings,
  getDefaultGameSettings,
  isKeyboardControlEnabled,
  isSchoolLicenseActive,
  loadGameSettings,
  resetLicenseSettings,
  updateGameSettings,
} from '../utils/gameSettings';
import { activateSchoolLicense } from '../utils/licenseService';
import { playSoftChime } from '../utils/speech';
import { PWAInstallButton } from './PWAInstallButton';
import { LicensePurchaseModal } from './LicensePurchaseModal';
import {
  DEFAULT_PURCHASE_DURATION_DAYS,
  DEFAULT_PURCHASE_LICENSE_TYPE,
} from '../data/licensePackages';

export type SettingsTabId = 'suara' | 'kontrol' | 'lisensi' | 'tentang';

interface CoverSettingsModalProps {
  onClose: () => void;
  onAudioSettingsApplied?: (settings: GameSettings) => void;
  initialTab?: SettingsTabId;
  autoFocusLicenseInput?: boolean;
}

/**
 * Illustrated Kawaii Chibi Gear Icon:
 * Soft warm-cocoa outline (#4a2210), plump rounded teeth, golden-orange gradient & highlight.
 */
export const KawaiiGearIcon: React.FC<{ className?: string }> = ({
  className = 'w-7 h-7',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="kawaiiGearFill" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFE566" />
        <stop offset="52%" stopColor="#FFB703" />
        <stop offset="100%" stopColor="#F97316" />
      </linearGradient>
      <linearGradient id="kawaiiGearInner" x1="20" y1="20" x2="44" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFDF5" />
        <stop offset="100%" stopColor="#FEF3C7" />
      </linearGradient>
    </defs>

    {/* Plump 8-tooth Kawaii gear silhouette */}
    <path
      d="M27.2 8.2C28.1 5.6 35.9 5.6 36.8 8.2L38.1 12.1C39.6 12.5 41 13.1 42.4 13.8L46.1 11.9C48.5 10.6 54.1 16.2 52.8 18.6L50.8 22.2C51.5 23.6 52.1 25 52.5 26.5L56.4 27.8C59 28.7 59 36.5 56.4 37.4L52.5 38.7C52.1 40.2 51.5 41.6 50.8 43L52.8 46.6C54.1 49 48.5 54.6 46.1 53.3L42.4 51.4C41 52.1 39.6 52.7 38.1 53.1L36.8 57C35.9 59.6 28.1 59.6 27.2 57L25.9 53.1C24.4 52.7 23 52.1 21.6 51.4L17.9 53.3C15.5 54.6 9.9 49 11.2 46.6L13.2 43C12.5 41.6 11.9 40.2 11.5 38.7L7.6 37.4C5 36.5 5 28.7 7.6 27.8L11.5 26.5C11.9 25 12.5 23.6 13.2 22.2L11.2 18.6C9.9 16.2 15.5 10.6 17.9 11.9L21.6 13.8C23 13.1 24.4 12.5 25.9 12.1L27.2 8.2Z"
      fill="url(#kawaiiGearFill)"
      stroke="#4A2210"
      strokeWidth="3.4"
      strokeLinejoin="round"
    />

    {/* Soft glossy top-left crescent shine */}
    <path
      d="M21 18.5C24.4 15.6 29.2 14.6 33.8 15.4"
      stroke="#FFFFFF"
      strokeWidth="3"
      strokeLinecap="round"
      opacity="0.82"
    />
    <circle cx="17.5" cy="23.5" r="1.8" fill="#FFFFFF" opacity="0.85" />

    {/* Center cream hub with warm cocoa outline */}
    <circle
      cx="32"
      cy="32.6"
      r="10.2"
      fill="url(#kawaiiGearInner)"
      stroke="#4A2210"
      strokeWidth="3.2"
    />
    <circle cx="32" cy="32.6" r="4.2" fill="#F59E0B" opacity="0.28" />
  </svg>
);

const TABS: Array<{
  id: SettingsTabId;
  label: string;
  shortLabel: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  { id: 'suara', label: 'Atur Suara', shortLabel: 'Suara', Icon: Volume2 },
  { id: 'kontrol', label: 'Atur Kontrol', shortLabel: 'Kontrol', Icon: Gamepad2 },
  { id: 'lisensi', label: 'Lisensi', shortLabel: 'Lisensi', Icon: ShieldCheck },
  { id: 'tentang', label: 'Tentang Aplikasi', shortLabel: 'Tentang', Icon: Info },
];

export const CoverSettingsModal: React.FC<CoverSettingsModalProps> = ({
  onClose,
  onAudioSettingsApplied,
  initialTab = 'suara',
  autoFocusLicenseInput = false,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTabId>(initialTab);
  const [settings, setSettings] = useState<GameSettings>(() =>
    loadGameSettings()
  );
  const licenseInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!autoFocusLicenseInput || activeTab !== 'lisensi') return;
    const focusTimer = window.setTimeout(() => {
      licenseInputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(focusTimer);
  }, [autoFocusLicenseInput, activeTab]);

  const [activationInput, setActivationInput] = useState('');
  const [licenseFeedback, setLicenseFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [copiedDeviceId, setCopiedDeviceId] = useState(false);
  const [isActivatingLicense, setIsActivatingLicense] = useState(false);
  const [isPurchaseOpen, setIsPurchaseOpen] = useState(false);
  const isActivatingRef = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPurchaseOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        playSoftChime('tap');
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, isPurchaseOpen]);

  const focusLicenseInput = () => {
    setActiveTab('lisensi');
    window.setTimeout(() => {
      licenseInputRef.current?.focus();
    }, 120);
  };

  const applyPatch = (patch: Partial<GameSettings>) => {
    const updated = updateGameSettings(patch);
    setSettings(updated);
    onAudioSettingsApplied?.(updated);
    return updated;
  };

  const handleToggleMusic = () => {
    const nextMuted = !settings.musicMuted;
    const nextVol = !nextMuted && settings.musicVolume === 0 ? 55 : settings.musicVolume;
    applyPatch({ musicMuted: nextMuted, musicVolume: nextVol });
    playSoftChime('tap');
  };

  const handleMusicVolume = (val: number) => {
    applyPatch({
      musicVolume: val,
      musicMuted: val === 0,
    });
  };

  const handleToggleSfx = () => {
    const nextMuted = !settings.sfxMuted;
    const nextVol = !nextMuted && settings.sfxVolume === 0 ? 85 : settings.sfxVolume;
    applyPatch({ sfxMuted: nextMuted, sfxVolume: nextVol });
    if (!nextMuted) {
      playSoftChime('tap');
    }
  };

  const handleSfxVolume = (val: number) => {
    applyPatch({
      sfxVolume: val,
      sfxMuted: val === 0,
    });
  };

  const handleToggleNarration = () => {
    const nextMuted = !settings.narrationMuted;
    const nextVol =
      !nextMuted && settings.narrationVolume === 0 ? 95 : settings.narrationVolume;
    applyPatch({ narrationMuted: nextMuted, narrationVolume: nextVol });
    playSoftChime('tap');
  };

  const handleNarrationVolume = (val: number) => {
    applyPatch({
      narrationVolume: val,
      narrationMuted: val === 0,
    });
  };

  const handleResetAudioDefaults = () => {
    const defaults = getDefaultGameSettings();
    applyPatch({
      musicVolume: defaults.musicVolume,
      musicMuted: defaults.musicMuted,
      sfxVolume: defaults.sfxVolume,
      sfxMuted: defaults.sfxMuted,
      narrationVolume: defaults.narrationVolume,
      narrationMuted: defaults.narrationMuted,
    });
    playSoftChime('tap');
  };

  const handleSelectControlMode = (mode: ControlMode) => {
    applyPatch({ controlMode: mode });
    playSoftChime('tap');
  };

  const handleCopyDeviceId = () => {
    playSoftChime('tap');
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(settings.deviceId).catch(() => {
        // Ignore clipboard errors in restricted frames
      });
    }
    setCopiedDeviceId(true);
    window.setTimeout(() => setCopiedDeviceId(false), 1800);
  };

  const handleActivateLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isActivatingRef.current) return;

    playSoftChime('tap');
    const normalized = activationInput.trim().toUpperCase();
    if (!normalized) {
      setLicenseFeedback({
        type: 'error',
        message: 'Masukkan kode aktivasi terlebih dahulu.',
      });
      return;
    }

    isActivatingRef.current = true;
    setIsActivatingLicense(true);
    setLicenseFeedback(null);

    try {
      const result = await activateSchoolLicense(normalized, settings.deviceId);
      if (result.ok) {
        const displayLabel = result.edition.toLowerCase().startsWith('aktif')
          ? result.edition
          : `Aktif · ${result.edition}`;

        applyPatch({
          licenseCode: result.licenseCode,
          licenseLabel: displayLabel,
          licenseValidity: result.validityLabel,
          licenseSchoolName: result.schoolName,
          licenseEdition: result.edition,
          licenseType: result.licenseType,
          licenseMaxDevices: result.maxDevices,
          licenseExpiresAt: result.expiresAtRaw,
          licenseDeviceId: result.deviceId,
        });
        setActivationInput('');
        setLicenseFeedback({
          type: 'success',
          message: result.message,
        });
      } else {
        setLicenseFeedback({
          type: 'error',
          message: result.message,
        });
      }
    } finally {
      isActivatingRef.current = false;
      setIsActivatingLicense(false);
    }
  };

  const handleResetLicense = () => {
    if (isActivatingRef.current) return;
    playSoftChime('tap');
    const updated = resetLicenseSettings();
    setSettings(updated);
    setActivationInput('');
    onAudioSettingsApplied?.(updated);
    setLicenseFeedback({
      type: 'success',
      message: 'Status lisensi dikembalikan ke non-aktivasi (mode gratis terbatas).',
    });
  };

  const handleCloseModal = () => {
    // Persist the current controlMode & audio settings to localStorage and notify all active screens
    const saved = updateGameSettings({
      controlMode: settings.controlMode,
      musicVolume: settings.musicVolume,
      musicMuted: settings.musicMuted,
      sfxVolume: settings.sfxVolume,
      sfxMuted: settings.sfxMuted,
      narrationVolume: settings.narrationVolume,
      narrationMuted: settings.narrationMuted,
    });
    onAudioSettingsApplied?.(saved);
    playSoftChime('tap');
    onClose();
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cover-settings-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleCloseModal();
        }
      }}
      className="fixed inset-0 z-[60] bg-emerald-950/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 10 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        className="w-full max-w-xl max-h-[90dvh] bg-[#FFFDF7] rounded-[30px] border-4 border-[#4A2210] shadow-[0_10px_0_rgba(74,34,16,0.22),0_26px_60px_rgba(15,23,42,0.34)] flex flex-col overflow-hidden"
      >
        {/* Kawaii Header Strip */}
        <header className="relative bg-gradient-to-b from-amber-200 via-amber-100 to-[#FFF7DC] border-b-[3px] border-[#4A2210]/20 px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white border-[2.5px] border-[#4A2210] shadow-[0_3px_0_rgba(74,34,16,0.22)] flex items-center justify-center shrink-0">
              <KawaiiGearIcon className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <h2
                id="cover-settings-title"
                className="font-display font-extrabold text-xl sm:text-2xl tracking-wide text-[#4A2210] leading-tight m-0"
              >
                PENGATURAN
              </h2>
              <p className="font-body font-bold text-xs text-amber-900/80 m-0 truncate">
                Hexago Park · Audio Lokal & Kontrol Ramah Anak
              </p>
            </div>
          </div>

          {/* Kawaii X Close Button */}
          <button
            type="button"
            onClick={handleCloseModal}
            aria-label="Tutup jendela pengaturan"
            title="Tutup"
            className="w-11 h-11 rounded-full bg-rose-100 hover:bg-rose-200 active:translate-y-0.5 border-[2.5px] border-[#4A2210] text-[#4A2210] shadow-[0_3px_0_rgba(74,34,16,0.25)] flex items-center justify-center shrink-0 cursor-pointer transition-all focus-visible:outline-4 focus-visible:outline-emerald-700"
          >
            <X className="w-5 h-5 stroke-[3]" aria-hidden="true" />
          </button>
        </header>

        {/* 4 Navigation Tabs (Touch-friendly, single-line controls) */}
        <nav
          aria-label="Menu Pengaturan"
          role="tablist"
          className="px-4 sm:px-6 pt-3.5 pb-2 bg-[#FFFDF7] shrink-0"
        >
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-amber-100/75 border-2 border-amber-300/80">
            {TABS.map(({ id, label, shortLabel, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`settings-panel-${id}`}
                  id={`settings-tab-${id}`}
                  onClick={() => {
                    playSoftChime('tap');
                    setActiveTab(id);
                  }}
                  className={`min-h-[44px] px-1.5 sm:px-2.5 py-2 rounded-xl font-display font-bold text-xs sm:text-[13px] flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                    isActive
                      ? 'bg-gradient-to-b from-amber-300 to-amber-400 text-[#4A2210] border-2 border-[#4A2210] shadow-[0_2px_0_#4A2210]'
                      : 'text-amber-950/75 hover:text-[#4A2210] hover:bg-white/70 border-2 border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden truncate">{shortLabel}</span>
                  <span className="hidden sm:inline truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Scrollable Tab Content Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-3 sm:py-4">
          {/* MENU 1: ATUR SUARA */}
          {activeTab === 'suara' && (
            <section
              role="tabpanel"
              id="settings-panel-suara"
              aria-labelledby="settings-tab-suara"
              className="flex flex-col divide-y divide-amber-200/70"
            >
              {/* 1. Musik */}
              <div className="pb-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-sky-100 border-2 border-sky-300 text-sky-700 flex items-center justify-center shrink-0">
                      <Music className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base text-[#4A2210] leading-tight">
                        Musik
                      </div>
                      <p className="font-body font-semibold text-xs text-slate-600 m-0">
                        Musik latar sampul, prolog & seluruh level
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!settings.musicMuted}
                    onClick={handleToggleMusic}
                    className={`min-h-[40px] min-w-[82px] px-3 py-1.5 rounded-xl border-2 font-display font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-all focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                      settings.musicMuted
                        ? 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200/70'
                        : 'bg-emerald-500 border-emerald-700 text-white shadow-[0_2px_0_#047857]'
                    }`}
                  >
                    {settings.musicMuted ? (
                      <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{settings.musicMuted ? 'Mati' : 'Aktif'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-3 pl-0.5">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={settings.musicMuted ? 0 : settings.musicVolume}
                    onChange={(e) => handleMusicVolume(Number(e.target.value))}
                    aria-label="Volume Musik"
                    className="flex-1 h-2.5 accent-sky-600 cursor-pointer"
                  />
                  <span className="w-11 text-right font-display font-bold text-sm text-[#4A2210] tabular-nums shrink-0">
                    {settings.musicMuted ? 0 : settings.musicVolume}%
                  </span>
                </div>
              </div>

              {/* 2. Efek Suara */}
              <div className="py-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-700 flex items-center justify-center shrink-0">
                      <Sparkles className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base text-[#4A2210] leading-tight">
                        Efek Suara
                      </div>
                      <p className="font-body font-semibold text-xs text-slate-600 m-0">
                        Suara klik, langkah, ambil objek koleksi, rintangan & menang
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!settings.sfxMuted}
                    onClick={handleToggleSfx}
                    className={`min-h-[40px] min-w-[82px] px-3 py-1.5 rounded-xl border-2 font-display font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-all focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                      settings.sfxMuted
                        ? 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200/70'
                        : 'bg-emerald-500 border-emerald-700 text-white shadow-[0_2px_0_#047857]'
                    }`}
                  >
                    {settings.sfxMuted ? (
                      <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{settings.sfxMuted ? 'Mati' : 'Aktif'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-3 pl-0.5">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={settings.sfxMuted ? 0 : settings.sfxVolume}
                    onChange={(e) => handleSfxVolume(Number(e.target.value))}
                    onMouseUp={() => playSoftChime('tap')}
                    onTouchEnd={() => playSoftChime('tap')}
                    aria-label="Volume Efek Suara"
                    className="flex-1 h-2.5 accent-amber-500 cursor-pointer"
                  />
                  <span className="w-11 text-right font-display font-bold text-sm text-[#4A2210] tabular-nums shrink-0">
                    {settings.sfxMuted ? 0 : settings.sfxVolume}%
                  </span>
                </div>
              </div>

              {/* 3. Narasi */}
              <div className="py-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-100 border-2 border-emerald-300 text-emerald-700 flex items-center justify-center shrink-0">
                      <Mic className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base text-[#4A2210] leading-tight">
                        Narasi
                      </div>
                      <p className="font-body font-semibold text-xs text-slate-600 m-0">
                        Rekaman suara lokal briefing misi, sapaan & petunjuk
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!settings.narrationMuted}
                    onClick={handleToggleNarration}
                    className={`min-h-[40px] min-w-[82px] px-3 py-1.5 rounded-xl border-2 font-display font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-all focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                      settings.narrationMuted
                        ? 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200/70'
                        : 'bg-emerald-500 border-emerald-700 text-white shadow-[0_2px_0_#047857]'
                    }`}
                  >
                    {settings.narrationMuted ? (
                      <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{settings.narrationMuted ? 'Mati' : 'Aktif'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-3 pl-0.5">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={settings.narrationMuted ? 0 : settings.narrationVolume}
                    onChange={(e) => handleNarrationVolume(Number(e.target.value))}
                    aria-label="Volume Narasi"
                    className="flex-1 h-2.5 accent-emerald-600 cursor-pointer"
                  />
                  <span className="w-11 text-right font-display font-bold text-sm text-[#4A2210] tabular-nums shrink-0">
                    {settings.narrationMuted ? 0 : settings.narrationVolume}%
                  </span>
                </div>
              </div>

              {/* Footer Info + Reset Audio Button */}
              <div className="pt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 font-semibold">
                <span>Tersimpan otomatis di perangkat untuk semua level.</span>
                <button
                  type="button"
                  onClick={handleResetAudioDefaults}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-amber-900 hover:bg-amber-100 font-display font-bold cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-emerald-700"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Default</span>
                </button>
              </div>
            </section>
          )}

          {/* MENU 2: ATUR KONTROL */}
          {activeTab === 'kontrol' && (
            <section
              role="tabpanel"
              id="settings-panel-kontrol"
              aria-labelledby="settings-tab-kontrol"
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Pilih Mode Kontrol">
                <p className="font-body font-bold text-xs sm:text-sm text-slate-600 m-0">
                  Pilih kombinasi kontrol untuk bermain di papan labirin:
                </p>

                {(
                  [
                    {
                      mode: 'touch_keyboard' as ControlMode,
                      title: 'Touch & Keyboard',
                      badge: 'Default / Rekomendasi',
                      desc: 'Tombol sentuh layar (D-Pad) dan keyboard fisik/OTG aktif. Kontrol suara dinonaktifkan.',
                      Icon: Gamepad2,
                    },
                    {
                      mode: 'voice_keyboard' as ControlMode,
                      title: 'Suara & Keyboard',
                      badge: undefined,
                      desc: 'Kontrol perintah suara dan keyboard fisik/OTG aktif. Tombol sentuh layar disembunyikan agar papan labirin lebih lega.',
                      Icon: Keyboard,
                    },
                    {
                      mode: 'voice_touch' as ControlMode,
                      title: 'Suara + Touch',
                      badge: undefined,
                      desc: 'Kontrol perintah suara dan tombol sentuh layar (D-Pad) aktif. Cocok untuk bermain di ponsel atau tablet.',
                      Icon: Smartphone,
                    },
                    {
                      mode: 'touch_voice_keyboard' as ControlMode,
                      title: 'Touch + Suara + Keyboard',
                      badge: undefined,
                      desc: 'Semua kontrol aktif bersamaan (sentuh layar, perintah suara, dan keyboard fisik/OTG).',
                      Icon: Mic,
                    },
                  ] as const
                ).map(({ mode, title, badge, desc, Icon }) => {
                  const selected = settings.controlMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleSelectControlMode(mode)}
                      className={`w-full text-left p-3.5 rounded-2xl border-2 flex items-start gap-3 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                        selected
                          ? 'bg-amber-50 border-[#4A2210] shadow-[0_3px_0_rgba(74,34,16,0.2)]'
                          : 'bg-white border-amber-200/90 hover:border-amber-400 hover:bg-amber-50/40'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border-2 ${
                          selected
                            ? 'bg-amber-300 border-[#4A2210] text-[#4A2210]'
                            : 'bg-amber-50 border-amber-200 text-amber-800'
                        }`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-display font-bold text-sm sm:text-base text-[#4A2210] leading-snug">
                            {title}
                          </span>
                          {badge && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 font-display font-extrabold text-[10px] uppercase tracking-wide">
                              {badge}
                            </span>
                          )}
                        </div>
                        <p className="font-body font-semibold text-xs text-slate-600 mt-0.5 mb-0 leading-relaxed">
                          {desc}
                        </p>
                      </div>
                      <div
                        aria-hidden="true"
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                          selected
                            ? 'bg-emerald-500 border-emerald-700 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Concise Keyboard Shortcut Guide - shown ONLY when a mode containing Keyboard is selected */}
              {isKeyboardControlEnabled(settings.controlMode) && (
                <div className="pt-3 border-t border-amber-200/80">
                  <h3 className="font-display font-bold text-sm text-[#4A2210] mb-2.5">
                    Panduan Tombol Pintasan Keyboard / OTG
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-bold text-slate-700">
                    <div className="flex items-center justify-between gap-2 py-1.5 px-3 rounded-xl bg-amber-50/80 border border-amber-200/80">
                      <span>Gerak Arah</span>
                      <span className="font-mono text-[11px] text-[#4A2210] whitespace-nowrap">
                        ↑ ↓ ← → / WASD
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 py-1.5 px-3 rounded-xl bg-amber-50/80 border border-amber-200/80">
                      <span>Aksi / Lanjut</span>
                      <span className="font-mono text-[11px] text-[#4A2210] whitespace-nowrap">
                        Enter / Spasi
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 py-1.5 px-3 rounded-xl bg-amber-50/80 border border-amber-200/80">
                      <span>Jeda / Tutup</span>
                      <span className="font-mono text-[11px] text-[#4A2210] whitespace-nowrap">
                        Esc
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* MENU 3: LISENSI */}
          {activeTab === 'lisensi' && (() => {
            const isLicenseActive = isSchoolLicenseActive(settings);
            const licenseTypeSummary = formatLicenseTypeSummary(
              settings.licenseType,
              settings.licenseMaxDevices
            );
            return (
              <section
                role="tabpanel"
                id="settings-panel-lisensi"
                aria-labelledby="settings-tab-lisensi"
                className="flex flex-col gap-4"
              >
                <div
                  className={`rounded-2xl border-2 p-4 flex flex-col gap-3 ${
                    isLicenseActive
                      ? 'bg-emerald-50/75 border-emerald-200'
                      : 'bg-amber-50/85 border-amber-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {isLicenseActive ? (
                      <CheckCircle2
                        className="w-6 h-6 text-emerald-600 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Lock
                        className="w-6 h-6 text-amber-700 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0">
                      <div
                        className={`font-display font-bold text-base leading-tight ${
                          isLicenseActive ? 'text-emerald-950' : 'text-[#4A2210]'
                        }`}
                      >
                        {settings.licenseLabel}
                      </div>
                      {isLicenseActive && licenseTypeSummary && (
                        <div className="font-display font-bold text-xs text-emerald-700 mt-0.5">
                          {licenseTypeSummary}
                        </div>
                      )}
                      <p
                        className={`font-body font-semibold text-xs m-0 ${
                          isLicenseActive ? 'text-emerald-800 mt-0.5' : 'text-amber-900'
                        }`}
                      >
                        {isLicenseActive
                          ? `Masa Berlaku: ${settings.licenseValidity}`
                          : `Akses Gratis: ${settings.licenseValidity}`}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`pt-2.5 border-t flex flex-wrap items-center justify-between gap-2 ${
                      isLicenseActive
                        ? 'border-emerald-200/80'
                        : 'border-amber-300/75'
                    }`}
                  >
                    <div>
                      <div
                        className={`font-body font-bold text-[11px] uppercase tracking-wider ${
                          isLicenseActive
                            ? 'text-emerald-800/80'
                            : 'text-amber-900/80'
                        }`}
                      >
                        ID Perangkat
                      </div>
                      <div className="font-mono font-bold text-sm sm:text-base text-[#4A2210] tabular-nums">
                        {settings.deviceId}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyDeviceId}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl bg-white border-2 font-display font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        isLicenseActive
                          ? 'hover:bg-emerald-100/70 border-emerald-300 text-emerald-900 focus-visible:outline-2 focus-visible:outline-emerald-700'
                          : 'hover:bg-amber-100/70 border-amber-300 text-[#4A2210] focus-visible:outline-2 focus-visible:outline-amber-600'
                      }`}
                    >
                      {copiedDeviceId ? (
                        <>
                          <Check
                            className={`w-3.5 h-3.5 ${
                              isLicenseActive ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                            aria-hidden="true"
                          />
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

                  {isLicenseActive &&
                    (settings.licenseSchoolName || settings.licenseCode) && (
                      <div className="pt-2 border-t border-emerald-200/70 flex flex-col gap-1.5 text-xs font-semibold text-emerald-900">
                        {settings.licenseSchoolName && (
                          <div className="flex items-center justify-between gap-2">
                            <span>Lembaga / Sekolah</span>
                            <span className="font-display font-bold text-right">
                              {settings.licenseSchoolName}
                            </span>
                          </div>
                        )}
                        {settings.licenseCode && (
                          <div className="flex items-center justify-between gap-2">
                            <span>Kode Terdaftar</span>
                            <span className="font-mono font-bold">
                              {settings.licenseCode}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                </div>

              {/* Activation Code Input Form */}
              <form
                onSubmit={handleActivateLicense}
                className="flex flex-col gap-2.5 pt-1"
              >
                <label
                  htmlFor="license-activation-input"
                  className="font-display font-bold text-sm text-[#4A2210] inline-flex items-center gap-1.5"
                >
                  <KeyRound className="w-4 h-4 text-amber-700" aria-hidden="true" />
                  <span>Kode Aktivasi Lisensi</span>
                </label>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    ref={licenseInputRef}
                    id="license-activation-input"
                    type="text"
                    value={activationInput}
                    disabled={isActivatingLicense}
                    onChange={(e) => {
                      setActivationInput(e.target.value);
                      if (licenseFeedback) setLicenseFeedback(null);
                    }}
                    autoComplete="off"
                    className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-white border-2 border-amber-300 focus:border-[#4A2210] focus:outline-none font-mono font-bold text-sm text-[#4A2210] uppercase disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
                  />
                  <button
                    type="submit"
                    disabled={isActivatingLicense}
                    aria-busy={isActivatingLicense}
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 active:translate-y-0.5 border-2 border-[#4A2210] text-[#4A2210] font-display font-bold text-sm shadow-[0_3px_0_#4A2210] whitespace-nowrap inline-flex items-center justify-center gap-2 cursor-pointer transition-all focus-visible:outline-2 focus-visible:outline-emerald-700 disabled:opacity-75 disabled:cursor-not-allowed disabled:active:translate-y-0"
                  >
                    {isActivatingLicense ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                        <span>Memproses...</span>
                      </>
                    ) : (
                      <span>Aktifkan</span>
                    )}
                  </button>
                </div>

                {licenseFeedback && (
                  <p
                    role="status"
                    className={`text-xs font-bold m-0 ${
                      licenseFeedback.type === 'success'
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {licenseFeedback.message}
                  </p>
                )}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playSoftChime('tap');
                      setIsPurchaseOpen(true);
                    }}
                    disabled={isActivatingLicense}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 border-2 border-[#4A2210] text-white font-display font-bold text-xs shadow-[0_2px_0_#4A2210] inline-flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-amber-400"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Beli Lisensi</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetLicense}
                    disabled={isActivatingLicense}
                    className="min-h-[34px] px-3 py-1 rounded-xl bg-white hover:bg-rose-50 active:translate-y-0.5 border border-slate-300 hover:border-rose-300 text-slate-600 hover:text-rose-700 font-display font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-rose-500"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Reset Lisensi</span>
                  </button>
                </div>
              </form>
            </section>
            );
          })()}

          {/* MENU 4: TENTANG APLIKASI */}
          {activeTab === 'tentang' && (
            <section
              role="tabpanel"
              id="settings-panel-tentang"
              aria-labelledby="settings-tab-tentang"
              className="flex flex-col gap-4"
            >
              <div className="flex items-center gap-3.5">
                {/* Hexago Media Creative Hexagon Mark */}
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 120 120"
                    className="w-12 h-12"
                    aria-hidden="true"
                  >
                    <path
                      d="M54 11.5 C57.7 9.4 62.3 9.4 66 11.5 L98.5 30.3 C102.2 32.4 104.5 36.4 104.5 40.7 L104.5 79.3 C104.5 83.6 102.2 87.6 98.5 89.7 L66 108.5 C62.3 110.6 57.7 110.6 54 108.5 L21.5 89.7 C17.8 87.6 15.5 83.6 15.5 79.3 L15.5 40.7 C15.5 36.4 17.8 32.4 21.5 30.3 Z"
                      fill="#10B981"
                    />
                    <path
                      d="M57 35.5 C58.9 34.4 61.1 34.4 63 35.5 L80 45.3 C81.9 46.4 83 48.4 83 50.6 L83 69.4 C83 71.6 81.9 73.6 80 74.7 L63 84.5 C61.1 85.6 58.9 85.6 57 84.5 L40 74.7 C38.1 73.6 37 71.6 37 69.4 L37 50.6 C37 48.4 38.1 46.4 40 45.3 Z"
                      fill="#F59E0B"
                    />
                    <path
                      d="M60 35 L60 60 M60 60 L82 72.5 M60 60 L38 72.5"
                      stroke="#FEF3C7"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#4A2210] leading-tight m-0">
                    Jejak Sobat Kecil · Hexago Park
                  </h3>
                  <div className="font-body font-bold text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>Versi 1.6.0</span>
                    <span aria-hidden="true">·</span>
                    <span>Untuk Usia 4–6 Tahun (PAUD / TK)</span>
                  </div>
                </div>
              </div>

              <p className="font-body font-semibold text-sm text-slate-700 leading-relaxed m-0">
                Permainan edukasi interaktif untuk anak usia dini (PAUD/TK) yang
                melatih logika pencarian jalur labirin, koordinasi arah, pengenalan
                satwa dan habitatnya, serta kebiasaan peduli kebersihan lingkungan
                melalui petualangan seru bersama Bu Guru, Pak Naedie, dan Murid.
              </p>

              <div className="pt-3 border-t border-amber-200/80 flex flex-col gap-1.5 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body font-bold text-slate-600">
                    Pengembang
                  </span>
                  <span className="font-display font-extrabold text-emerald-900 tracking-wide">
                    HEXAGO MEDIA CREATIVE
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body font-bold text-slate-600">
                    Sistem Audio
                  </span>
                  <span className="font-body font-bold text-[#4A2210]">
                    100% Audio Lokal & Ramah Anak
                  </span>
                </div>
              </div>

              <PWAInstallButton variant="card" />
            </section>
          )}
        </div>

        {/* Modal Footer with Kawaii Save & Close Button */}
        <footer className="px-4 sm:px-6 py-3.5 bg-amber-50/75 border-t-2 border-amber-200/80 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCloseModal}
            className="w-full sm:w-auto min-h-[48px] px-7 py-2.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 active:translate-y-0.5 border-[2.5px] border-[#4A2210] text-white font-display font-bold text-base tracking-wide shadow-[0_4px_0_#4A2210] active:shadow-[0_1px_0_#4A2210] flex items-center justify-center gap-2 cursor-pointer transition-all focus-visible:outline-4 focus-visible:outline-amber-400 whitespace-nowrap"
          >
            <Check className="w-5 h-5 stroke-[3] shrink-0" aria-hidden="true" />
            <span>Simpan & Tutup</span>
          </button>
        </footer>
      </motion.div>

      <AnimatePresence>
        {isPurchaseOpen && (
          <LicensePurchaseModal
            deviceId={settings.deviceId}
            initialLicenseType={DEFAULT_PURCHASE_LICENSE_TYPE}
            initialDurationDays={DEFAULT_PURCHASE_DURATION_DAYS}
            onBackToActivateCode={() => {
              setIsPurchaseOpen(false);
              focusLicenseInput();
            }}
            onClose={() => setIsPurchaseOpen(false)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};
