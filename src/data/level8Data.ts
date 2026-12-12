import { MazeLevelConfig } from './level1Data';

export const LEVEL_8_CONFIG: MazeLevelConfig = {
  gridSize: 6, // Hutan Bambu & Kandang Panda 6x6 — menantang namun tetap ramah anak PAUD/TK
  appleCount: 5, // 5 batang bambu segar
  bushCount: 8, // 8 rintangan batu besar
};

export const LEVEL_8_ASSETS = {
  pandaStandar: '/assets/aistudio/panda-standar_d62f470b.png',
  pandaPusing: '/assets/aistudio/panda-pusing_ceb731bb.png',
  pandaSenang: '/assets/aistudio/panda-senang_95a5a2f3.png',
  batangBambu: '/assets/aistudio/batang-bambu_44061cab.png',
  batuBesar: '/assets/aistudio/batu-besar_ed26a0a8.png',
  gazeboBambu: '/assets/aistudio/gazebo-bambu_d7c267c2.png',
  guruSemangat: '/assets/characters/guru-semangat.png',
  zookeeperSemangat: '/assets/characters/zookeeper-semangat.png',
} as const;
