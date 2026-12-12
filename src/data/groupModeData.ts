import {
  coordKey,
  createBoardSignature,
  GeneratedBoard,
  generateSolvableBoard,
  GridCoord,
} from './level1Data';
import { LEVEL_1_ASSETS } from './level1Data';
import { LEVEL_2_ASSETS } from './level2Data';
import { LEVEL_3_ASSETS } from './level3Data';
import { LEVEL_4_ASSETS } from './level4Data';
import { LEVEL_5_ASSETS } from './level5Data';
import { LEVEL_6_ASSETS } from './level6Data';
import { LEVEL_7_ASSETS } from './level7Data';
import { LEVEL_8_ASSETS } from './level8Data';
import { LEVEL_9_ASSETS } from './level9Data';
import {
  HEALTHY_FOOD_META,
  HEALTHY_FOOD_ORDER,
  HealthyFoodType,
  LEVEL_BONUS2_ASSETS,
} from './levelBonus2Data';
import {
  LEVEL_BONUS_ASSETS,
  TRASH_ITEM_META,
  TrashType,
} from './levelBonusData';
import { FootstepAnimal } from '../components/FootstepsLayer';

export type GroupCountOption = 2 | 4 | 6;

export type GroupAnimalId =
  | 'rusa'
  | 'kelinci'
  | 'kucing'
  | 'kambing'
  | 'gajah'
  | 'jerapah'
  | 'beruang'
  | 'panda'
  | 'kuda_nil';

export interface GroupAnimalTheme {
  id: GroupAnimalId;
  levelOrigin: number;
  name: string;
  shortName: string;
  footstepAnimal: FootstepAnimal;
  defaultFacing: 'left' | 'right';
  standardSrc: string;
  dizzySrc: string;
  happySrc: string;
  collectibleSrc: string;
  collectibleName: string;
  obstacleSrc: string;
  obstacleName: string;
  finishSrc: string;
  finishName: string;
  cardBgClass: string;
  cardBorderClass: string;
  badgeClass: string;
  boardOuterClass: string;
  boardGridClass: string;
  cellAltClass: string;
  cellBaseClass: string;
  startCellClass: string;
}

export const GROUP_ANIMAL_THEMES: GroupAnimalTheme[] = [
  {
    id: 'rusa',
    levelOrigin: 1,
    name: 'Bayi Rusa',
    shortName: 'Rusa',
    footstepAnimal: 'rusa',
    defaultFacing: 'right',
    standardSrc: LEVEL_1_ASSETS.rusaStandar,
    dizzySrc: LEVEL_1_ASSETS.rusaPusing,
    happySrc: LEVEL_1_ASSETS.rusaBahagia,
    collectibleSrc: LEVEL_1_ASSETS.buahApel,
    collectibleName: 'Apel Segar',
    obstacleSrc: LEVEL_1_ASSETS.semakBerduri,
    obstacleName: 'Semak Berduri',
    finishSrc: LEVEL_1_ASSETS.pohonCemara,
    finishName: 'Hutan Cemara',
    cardBgClass: 'bg-emerald-50 hover:bg-emerald-100/90',
    cardBorderClass: 'border-emerald-400',
    badgeClass: 'bg-emerald-600 text-white',
    boardOuterClass: 'border-emerald-600 bg-emerald-200/90',
    boardGridClass: 'border-emerald-500/80 bg-emerald-50',
    cellAltClass: 'bg-emerald-100/80',
    cellBaseClass: 'bg-lime-50/95',
    startCellClass: 'bg-amber-100/90',
  },
  {
    id: 'kelinci',
    levelOrigin: 2,
    name: 'Kelinci Putih',
    shortName: 'Kelinci',
    footstepAnimal: 'kelinci',
    defaultFacing: 'right',
    standardSrc: LEVEL_2_ASSETS.kelinciStandar,
    dizzySrc: LEVEL_2_ASSETS.kelinciPusing,
    happySrc: LEVEL_2_ASSETS.kelinciBahagia,
    collectibleSrc: LEVEL_2_ASSETS.wortel,
    collectibleName: 'Wortel Manis',
    obstacleSrc: LEVEL_2_ASSETS.pagar,
    obstacleName: 'Pagar Kayu',
    finishSrc: LEVEL_2_ASSETS.kandangKelinci,
    finishName: 'Kandang Kelinci',
    cardBgClass: 'bg-orange-50 hover:bg-orange-100/90',
    cardBorderClass: 'border-orange-400',
    badgeClass: 'bg-orange-500 text-white',
    boardOuterClass: 'border-orange-500 bg-orange-200/90',
    boardGridClass: 'border-orange-400/80 bg-orange-50',
    cellAltClass: 'bg-orange-100/75',
    cellBaseClass: 'bg-amber-50/95',
    startCellClass: 'bg-lime-100/90',
  },
  {
    id: 'kucing',
    levelOrigin: 3,
    name: 'Kucing Oranye',
    shortName: 'Kucing',
    footstepAnimal: 'kucing',
    defaultFacing: 'right',
    standardSrc: LEVEL_3_ASSETS.kucingStandar,
    dizzySrc: LEVEL_3_ASSETS.kucingPusing,
    happySrc: LEVEL_3_ASSETS.kucingBahagia,
    collectibleSrc: LEVEL_3_ASSETS.ikan,
    collectibleName: 'Ikan Segar',
    obstacleSrc: LEVEL_3_ASSETS.genanganAir,
    obstacleName: 'Genangan Air',
    finishSrc: LEVEL_3_ASSETS.kandangKucing,
    finishName: 'Kandang Kucing',
    cardBgClass: 'bg-amber-50 hover:bg-amber-100/90',
    cardBorderClass: 'border-amber-400',
    badgeClass: 'bg-amber-600 text-white',
    boardOuterClass: 'border-amber-500 bg-amber-200/90',
    boardGridClass: 'border-amber-400/80 bg-amber-50',
    cellAltClass: 'bg-amber-100/75',
    cellBaseClass: 'bg-yellow-50/95',
    startCellClass: 'bg-sky-100/90',
  },
  {
    id: 'kambing',
    levelOrigin: 4,
    name: 'Bayi Kambing',
    shortName: 'Kambing',
    footstepAnimal: 'kambing',
    defaultFacing: 'right',
    standardSrc: LEVEL_4_ASSETS.kambingStandar,
    dizzySrc: LEVEL_4_ASSETS.kambingPusing,
    happySrc: LEVEL_4_ASSETS.kambingSenang,
    collectibleSrc: LEVEL_4_ASSETS.rumputSegar,
    collectibleName: 'Rumput Segar',
    obstacleSrc: LEVEL_4_ASSETS.tumpukanKayu,
    obstacleName: 'Tumpukan Kayu',
    finishSrc: LEVEL_4_ASSETS.kandangKambing,
    finishName: 'Kandang Kambing',
    cardBgClass: 'bg-lime-50 hover:bg-lime-100/90',
    cardBorderClass: 'border-lime-500',
    badgeClass: 'bg-lime-600 text-white',
    boardOuterClass: 'border-lime-600 bg-lime-200/90',
    boardGridClass: 'border-lime-500/80 bg-lime-50',
    cellAltClass: 'bg-lime-100/80',
    cellBaseClass: 'bg-emerald-50/95',
    startCellClass: 'bg-amber-100/90',
  },
  {
    id: 'gajah',
    levelOrigin: 5,
    name: 'Bayi Gajah',
    shortName: 'Gajah',
    footstepAnimal: 'gajah',
    defaultFacing: 'right',
    standardSrc: LEVEL_5_ASSETS.gajahStandar,
    dizzySrc: LEVEL_5_ASSETS.gajahPusing,
    happySrc: LEVEL_5_ASSETS.gajahSenang,
    collectibleSrc: LEVEL_5_ASSETS.buahPepaya,
    collectibleName: 'Buah Pepaya',
    obstacleSrc: LEVEL_5_ASSETS.lebahMarah,
    obstacleName: 'Kawanan Lebah',
    finishSrc: LEVEL_5_ASSETS.gajahKhawatir,
    finishName: 'Induk Gajah',
    cardBgClass: 'bg-sky-50 hover:bg-sky-100/90',
    cardBorderClass: 'border-sky-400',
    badgeClass: 'bg-sky-600 text-white',
    boardOuterClass: 'border-sky-600 bg-sky-200/90',
    boardGridClass: 'border-sky-500/80 bg-sky-50',
    cellAltClass: 'bg-sky-100/75',
    cellBaseClass: 'bg-emerald-50/95',
    startCellClass: 'bg-amber-100/90',
  },
  {
    id: 'jerapah',
    levelOrigin: 6,
    name: 'Bayi Jerapah',
    shortName: 'Jerapah',
    footstepAnimal: 'jerapah',
    defaultFacing: 'right',
    standardSrc: LEVEL_6_ASSETS.jerapahStandar,
    dizzySrc: LEVEL_6_ASSETS.jerapahPusing,
    happySrc: LEVEL_6_ASSETS.jerapahSenang,
    collectibleSrc: LEVEL_6_ASSETS.daunAkasia,
    collectibleName: 'Daun Akasia',
    obstacleSrc: LEVEL_6_ASSETS.kaktusTajam,
    obstacleName: 'Kaktus Tajam',
    finishSrc: LEVEL_6_ASSETS.telagaAir,
    finishName: 'Telaga Air',
    cardBgClass: 'bg-yellow-50 hover:bg-yellow-100/90',
    cardBorderClass: 'border-yellow-500',
    badgeClass: 'bg-yellow-600 text-white',
    boardOuterClass: 'border-amber-500 bg-amber-200/90',
    boardGridClass: 'border-amber-400/80 bg-amber-50',
    cellAltClass: 'bg-amber-100/80',
    cellBaseClass: 'bg-yellow-50/95',
    startCellClass: 'bg-orange-100/90',
  },
  {
    id: 'beruang',
    levelOrigin: 7,
    name: 'Bayi Beruang',
    shortName: 'Beruang',
    footstepAnimal: 'beruang',
    defaultFacing: 'right',
    standardSrc: LEVEL_7_ASSETS.beruangStandar,
    dizzySrc: LEVEL_7_ASSETS.beruangPusing,
    happySrc: LEVEL_7_ASSETS.beruangSenang,
    collectibleSrc: LEVEL_7_ASSETS.maduLebah,
    collectibleName: 'Sarang Madu',
    obstacleSrc: LEVEL_7_ASSETS.pagarListrik,
    obstacleName: 'Pagar Listrik',
    finishSrc: LEVEL_7_ASSETS.guaBeruang,
    finishName: 'Goa Beruang',
    cardBgClass: 'bg-rose-50 hover:bg-rose-100/90',
    cardBorderClass: 'border-rose-400',
    badgeClass: 'bg-rose-600 text-white',
    boardOuterClass: 'border-amber-600 bg-amber-200/90',
    boardGridClass: 'border-amber-500/80 bg-amber-50',
    cellAltClass: 'bg-orange-100/75',
    cellBaseClass: 'bg-amber-50/95',
    startCellClass: 'bg-yellow-100/90',
  },
  {
    id: 'panda',
    levelOrigin: 8,
    name: 'Bayi Panda',
    shortName: 'Panda',
    footstepAnimal: 'panda',
    defaultFacing: 'right',
    standardSrc: LEVEL_8_ASSETS.pandaStandar,
    dizzySrc: LEVEL_8_ASSETS.pandaPusing,
    happySrc: LEVEL_8_ASSETS.pandaSenang,
    collectibleSrc: LEVEL_8_ASSETS.batangBambu,
    collectibleName: 'Batang Bambu',
    obstacleSrc: LEVEL_8_ASSETS.batuBesar,
    obstacleName: 'Batu Besar',
    finishSrc: LEVEL_8_ASSETS.gazeboBambu,
    finishName: 'Kandang Panda',
    cardBgClass: 'bg-teal-50 hover:bg-teal-100/90',
    cardBorderClass: 'border-teal-400',
    badgeClass: 'bg-teal-600 text-white',
    boardOuterClass: 'border-emerald-600 bg-emerald-200/90',
    boardGridClass: 'border-emerald-500/80 bg-emerald-50',
    cellAltClass: 'bg-emerald-100/80',
    cellBaseClass: 'bg-lime-50/95',
    startCellClass: 'bg-teal-100/90',
  },
  {
    id: 'kuda_nil',
    levelOrigin: 9,
    name: 'Bayi Kuda Nil',
    shortName: 'Kuda Nil',
    footstepAnimal: 'kuda_nil',
    defaultFacing: 'right',
    standardSrc: LEVEL_9_ASSETS.nilStandar,
    dizzySrc: LEVEL_9_ASSETS.nilPusing,
    happySrc: LEVEL_9_ASSETS.nilSenang,
    collectibleSrc: LEVEL_9_ASSETS.buahSemangka,
    collectibleName: 'Buah Semangka',
    obstacleSrc: LEVEL_9_ASSETS.buayaSeram,
    obstacleName: 'Buaya Lumpur',
    finishSrc: LEVEL_9_ASSETS.kolamAir,
    finishName: 'Kolam Air',
    cardBgClass: 'bg-violet-50 hover:bg-violet-100/90',
    cardBorderClass: 'border-violet-400',
    badgeClass: 'bg-violet-600 text-white',
    boardOuterClass: 'border-sky-600 bg-sky-200/90',
    boardGridClass: 'border-sky-500/80 bg-sky-50',
    cellAltClass: 'bg-teal-100/75',
    cellBaseClass: 'bg-sky-50/95',
    startCellClass: 'bg-violet-100/90',
  },
];

export function getGroupAnimalTheme(id: GroupAnimalId): GroupAnimalTheme {
  return (
    GROUP_ANIMAL_THEMES.find((item) => item.id === id) ?? GROUP_ANIMAL_THEMES[0]
  );
}

export interface GroupIdentityConfig {
  id: number; // 1..6
  defaultName: string;
  colorName: string;
  badgeBgClass: string;
  badgeTextClass: string;
  cardBgClass: string;
  cardBorderClass: string;
  buttonBgClass: string;
  ringClass: string;
  dotColorClass: string;
  mascotSrc: string;
}

export const GROUP_IDENTITY_PRESETS: GroupIdentityConfig[] = [
  {
    id: 1,
    defaultName: 'Kelompok 1',
    colorName: 'Merah Ceria',
    badgeBgClass: 'bg-rose-500',
    badgeTextClass: 'text-white',
    cardBgClass: 'bg-rose-50/95',
    cardBorderClass: 'border-rose-400',
    buttonBgClass: 'bg-rose-500 hover:bg-rose-400 text-white shadow-[0_4px_0_#be123c]',
    ringClass: 'ring-rose-300',
    dotColorClass: 'bg-rose-500',
    mascotSrc: LEVEL_1_ASSETS.rusaStandar,
  },
  {
    id: 2,
    defaultName: 'Kelompok 2',
    colorName: 'Biru Langit',
    badgeBgClass: 'bg-sky-500',
    badgeTextClass: 'text-white',
    cardBgClass: 'bg-sky-50/95',
    cardBorderClass: 'border-sky-400',
    buttonBgClass: 'bg-sky-500 hover:bg-sky-400 text-white shadow-[0_4px_0_#0369a1]',
    ringClass: 'ring-sky-300',
    dotColorClass: 'bg-sky-500',
    mascotSrc: LEVEL_5_ASSETS.gajahStandar,
  },
  {
    id: 3,
    defaultName: 'Kelompok 3',
    colorName: 'Hijau Daun',
    badgeBgClass: 'bg-emerald-500',
    badgeTextClass: 'text-white',
    cardBgClass: 'bg-emerald-50/95',
    cardBorderClass: 'border-emerald-400',
    buttonBgClass: 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_4px_0_#047857]',
    ringClass: 'ring-emerald-300',
    dotColorClass: 'bg-emerald-500',
    mascotSrc: LEVEL_8_ASSETS.pandaStandar,
  },
  {
    id: 4,
    defaultName: 'Kelompok 4',
    colorName: 'Kuning Mentari',
    badgeBgClass: 'bg-amber-400',
    badgeTextClass: 'text-amber-950',
    cardBgClass: 'bg-amber-50/95',
    cardBorderClass: 'border-amber-400',
    buttonBgClass: 'bg-amber-400 hover:bg-amber-300 text-amber-950 shadow-[0_4px_0_#d97706]',
    ringClass: 'ring-amber-300',
    dotColorClass: 'bg-amber-500',
    mascotSrc: LEVEL_6_ASSETS.jerapahStandar,
  },
  {
    id: 5,
    defaultName: 'Kelompok 5',
    colorName: 'Ungu Anggrek',
    badgeBgClass: 'bg-violet-500',
    badgeTextClass: 'text-white',
    cardBgClass: 'bg-violet-50/95',
    cardBorderClass: 'border-violet-400',
    buttonBgClass: 'bg-violet-500 hover:bg-violet-400 text-white shadow-[0_4px_0_#6d28d9]',
    ringClass: 'ring-violet-300',
    dotColorClass: 'bg-violet-500',
    mascotSrc: LEVEL_9_ASSETS.nilStandar,
  },
  {
    id: 6,
    defaultName: 'Kelompok 6',
    colorName: 'Oranye Jeruk',
    badgeBgClass: 'bg-orange-500',
    badgeTextClass: 'text-white',
    cardBgClass: 'bg-orange-50/95',
    cardBorderClass: 'border-orange-400',
    buttonBgClass: 'bg-orange-500 hover:bg-orange-400 text-white shadow-[0_4px_0_#c2410c]',
    ringClass: 'ring-orange-300',
    dotColorClass: 'bg-orange-500',
    mascotSrc: LEVEL_7_ASSETS.beruangStandar,
  },
];

export interface FairMazeMapSpec {
  mapIndex: number; // 1..5
  label: string;
  board: GeneratedBoard;
  optimalSteps: number;
}

/**
 * Computes the exact minimum number of orthogonal moves needed to:
 * 1) Start at `board.start`
 * 2) Collect all items in `board.apples` without stepping on `board.bushes`
 *    or entering `board.finish` before all items are collected
 * 3) Step onto `board.finish` once all items are collected.
 */
export function calculateOptimalBoardSteps(board: GeneratedBoard): number {
  const { gridSize, start, finish, apples, bushes } = board;
  const bushSet = new Set(bushes.map(coordKey));
  const finishKey = coordKey(finish);
  const appleIndexByKey = new Map<string, number>();
  apples.forEach((coord, idx) => {
    appleIndexByKey.set(coordKey(coord), idx);
  });

  const fullMask = (1 << apples.length) - 1;
  const startKey = coordKey(start);
  const initialMask = appleIndexByKey.has(startKey)
    ? 1 << appleIndexByKey.get(startKey)!
    : 0;

  const queue: Array<{ row: number; col: number; mask: number; dist: number }> = [
    { row: start.row, col: start.col, mask: initialMask, dist: 0 },
  ];
  const visited = new Set<string>([`${start.row},${start.col},${initialMask}`]);
  const dirs = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (
      curr.mask === fullMask &&
      curr.row === finish.row &&
      curr.col === finish.col
    ) {
      return Math.max(1, curr.dist);
    }

    for (const d of dirs) {
      const nr = curr.row + d.dr;
      const nc = curr.col + d.dc;
      if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) continue;

      const cellKey = `${nr}-${nc}`;
      if (bushSet.has(cellKey)) continue;

      // Cannot step onto finish tile before collecting all apples
      if (cellKey === finishKey && curr.mask !== fullMask) continue;

      let nextMask = curr.mask;
      const appleIdx = appleIndexByKey.get(cellKey);
      if (appleIdx !== undefined) {
        nextMask |= 1 << appleIdx;
      }

      const stateKey = `${nr},${nc},${nextMask}`;
      if (visited.has(stateKey)) continue;
      visited.add(stateKey);

      queue.push({
        row: nr,
        col: nc,
        mask: nextMask,
        dist: curr.dist + 1,
      });
    }
  }

  // Fallback estimate if unreachable
  return apples.length * 2 + 2;
}

/**
 * Pre-designed 5 distinct, 100% fair and balanced 4x4 maze patterns
 * (each has 3 collectibles and 3 obstacles on a 4x4 grid).
 * Every group plays the exact same Peta 1..5 for Siswa 1..5.
 */
const PRESET_4X4_LAYOUTS: Array<{
  label: string;
  start: GridCoord;
  finish: GridCoord;
  apples: GridCoord[];
  bushes: GridCoord[];
}> = [
  {
    label: 'Peta 1 · Jalur Taman Utara',
    start: { row: 0, col: 0 },
    finish: { row: 3, col: 3 },
    apples: [
      { row: 0, col: 2 },
      { row: 2, col: 0 },
      { row: 2, col: 2 },
    ],
    bushes: [
      { row: 0, col: 3 },
      { row: 1, col: 1 },
      { row: 3, col: 1 },
    ],
  },
  {
    label: 'Peta 2 · Lengkung Lembah Hijau',
    start: { row: 3, col: 0 },
    finish: { row: 0, col: 3 },
    apples: [
      { row: 1, col: 0 },
      { row: 1, col: 2 },
      { row: 3, col: 2 },
    ],
    bushes: [
      { row: 0, col: 1 },
      { row: 2, col: 1 },
      { row: 3, col: 3 },
    ],
  },
  {
    label: 'Peta 3 · Persimpangan Matahari',
    start: { row: 0, col: 3 },
    finish: { row: 3, col: 0 },
    apples: [
      { row: 0, col: 1 },
      { row: 2, col: 3 },
      { row: 2, col: 1 },
    ],
    bushes: [
      { row: 0, col: 0 },
      { row: 1, col: 2 },
      { row: 3, col: 2 },
    ],
  },
  {
    label: 'Peta 4 · Jejak Danau Kembar',
    start: { row: 3, col: 3 },
    finish: { row: 0, col: 0 },
    apples: [
      { row: 3, col: 1 },
      { row: 1, col: 3 },
      { row: 1, col: 1 },
    ],
    bushes: [
      { row: 3, col: 0 },
      { row: 2, col: 2 },
      { row: 0, col: 2 },
    ],
  },
  {
    label: 'Peta 5 · Gerbang Bintang Utama',
    start: { row: 1, col: 0 },
    finish: { row: 2, col: 3 },
    apples: [
      { row: 0, col: 1 },
      { row: 2, col: 1 },
      { row: 3, col: 2 },
    ],
    bushes: [
      { row: 0, col: 3 },
      { row: 1, col: 2 },
      { row: 3, col: 0 },
    ],
  },
];

export function generateFairFiveMaps4x4(): FairMazeMapSpec[] {
  return PRESET_4X4_LAYOUTS.map((spec, idx) => {
    const signature = createBoardSignature(
      spec.start,
      spec.finish,
      spec.apples,
      spec.bushes
    );
    const board: GeneratedBoard = {
      gridSize: 4,
      start: spec.start,
      finish: spec.finish,
      apples: spec.apples,
      bushes: spec.bushes,
      signature: `GROUP4X4-${idx + 1}-${signature}`,
    };
    return {
      mapIndex: idx + 1,
      label: spec.label,
      board,
      optimalSteps: calculateOptimalBoardSteps(board),
    };
  });
}

export interface TieBreakerStageSpec {
  stageNumber: 1 | 2;
  stageKey: 'bonus2_healthy_food' | 'bonus1_clean_park';
  title: string;
  subtitle: string;
  board: GeneratedBoard;
  optimalSteps: number;
  playerStandardSrc: string;
  playerDizzySrc: string;
  playerHappySrc: string;
  playerAlt: string;
  finishSrc: string;
  finishName: string;
  obstacleSrc: string;
  obstacleName: string;
  collectibleByKey: Record<
    string,
    {
      label: string;
      src: string;
      fallbackLabel: string;
      fallbackClassName: string;
    }
  >;
}

/**
 * Generates an identical, fair 2-stage Bonus Tie-Breaker suite shared across all tied groups:
 * Stage 1: Level Bonus 2 (Istirahat & Makan Sehat - 5 makanan bergizi -> Pintu Utama)
 * Stage 2: Level Bonus 1 (Misi Kebersihan - 5 sampah taman -> Tempat Sampah)
 */
export function generateFairTieBreakerStages(): [
  TieBreakerStageSpec,
  TieBreakerStageSpec,
] {
  // Stage 1: Bonus 2 (Istirahat & Makan Sehat) - 5x5 fair board
  const board1 = generateSolvableBoard({
    gridSize: 5,
    appleCount: 5,
    bushCount: 5,
  });
  const foodMap: Record<
    string,
    {
      label: string;
      src: string;
      fallbackLabel: string;
      fallbackClassName: string;
    }
  > = {};
  board1.apples.forEach((coord, idx) => {
    const fType: HealthyFoodType =
      HEALTHY_FOOD_ORDER[idx % HEALTHY_FOOD_ORDER.length];
    const meta = HEALTHY_FOOD_META[fType];
    foodMap[coordKey(coord)] = {
      label: meta.label,
      src: meta.src,
      fallbackLabel: meta.fallbackLabel,
      fallbackClassName: meta.fallbackClassName,
    };
  });

  const stage1: TieBreakerStageSpec = {
    stageNumber: 1,
    stageKey: 'bonus2_healthy_food',
    title: 'Tahap 1/2 · Misi Makan Sehat',
    subtitle: 'Kumpulkan 5 Makanan Bergizi & Hindari Jajanan Kotor → Pintu Utama',
    board: board1,
    optimalSteps: calculateOptimalBoardSteps(board1),
    playerStandardSrc: LEVEL_BONUS2_ASSETS.muridLapar,
    playerDizzySrc: LEVEL_BONUS2_ASSETS.muridSakit,
    playerHappySrc: LEVEL_BONUS2_ASSETS.muridKenyang,
    playerAlt: 'Perwakilan Kelompok - Misi Makan Sehat',
    finishSrc: LEVEL_BONUS2_ASSETS.pintuUtama,
    finishName: 'Pintu Utama',
    obstacleSrc: LEVEL_BONUS2_ASSETS.jajananLalat,
    obstacleName: 'Jajanan Lalat',
    collectibleByKey: foodMap,
  };

  // Stage 2: Bonus 1 (Pahlawan Kebersihan) - 5x5 fair board
  const board2 = generateSolvableBoard(
    {
      gridSize: 5,
      appleCount: 5,
      bushCount: 5,
    },
    board1.signature
  );
  const trashOrder: TrashType[] = [
    'daun_kering',
    'botol_bekas',
    'kulit_pisang',
    'daun_kering',
    'botol_bekas',
  ];
  const trashMap: Record<
    string,
    {
      label: string;
      src: string;
      fallbackLabel: string;
      fallbackClassName: string;
    }
  > = {};
  board2.apples.forEach((coord, idx) => {
    const tType = trashOrder[idx % trashOrder.length];
    const meta = TRASH_ITEM_META[tType];
    trashMap[coordKey(coord)] = {
      label: meta.label,
      src: meta.src,
      fallbackLabel: meta.fallbackLabel,
      fallbackClassName: meta.fallbackClassName,
    };
  });

  const stage2: TieBreakerStageSpec = {
    stageNumber: 2,
    stageKey: 'bonus1_clean_park',
    title: 'Tahap 2/2 · Misi Kebersihan Taman',
    subtitle: 'Kumpulkan 5 Sampah & Hindari Lubang Selokan → Tempat Sampah',
    board: board2,
    optimalSteps: calculateOptimalBoardSteps(board2),
    playerStandardSrc: LEVEL_BONUS_ASSETS.muridMenyapu,
    playerDizzySrc: LEVEL_BONUS_ASSETS.muridJatuh,
    playerHappySrc: LEVEL_BONUS_ASSETS.muridMenyapu,
    playerAlt: 'Perwakilan Kelompok - Misi Kebersihan',
    finishSrc: LEVEL_BONUS_ASSETS.tempatSampah,
    finishName: 'Tempat Sampah',
    obstacleSrc: LEVEL_BONUS_ASSETS.lubangSelokan,
    obstacleName: 'Lubang Selokan',
    collectibleByKey: trashMap,
  };

  return [stage1, stage2];
}

export interface StudentTurnResult {
  studentNumber: number; // 1..5
  mapIndex: number; // 1..5
  animalId: GroupAnimalId;
  completed: boolean;
  stepsTaken: number;
  optimalSteps: number;
  efficiencyPercent: number;
  completionPoints: number; // +20 when completed
  efficiencyBonus: number; // 0..10
  obstacleHits: number;
  penaltyPoints: number; // obstacleHits * 2
  remainingSeconds: number; // 0..60
  totalTurnPoints: number; // max(0, completionPoints + efficiencyBonus - penaltyPoints)
}

export function calculateStudentTurnScore(params: {
  studentNumber: number;
  mapIndex: number;
  animalId: GroupAnimalId;
  completed: boolean;
  stepsTaken: number;
  optimalSteps: number;
  obstacleHits: number;
  remainingMs: number;
}): StudentTurnResult {
  const {
    studentNumber,
    mapIndex,
    animalId,
    completed,
    stepsTaken,
    optimalSteps,
    obstacleHits,
    remainingMs,
  } = params;

  const safeOptimal = Math.max(1, optimalSteps);
  const safeSteps = Math.max(safeOptimal, stepsTaken);
  const extraSteps = Math.max(0, stepsTaken - safeOptimal);

  const completionPoints = completed ? 20 : 0;
  // Efficiency bonus: max +10 points when stepsTaken <= optimalSteps; decreases gently by 1 pt per extra step
  const efficiencyBonus = completed
    ? Math.max(0, 10 - extraSteps)
    : 0;
  const efficiencyPercent = completed
    ? Math.min(100, Math.max(20, Math.round((safeOptimal / safeSteps) * 100)))
    : 0;

  const penaltyPoints = obstacleHits * 2;
  const remainingSeconds = completed
    ? Math.max(0, Math.ceil(remainingMs / 1000))
    : 0;

  const totalTurnPoints = Math.max(
    0,
    completionPoints + efficiencyBonus - penaltyPoints
  );

  return {
    studentNumber,
    mapIndex,
    animalId,
    completed,
    stepsTaken,
    optimalSteps: safeOptimal,
    efficiencyPercent,
    completionPoints,
    efficiencyBonus,
    obstacleHits,
    penaltyPoints,
    remainingSeconds,
    totalTurnPoints,
  };
}

export interface TieBreakerResult {
  completedStages: number;
  totalPoints: number;
  efficiencyBonus: number;
  obstacleHits: number;
  penaltyPoints: number;
  remainingSeconds: number;
  remainingMsExact: number;
}

export interface GroupTeamState {
  id: number;
  name: string;
  identity: GroupIdentityConfig;
  turns: StudentTurnResult[];
  tieBreaker?: TieBreakerResult;
}

export interface GroupAggregatedStats {
  groupId: number;
  name: string;
  identity: GroupIdentityConfig;
  totalPoints: number;
  averageEfficiencyPercent: number;
  totalEfficiencyBonus: number;
  totalObstacleHits: number;
  totalPenaltyPoints: number;
  totalRemainingSeconds: number;
  turns: StudentTurnResult[];
  tieBreaker?: TieBreakerResult;
}

export function aggregateGroupStats(group: GroupTeamState): GroupAggregatedStats {
  const totalPoints = group.turns.reduce(
    (sum, t) => sum + t.totalTurnPoints,
    0
  );
  const totalEfficiencyBonus = group.turns.reduce(
    (sum, t) => sum + t.efficiencyBonus,
    0
  );
  const averageEfficiencyPercent =
    group.turns.length > 0
      ? Math.round(
          group.turns.reduce((sum, t) => sum + t.efficiencyPercent, 0) /
            group.turns.length
        )
      : 0;
  const totalObstacleHits = group.turns.reduce(
    (sum, t) => sum + t.obstacleHits,
    0
  );
  const totalPenaltyPoints = group.turns.reduce(
    (sum, t) => sum + t.penaltyPoints,
    0
  );
  const totalRemainingSeconds = group.turns.reduce(
    (sum, t) => sum + t.remainingSeconds,
    0
  );

  return {
    groupId: group.id,
    name: group.name,
    identity: group.identity,
    totalPoints,
    averageEfficiencyPercent,
    totalEfficiencyBonus,
    totalObstacleHits,
    totalPenaltyPoints,
    totalRemainingSeconds,
    turns: group.turns,
    tieBreaker: group.tieBreaker,
  };
}

/**
 * Detects groups that share the exact same Total Points AND Total Remaining Seconds
 * so they can compete in the Tie-Breaker Bonus Relay.
 */
export function findTiedGroupIds(groups: GroupTeamState[]): number[] {
  const stats = groups.map(aggregateGroupStats);
  const bucketMap = new Map<string, number[]>();

  stats.forEach((s) => {
    const key = `${s.totalPoints}|${s.totalRemainingSeconds}`;
    const list = bucketMap.get(key) ?? [];
    list.push(s.groupId);
    bucketMap.set(key, list);
  });

  const tiedIds: number[] = [];
  bucketMap.forEach((ids) => {
    if (ids.length > 1) {
      tiedIds.push(...ids);
    }
  });

  return tiedIds;
}

export function rankGroupsWithTieBreaker(
  groups: GroupTeamState[]
): GroupAggregatedStats[] {
  const stats = groups.map(aggregateGroupStats);
  return [...stats].sort((a, b) => {
    // 1. Primary: Total Points descending
    if (b.totalPoints !== a.totalPoints) {
      return b.totalPoints - a.totalPoints;
    }
    // 2. Secondary: Total Remaining Seconds descending (fastest total time)
    if (b.totalRemainingSeconds !== a.totalRemainingSeconds) {
      return b.totalRemainingSeconds - a.totalRemainingSeconds;
    }
    // 3. Tertiary: Tie-Breaker Bonus Relay results if played
    if (a.tieBreaker && b.tieBreaker) {
      if (b.tieBreaker.totalPoints !== a.tieBreaker.totalPoints) {
        return b.tieBreaker.totalPoints - a.tieBreaker.totalPoints;
      }
      if (b.tieBreaker.remainingSeconds !== a.tieBreaker.remainingSeconds) {
        return b.tieBreaker.remainingSeconds - a.tieBreaker.remainingSeconds;
      }
      if (b.tieBreaker.remainingMsExact !== a.tieBreaker.remainingMsExact) {
        return b.tieBreaker.remainingMsExact - a.tieBreaker.remainingMsExact;
      }
    }
    // 4. Average Step Efficiency descending
    if (b.averageEfficiencyPercent !== a.averageEfficiencyPercent) {
      return b.averageEfficiencyPercent - a.averageEfficiencyPercent;
    }
    // 5. Fewer obstacle hits
    return a.totalObstacleHits - b.totalObstacleHits;
  });
}

export const APPRECIATION_TITLES: Record<
  number,
  { badge: string; title: string; subtitle: string }
> = {
  1: {
    badge: 'JUARA 1 · PIALA UTAMA',
    title: 'Pahlawan Utama Taman Satwa',
    subtitle: 'Hebat! Kompak, cepat, dan sangat cermat melangkah!',
  },
  2: {
    badge: 'JUARA 2 · BINTANG EMAS',
    title: 'Sahabat Satwa Tercepat & Tangguh',
    subtitle: 'Kerja sama tim yang luar biasa dan penuh semangat!',
  },
  3: {
    badge: 'JUARA 3 · BINTANG PERAK',
    title: 'Penjelajah Cerdas & Pemberani',
    subtitle: 'Langkahnya rapi dan selalu siap menolong satwa kecil!',
  },
  4: {
    badge: 'PENGHARGAAN CERIA',
    title: 'Tim Kompak & Pantang Menyerah',
    subtitle: 'Selalu tersenyum dan saling menyemangati teman!',
  },
  5: {
    badge: 'PENGHARGAAN CERIA',
    title: 'Sobat Satwa Penuh Kasih',
    subtitle: 'Sangat sayang dan peduli pada semua satwa di taman!',
  },
  6: {
    badge: 'PENGHARGAAN CERIA',
    title: 'Bintang Persahabatan Hexago Park',
    subtitle: 'Bermain sportif, riang gembira, dan hebat semua!',
  },
};
