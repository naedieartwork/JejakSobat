import { MazeLevelConfig } from './level1Data';

export const LEVEL_5_CONFIG: MazeLevelConfig = {
  gridSize: 5,
  appleCount: 5, // 5 buah pepaya segar
  bushCount: 6, // 6 rintangan kawanan lebah marah
};

export const LEVEL_5_ASSETS = {
  gajahStandar: '/assets/animals/gajah-standar.png',
  gajahPusing: '/assets/animals/gajah-pusing.png',
  gajahSenang: '/assets/animals/gajah-senang.png',
  gajahKhawatir: '/assets/animals/gajah-khawatir.png',
  lebahMarah: '/assets/objects/lebah-marah.png',
  buahPepaya: '/assets/objects/buah-pepaya.png',
  guruSemangat: '/assets/characters/guru-semangat.png',
  zookeeperSemangat: '/assets/characters/zookeeper-semangat.png',
} as const;
