import { CharacterId, CharacterMeta, PrologueSlide } from '../types/prologue';

export const CHARACTER_ORDER: CharacterId[] = ['guru', 'murid', 'zookeeper'];

export const CHARACTERS: Record<CharacterId, CharacterMeta> = {
  guru: {
    id: 'guru',
    displayName: 'Bu Guru',
    roleLabel: 'Guru Pendamping',
    fallbackBg: 'bg-amber-100',
    fallbackBorder: 'border-amber-300',
    fallbackText: 'text-amber-900',
    speakerAccentBg: 'bg-amber-500',
    speakerAccentText: 'text-white',
  },
  murid: {
    id: 'murid',
    displayName: 'Murid',
    roleLabel: 'Murid PAUD/TK',
    fallbackBg: 'bg-sky-100',
    fallbackBorder: 'border-sky-300',
    fallbackText: 'text-sky-900',
    speakerAccentBg: 'bg-sky-500',
    speakerAccentText: 'text-white',
  },
  zookeeper: {
    id: 'zookeeper',
    displayName: 'Pak Naedie',
    roleLabel: 'Zoo Keeper',
    fallbackBg: 'bg-emerald-100',
    fallbackBorder: 'border-emerald-300',
    fallbackText: 'text-emerald-900',
    speakerAccentBg: 'bg-emerald-600',
    speakerAccentText: 'text-white',
  },
};

export interface DizzyAnimalShowcaseItem {
  id: string;
  name: string;
  src: string;
  row: 'back' | 'front';
  swayDir: 1 | -1;
  delaySec: number;
}

export const DIZZY_ANIMALS_SHOWCASE: DizzyAnimalShowcaseItem[] = [
  {
    id: 'jerapah',
    name: 'Bayi Jerapah Pusing',
    src: '/assets/aistudio/jerapah-pusing_ab524982.png',
    row: 'back',
    swayDir: -1,
    delaySec: 0.08,
  },
  {
    id: 'gajah',
    name: 'Bayi Gajah Pusing',
    src: '/assets/animals/gajah-pusing.png',
    row: 'back',
    swayDir: 1,
    delaySec: 0.22,
  },
  {
    id: 'beruang',
    name: 'Bayi Beruang Pusing',
    src: '/assets/aistudio/beruang-pusing_6a96f27d.png',
    row: 'back',
    swayDir: -1,
    delaySec: 0.14,
  },
  {
    id: 'panda',
    name: 'Bayi Panda Pusing',
    src: '/assets/aistudio/panda-pusing_ceb731bb.png',
    row: 'back',
    swayDir: 1,
    delaySec: 0.26,
  },
  {
    id: 'rusa',
    name: 'Bayi Rusa Pusing',
    src: '/assets/animals/rusa-pusing.png',
    row: 'front',
    swayDir: 1,
    delaySec: 0.04,
  },
  {
    id: 'kelinci',
    name: 'Bayi Kelinci Pusing',
    src: '/assets/animals/kelinci-pusing.png',
    row: 'front',
    swayDir: -1,
    delaySec: 0.18,
  },
  {
    id: 'kucing',
    name: 'Bayi Kucing Pusing',
    src: '/assets/animals/kucing-pusing.png',
    row: 'front',
    swayDir: 1,
    delaySec: 0.28,
  },
  {
    id: 'kambing',
    name: 'Bayi Kambing Pusing',
    src: '/assets/animals/kambing-pusing.png',
    row: 'front',
    swayDir: -1,
    delaySec: 0.12,
  },
];

export function getCharacterAssetPath(
  characterId: CharacterId,
  expression: string
): string {
  return `/assets/characters/${characterId}-${expression}.png`;
}

export const PROLOGUE_SLIDES: PrologueSlide[] = [
  {
    id: 1,
    kind: 'dialogue',
    speakerLabel: 'Bu Guru',
    activeSpeakers: ['guru'],
    expressions: {
      guru: 'bahagia',
      murid: 'standar',
      zookeeper: 'standar',
    },
    audioSrc: '/assets/audio/prolog-1.mp3',
    dialogue:
      'Halo semua! Hari ini kita akan belajar sambil berpetualang di Taman Satwa, pasti seru deh!',
  },
  {
    id: 2,
    kind: 'dialogue',
    speakerLabel: 'Pak Naedie',
    activeSpeakers: ['zookeeper'],
    expressions: {
      guru: 'standar',
      murid: 'standar',
      zookeeper: 'standar',
    },
    audioSrc: '/assets/audio/prolog-2.mp3',
    dialogue:
      'Halo juga Bu Guru! Halo juga anak-anak! Selamat datang di area Taman Satwa Hexago Park, sudah siap berpetualang semuanya?',
  },
  {
    id: 3,
    kind: 'dialogue',
    speakerLabel: 'Murid',
    activeSpeakers: ['murid'],
    expressions: {
      guru: 'standar',
      murid: 'bahagia',
      zookeeper: 'standar',
    },
    audioSrc: '/assets/audio/prolog-3.mp3',
    dialogue:
      'Halo juga, seneng deh rasanya bisa belajar bareng ditemani para satwa!',
  },
  {
    id: 4,
    kind: 'dizzy-animals',
    speakerLabel: '',
    activeSpeakers: [],
    expressions: {
      guru: 'standar',
      murid: 'standar',
      zookeeper: 'standar',
    },
    audioSrc: '',
    dialogue: '',
    autoAdvanceDurationMs: 3500,
  },
  {
    id: 5,
    kind: 'dialogue',
    speakerLabel: 'Murid',
    activeSpeakers: ['murid'],
    expressions: {
      guru: 'standar',
      murid: 'kaget',
      zookeeper: 'standar',
    },
    audioSrc: '/assets/audio/prolog-4.mp3',
    dialogue: 'Tapi... ada apa dengan semua satwa di sini?',
  },
  {
    id: 6,
    kind: 'dialogue',
    speakerLabel: 'Pak Naedie',
    activeSpeakers: ['zookeeper'],
    expressions: {
      guru: 'standar',
      murid: 'standar',
      zookeeper: 'kaget',
    },
    audioSrc: '/assets/audio/prolog-5.mp3',
    breathPauseAfterToken: 'Gawat!...',
    breathPauseSec: 0.45,
    dialogue:
      'Oh tidak! Gawat!... Para satwa kelaparan dan tersesat di dalam labirin! Bagaimana ini?!',
  },
  {
    id: 7,
    kind: 'dialogue',
    speakerLabel: 'Murid',
    activeSpeakers: ['murid'],
    expressions: {
      guru: 'standar',
      murid: 'semangat',
      zookeeper: 'standar',
    },
    audioSrc: '/assets/audio/prolog-6.mp3',
    dialogue:
      'Jangan khawatir! Kami siap bantu kumpulkan makanan dan antarkan para satwa kembali ke tempatnya masing-masing!',
  },
  {
    id: 8,
    kind: 'dialogue',
    speakerLabel: 'Bu Guru',
    activeSpeakers: ['guru'],
    expressions: {
      guru: 'semangat',
      murid: 'standar',
      zookeeper: 'standar',
    },
    audioSrc: '/assets/audio/prolog-7.mp3',
    dialogue: 'Yeay! Ayo, mari kita mulai petualangannya bersama-sama!',
    isFinalSlide: true,
  },
];
