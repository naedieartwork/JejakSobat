import {
  coordKey,
  GeneratedBoard,
  generateSolvableBoard,
  MazeLevelConfig,
} from './level1Data';

export type TrashType = 'daun_kering' | 'botol_bekas' | 'kulit_pisang';

export interface TrashItemMeta {
  type: TrashType;
  label: string;
  points: number;
  src: string;
  fallbackLabel: string;
  fallbackClassName: string;
}

export const LEVEL_BONUS_CONFIG: MazeLevelConfig = {
  gridSize: 5,
  appleCount: 6, // 2 daun kering (+10), 2 botol plastik (+8), 2 kulit pisang (+5)
  bushCount: 6, // 6 rintangan lubang selokan rusak
};

export const LEVEL_BONUS_ASSETS = {
  muridMenyapu: '/assets/aistudio/murid-menyapu_a56ce0ac.png',
  muridJatuh: '/assets/aistudio/murid-pusing_4c172e0f.png',
  lubangSelokan: '/assets/aistudio/solokan_21e9a8cc.png',
  tempatSampah: '/assets/aistudio/tempat-sampah_d35b6251.png',
  sampahDaunKering: '/assets/aistudio/sampah-daun-kering_5122bcb8.png',
  sampahBotolBekas: '/assets/aistudio/sampah-botol-plastik_6ea3ce37.png',
  sampahKulitPisang: '/assets/aistudio/sampah-kulit-pisang_c64e8362.png',
  pahlawanKebersihanAward: '/assets/aistudio/pahwalan-kebersihan_29d01a59.png',
  pahlawanKebersihanAudio: '/assets/aistudio/pahlawan-kebersihan_acc38d9d.mp3',
  guruSemangat: '/assets/characters/guru-semangat.png',
  zookeeperSemangat: '/assets/characters/zookeeper-semangat.png',
} as const;

export const TRASH_ITEM_META: Record<TrashType, TrashItemMeta> = {
  daun_kering: {
    type: 'daun_kering',
    label: 'Tumpukan Daun Kering',
    points: 10,
    src: LEVEL_BONUS_ASSETS.sampahDaunKering,
    fallbackLabel: 'Daun',
    fallbackClassName: 'bg-amber-100 text-amber-900 border-amber-400',
  },
  botol_bekas: {
    type: 'botol_bekas',
    label: 'Botol Plastik Bekas',
    points: 8,
    src: LEVEL_BONUS_ASSETS.sampahBotolBekas,
    fallbackLabel: 'Botol',
    fallbackClassName: 'bg-sky-100 text-sky-900 border-sky-400',
  },
  kulit_pisang: {
    type: 'kulit_pisang',
    label: 'Kulit Pisang',
    points: 5,
    src: LEVEL_BONUS_ASSETS.sampahKulitPisang,
    fallbackLabel: 'Pisang',
    fallbackClassName: 'bg-yellow-100 text-yellow-900 border-yellow-400',
  },
};

export interface BonusGeneratedBoard {
  board: GeneratedBoard;
  trashByKey: Record<string, TrashType>;
}

const TRASH_POOL: TrashType[] = [
  'daun_kering',
  'daun_kering',
  'botol_bekas',
  'botol_bekas',
  'kulit_pisang',
  'kulit_pisang',
];

function shuffleTrashTypes(types: TrashType[]): TrashType[] {
  const copy = [...types];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateBonusBoard(
  previousSignature?: string
): BonusGeneratedBoard {
  const board = generateSolvableBoard(LEVEL_BONUS_CONFIG, previousSignature);
  const shuffledTypes = shuffleTrashTypes(TRASH_POOL);
  const trashByKey: Record<string, TrashType> = {};

  board.apples.forEach((coord, idx) => {
    trashByKey[coordKey(coord)] = shuffledTypes[idx % shuffledTypes.length];
  });

  return { board, trashByKey };
}
