import { supabase } from './supabaseClient';

export interface ActivateSchoolLicenseSuccess {
  ok: true;
  licenseCode: string;
  schoolName: string;
  edition: string;
  licenseType: string;
  maxDevices: number | null;
  expiresAtRaw: string;
  validityLabel: string;
  deviceId: string;
  message: string;
}

export interface ActivateSchoolLicenseFailure {
  ok: false;
  message: string;
}

export type ActivateSchoolLicenseResult =
  | ActivateSchoolLicenseSuccess
  | ActivateSchoolLicenseFailure;

const MAX_CODE_LENGTH = 80;
const MAX_FIELD_LENGTH = 160;

function sanitizeText(value: unknown, maxLen = MAX_FIELD_LENGTH): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function parseMaxDevices(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Math.floor(value);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^\d+$/.test(trimmed)) {
      const parsed = Number.parseInt(trimmed, 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    }
  }
  return null;
}

function formatExpiryDate(rawValue: string): string {
  if (!rawValue) return 'Aktif Penuh (Terverifikasi Online)';

  const lower = rawValue.toLowerCase();
  if (
    lower === 'lifetime' ||
    lower === 'permanent' ||
    lower === 'selamanya' ||
    lower === 'tanpa batas'
  ) {
    return 'Aktif Penuh (Tanpa Batas Waktu)';
  }

  const parsed = new Date(rawValue);
  if (Number.isNaN(parsed.getTime())) {
    return rawValue;
  }

  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return parsed.toISOString().slice(0, 10);
  }
}

function mapFriendlyErrorMessage(payload: Record<string, unknown>): string {
  const rawCode = sanitizeText(payload.error_code ?? payload.code, 60).toLowerCase();
  const rawReason = sanitizeText(
    payload.reason ?? payload.error ?? payload.message,
    200
  ).toLowerCase();
  const combined = `${rawCode} ${rawReason}`;

  if (
    combined.includes('expired') ||
    combined.includes('kadaluarsa') ||
    combined.includes('kedaluwarsa') ||
    combined.includes('masa berlaku')
  ) {
    return 'Masa berlaku kode aktivasi ini telah berakhir. Silakan hubungi tim Hexago Media Creative untuk perpanjangan.';
  }

  if (
    combined.includes('limit') ||
    combined.includes('max_device') ||
    combined.includes('quota') ||
    combined.includes('kuota') ||
    combined.includes('terpakai') ||
    combined.includes('already_used') ||
    combined.includes('already activated') ||
    combined.includes('penuh')
  ) {
    return 'Batas jumlah perangkat untuk kode aktivasi ini sudah penuh. Hubungi pengelola sekolah atau tim dukungan.';
  }

  if (
    combined.includes('revoked') ||
    combined.includes('inactive') ||
    combined.includes('disabled') ||
    combined.includes('nonaktif') ||
    combined.includes('dinonaktifkan') ||
    combined.includes('blocked')
  ) {
    return 'Kode aktivasi ini sedang tidak aktif. Silakan hubungi pihak sekolah atau tim Hexago Media Creative.';
  }

  if (
    combined.includes('invalid') ||
    combined.includes('not_found') ||
    combined.includes('not found') ||
    combined.includes('tidak ditemukan') ||
    combined.includes('tidak valid') ||
    combined.includes('salah')
  ) {
    return 'Kode aktivasi tidak ditemukan atau belum sesuai. Periksa kembali penulisan kode Anda.';
  }

  return 'Aktivasi lisensi belum berhasil. Pastikan kode sudah benar dan coba beberapa saat lagi.';
}

/**
 * Validates and activates a school/institution license strictly via the
 * Supabase RPC function `activate_school_license`. Never reads tables directly
 * or stores valid license codes in frontend code.
 */
export async function activateSchoolLicense(
  rawLicenseCode: string,
  deviceId: string
): Promise<ActivateSchoolLicenseResult> {
  const normalizedCode = rawLicenseCode.trim().toUpperCase();
  if (!normalizedCode) {
    return {
      ok: false,
      message: 'Masukkan kode aktivasi terlebih dahulu.',
    };
  }

  if (normalizedCode.length > MAX_CODE_LENGTH) {
    return {
      ok: false,
      message: 'Kode aktivasi terlalu panjang. Periksa kembali kode Anda.',
    };
  }

  const normalizedDeviceId = sanitizeText(deviceId, 64);
  if (!normalizedDeviceId) {
    return {
      ok: false,
      message: 'ID perangkat tidak terbaca. Muat ulang aplikasi lalu coba lagi.',
    };
  }

  if (!supabase) {
    return {
      ok: false,
      message:
        'Layanan aktivasi online belum terhubung pada aplikasi ini. Anda tetap dapat menggunakan Edisi Edukasi PAUD/TK.',
    };
  }

  try {
    const { data, error } = await supabase.rpc('activate_school_license', {
      p_license_code: normalizedCode,
      p_device_id: normalizedDeviceId,
    });

    if (error) {
      return {
        ok: false,
        message:
          'Tidak dapat menghubungi server aktivasi saat ini. Periksa koneksi internet Anda dan coba lagi.',
      };
    }

    const rawPayload = Array.isArray(data) ? data[0] : data;
    if (!rawPayload || typeof rawPayload !== 'object') {
      return {
        ok: false,
        message:
          'Respon verifikasi lisensi tidak dikenali. Silakan coba beberapa saat lagi.',
      };
    }

    const payload = rawPayload as Record<string, unknown>;
    if (payload.ok !== true) {
      return {
        ok: false,
        message: mapFriendlyErrorMessage(payload),
      };
    }

    const schoolName =
      sanitizeText(
        payload.school_name ??
          payload.institution_name ??
          payload.organization_name ??
          payload.nama_lembaga ??
          payload.nama_sekolah ??
          payload.lembaga ??
          payload.school
      ) || 'Lembaga PAUD/TK Terdaftar';

    const edition =
      sanitizeText(
        payload.edition ??
          payload.edisi ??
          payload.license_edition ??
          payload.plan ??
          payload.tier
      ) || 'Lisensi Lembaga PAUD/TK';

    const expiresAtRaw = sanitizeText(
      payload.expires_at ??
        payload.valid_until ??
        payload.expired_at ??
        payload.masa_berlaku ??
        payload.expiry,
      80
    );

    const licenseType = sanitizeText(
      payload.license_type ?? payload.type ?? payload.jenis_lisensi,
      60
    );

    const maxDevices = parseMaxDevices(
      payload.max_devices ?? payload.device_limit ?? payload.batas_perangkat
    );

    const confirmedDeviceId =
      sanitizeText(payload.device_id, 64) || normalizedDeviceId;

    const validityLabel = formatExpiryDate(expiresAtRaw);

    return {
      ok: true,
      licenseCode: normalizedCode,
      schoolName,
      edition,
      licenseType,
      maxDevices,
      expiresAtRaw,
      validityLabel,
      deviceId: confirmedDeviceId,
      message: `Lisensi untuk ${schoolName} berhasil diaktifkan pada perangkat ini.`,
    };
  } catch {
    return {
      ok: false,
      message:
        'Koneksi ke server aktivasi terputus. Periksa jaringan internet Anda lalu coba lagi.',
    };
  }
}
