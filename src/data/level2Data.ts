import { MazeLevelConfig } from './level1Data';

export const LEVEL_2_CONFIG: MazeLevelConfig = {
  gridSize: 4,
  appleCount: 4, // 4 buah wortel
  bushCount: 4, // 4 rintangan pagar
};

export const LEVEL_2_ASSETS = {
  kelinciStandar: '/assets/animals/kelinci-standar.png',
  kelinciPusing: '/assets/animals/kelinci-pusing.png',
  kelinciBahagia: '/assets/animals/kelinci-bahagia.png',
  pagar: '/assets/objects/pagar.png',
  wortel: '/assets/objects/wortel.png',
  kandangKelinci: '/assets/objects/kandang-kelinci.png',
  guruSemangat: '/assets/characters/guru-semangat.png',
  zookeeperSemangat: '/assets/characters/zookeeper-semangat.png',
} as const;
