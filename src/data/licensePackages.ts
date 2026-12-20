export type PurchaseLicenseType = 'publik' | 'sekolah';
export type PurchaseDurationDays = 3 | 15 | 30;

export const DEFAULT_PURCHASE_LICENSE_TYPE: PurchaseLicenseType = 'publik';
export const DEFAULT_PURCHASE_DURATION_DAYS: PurchaseDurationDays = 3;

export const PURCHASE_DURATION_OPTIONS: PurchaseDurationDays[] = [3, 15, 30];

export interface LicenseTypeMeta {
  id: PurchaseLicenseType;
  label: string;
  maxDevices: number;
  quotaLabel: string;
  shortDesc: string;
}

export const LICENSE_TYPE_META: Record<PurchaseLicenseType, LicenseTypeMeta> = {
  publik: {
    id: 'publik',
    label: 'Publik',
    maxDevices: 1,
    quotaLabel: '1 Perangkat',
    shortDesc: 'Cocok untuk orang tua / penggunaan pribadi.',
  },
  sekolah: {
    id: 'sekolah',
    label: 'Sekolah',
    maxDevices: 10,
    quotaLabel: '10 Perangkat',
    shortDesc: 'Cocok untuk kelas & lembaga PAUD / TK.',
  },
};

/**
 * Konfigurasi estimasi harga paket (dalam Rupiah).
 * Ubah angka di bawah ini sesuai harga resmi terbaru.
 */
export const LICENSE_PACKAGE_PRICES_IDR: Record<
  PurchaseLicenseType,
  Record<PurchaseDurationDays, number>
> = {
  publik: {
    3: 15000,
    15: 35000,
    30: 55000,
  },
  sekolah: {
    3: 49000,
    15: 129000,
    30: 199000,
  },
};

export function formatPriceIdr(amount: number): string {
  try {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  }
}

export function getLicensePackageSummary(
  licenseType: PurchaseLicenseType,
  durationDays: PurchaseDurationDays
) {
  const typeMeta = LICENSE_TYPE_META[licenseType];
  const priceIdr = LICENSE_PACKAGE_PRICES_IDR[licenseType][durationDays];
  return {
    licenseType,
    licenseTypeLabel: typeMeta.label,
    durationDays,
    durationLabel: `${durationDays} Hari`,
    maxDevices: typeMeta.maxDevices,
    quotaLabel: typeMeta.quotaLabel,
    priceIdr,
    priceLabel: formatPriceIdr(priceIdr),
  };
}

export function buildLicenseOrderMessage(params: {
  licenseType: PurchaseLicenseType;
  durationDays: PurchaseDurationDays;
  deviceId: string;
}): string {
  const summary = getLicensePackageSummary(
    params.licenseType,
    params.durationDays
  );
  const safeDeviceId = params.deviceId.trim() || '-';

  return [
    'Halo Admin Hexago Media Creative,',
    'Saya ingin memesan lisensi penuh *Jejak Sobat Kecil · Hexago Park* dengan detail berikut:',
    '',
    `• Jenis Lisensi: ${summary.licenseTypeLabel}`,
    `• Durasi: ${summary.durationLabel}`,
    `• Kuota Perangkat: ${summary.quotaLabel}`,
    `• ID Perangkat: ${safeDeviceId}`,
    `• Estimasi Harga: ${summary.priceLabel}`,
    '',
    'Mohon informasi pembayaran & kode aktivasi lisensi. Terima kasih!',
  ].join('\n');
}

export function buildLicenseWhatsAppUrl(message: string): string {
  const rawNumber =
    (import.meta.env.VITE_LICENSE_WHATSAPP_NUMBER as string | undefined) ?? '';
  const digits = rawNumber.replace(/\D+/g, '');
  const encodedText = encodeURIComponent(message);
  return digits
    ? `https://wa.me/${digits}?text=${encodedText}`
    : `https://wa.me/?text=${encodedText}`;
}
