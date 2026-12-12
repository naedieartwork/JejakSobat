import { MazeLevelConfig } from './level1Data';

export const LEVEL_6_CONFIG: MazeLevelConfig = {
  gridSize: 6, // Padang Sabana 6x6 — sedikit lebih menantang dari Level 1–5 namun tetap ramah anak usia 4–6 tahun
  appleCount: 5, // 5 ranting daun akasia segar
  bushCount: 8, // 8 rintangan kaktus berduri tajam
};

export const LEVEL_6_ASSETS = {
  jerapahStandar: '/assets/aistudio/bayi-jerapah-standar_d6d647cb.png',
  jerapahPusing: '/assets/aistudio/jerapah-pusing_ab524982.png',
  jerapahSenang: '/assets/aistudio/jerapah-senang_8535bf45.png',
  daunAkasia: '/assets/aistudio/daun-akasia_ee63cd0c.png',
  kaktusTajam: '/assets/aistudio/kaktus-tajam_187ff075.png',
  telagaAir: '/assets/aistudio/telaga-air_1d391898.png',
  guruSemangat: '/assets/characters/guru-semangat.png',
  zookeeperSemangat: '/assets/characters/zookeeper-semangat.png',
} as const;
