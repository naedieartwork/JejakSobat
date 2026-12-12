import { MazeLevelConfig } from './level1Data';

export const LEVEL_9_CONFIG: MazeLevelConfig = {
  gridSize: 6, // Kolam & Sungai Kuda Nil 6x6 — misi terakhir yang seru namun tetap ramah anak PAUD/TK
  appleCount: 5, // 5 potongan buah semangka segar
  bushCount: 8, // 8 rintangan buaya yang bersembunyi di lumpur
};

export const LEVEL_9_ASSETS = {
  nilStandar: '/assets/aistudio/nil-standar_da96a965.png',
  nilPusing: '/assets/aistudio/nil-pusing_a2505a48.png',
  nilSenang: '/assets/aistudio/nil-senang_6cf38b7a.png',
  buahSemangka: '/assets/aistudio/buah-semangka_b1e40d69.png',
  buayaSeram: '/assets/aistudio/buaya-seram_c37f31f3.png',
  kolamAir: '/assets/aistudio/kolam-air_1668799f.png',
  misiAudio: '/assets/aistudio/misi-level-9_324b097d.mp3',
  guruSemangat: '/assets/characters/guru-semangat.png',
  zookeeperSemangat: '/assets/characters/zookeeper-semangat.png',
} as const;
