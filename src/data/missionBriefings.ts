import { LEVEL_1_ASSETS } from './level1Data';
import { LEVEL_2_ASSETS } from './level2Data';
import { LEVEL_3_ASSETS } from './level3Data';
import { LEVEL_4_ASSETS } from './level4Data';
import { LEVEL_5_ASSETS } from './level5Data';
import { LEVEL_6_ASSETS } from './level6Data';
import { LEVEL_7_ASSETS } from './level7Data';
import { LEVEL_8_ASSETS } from './level8Data';
import { LEVEL_9_ASSETS } from './level9Data';
import { LEVEL_BONUS_ASSETS } from './levelBonusData';
import { LEVEL_BONUS2_ASSETS } from './levelBonus2Data';

export const REGULAR_MISSION_CHARACTER_IMG =
  '/assets/aistudio/penjelasan-misi_347dd760.png';

export interface MissionIconFlowStep {
  src: string;
  alt: string;
}

export interface MissionBriefingConfig {
  levelNumber: number;
  badgeText: string;
  description: string;
  audioSrc?: string;
  characterImgSrc: string;
  characterImgAlt?: string;
  accentColor: 'emerald' | 'orange';
  sceneVariant?: 'default' | 'bonus_park';
  iconFlow?: [MissionIconFlowStep, MissionIconFlowStep, MissionIconFlowStep];
}

export const MISSION_BRIEFINGS: Record<
  1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 'bonus' | 'bonus2',
  MissionBriefingConfig
> = {
  1: {
    levelNumber: 1,
    badgeText: 'MISI LEVEL 1',
    description:
      'Ayo bantu Rusa mengumpulkan semua buah apel segar, lalu antarkan dia pulang ke Hutan Cemara!',
    audioSrc: '/assets/audio/misi-level-1.mp3',
    characterImgSrc: REGULAR_MISSION_CHARACTER_IMG,
    characterImgAlt: 'Bu Guru dan murid penjelajah menjelaskan misi Level 1',
    accentColor: 'emerald',
    iconFlow: [
      { src: LEVEL_1_ASSETS.rusaStandar, alt: 'Rusa' },
      { src: LEVEL_1_ASSETS.buahApel, alt: 'Apel' },
      { src: LEVEL_1_ASSETS.pohonCemara, alt: 'Hutan Cemara' },
    ],
  },
  2: {
    levelNumber: 2,
    badgeText: 'MISI LEVEL 2',
    description:
      'Kelinci sedang lapar! Bantu kumpulkan semua wortel lezat, lalu antarkan dia kembali ke Kandang Kelinci!',
    audioSrc: '/assets/audio/misi-level-2.mp3',
    characterImgSrc: REGULAR_MISSION_CHARACTER_IMG,
    characterImgAlt: 'Bu Guru dan murid penjelajah menjelaskan misi Level 2',
    accentColor: 'orange',
    iconFlow: [
      { src: LEVEL_2_ASSETS.kelinciStandar, alt: 'Kelinci' },
      { src: LEVEL_2_ASSETS.wortel, alt: 'Wortel' },
      { src: LEVEL_2_ASSETS.kandangKelinci, alt: 'Kandang Kelinci' },
    ],
  },
  3: {
    levelNumber: 3,
    badgeText: 'MISI LEVEL 3',
    description:
      'Lihat, kucing oranye kecil sedang lapar! Ayo bantu kumpulkan semua ikan sambil menghindari genangan air, lalu antarkan kembali ke kandangnya.',
    audioSrc: '/assets/audio/misi-level-3.mp3',
    characterImgSrc: REGULAR_MISSION_CHARACTER_IMG,
    characterImgAlt: 'Bu Guru dan murid penjelajah menjelaskan misi Level 3',
    accentColor: 'orange',
    iconFlow: [
      { src: LEVEL_3_ASSETS.kucingStandar, alt: 'Kucing' },
      { src: LEVEL_3_ASSETS.ikan, alt: 'Ikan' },
      { src: LEVEL_3_ASSETS.kandangKucing, alt: 'Kandang Kucing' },
    ],
  },
  4: {
    levelNumber: 4,
    badgeText: 'MISI LEVEL 4',
    description:
      'Lihat, bayi kambing kebingungan! Ayo bantu kumpulkan semua rumput segar sambil menghindari tumpukan batang kayu, lalu antarkan pulang kembali ke kandang.',
    audioSrc: '/assets/audio/misi-level-4.mp3',
    characterImgSrc: REGULAR_MISSION_CHARACTER_IMG,
    characterImgAlt: 'Bu Guru dan murid penjelajah menjelaskan misi Level 4',
    accentColor: 'emerald',
    iconFlow: [
      { src: LEVEL_4_ASSETS.kambingStandar, alt: 'Bayi Kambing' },
      { src: LEVEL_4_ASSETS.rumputSegar, alt: 'Rumput Segar' },
      { src: LEVEL_4_ASSETS.kandangKambing, alt: 'Kandang Kambing' },
    ],
  },
  5: {
    levelNumber: 5,
    badgeText: 'MISI LEVEL 5',
    description:
      'Oh tidak! Bayi gajah lapar terpisah dari orang tuanya. Ayo bantu kumpulkan buah pepaya sambil hindari kawanan lebah, lalu antarkan kembali ke orang tuanya.',
    audioSrc: '/assets/aistudio/misi-level-5_4d95cf8a.mp3',
    characterImgSrc: REGULAR_MISSION_CHARACTER_IMG,
    characterImgAlt: 'Bu Guru dan murid penjelajah menjelaskan misi Level 5',
    accentColor: 'emerald',
    iconFlow: [
      { src: LEVEL_5_ASSETS.gajahStandar, alt: 'Bayi Gajah' },
      { src: LEVEL_5_ASSETS.buahPepaya, alt: 'Buah Pepaya' },
      { src: LEVEL_5_ASSETS.gajahKhawatir, alt: 'Orang Tua Gajah' },
    ],
  },
  6: {
    levelNumber: 6,
    badgeText: 'MISI LEVEL 6',
    description:
      'Sepertinya bayi jerapah juga sedang lapar dan haus. Ayo bantu kumpulkan daun akasia yang segar sambil menghindari kaktus tajam, lalu antarkan dia minum ke Telaga Air!',
    audioSrc: '/assets/aistudio/misi-level-6_bf5fe260.mp3',
    characterImgSrc: REGULAR_MISSION_CHARACTER_IMG,
    characterImgAlt: 'Bu Guru dan murid penjelajah menjelaskan misi Level 6',
    accentColor: 'orange',
    iconFlow: [
      { src: LEVEL_6_ASSETS.jerapahStandar, alt: 'Bayi Jerapah' },
      { src: LEVEL_6_ASSETS.daunAkasia, alt: 'Daun Akasia' },
      { src: LEVEL_6_ASSETS.telagaAir, alt: 'Telaga Air' },
    ],
  },
  7: {
    levelNumber: 7,
    badgeText: 'MISI LEVEL 7',
    description:
      'Hmm... Bayi beruang juga lapar sepertinya. Ayo bantu kumpulkan semua sarang madu lebah sambil menjauhi pagar listrik yang berbahaya. Jangan lupa, antarkan juga untuk pulang ke goa sarangnya.',
    audioSrc: '/assets/aistudio/misi-level-7_5b4d7243.mp3',
    characterImgSrc: REGULAR_MISSION_CHARACTER_IMG,
    characterImgAlt: 'Bu Guru dan murid penjelajah menjelaskan misi Level 7',
    accentColor: 'orange',
    iconFlow: [
      { src: LEVEL_7_ASSETS.beruangStandar, alt: 'Bayi Beruang' },
      { src: LEVEL_7_ASSETS.maduLebah, alt: 'Sarang Madu Lebah' },
      { src: LEVEL_7_ASSETS.guaBeruang, alt: 'Goa Beruang' },
    ],
  },
  8: {
    levelNumber: 8,
    badgeText: 'MISI LEVEL 8',
    description:
      'Oh tidak! Bayi panda lapar dan kelelahan. Ayo bantu kumpulkan batang bambu untuknya sambil hindari batu besar, lalu antarkan segera untuk istirahat ke kandangnya. Semangat!',
    audioSrc: '/assets/aistudio/misi-level-8_8b166e55.mp3',
    characterImgSrc: REGULAR_MISSION_CHARACTER_IMG,
    characterImgAlt: 'Bu Guru dan murid penjelajah menjelaskan misi Level 8',
    accentColor: 'emerald',
    iconFlow: [
      { src: LEVEL_8_ASSETS.pandaStandar, alt: 'Bayi Panda' },
      { src: LEVEL_8_ASSETS.batangBambu, alt: 'Batang Bambu' },
      { src: LEVEL_8_ASSETS.gazeboBambu, alt: 'Kandang Bambu Panda' },
    ],
  },
  9: {
    levelNumber: 9,
    badgeText: 'MISI LEVEL 9 · TERAKHIR',
    description:
      'Wah, akhirnya kita sampai di misi terakhir! Bayi kuda nil kepanasan dan ingin sekali makan buah segar. Ayo, bantu kumpulkan semua potongan semangkanya. Tapi hati-hati ya... jauhi buaya yang sedang bersembunyi! Setelahnya, antarkan bayi kuda nil berendam di kolam air yang sejuk.',
    audioSrc: LEVEL_9_ASSETS.misiAudio,
    characterImgSrc: LEVEL_9_ASSETS.nilStandar,
    characterImgAlt: 'Bayi Kuda Nil siap mengumpulkan buah semangka segar menuju kolam air',
    accentColor: 'emerald',
    iconFlow: [
      { src: LEVEL_9_ASSETS.nilStandar, alt: 'Bayi Kuda Nil' },
      { src: LEVEL_9_ASSETS.buahSemangka, alt: 'Semangka' },
      { src: LEVEL_9_ASSETS.kolamAir, alt: 'Kolam Air' },
    ],
  },
  bonus: {
    levelNumber: 6,
    badgeText: 'LEVEL BONUS: PAHLAWAN KEBERSIHAN',
    description:
      'Wah, taman banyak sampah berserakan! Ayo bantu bersihkan semua sampah, lalu buang ke Tempat Sampah. Hati-hati dengan lubang selokan ya!',
    audioSrc: '/assets/aistudio/misi-kebersihan_5189fc6b.mp3',
    characterImgSrc: LEVEL_BONUS_ASSETS.muridMenyapu,
    accentColor: 'emerald',
    sceneVariant: 'bonus_park',
  },
  bonus2: {
    levelNumber: 8,
    badgeText: 'LEVEL BONUS 2 · MAKAN SEHAT',
    description:
      'Yuk, kumpulkan 5 makanan bergizi (telur, daging ayam, bayam, buah jeruk, dan susu) sambil menghindari jajanan terbuka yang dihinggapi lalat, lalu kembali ke Pintu Utama!',
    characterImgSrc: REGULAR_MISSION_CHARACTER_IMG,
    characterImgAlt:
      'Bu Guru dan murid penjelajah menjelaskan misi Level Bonus 2 Makan Sehat',
    accentColor: 'orange',
    iconFlow: [
      { src: LEVEL_BONUS2_ASSETS.muridLapar, alt: 'Murid Lapar' },
      { src: LEVEL_BONUS2_ASSETS.botolSusu, alt: 'Makanan Bergizi' },
      { src: LEVEL_BONUS2_ASSETS.pintuUtama, alt: 'Pintu Utama' },
    ],
  },
};
