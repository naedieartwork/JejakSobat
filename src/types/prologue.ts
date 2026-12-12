export type CharacterId = 'guru' | 'murid' | 'zookeeper';

export type CharacterExpression = 'standar' | 'bahagia' | 'kaget' | 'semangat';

export type ScreenState =
  | 'SPLASH'
  | 'CREDIT'
  | 'COVER'
  | 'PROLOGUE'
  | 'LEVEL_1'
  | 'LEVEL_2'
  | 'LEVEL_3'
  | 'LEVEL_4'
  | 'LEVEL_5'
  | 'LEVEL_BONUS'
  | 'LEVEL_6'
  | 'LEVEL_7'
  | 'LEVEL_8'
  | 'LEVEL_BONUS_2'
  | 'LEVEL_9'
  | 'LEVEL_6_PREP'
  | 'GROUP_MODE';

export interface CharacterMeta {
  id: CharacterId;
  displayName: string;
  roleLabel: string;
  fallbackBg: string;
  fallbackBorder: string;
  fallbackText: string;
  speakerAccentBg: string;
  speakerAccentText: string;
}

export type PrologueSlideKind = 'dialogue' | 'dizzy-animals';

export interface PrologueSlide {
  id: number;
  kind?: PrologueSlideKind;
  speakerLabel: string;
  activeSpeakers: CharacterId[];
  expressions: Record<CharacterId, CharacterExpression>;
  dialogue: string;
  audioSrc: string;
  autoAdvanceDurationMs?: number;
  breathPauseAfterToken?: string;
  breathPauseSec?: number;
  isFinalSlide?: boolean;
}
