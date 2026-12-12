import { LEVEL_1_ASSETS } from './level1Data';
import { LEVEL_2_ASSETS } from './level2Data';
import { LEVEL_3_ASSETS } from './level3Data';
import { LEVEL_4_ASSETS } from './level4Data';
import { LEVEL_5_ASSETS } from './level5Data';
import { LEVEL_6_ASSETS } from './level6Data';
import { LEVEL_7_ASSETS } from './level7Data';
import { LEVEL_8_ASSETS } from './level8Data';
import { LEVEL_9_ASSETS } from './level9Data';

export type StickerId =
  | 'rusa'
  | 'kelinci'
  | 'kucing'
  | 'kambing'
  | 'gajah'
  | 'jerapah'
  | 'beruang'
  | 'panda'
  | 'kuda_nil';

export interface AnimalSticker {
  id: StickerId;
  levelNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  name: string;
  levelTitle: string;
  description: string;
  imageSrc: string;
  fallbackLabel: string;
  cardBgClass: string;
  cardBorderClass: string;
  badgeClass: string;
}

export const ANIMAL_STICKERS: AnimalSticker[] = [
  {
    id: 'rusa',
    levelNumber: 1,
    name: 'Rusa Ceria',
    levelTitle: 'Level 1 · Hutan Cemara',
    description: 'Berhasil mengumpulkan semua apel dan tiba di Hutan Cemara!',
    imageSrc: LEVEL_1_ASSETS.rusaBahagia,
    fallbackLabel: 'Stiker Rusa',
    cardBgClass: 'bg-gradient-to-b from-amber-50 via-yellow-50/80 to-emerald-50',
    cardBorderClass: 'border-amber-300',
    badgeClass: 'bg-emerald-600 text-white',
  },
  {
    id: 'kelinci',
    levelNumber: 2,
    name: 'Kelinci Lincah',
    levelTitle: 'Level 2 · Kandang Kelinci',
    description: 'Berhasil memanen semua wortel segar dan pulang ke kandangnya!',
    imageSrc: LEVEL_2_ASSETS.kelinciBahagia,
    fallbackLabel: 'Stiker Kelinci',
    cardBgClass: 'bg-gradient-to-b from-orange-50 via-amber-50/80 to-lime-50',
    cardBorderClass: 'border-orange-300',
    badgeClass: 'bg-orange-500 text-white',
  },
  {
    id: 'kucing',
    levelNumber: 3,
    name: 'Kucing Manis',
    levelTitle: 'Level 3 · Kandang Kucing',
    description: 'Berhasil mengumpulkan ikan segar dan sampai di Kandang Kucing!',
    imageSrc: LEVEL_3_ASSETS.kucingBahagia,
    fallbackLabel: 'Stiker Kucing',
    cardBgClass: 'bg-gradient-to-b from-sky-50 via-amber-50/70 to-emerald-50',
    cardBorderClass: 'border-sky-300',
    badgeClass: 'bg-sky-600 text-white',
  },
  {
    id: 'kambing',
    levelNumber: 4,
    name: 'Kambing Riang',
    levelTitle: 'Level 4 · Kandang Kambing',
    description: 'Berhasil mengumpulkan rumput segar dan pulang ke Kandang Kambing!',
    imageSrc: LEVEL_4_ASSETS.kambingSenang,
    fallbackLabel: 'Stiker Kambing',
    cardBgClass: 'bg-gradient-to-b from-lime-50 via-emerald-50/80 to-amber-50',
    cardBorderClass: 'border-emerald-300',
    badgeClass: 'bg-emerald-600 text-white',
  },
  {
    id: 'gajah',
    levelNumber: 5,
    name: 'Gajah Bahagia',
    levelTitle: 'Level 5 · Orang Tua Gajah',
    description: 'Berhasil mengumpulkan buah pepaya dan kembali ke pelukan Ayah dan Ibu Gajah!',
    imageSrc: LEVEL_5_ASSETS.gajahSenang,
    fallbackLabel: 'Stiker Gajah',
    cardBgClass: 'bg-gradient-to-b from-sky-50 via-indigo-50/70 to-rose-50/80',
    cardBorderClass: 'border-sky-300',
    badgeClass: 'bg-sky-600 text-white',
  },
  {
    id: 'jerapah',
    levelNumber: 6,
    name: 'Jerapah Ceria',
    levelTitle: 'Level 6 · Padang Sabana',
    description:
      'Berhasil mengumpulkan daun akasia segar dan minum di Telaga Air Padang Sabana!',
    imageSrc: LEVEL_6_ASSETS.jerapahSenang,
    fallbackLabel: 'Stiker Jerapah',
    cardBgClass: 'bg-gradient-to-b from-amber-50 via-yellow-50/85 to-orange-50',
    cardBorderClass: 'border-amber-400',
    badgeClass: 'bg-amber-600 text-white',
  },
  {
    id: 'beruang',
    levelNumber: 7,
    name: 'Beruang Ceria',
    levelTitle: 'Level 7 · Goa Beruang',
    description:
      'Berhasil mengumpulkan semua sarang madu lebah manis dan tiba di Goa Beruang dengan selamat!',
    imageSrc: LEVEL_7_ASSETS.beruangSenang,
    fallbackLabel: 'Stiker Beruang',
    cardBgClass: 'bg-gradient-to-b from-amber-50 via-orange-50/80 to-yellow-50',
    cardBorderClass: 'border-amber-400',
    badgeClass: 'bg-amber-700 text-white',
  },
  {
    id: 'panda',
    levelNumber: 8,
    name: 'Panda Ceria',
    levelTitle: 'Level 8 · Hutan Bambu',
    description:
      'Berhasil mengumpulkan semua batang bambu segar dan mengantar Bayi Panda beristirahat di kandangnya!',
    imageSrc: LEVEL_8_ASSETS.pandaSenang,
    fallbackLabel: 'Stiker Panda',
    cardBgClass: 'bg-gradient-to-b from-emerald-50 via-lime-50/85 to-teal-50',
    cardBorderClass: 'border-emerald-400',
    badgeClass: 'bg-emerald-700 text-white',
  },
  {
    id: 'kuda_nil',
    levelNumber: 9,
    name: 'Kuda Nil Ceria',
    levelTitle: 'Level 9 · Kolam Kuda Nil',
    description:
      'Berhasil mengumpulkan semua buah semangka segar dan mengantar Bayi Kuda Nil berendam di kolam air yang sejuk!',
    imageSrc: LEVEL_9_ASSETS.nilSenang,
    fallbackLabel: 'Stiker Kuda Nil',
    cardBgClass: 'bg-gradient-to-b from-sky-50 via-cyan-50/85 to-violet-50',
    cardBorderClass: 'border-sky-400',
    badgeClass: 'bg-sky-700 text-white',
  },
];

const STICKERS_STORAGE_KEY = 'hexago_park_unlocked_stickers_v1';
const FLAWLESS_STICKERS_STORAGE_KEY = 'hexago_park_flawless_stickers_v1';

export interface LevelCompletionOptions {
  isFlawless?: boolean;
}

export interface LevelUnlockResult {
  sticker: AnimalSticker | undefined;
  unlockedIds: StickerId[];
  isNewlyUnlocked: boolean;
  flawlessIds: StickerId[];
  isNewlyFlawless: boolean;
  isAchievementBadgeUnlocked: boolean;
  isAchievementBadgeNewlyUnlocked: boolean;
}

export function getStickerForLevel(levelNumber: number): AnimalSticker | undefined {
  return ANIMAL_STICKERS.find((s) => s.levelNumber === levelNumber);
}

function loadStickerIdList(storageKey: string): StickerId[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return [];
    }
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set<StickerId>(ANIMAL_STICKERS.map((s) => s.id));
    const unique = new Set<StickerId>();
    for (const id of parsed) {
      if (validIds.has(id)) {
        unique.add(id);
      }
    }
    return Array.from(unique);
  } catch {
    return [];
  }
}

function saveStickerIdList(storageKey: string, ids: StickerId[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(storageKey, JSON.stringify(ids));
  } catch {
    // Ignore storage write errors in restricted browsing contexts
  }
}

export function loadUnlockedStickerIds(): StickerId[] {
  return loadStickerIdList(STICKERS_STORAGE_KEY);
}

export function saveUnlockedStickerIds(ids: StickerId[]): void {
  saveStickerIdList(STICKERS_STORAGE_KEY, ids);
}

export function loadFlawlessStickerIds(): StickerId[] {
  return loadStickerIdList(FLAWLESS_STICKERS_STORAGE_KEY);
}

export function saveFlawlessStickerIds(ids: StickerId[]): void {
  saveStickerIdList(FLAWLESS_STICKERS_STORAGE_KEY, ids);
}

export function hasUnlockedAchievementBadge(flawlessIds: StickerId[]): boolean {
  if (flawlessIds.length < ANIMAL_STICKERS.length) return false;
  const flawlessSet = new Set<StickerId>(flawlessIds);
  return ANIMAL_STICKERS.every((sticker) => flawlessSet.has(sticker.id));
}

export function unlockStickerForLevel(
  levelNumber: number,
  options?: LevelCompletionOptions
): LevelUnlockResult {
  const sticker = getStickerForLevel(levelNumber);
  const currentUnlocked = loadUnlockedStickerIds();
  const currentFlawless = loadFlawlessStickerIds();
  const wasAchievementBadgeUnlocked = hasUnlockedAchievementBadge(currentFlawless);

  if (!sticker) {
    return {
      sticker: undefined,
      unlockedIds: currentUnlocked,
      isNewlyUnlocked: false,
      flawlessIds: currentFlawless,
      isNewlyFlawless: false,
      isAchievementBadgeUnlocked: wasAchievementBadgeUnlocked,
      isAchievementBadgeNewlyUnlocked: false,
    };
  }

  let nextUnlocked = currentUnlocked;
  let isNewlyUnlocked = false;
  if (!currentUnlocked.includes(sticker.id)) {
    nextUnlocked = [...currentUnlocked, sticker.id];
    saveUnlockedStickerIds(nextUnlocked);
    isNewlyUnlocked = true;
  }

  let nextFlawless = currentFlawless;
  let isNewlyFlawless = false;
  if (options?.isFlawless && !currentFlawless.includes(sticker.id)) {
    nextFlawless = [...currentFlawless, sticker.id];
    saveFlawlessStickerIds(nextFlawless);
    isNewlyFlawless = true;
  }

  const isAchievementBadgeUnlocked = hasUnlockedAchievementBadge(nextFlawless);
  const isAchievementBadgeNewlyUnlocked =
    !wasAchievementBadgeUnlocked && isAchievementBadgeUnlocked;

  return {
    sticker,
    unlockedIds: nextUnlocked,
    isNewlyUnlocked,
    flawlessIds: nextFlawless,
    isNewlyFlawless,
    isAchievementBadgeUnlocked,
    isAchievementBadgeNewlyUnlocked,
  };
}
