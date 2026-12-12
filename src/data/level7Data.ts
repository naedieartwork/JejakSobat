import { MazeLevelConfig } from './level1Data';

export const LEVEL_7_CONFIG: MazeLevelConfig = {
  gridSize: 6, // Hutan Madu & Goa Beruang 6x6 — seru dan tetap ramah anak usia 4–6 tahun
  appleCount: 5, // 5 sarang madu lebah manis
  bushCount: 8, // 8 rintangan pagar listrik berbahaya
};

export const LEVEL_7_ASSETS = {
  beruangStandar: '/assets/aistudio/beruang-standar_efcd5471.png',
  beruangPusing: '/assets/aistudio/beruang-pusing_6a96f27d.png',
  beruangSenang: '/assets/aistudio/beruang-senang_d739afc9.png',
  maduLebah: '/assets/aistudio/madu-lebah_ca80d82d.png',
  pagarListrik: '/assets/aistudio/pagar-listrik_1f4854e0.png',
  guaBeruang: '/assets/aistudio/gua-beruang_f6aa09d4.png',
  guruSemangat: '/assets/characters/guru-semangat.png',
  zookeeperSemangat: '/assets/characters/zookeeper-semangat.png',
} as const;
