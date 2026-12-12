import { MazeLevelConfig } from './level1Data';

export const LEVEL_3_CONFIG: MazeLevelConfig = {
  gridSize: 5,
  appleCount: 5, // 5 ikan segar
  bushCount: 6, // 6 rintangan genangan air berlumpur
};

export const LEVEL_3_ASSETS = {
  kucingStandar: '/assets/animals/kucing-standar.png',
  kucingPusing: '/assets/animals/kucing-pusing.png',
  kucingBahagia: '/assets/animals/kucing-bahagia.png',
  genanganAir: '/assets/objects/genangan-air.png',
  ikan: '/assets/objects/ikan.png',
  kandangKucing: '/assets/objects/kandang-kucing.png',
  guruSemangat: '/assets/characters/guru-semangat.png',
  zookeeperSemangat: '/assets/characters/zookeeper-semangat.png',
} as const;
