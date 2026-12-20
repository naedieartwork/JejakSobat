// Persistent local settings store (localStorage) for Hexago Park
// Covers 3 local audio categories, control mode preferences, and device license status.

export type ControlMode =
  | 'touch_keyboard'
  | 'voice_keyboard'
  | 'voice_touch'
  | 'touch_voice_keyboard';

export function isTouchControlEnabled(
  mode: ControlMode = loadGameSettings().controlMode
): boolean {
  return (
    mode === 'touch_keyboard' ||
    mode === 'voice_touch' ||
    mode === 'touch_voice_keyboard'
  );
}

export function isKeyboardControlEnabled(
  mode: ControlMode = loadGameSettings().controlMode
): boolean {
  return (
    mode === 'touch_keyboard' ||
    mode === 'voice_keyboard' ||
    mode === 'touch_voice_keyboard'
  );
}

export function isVoiceControlAllowed(
  mode: ControlMode = loadGameSettings().controlMode
): boolean {
  return (
    mode === 'voice_keyboard' ||
    mode === 'voice_touch' ||
    mode === 'touch_voice_keyboard'
  );
}

export interface GameSettings {
  musicVolume: number; // 0..100
  musicMuted: boolean;
  sfxVolume: number; // 0..100
  sfxMuted: boolean;
  narrationVolume: number; // 0..100
  narrationMuted: boolean;
  controlMode: ControlMode;
  deviceId: string;
  licenseCode: string;
  licenseLabel: string;
  licenseValidity: string;
  licenseSchoolName: string;
  licenseEdition: string;
  licenseType: string;
  licenseMaxDevices: number | null;
  licenseExpiresAt: string;
  licenseDeviceId: string;
}

const SETTINGS_STORAGE_KEY = 'hexago_park_settings_v1';
const DEVICE_ID_STORAGE_KEY = 'hexago_park_device_id_v1';

function generateDeviceId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (len: number) =>
    Array.from({ length: len }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join('');
  return `HXG-${pick(4)}-${pick(4)}`;
}

export function getOrCreateDeviceId(): string {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return 'HXG-PAUD-2026';
    }
    const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && existing.trim().length >= 8) {
      return existing.trim();
    }
    const created = generateDeviceId();
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return 'HXG-PAUD-2026';
  }
}

export function getDefaultGameSettings(): GameSettings {
  return {
    musicVolume: 55,
    musicMuted: false,
    sfxVolume: 85,
    sfxMuted: false,
    narrationVolume: 95,
    narrationMuted: false,
    controlMode: 'touch_keyboard',
    deviceId: getOrCreateDeviceId(),
    licenseCode: '',
    licenseLabel: 'Belum Aktif · Mode Gratis Terbatas',
    licenseValidity: 'Solo s.d. Level 3 · Kelompok s.d. Level 1',
    licenseSchoolName: '',
    licenseEdition: '',
    licenseType: '',
    licenseMaxDevices: null,
    licenseExpiresAt: '',
    licenseDeviceId: '',
  };
}

function clampPercent(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function normalizeControlMode(
  rawMode: unknown,
  fallback: ControlMode
): ControlMode {
  if (
    rawMode === 'touch_keyboard' ||
    rawMode === 'voice_keyboard' ||
    rawMode === 'voice_touch' ||
    rawMode === 'touch_voice_keyboard'
  ) {
    return rawMode;
  }
  // Legacy modes ('both', 'touch', 'keyboard') migrate cleanly to the new default ('touch_keyboard')
  return fallback;
}

let cachedSettings: GameSettings | null = null;
type SettingsListener = (settings: GameSettings) => void;
const listeners = new Set<SettingsListener>();

export function loadGameSettings(): GameSettings {
  if (cachedSettings) {
    return cachedSettings;
  }

  const defaults = getDefaultGameSettings();
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      cachedSettings = defaults;
      return defaults;
    }
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      cachedSettings = defaults;
      return defaults;
    }
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const validControlMode = normalizeControlMode(
      parsed.controlMode,
      defaults.controlMode
    );

    cachedSettings = {
      musicVolume: clampPercent(parsed.musicVolume, defaults.musicVolume),
      musicMuted:
        typeof parsed.musicMuted === 'boolean'
          ? parsed.musicMuted
          : defaults.musicMuted,
      sfxVolume: clampPercent(parsed.sfxVolume, defaults.sfxVolume),
      sfxMuted:
        typeof parsed.sfxMuted === 'boolean'
          ? parsed.sfxMuted
          : defaults.sfxMuted,
      narrationVolume: clampPercent(
        parsed.narrationVolume,
        defaults.narrationVolume
      ),
      narrationMuted:
        typeof parsed.narrationMuted === 'boolean'
          ? parsed.narrationMuted
          : defaults.narrationMuted,
      controlMode: validControlMode,
      deviceId: defaults.deviceId,
      licenseCode:
        typeof parsed.licenseCode === 'string'
          ? parsed.licenseCode
          : defaults.licenseCode,
      licenseLabel:
        typeof parsed.licenseLabel === 'string' && parsed.licenseLabel.trim()
          ? parsed.licenseLabel
          : defaults.licenseLabel,
      licenseValidity:
        typeof parsed.licenseValidity === 'string' &&
        parsed.licenseValidity.trim()
          ? parsed.licenseValidity
          : defaults.licenseValidity,
      licenseSchoolName:
        typeof parsed.licenseSchoolName === 'string'
          ? parsed.licenseSchoolName.trim()
          : defaults.licenseSchoolName,
      licenseEdition:
        typeof parsed.licenseEdition === 'string'
          ? parsed.licenseEdition.trim()
          : defaults.licenseEdition,
      licenseType:
        typeof parsed.licenseType === 'string'
          ? parsed.licenseType.trim()
          : defaults.licenseType,
      licenseMaxDevices:
        typeof parsed.licenseMaxDevices === 'number' &&
        Number.isFinite(parsed.licenseMaxDevices) &&
        parsed.licenseMaxDevices > 0
          ? Math.floor(parsed.licenseMaxDevices)
          : defaults.licenseMaxDevices,
      licenseExpiresAt:
        typeof parsed.licenseExpiresAt === 'string'
          ? parsed.licenseExpiresAt.trim()
          : defaults.licenseExpiresAt,
      licenseDeviceId:
        typeof parsed.licenseDeviceId === 'string'
          ? parsed.licenseDeviceId.trim()
          : defaults.licenseDeviceId,
    };

    // Ensure non-activated or expired stored state never displays legacy "Aktif Penuh" defaults
    if (!isSchoolLicenseActive(cachedSettings)) {
      cachedSettings = {
        ...cachedSettings,
        licenseCode: '',
        licenseLabel: defaults.licenseLabel,
        licenseValidity: defaults.licenseValidity,
        licenseSchoolName: '',
        licenseEdition: '',
        licenseType: '',
        licenseMaxDevices: null,
        licenseExpiresAt: '',
        licenseDeviceId: '',
      };
    }

    return cachedSettings;
  } catch {
    cachedSettings = defaults;
    return defaults;
  }
}

export function updateGameSettings(
  patch: Partial<GameSettings>
): GameSettings {
  const current = loadGameSettings();
  const next: GameSettings = {
    ...current,
    ...patch,
    musicVolume:
      patch.musicVolume !== undefined
        ? clampPercent(patch.musicVolume, current.musicVolume)
        : current.musicVolume,
    sfxVolume:
      patch.sfxVolume !== undefined
        ? clampPercent(patch.sfxVolume, current.sfxVolume)
        : current.sfxVolume,
    narrationVolume:
      patch.narrationVolume !== undefined
        ? clampPercent(patch.narrationVolume, current.narrationVolume)
        : current.narrationVolume,
  };

  cachedSettings = next;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota errors
  }

  listeners.forEach((listener) => listener(next));
  return next;
}

export function resetLicenseSettings(): GameSettings {
  const defaults = getDefaultGameSettings();
  return updateGameSettings({
    licenseCode: '',
    licenseLabel: defaults.licenseLabel,
    licenseValidity: defaults.licenseValidity,
    licenseSchoolName: '',
    licenseEdition: '',
    licenseType: '',
    licenseMaxDevices: null,
    licenseExpiresAt: '',
    licenseDeviceId: '',
  });
}

export function formatLicenseTypeSummary(
  licenseType: string,
  maxDevices: number | null
): string {
  const cleanedType = licenseType.trim();
  const lower = cleanedType.toLowerCase();

  let typeLabel = '';
  if (lower === 'public' || lower === 'publik' || lower === 'umum') {
    typeLabel = 'Publik';
  } else if (
    lower === 'school' ||
    lower === 'sekolah' ||
    lower === 'institution' ||
    lower === 'lembaga'
  ) {
    typeLabel = 'Sekolah';
  } else if (
    lower === 'personal' ||
    lower === 'individu' ||
    lower === 'pribadi'
  ) {
    typeLabel = 'Personal';
  } else if (lower === 'family' || lower === 'keluarga') {
    typeLabel = 'Keluarga';
  } else if (cleanedType) {
    typeLabel = cleanedType
      .split(/[\s_-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');
  }

  const limitLabel =
    typeof maxDevices === 'number' && Number.isFinite(maxDevices) && maxDevices > 0
      ? `Maks. ${Math.floor(maxDevices)} Perangkat`
      : '';

  if (typeLabel && limitLabel) {
    return `${typeLabel} • ${limitLabel}`;
  }
  return typeLabel || limitLabel;
}

export function subscribeGameSettings(
  listener: SettingsListener
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getEffectiveSfxScale(): number {
  const s = loadGameSettings();
  if (s.sfxMuted || s.sfxVolume <= 0) return 0;
  return s.sfxVolume / 100;
}

export function getEffectiveNarrationScale(): number {
  const s = loadGameSettings();
  if (s.narrationMuted || s.narrationVolume <= 0) return 0;
  return s.narrationVolume / 100;
}

const PERMANENT_EXPIRY_TOKENS = new Set([
  'lifetime',
  'permanent',
  'selamanya',
  'tanpa batas',
]);

/**
 * Returns true only when a school/institution license has been successfully
 * activated via Supabase RPC on this device and has not expired.
 * Never checks licenseLabel because it carries a friendly display default.
 */
export function isSchoolLicenseActive(
  settings: GameSettings = loadGameSettings()
): boolean {
  const code = settings.licenseCode.trim();
  const schoolName = settings.licenseSchoolName.trim();
  if (!code || !schoolName) {
    return false;
  }

  const boundDevice = settings.licenseDeviceId.trim().toUpperCase();
  const currentDevice = settings.deviceId.trim().toUpperCase();
  if (boundDevice && currentDevice && boundDevice !== currentDevice) {
    return false;
  }

  const rawExpiry = settings.licenseExpiresAt.trim();
  if (rawExpiry && !PERMANENT_EXPIRY_TOKENS.has(rawExpiry.toLowerCase())) {
    const parsedMs = Date.parse(rawExpiry);
    if (Number.isFinite(parsedMs) && parsedMs < Date.now()) {
      return false;
    }
  }

  return true;
}

