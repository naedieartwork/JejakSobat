import { MazeLevelConfig } from './level1Data';

export const LEVEL_4_CONFIG: MazeLevelConfig = {
  gridSize: 5,
  appleCount: 5, // 5 rumput segar berbunga
  bushCount: 6, // 6 rintangan tumpukan batang kayu berjamur
};

export const LEVEL_4_ASSETS = {
  kambingStandar: '/assets/animals/kambing-standar.png',
  kambingPusing: '/assets/animals/kambing-pusing.png',
  kambingSenang: '/assets/animals/kambing-senang.png',
  tumpukanKayu: '/assets/objects/tumpukan-batang-kayu.png',
  rumputSegar: '/assets/objects/rumput-segar.png',
  kandangKambing: '/assets/objects/kandang-kambing.png',
  guruSemangat: '/assets/characters/guru-semangat.png',
  zookeeperSemangat: '/assets/characters/zookeeper-semangat.png',
} as const;
