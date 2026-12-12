import {
  coordKey,
  GeneratedBoard,
  generateSolvableBoard,
  MazeLevelConfig,
} from './level1Data';
import { CharacterExpression, CharacterId } from '../types/prologue';

export type HealthyFoodType = 'telur' | 'ayam' | 'bayam' | 'jeruk' | 'susu';

export interface HealthyFoodMeta {
  type: HealthyFoodType;
  label: string;
  shortLabel: string;
  points: number;
  src: string;
  fallbackLabel: string;
  fallbackClassName: string;
}

export const LEVEL_BONUS2_CONFIG: MazeLevelConfig = {
  gridSize: 5, // Area Istirahat Taman 5x5 — seru, jelas, dan ramah anak PAUD/TK
  appleCount: 5, // 5 makanan bergizi (telur, daging ayam, bayam, buah jeruk, susu)
  bushCount: 6, // 6 rintangan jajanan terbuka dihinggapi lalat
};

export const LEVEL_BONUS2_ASSETS = {
  muridLapar: '/assets/aistudio/murid-lapar_0032d275.png',
  muridSakit: '/assets/aistudio/murid-sakit_2e0bc10e.png',
  muridKenyang: '/assets/aistudio/murid-kenyang_55884a82.png',
  telurRebus: '/assets/aistudio/telur-rebus_4812b2e2.png',
  dagingAyam: '/assets/aistudio/daging-ayam_b7e16e67.png',
  sayurBayam: '/assets/aistudio/sayur-bayam_83ca94b5.png',
  buahJeruk: '/assets/aistudio/jeruk-manis_b849513e.png',
  botolSusu: '/assets/aistudio/botol-susu_afdb345b.png',
  jajananLalat: '/assets/aistudio/jajanan-lalat_89f6793b.png',
  pintuUtama: '/assets/aistudio/pintu-utama_db26f7d0.png',
  prologAudio: '/assets/aistudio/prolog-level-bonus2_e89ab983.mp3',
  piagamAnakSehat: '/assets/aistudio/piagam-anak-sehat_bfde1f1a.png',
  piagamAudio: '/assets/aistudio/piagam-anak-sehat_5b75cd5f.mp3',
  guruSemangat: '/assets/characters/guru-semangat.png',
  zookeeperSemangat: '/assets/characters/zookeeper-semangat.png',
} as const;

export const HEALTHY_FOOD_ORDER: HealthyFoodType[] = [
  'telur',
  'ayam',
  'bayam',
  'jeruk',
  'susu',
];

export const HEALTHY_FOOD_META: Record<HealthyFoodType, HealthyFoodMeta> = {
  telur: {
    type: 'telur',
    label: 'Telur Rebus',
    shortLabel: 'Telur',
    points: 10,
    src: LEVEL_BONUS2_ASSETS.telurRebus,
    fallbackLabel: 'Telur',
    fallbackClassName: 'bg-amber-100 text-amber-950 border-amber-400',
  },
  ayam: {
    type: 'ayam',
    label: 'Daging Ayam',
    shortLabel: 'Ayam',
    points: 10,
    src: LEVEL_BONUS2_ASSETS.dagingAyam,
    fallbackLabel: 'Ayam',
    fallbackClassName: 'bg-orange-100 text-orange-950 border-orange-400',
  },
  bayam: {
    type: 'bayam',
    label: 'Sayur Bayam',
    shortLabel: 'Bayam',
    points: 10,
    src: LEVEL_BONUS2_ASSETS.sayurBayam,
    fallbackLabel: 'Bayam',
    fallbackClassName: 'bg-emerald-100 text-emerald-950 border-emerald-400',
  },
  jeruk: {
    type: 'jeruk',
    label: 'Buah Jeruk',
    shortLabel: 'Jeruk',
    points: 10,
    src: LEVEL_BONUS2_ASSETS.buahJeruk,
    fallbackLabel: 'Jeruk',
    fallbackClassName: 'bg-amber-100 text-orange-950 border-orange-400',
  },
  susu: {
    type: 'susu',
    label: 'Botol Susu',
    shortLabel: 'Susu',
    points: 10,
    src: LEVEL_BONUS2_ASSETS.botolSusu,
    fallbackLabel: 'Susu',
    fallbackClassName: 'bg-sky-100 text-sky-950 border-sky-400',
  },
};

export interface Bonus2GeneratedBoard {
  board: GeneratedBoard;
  foodByKey: Record<string, HealthyFoodType>;
}

function shuffleFoodTypes(types: HealthyFoodType[]): HealthyFoodType[] {
  const copy = [...types];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateBonus2Board(
  previousSignature?: string
): Bonus2GeneratedBoard {
  const board = generateSolvableBoard(LEVEL_BONUS2_CONFIG, previousSignature);
  const shuffledTypes = shuffleFoodTypes(HEALTHY_FOOD_ORDER);
  const foodByKey: Record<string, HealthyFoodType> = {};

  board.apples.forEach((coord, idx) => {
    foodByKey[coordKey(coord)] = shuffledTypes[idx % shuffledTypes.length];
  });

  return { board, foodByKey };
}

export interface Bonus2PrologueSlide {
  id: number;
  speakerId: CharacterId;
  speakerLabel: string;
  expression: CharacterExpression;
  customCharacterSrc?: string;
  imageScaleClassName?: string;
  dialogue: string;
  /** Exact timestamp (in seconds) within prolog-level-bonus2_e89ab983.mp3 */
  startSec: number;
  /** Approximate end timestamp (in seconds) within prolog-level-bonus2_e89ab983.mp3 */
  endSec: number;
  isFinalSlide?: boolean;
}

export const BONUS2_PROLOGUE_SLIDES: Bonus2PrologueSlide[] = [
  {
    id: 1,
    speakerId: 'murid',
    speakerLabel: 'Murid',
    expression: 'kaget',
    customCharacterSrc: LEVEL_BONUS2_ASSETS.muridLapar,
    imageScaleClassName: 'scale-[0.85] origin-bottom',
    dialogue:
      'Hah, ya ampun... Sekarang perutku yang mulai lapar nih. Lagi pula, badanku juga terasa lelah.',
    startSec: 0,
    endSec: 7.4,
  },
  {
    id: 2,
    speakerId: 'guru',
    speakerLabel: 'Ibu Guru',
    expression: 'bahagia',
    dialogue:
      'Wah, kebetulan! Ibu Guru sudah izin ke Pak Naedie untuk istirahat sebentar. Benar kan, Pak?',
    startSec: 7.4,
    endSec: 13.2,
  },
  {
    id: 3,
    speakerId: 'zookeeper',
    speakerLabel: 'Pak Naedie',
    expression: 'bahagia',
    dialogue:
      'Tenang saja anak-anak. Pak Naedie sudah siapkan makanan dan minumannya untuk kalian semua. Ayo sini, sini!',
    startSec: 13.2,
    endSec: 21.1,
  },
  {
    id: 4,
    speakerId: 'guru',
    speakerLabel: 'Ibu Guru',
    expression: 'semangat',
    dialogue:
      'Asyik! Yuk, bantu Pak Naedie bawakan telur, daging ayam, bayam, buah jeruk, dan susu yang sudah disiapkan Pak Naedie. Oh iya, hindari jajanan terbuka yang dihinggapi lalat ya, biar tidak sakit perut.',
    startSec: 21.1,
    endSec: 34.3,
  },
  {
    id: 5,
    speakerId: 'zookeeper',
    speakerLabel: 'Pak Naedie',
    expression: 'standar',
    dialogue:
      'Ya, benar kata Bu Guru. Jangan jajan sembarangan ya, anak-anak.',
    startSec: 34.3,
    endSec: 38.8,
  },
  {
    id: 6,
    speakerId: 'murid',
    speakerLabel: 'Murid',
    expression: 'standar',
    dialogue: 'Setelahnya, kita ke mana, Bu?',
    startSec: 38.8,
    endSec: 41.2,
  },
  {
    id: 7,
    speakerId: 'guru',
    speakerLabel: 'Ibu Guru',
    expression: 'semangat',
    dialogue:
      'Setelah makan, kita kembali ke pintu utama dan lanjutkan bantu satwa yang terakhir.',
    startSec: 41.2,
    endSec: 46.8,
    isFinalSlide: true,
  },
];
