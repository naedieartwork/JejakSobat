import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Footprints,
  Lock,
  Sparkles,
  Star,
  Timer,
  Volume2,
  X,
} from 'lucide-react';
import {
  coordKey,
  GeneratedBoard,
  GridCoord,
  isSameCoord,
} from '../data/level1Data';
import {
  calculateStudentTurnScore,
  FairMazeMapSpec,
  getGroupAnimalTheme,
  GroupAnimalId,
  GroupIdentityConfig,
  StudentTurnResult,
  TieBreakerStageSpec,
} from '../data/groupModeData';
import { GameAssetImage } from './GameAssetImage';
import { CollectibleItem } from './CollectibleItem';
import { CollectibleBurst } from './CollectibleBurst';
import { FloatingScoreItem, FloatingScoreLayer } from './FloatingScoreLayer';
import {
  FootstepParticle,
  FootstepsLayer,
  getStepAngleDeg,
} from './FootstepsLayer';
import { AnimatedMazePlayer, FacingDirection } from './AnimatedMazePlayer';
import { JajananLalatObstacle } from './JajananLalatObstacle';
import { CelebrationConfetti } from './CelebrationConfetti';
import { LevelTimerBar } from './LevelTimerBar';
import { AudioSettingsMenu } from './AudioSettingsMenu';
import { ExitConfirmButton } from './ExitConfirmButton';
import { DirectionPad } from './DirectionPad';
import { TapHintCursor } from './TapHintCursor';
import { VoiceControlToggleButton } from './VoiceControlToggleButton';
import { useLevelTimer } from '../hooks/useLevelTimer';
import { useBoardHitFeedback } from '../hooks/useBoardHitFeedback';
import { useBoardEntranceAnimation } from '../hooks/useBoardEntranceAnimation';
import { bgMusic } from '../utils/bgMusic';
import { victoryMusic } from '../utils/victoryMusic';
import { ambientAudio } from '../utils/ambientAudio';
import {
  playAppleCollectSound,
  playEdgeTapSound,
  playLockedHintSound,
  playObstacleHitSound,
  playObstacleWarningVoice,
  playStepSound,
  preloadCoreSfx,
  preloadObstacleWarningVoice,
  setObstacleWarningMuted,
  stopObstacleHitSound,
  stopObstacleWarningVoice,
  stopStepSound,
} from '../utils/soundFx';
import { playSoftChime } from '../utils/speech';
import { playLocalVoice, stopLocalVoice } from '../utils/localVoice';
import {
  getEffectiveNarrationScale,
  isKeyboardControlEnabled,
  loadGameSettings,
  subscribeGameSettings,
  updateGameSettings,
} from '../utils/gameSettings';

const GROUP_VICTORY_NARRATION_SRC =
  '/assets/aistudio/narasi-menang_e68e4b86.mp3';
// Ducking factor ~28% (within 25%–30% target) while "Level Berhasil" narration plays in Mode Kelompok
const GROUP_VICTORY_DUCK_FACTOR = 0.28;
// Smooth fade-in duration (380ms, within 300–500ms target) when narration finishes
const GROUP_VICTORY_RESTORE_MS = 380;

interface GroupStudentTurnArenaProps {
  mode: 'student_turn';
  groupName: string;
  groupIdentity: GroupIdentityConfig;
  studentNumber: number; // 1..5
  totalStudents?: number;
  mapSpec: FairMazeMapSpec;
  animalId: GroupAnimalId;
  onTurnComplete: (result: StudentTurnResult) => void;
  onExitGroupMode: () => void;
}

interface GroupTieBreakerStageArenaProps {
  mode: 'tie_breaker_stage';
  groupName: string;
  groupIdentity: GroupIdentityConfig;
  stageSpec: TieBreakerStageSpec;
  onStageComplete: (stageResult: {
    completed: boolean;
    stepsTaken: number;
    optimalSteps: number;
    completionPoints: number;
    efficiencyBonus: number;
    obstacleHits: number;
    penaltyPoints: number;
    remainingSeconds: number;
    remainingMsExact: number;
    totalStagePoints: number;
  }) => void;
  onExitGroupMode: () => void;
}

type GroupModeArenaProps =
  | GroupStudentTurnArenaProps
  | GroupTieBreakerStageArenaProps;

const GRID_CLASS_MAP: Record<number, string> = {
  3: 'grid-cols-3 grid-rows-3',
  4: 'grid-cols-4 grid-rows-4',
  5: 'grid-cols-5 grid-rows-5',
  6: 'grid-cols-6 grid-rows-6',
};

const PLAYER_CELL_SIZE_MAP: Record<number, string> = {
  3: 'w-1/3 h-1/3',
  4: 'w-1/4 h-1/4',
  5: 'w-[20%] h-[20%]',
  6: 'w-[16.6667%] h-[16.6667%]',
};

export const GroupModeArena: React.FC<GroupModeArenaProps> = (props) => {
  const isStudentTurn = props.mode === 'student_turn';

  const board: GeneratedBoard = isStudentTurn
    ? props.mapSpec.board
    : props.stageSpec.board;
  const optimalSteps = isStudentTurn
    ? props.mapSpec.optimalSteps
    : props.stageSpec.optimalSteps;

  const animalTheme = isStudentTurn
    ? getGroupAnimalTheme(props.animalId)
    : null;

  const [playerPos, setPlayerPos] = useState<GridCoord>(() => board.start);
  const [facing, setFacing] = useState<FacingDirection>('right');
  const [hopCount, setHopCount] = useState(0);
  const [stepsTaken, setStepsTaken] = useState(0);
  const [obstacleHits, setObstacleHits] = useState(0);
  const [collectedKeys, setCollectedKeys] = useState<string[]>([]);
  const [floatingScores, setFloatingScores] = useState<FloatingScoreItem[]>([]);
  const [footsteps, setFootsteps] = useState<FootstepParticle[]>([]);
  const [isDizzy, setIsDizzy] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);
  const [sparkleKey, setSparkleKey] = useState<string | null>(null);
  const [lockedHintVisible, setLockedHintVisible] = useState(false);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [isTurnFinishedModalOpen, setIsTurnFinishedModalOpen] = useState(false);
  const [didCompleteGoal, setDidCompleteGoal] = useState(false);
  const [capturedRemainingMs, setCapturedRemainingMs] = useState(0);

  const [isVoiceMuted, setIsVoiceMuted] = useState(() => {
    const saved = loadGameSettings();
    return saved.sfxMuted && saved.narrationMuted;
  });
  const [isMusicMuted, setIsMusicMuted] = useState(
    () => loadGameSettings().musicMuted
  );
  const [musicVolume, setMusicVolume] = useState(
    () => loadGameSettings().musicVolume
  );
  const [isAmbientMuted, setIsAmbientMuted] = useState(() =>
    ambientAudio.isMuted()
  );
  const [ambientVolume, setAmbientVolume] = useState(() =>
    ambientAudio.getVolumePercent()
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isVictoryNarrationPlaying, setIsVictoryNarrationPlaying] =
    useState(false);
  const [isNarrationSettingMuted, setIsNarrationSettingMuted] = useState(
    () => getEffectiveNarrationScale() <= 0
  );

  const dizzyTimerRef = useRef<number | null>(null);
  const sparkleTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const victoryNarrationTimerRef = useRef<number | null>(null);
  const floatingScoreIdRef = useRef(0);
  const floatingTimersRef = useRef<number[]>([]);
  const footstepIdRef = useRef(0);
  const footstepTimersRef = useRef<number[]>([]);

  const isNarrationMuted = isVoiceMuted || isNarrationSettingMuted;

  // Apply 28% ducking or 380ms smooth volume restoration on victoryMusic exclusively in GroupModeArena
  const setGroupVictoryMusicDucked = useCallback(
    (ducked: boolean, rampDurationMs = GROUP_VICTORY_RESTORE_MS) => {
      victoryMusic.setDucked(ducked);
      const internalPlayer = victoryMusic as unknown as {
        audio?: HTMLAudioElement | null;
        isActive?: boolean;
        muted?: boolean;
        volume?: number;
        rampVolume?: (targetVol: number, durationMs?: number) => void;
      };
      if (
        internalPlayer &&
        internalPlayer.isActive &&
        !internalPlayer.muted &&
        typeof internalPlayer.volume === 'number' &&
        internalPlayer.volume > 0 &&
        typeof internalPlayer.rampVolume === 'function'
      ) {
        const baseMax = 0.55;
        const targetVol = Math.max(
          0,
          Math.min(
            1,
            internalPlayer.volume *
              baseMax *
              (ducked ? GROUP_VICTORY_DUCK_FACTOR : 1)
          )
        );
        internalPlayer.rampVolume(targetVol, ducked ? 150 : rampDurationMs);
      }
    },
    []
  );

  const stopTurnVictoryAudio = useCallback(
    (stopBgm = false) => {
      if (victoryNarrationTimerRef.current !== null) {
        window.clearTimeout(victoryNarrationTimerRef.current);
        victoryNarrationTimerRef.current = null;
      }
      stopLocalVoice();
      setIsVictoryNarrationPlaying(false);
      setGroupVictoryMusicDucked(false, GROUP_VICTORY_RESTORE_MS);
      if (stopBgm) {
        victoryMusic.setDucked(false);
        victoryMusic.stop();
      }
    },
    [setGroupVictoryMusicDucked]
  );

  const playTurnVictoryNarration = useCallback(() => {
    if (isNarrationMuted || getEffectiveNarrationScale() <= 0) {
      stopLocalVoice();
      setIsVictoryNarrationPlaying(false);
      setGroupVictoryMusicDucked(false, GROUP_VICTORY_RESTORE_MS);
      return;
    }

    playLocalVoice(GROUP_VICTORY_NARRATION_SRC, {
      isMuted: isNarrationMuted,
      onStart: () => {
        setIsVictoryNarrationPlaying(true);
        setGroupVictoryMusicDucked(true, 150);
      },
      onEnd: () => {
        setIsVictoryNarrationPlaying(false);
        setGroupVictoryMusicDucked(false, GROUP_VICTORY_RESTORE_MS);
      },
      onError: () => {
        setIsVictoryNarrationPlaying(false);
        setGroupVictoryMusicDucked(false, GROUP_VICTORY_RESTORE_MS);
      },
    });
  }, [isNarrationMuted, setGroupVictoryMusicDucked]);

  useEffect(() => {
    return subscribeGameSettings((settings) => {
      const nextNarrationMuted =
        settings.narrationMuted || settings.narrationVolume <= 0;
      const nextVoiceMuted = settings.sfxMuted && settings.narrationMuted;
      setIsNarrationSettingMuted(nextNarrationMuted);
      setIsVoiceMuted(nextVoiceMuted);
      setObstacleWarningMuted(nextNarrationMuted);
      setIsMusicMuted(settings.musicMuted || settings.musicVolume <= 0);
      setMusicVolume(settings.musicVolume);
      if (nextNarrationMuted) {
        setIsVictoryNarrationPlaying(false);
        setGroupVictoryMusicDucked(false, GROUP_VICTORY_RESTORE_MS);
      }
    });
  }, [setGroupVictoryMusicDucked]);

  const collectibleKeys = useMemo(
    () => board.apples.map(coordKey),
    [board.apples]
  );

  const {
    isAnimating: isEntranceAnimating,
    wave1Class,
    getCollectiblePopClass,
    playerPopClass,
  } = useBoardEntranceAnimation({
    isActive: true,
    boardSignature: board.signature,
    collectibleKeys,
    isMuted: isVoiceMuted,
  });

  // 60 seconds per student turn (or 60 seconds per tie-breaker stage)
  const turnDurationSeconds = 60;
  const isTimerPaused =
    isEntranceAnimating ||
    isSettingsOpen ||
    isCelebrating ||
    isTurnFinishedModalOpen;

  const { remainingMs, isTimeUp } = useLevelTimer({
    totalSeconds: turnDurationSeconds,
    isPaused: isTimerPaused,
    onTimeUp: () => {
      bgMusic.stop();
      stopObstacleWarningVoice();
      if (dizzyTimerRef.current) window.clearTimeout(dizzyTimerRef.current);
      setIsDizzy(false);
      setDidCompleteGoal(false);
      setCapturedRemainingMs(0);
      setIsTurnFinishedModalOpen(true);
    },
  });

  const {
    isBoardHitAlert,
    boardShakeControls,
    triggerBoardHit,
  } = useBoardHitFeedback();

  const obstacleSet = useMemo(
    () => new Set(board.bushes.map(coordKey)),
    [board.bushes]
  );
  const itemSet = useMemo(
    () => new Set(board.apples.map(coordKey)),
    [board.apples]
  );

  const totalItems = board.apples.length;
  const collectedCount = collectedKeys.length;
  const isGoalUnlocked = collectedCount === totalItems;

  // Start local gameplay BGM (audio-level.mp3) & preload core SFX
  useEffect(() => {
    setObstacleWarningMuted(isVoiceMuted);
    preloadCoreSfx();
    preloadObstacleWarningVoice();

    bgMusic.setDucked(false);
    bgMusic.setVolume(musicVolume / 100);
    bgMusic.setMuted(isMusicMuted);
    bgMusic.start();

    return () => {
      if (victoryNarrationTimerRef.current !== null) {
        window.clearTimeout(victoryNarrationTimerRef.current);
        victoryNarrationTimerRef.current = null;
      }
      bgMusic.stop();
      victoryMusic.setDucked(false);
      victoryMusic.stop();
      stopLocalVoice();
      stopStepSound();
      stopObstacleHitSound();
      stopObstacleWarningVoice();
      if (dizzyTimerRef.current) window.clearTimeout(dizzyTimerRef.current);
      if (sparkleTimerRef.current) window.clearTimeout(sparkleTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
      floatingTimersRef.current.forEach((id) => window.clearTimeout(id));
      floatingTimersRef.current = [];
      footstepTimersRef.current.forEach((id) => window.clearTimeout(id));
      footstepTimersRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ensure gameplay BGM is immediately stopped when turn ends or result modal opens
  useEffect(() => {
    if (isCelebrating || isTurnFinishedModalOpen || isTimeUp) {
      bgMusic.stop();
    }
  }, [isCelebrating, isTurnFinishedModalOpen, isTimeUp]);

  // Trigger "Level Berhasil" BGM (bgm-menang.mp3) & Narration (narasi-menang.mp3) with 28% Audio Ducking
  // whenever a student completes their mission and the "Hore! Misi Berhasil Diselesaikan!" modal appears
  useEffect(() => {
    if (!isTurnFinishedModalOpen) {
      return;
    }

    // 1. Force stop gameplay BGM (pause() & currentTime = 0) so no BGM ever overlaps
    bgMusic.stop();
    stopStepSound();
    stopObstacleHitSound();
    stopObstacleWarningVoice();

    if (!didCompleteGoal) {
      stopTurnVictoryAudio(true);
      return;
    }

    // 2. Start Level Berhasil BGM (victoryMusic)
    victoryMusic.setDucked(false);
    victoryMusic.start();

    // 3. Play Level Berhasil Narration with 28% audio ducking and 380ms smooth fade-in on end
    if (!isNarrationMuted && getEffectiveNarrationScale() > 0) {
      if (victoryNarrationTimerRef.current !== null) {
        window.clearTimeout(victoryNarrationTimerRef.current);
      }
      victoryNarrationTimerRef.current = window.setTimeout(() => {
        victoryNarrationTimerRef.current = null;
        playTurnVictoryNarration();
      }, 160);
    } else {
      setGroupVictoryMusicDucked(false, GROUP_VICTORY_RESTORE_MS);
    }

    return () => {
      stopTurnVictoryAudio(true);
    };
  }, [
    isTurnFinishedModalOpen,
    didCompleteGoal,
    isNarrationMuted,
    playTurnVictoryNarration,
    setGroupVictoryMusicDucked,
    stopTurnVictoryAudio,
  ]);

  const handleToggleVoice = () => {
    const nextMuted = !isVoiceMuted;
    setIsVoiceMuted(nextMuted);
    setObstacleWarningMuted(nextMuted);
    updateGameSettings({ sfxMuted: nextMuted, narrationMuted: nextMuted });
    if (nextMuted) {
      stopLocalVoice();
    } else {
      playSoftChime('tap');
    }
  };

  const handleToggleMusic = () => {
    const nextMuted = !isMusicMuted;
    setIsMusicMuted(nextMuted);
    updateGameSettings({ musicMuted: nextMuted });
    bgMusic.setMuted(nextMuted);
  };

  const handleMusicVolumeChange = (nextVal: number) => {
    setMusicVolume(nextVal);
    updateGameSettings({
      musicVolume: nextVal,
      musicMuted: nextVal === 0,
    });
    bgMusic.setVolume(nextVal / 100);
    if (nextVal === 0) {
      setIsMusicMuted(true);
      bgMusic.setMuted(true);
    } else if (isMusicMuted) {
      setIsMusicMuted(false);
      bgMusic.setMuted(false);
    }
  };

  const handleToggleAmbient = () => {
    const nextMuted = !isAmbientMuted;
    setIsAmbientMuted(nextMuted);
    ambientAudio.setMuted(nextMuted);
  };

  const handleAmbientVolumeChange = (nextVal: number) => {
    setAmbientVolume(nextVal);
    ambientAudio.setVolumePercent(nextVal);
    if (nextVal === 0) {
      setIsAmbientMuted(true);
    } else if (isAmbientMuted) {
      setIsAmbientMuted(false);
    }
  };

  const spawnFloatingPopup = useCallback(
    (coord: GridCoord, points: number, label?: string) => {
      const floatId = ++floatingScoreIdRef.current;
      setFloatingScores((prev) => [
        ...prev,
        { id: floatId, coord, points, label },
      ]);
      const floatTimer = window.setTimeout(() => {
        setFloatingScores((prev) => prev.filter((item) => item.id !== floatId));
        floatingTimersRef.current = floatingTimersRef.current.filter(
          (id) => id !== floatTimer
        );
      }, 1050);
      floatingTimersRef.current.push(floatTimer);
    },
    []
  );

  const movePlayer = useCallback(
    (dRow: number, dCol: number) => {
      if (
        isEntranceAnimating ||
        isSettingsOpen ||
        isCelebrating ||
        isTurnFinishedModalOpen ||
        isTimeUp
      ) {
        return;
      }

      const nextRow = playerPos.row + dRow;
      const nextCol = playerPos.col + dCol;

      if (
        nextRow < 0 ||
        nextRow >= board.gridSize ||
        nextCol < 0 ||
        nextCol >= board.gridSize
      ) {
        if (!isVoiceMuted) {
          playEdgeTapSound();
        }
        return;
      }

      if (dCol < 0) {
        setFacing('left');
      } else if (dCol > 0) {
        setFacing('right');
      }

      const target: GridCoord = { row: nextRow, col: nextCol };
      const targetKey = coordKey(target);

      // 1. Check obstacle collision: play tertabrak.mp3, red shake, dizzy sprite, -2 penalty
      if (obstacleSet.has(targetKey)) {
        playObstacleHitSound(isVoiceMuted);
        playObstacleWarningVoice(isVoiceMuted);
        triggerBoardHit();
        setObstacleHits((prev) => prev + 1);
        setIsDizzy(true);
        setShakeCount((prev) => prev + 1);
        spawnFloatingPopup(target, -2, '-2');

        if (dizzyTimerRef.current) {
          window.clearTimeout(dizzyTimerRef.current);
        }
        dizzyTimerRef.current = window.setTimeout(() => {
          setIsDizzy(false);
        }, 1100);
        return;
      }

      // 2. Check finish destination before all collectibles are gathered
      if (isSameCoord(target, board.finish) && !isGoalUnlocked) {
        if (!isVoiceMuted) {
          playLockedHintSound();
        }
        setLockedHintVisible(true);
        if (hintTimerRef.current) {
          window.clearTimeout(hintTimerRef.current);
        }
        hintTimerRef.current = window.setTimeout(() => {
          setLockedHintVisible(false);
        }, 2100);
        return;
      }

      // 3. Valid move: advance character, increment step count, play langkah.mp3
      const stepId = ++footstepIdRef.current;
      setFootsteps((prev) => [
        ...prev,
        {
          id: stepId,
          coord: playerPos,
          angleDeg: getStepAngleDeg(dRow, dCol),
          isMirrored: stepId % 2 === 1,
        },
      ]);
      const footstepTimer = window.setTimeout(() => {
        setFootsteps((prev) => prev.filter((item) => item.id !== stepId));
        footstepTimersRef.current = footstepTimersRef.current.filter(
          (id) => id !== footstepTimer
        );
      }, 950);
      footstepTimersRef.current.push(footstepTimer);

      const nextStepsTaken = stepsTaken + 1;
      setStepsTaken(nextStepsTaken);
      setPlayerPos(target);
      setHopCount((prev) => prev + 1);
      playStepSound(isVoiceMuted);

      // Check collectible pickup
      if (itemSet.has(targetKey) && !collectedKeys.includes(targetKey)) {
        setCollectedKeys((prev) => [...prev, targetKey]);
        setSparkleKey(targetKey);
        spawnFloatingPopup(target, 10, '✓');

        if (!isVoiceMuted) {
          playAppleCollectSound();
        }
        if (sparkleTimerRef.current) {
          window.clearTimeout(sparkleTimerRef.current);
        }
        sparkleTimerRef.current = window.setTimeout(() => {
          setSparkleKey(null);
        }, 760);
        return;
      }

      // Check goal completion
      if (isSameCoord(target, board.finish) && isGoalUnlocked) {
        bgMusic.stop();
        stopObstacleWarningVoice();
        const frozenMs = remainingMs;
        setCapturedRemainingMs(frozenMs);
        setDidCompleteGoal(true);
        setIsCelebrating(true);
        spawnFloatingPopup(target, 20, '+20');

        if (finishTimerRef.current) {
          window.clearTimeout(finishTimerRef.current);
        }
        finishTimerRef.current = window.setTimeout(() => {
          setIsTurnFinishedModalOpen(true);
        }, 520);
      }
    },
    [
      isEntranceAnimating,
      isSettingsOpen,
      isCelebrating,
      isTurnFinishedModalOpen,
      isTimeUp,
      playerPos,
      board.gridSize,
      board.finish,
      obstacleSet,
      isGoalUnlocked,
      stepsTaken,
      isVoiceMuted,
      itemSet,
      collectedKeys,
      triggerBoardHit,
      spawnFloatingPopup,
      remainingMs,
    ]
  );

  // Keyboard support: Arrow Keys & WASD
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        isEntranceAnimating ||
        isSettingsOpen ||
        isCelebrating ||
        isTurnFinishedModalOpen ||
        isTimeUp ||
        !isKeyboardControlEnabled()
      ) {
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          movePlayer(-1, 0);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          movePlayer(1, 0);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          movePlayer(0, -1);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          movePlayer(0, 1);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    movePlayer,
    isEntranceAnimating,
    isSettingsOpen,
    isCelebrating,
    isTurnFinishedModalOpen,
    isTimeUp,
  ]);

  // Compute live & final turn score metrics
  const computedTurnScore = useMemo(() => {
    return calculateStudentTurnScore({
      studentNumber: isStudentTurn ? props.studentNumber : 1,
      mapIndex: isStudentTurn ? props.mapSpec.mapIndex : props.stageSpec.stageNumber,
      animalId: isStudentTurn ? props.animalId : 'rusa',
      completed: didCompleteGoal,
      stepsTaken,
      optimalSteps,
      obstacleHits,
      remainingMs: didCompleteGoal ? capturedRemainingMs : 0,
    });
  }, [
    isStudentTurn,
    props,
    didCompleteGoal,
    stepsTaken,
    optimalSteps,
    obstacleHits,
    capturedRemainingMs,
  ]);

  const liveEfficiencyBonus = useMemo(() => {
    const extra = Math.max(0, stepsTaken - optimalSteps);
    return Math.max(0, 10 - extra);
  }, [stepsTaken, optimalSteps]);

  const handleConfirmFinish = () => {
    // Immediately stop victory narration, reset ducking state to normal, and stop victory/gameplay BGM
    stopTurnVictoryAudio(true);
    bgMusic.stop();
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
    if (isStudentTurn) {
      props.onTurnComplete(computedTurnScore);
    } else {
      props.onStageComplete({
        completed: computedTurnScore.completed,
        stepsTaken: computedTurnScore.stepsTaken,
        optimalSteps: computedTurnScore.optimalSteps,
        completionPoints: computedTurnScore.completionPoints,
        efficiencyBonus: computedTurnScore.efficiencyBonus,
        obstacleHits: computedTurnScore.obstacleHits,
        penaltyPoints: computedTurnScore.penaltyPoints,
        remainingSeconds: computedTurnScore.remainingSeconds,
        remainingMsExact: didCompleteGoal ? capturedRemainingMs : 0,
        totalStagePoints: computedTurnScore.totalTurnPoints,
      });
    }
  };

  const cells: GridCoord[] = [];
  for (let r = 0; r < board.gridSize; r++) {
    for (let c = 0; c < board.gridSize; c++) {
      cells.push({ row: r, col: c });
    }
  }

  const gridClass = GRID_CLASS_MAP[board.gridSize] ?? 'grid-cols-4 grid-rows-4';
  const playerCellSizeClass =
    PLAYER_CELL_SIZE_MAP[board.gridSize] ?? 'w-1/4 h-1/4';

  const standardPlayerSrc = isStudentTurn
    ? animalTheme!.standardSrc
    : props.stageSpec.playerStandardSrc;
  const dizzyPlayerSrc = isStudentTurn
    ? animalTheme!.dizzySrc
    : props.stageSpec.playerDizzySrc;
  const happyPlayerSrc = isStudentTurn
    ? animalTheme!.happySrc
    : props.stageSpec.playerHappySrc;
  const finishSrc = isStudentTurn
    ? animalTheme!.finishSrc
    : props.stageSpec.finishSrc;
  const finishName = isStudentTurn
    ? animalTheme!.finishName
    : props.stageSpec.finishName;
  const obstacleSrc = isStudentTurn
    ? animalTheme!.obstacleSrc
    : props.stageSpec.obstacleSrc;
  const obstacleName = isStudentTurn
    ? animalTheme!.obstacleName
    : props.stageSpec.obstacleName;
  const primaryCollectibleSrc = isStudentTurn
    ? animalTheme!.collectibleSrc
    : Object.values(props.stageSpec.collectibleByKey)[0]?.src ??
      animalTheme?.collectibleSrc ??
      '';
  const primaryCollectibleName = isStudentTurn
    ? animalTheme!.collectibleName
    : props.stageSpec.stageKey === 'bonus2_healthy_food'
      ? 'Makanan Bergizi'
      : 'Sampah Taman';

  return (
    <MotionConfig reducedMotion="user">
      <main className="level1-main h-dvh max-h-dvh overflow-hidden flex flex-col w-full max-w-5xl mx-auto px-3 sm:px-5 pt-2.5 pb-3 sm:pt-3.5 sm:pb-4 gap-2">
        {/* Top HUD: Group Badge + Student/Stage Badge + 60s Timer + Audio & Exit */}
        <header className="w-full flex flex-col gap-1.5 shrink-0 z-30">
          <div className="flex items-center justify-between gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
              {/* Group Color Capsule */}
              <div
                className={`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-1.5 rounded-2xl border-2 border-white/80 ${props.groupIdentity.badgeBgClass} ${props.groupIdentity.badgeTextClass} font-display font-bold text-xs sm:text-base flex items-center gap-1.5 shadow-xs whitespace-nowrap shrink-0`}
              >
                <img
                  src={props.groupIdentity.mascotSrc}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 sm:w-6 sm:h-6 object-contain bg-white rounded-full p-0.5 shrink-0"
                />
                <span className="truncate max-w-[110px] sm:max-w-[160px]">
                  {props.groupName}
                </span>
              </div>

              {/* Student Relay Turn or Tie-Breaker Stage Pill */}
              <div className="min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-1.5 rounded-2xl bg-white/95 border-2 border-amber-400 text-amber-950 font-display font-extrabold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs whitespace-nowrap shrink-0">
                {isStudentTurn ? (
                  <span>
                    Siswa {props.studentNumber}/{props.totalStudents ?? 5} · Peta{' '}
                    {props.mapSpec.mapIndex}
                  </span>
                ) : (
                  <span className="text-rose-700">
                    Babak Seri · Tahap {props.stageSpec.stageNumber}/2
                  </span>
                )}
              </div>

              {/* 60-Second Countdown Timer */}
              <LevelTimerBar
                remainingMs={remainingMs}
                totalSeconds={turnDurationSeconds}
                isPaused={isTimerPaused}
              />
            </div>

            {/* Top-Right Audio Settings & Exit */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <AudioSettingsMenu
                isVoiceMuted={isVoiceMuted}
                isMusicMuted={isMusicMuted}
                musicVolume={musicVolume}
                isAmbientMuted={isAmbientMuted}
                ambientVolume={ambientVolume}
                onToggleVoice={handleToggleVoice}
                onToggleMusic={handleToggleMusic}
                onMusicVolumeChange={handleMusicVolumeChange}
                onToggleAmbient={handleToggleAmbient}
                onAmbientVolumeChange={handleAmbientVolumeChange}
                onOpenChange={(nextOpen) => {
                  if (nextOpen) {
                    stopObstacleWarningVoice();
                  }
                  setIsSettingsOpen(nextOpen);
                }}
              />

              <ExitConfirmButton
                ariaLabel="Keluar dari Mode Kelompok"
                title="Keluar ke Halaman Utama"
                message="Giliran kelompok saat ini akan dihentikan dan kembali ke halaman utama."
                onOpenChange={(nextOpen) => {
                  if (nextOpen) {
                    stopObstacleWarningVoice();
                  }
                  setIsSettingsOpen(nextOpen);
                }}
                onConfirmExit={() => {
                  stopTurnVictoryAudio(true);
                  props.onExitGroupMode();
                }}
              />
            </div>
          </div>

          {/* Live Metrics Strip: Mission Progress + Steps vs Optimal + Penalty (-2) */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 bg-white/95 border-2 border-emerald-400 rounded-2xl px-2.5 sm:px-3.5 py-1.5 shadow-xs text-[11px] sm:text-xs font-display font-bold text-slate-800">
            <div className="inline-flex items-center gap-1.5">
              <img
                src={primaryCollectibleSrc}
                alt={primaryCollectibleName}
                referrerPolicy="no-referrer"
                className="w-4 h-4 sm:w-5 sm:h-5 object-contain shrink-0"
              />
              <span>
                {primaryCollectibleName}:{' '}
                <span className="text-emerald-700 font-extrabold">
                  {collectedCount}/{totalItems}
                </span>
              </span>
              <span aria-hidden="true" className="text-amber-600">
                →
              </span>
              <img
                src={finishSrc}
                alt={finishName}
                referrerPolicy="no-referrer"
                className="w-4 h-4 sm:w-5 sm:h-5 object-contain shrink-0"
              />
              <span
                className={
                  isGoalUnlocked
                    ? 'text-emerald-700 font-extrabold'
                    : 'text-slate-700'
                }
              >
                {finishName}
              </span>
            </div>

            <div className="inline-flex items-center gap-2 sm:gap-3 tabular-nums">
              <span
                title="Semakin dekat dengan langkah optimal, semakin tinggi bonus efisiensi (maks +10)"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900"
              >
                <Footprints className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>
                  Langkah: <strong>{stepsTaken}</strong> (Optimal:{' '}
                  {optimalSteps} · Bonus +{liveEfficiencyBonus})
                </span>
              </span>

              <span
                title="Setiap menabrak rintangan dikurangi -2 poin"
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-xl border ${
                  obstacleHits > 0
                    ? 'bg-rose-50 border-rose-300 text-rose-800'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>
                  Tabrak: <strong>{obstacleHits}x</strong> (
                  {obstacleHits > 0 ? `-${obstacleHits * 2}` : '0'} poin)
                </span>
              </span>
            </div>
          </div>
        </header>

        {/* Main Play Area */}
        <div className="level1-play-area">
          <div className="flex flex-col items-center justify-center gap-1.5 shrink-0">
            <motion.section
              animate={boardShakeControls}
              aria-label={
                isStudentTurn
                  ? `Papan Labirin 4x4 ${props.groupName} Siswa ${props.studentNumber}`
                  : `Papan Labirin Babak Seri ${props.stageSpec.title}`
              }
              className={`level1-board-size relative aspect-square shrink-0 rounded-3xl border-4 ${
                animalTheme
                  ? animalTheme.boardOuterClass
                  : 'border-amber-500 bg-amber-200/90'
              } p-2 sm:p-2.5 shadow-[0_14px_34px_rgba(15,23,42,0.22)] transition-[border-color,box-shadow] duration-200 ${
                isBoardHitAlert ? 'maze-board-hit-alert' : ''
              }`}
            >
              {/* Maze Grid Cells */}
              <div
                className={`maze-board-grid relative w-full h-full grid ${gridClass} rounded-2xl overflow-hidden border-2 ${
                  animalTheme
                    ? animalTheme.boardGridClass
                    : 'border-amber-400/80 bg-emerald-50'
                } transition-[border-color,box-shadow] duration-200`}
              >
                {cells.map((cell) => {
                  const key = coordKey(cell);
                  const isCheckerAlt = (cell.row + cell.col) % 2 === 1;
                  const isStart = isSameCoord(cell, board.start);
                  const isFinish = isSameCoord(cell, board.finish);
                  const isObstacle = obstacleSet.has(key);
                  const hasCollectible =
                    itemSet.has(key) && !collectedKeys.includes(key);
                  const showSparkle = sparkleKey === key;

                  const customCollectibleMeta = !isStudentTurn
                    ? props.stageSpec.collectibleByKey[key]
                    : undefined;

                  return (
                    <div
                      key={`${board.signature}-${key}`}
                      className={`relative border border-emerald-300/75 flex items-center justify-center p-1 transition-colors duration-300 ${
                        isFinish && isGoalUnlocked
                          ? 'bg-gradient-to-br from-emerald-200 via-lime-100 to-amber-100 ring-2 ring-inset ring-emerald-500 shadow-[inset_0_0_20px_rgba(16,185,129,0.55)]'
                          : isFinish
                            ? 'bg-amber-50/95'
                            : isStart
                              ? animalTheme
                                ? animalTheme.startCellClass
                                : 'bg-amber-100/90'
                              : isCheckerAlt
                                ? animalTheme
                                  ? animalTheme.cellAltClass
                                  : 'bg-emerald-100/80'
                                : animalTheme
                                  ? animalTheme.cellBaseClass
                                  : 'bg-lime-50/95'
                      }`}
                    >
                      {/* Obstacle */}
                      {isObstacle && (
                        <div
                          className={`w-[82%] h-[82%] flex items-center justify-center ${wave1Class}`}
                        >
                          {!isStudentTurn &&
                          props.stageSpec.stageKey === 'bonus2_healthy_food' ? (
                            <JajananLalatObstacle />
                          ) : (
                            <GameAssetImage
                              src={obstacleSrc}
                              alt={obstacleName}
                              fallbackLabel={obstacleName}
                              fallbackClassName="bg-rose-100 text-rose-900 border-rose-400"
                              className="w-full h-full object-contain"
                            />
                          )}
                        </div>
                      )}

                      {/* Collectible */}
                      <AnimatePresence>
                        {hasCollectible && (
                          <CollectibleItem
                            src={
                              customCollectibleMeta
                                ? customCollectibleMeta.src
                                : primaryCollectibleSrc
                            }
                            alt={
                              customCollectibleMeta
                                ? customCollectibleMeta.label
                                : primaryCollectibleName
                            }
                            fallbackLabel={
                              customCollectibleMeta
                                ? customCollectibleMeta.fallbackLabel
                                : primaryCollectibleName
                            }
                            fallbackClassName={
                              customCollectibleMeta
                                ? customCollectibleMeta.fallbackClassName
                                : 'bg-amber-100 text-amber-950 border-amber-400'
                            }
                            entranceClassName={getCollectiblePopClass(key)}
                          />
                        )}
                      </AnimatePresence>

                      {/* Sparkle Burst */}
                      <AnimatePresence>
                        {showSparkle && <CollectibleBurst />}
                      </AnimatePresence>

                      {/* Finish Target */}
                      {isFinish && (
                        <div
                          className={`relative w-full h-full flex items-center justify-center ${wave1Class}`}
                        >
                          <div
                            className={`w-[90%] h-[90%] flex items-center justify-center transition-all duration-300 ${
                              isGoalUnlocked
                                ? 'drop-shadow-[0_0_10px_rgba(16,185,129,0.95)] scale-105'
                                : 'opacity-95'
                            }`}
                          >
                            <GameAssetImage
                              src={finishSrc}
                              alt={finishName}
                              fallbackLabel={finishName}
                              fallbackClassName="bg-emerald-100 text-emerald-950 border-emerald-500"
                              className="w-full h-full object-contain"
                            />
                          </div>

                          {!isGoalUnlocked && (
                            <div
                              title={`Kumpulkan semua ${primaryCollectibleName} dulu`}
                              className="absolute top-0.5 right-0.5 bg-amber-100 border border-amber-400 rounded-full px-1 py-0.5 text-[9px] font-bold text-amber-950 flex items-center gap-0.5 shadow-xs"
                            >
                              <Lock
                                className="w-2.5 h-2.5 text-amber-700 shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                {collectedCount}/{totalItems}
                              </span>
                            </div>
                          )}

                          {isGoalUnlocked && (
                            <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 bg-emerald-600 text-white font-display font-bold text-[8px] sm:text-[10px] px-1.5 py-0.5 rounded-full whitespace-nowrap shadow-xs">
                              Masuk!
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Animal / Student Footstep Trail */}
                <FootstepsLayer
                  items={footsteps}
                  gridSize={board.gridSize}
                  animal={animalTheme ? animalTheme.footstepAnimal : 'murid'}
                />

                {/* Animated Player Character */}
                <AnimatedMazePlayer
                  boardSignature={board.signature}
                  pos={playerPos}
                  cellSizeClass={playerCellSizeClass}
                  defaultFacing={animalTheme ? animalTheme.defaultFacing : 'right'}
                  facing={facing}
                  hopTrigger={hopCount}
                  isDizzy={isDizzy}
                  shakeCount={shakeCount}
                  isPaused={isTimerPaused}
                  standardSrc={standardPlayerSrc}
                  dizzySrc={dizzyPlayerSrc}
                  standardAlt={
                    props.mode === 'student_turn'
                      ? animalTheme?.name ?? 'Satwa'
                      : props.stageSpec.playerAlt
                  }
                  dizzyAlt="Menabrak Rintangan (-2 Poin)"
                  standardFallback={
                    animalTheme ? animalTheme.shortName : 'Perwakilan'
                  }
                  dizzyFallback="-2 Poin!"
                  normalFallbackClassName="bg-amber-100 text-amber-950 border-amber-500"
                  sizePercentClass="w-[86%] h-[86%]"
                  entranceClassName={playerPopClass}
                />
              </div>

              {/* Floating Score & -2 Penalty Layer */}
              <FloatingScoreLayer
                items={floatingScores}
                gridSize={board.gridSize}
              />

              {/* Locked Finish Speech Bubble */}
              <AnimatePresence>
                {lockedHintVisible && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.94 }}
                    className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-50 bg-white border-3 border-amber-400 text-amber-950 font-display font-bold text-xs sm:text-sm px-3.5 py-2 rounded-2xl shadow-lg whitespace-nowrap inline-flex items-center gap-1.5"
                  >
                    <span>
                      Kumpulkan semua {primaryCollectibleName} dulu yuk!
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          </div>

          {/* Side / Bottom Controls Panel */}
          <aside className="level1-side-panel shrink-0">
            {/* Scoring Rules & Live Efficiency Card (Visible on Desktop & Landscape) */}
            <div className="level1-side-mission flex-col items-center gap-1.5 bg-white/95 border-3 border-amber-400 rounded-3xl px-4 py-3 shadow-[0_8px_22px_rgba(15,23,42,0.08)] text-center w-full">
              <span className="text-[11px] md:text-xs font-extrabold text-amber-800 uppercase tracking-wider">
                {isStudentTurn
                  ? `${props.groupName.toUpperCase()} • SISWA ${props.studentNumber}`
                  : `BABAK SERI • ${props.stageSpec.title.toUpperCase()}`}
              </span>

              <div className="flex items-center justify-center gap-2 text-sm md:text-base font-display font-bold text-emerald-950">
                <img
                  src={standardPlayerSrc}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 object-contain shrink-0"
                />
                <span>
                  {isStudentTurn
                    ? `Satwa: ${animalTheme?.name}`
                    : props.stageSpec.subtitle}
                </span>
              </div>

              <div className="w-full grid grid-cols-3 gap-1.5 pt-1 text-[11px] font-bold">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-2 py-1 text-emerald-900">
                  <div>Selesai</div>
                  <div className="font-extrabold text-emerald-700">+20 Poin</div>
                </div>
                <div className="rounded-xl bg-sky-50 border border-sky-200 px-2 py-1 text-sky-900">
                  <div>Efisiensi</div>
                  <div className="font-extrabold text-sky-700">
                    +{liveEfficiencyBonus} Poin
                  </div>
                </div>
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-2 py-1 text-rose-900">
                  <div>Penalti</div>
                  <div className="font-extrabold text-rose-700">
                    -{obstacleHits * 2} Poin
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Way Direction Pad */}
            <DirectionPad
              ariaLabel="Kontrol Arah Mode Kelompok"
              onMove={movePlayer}
              disabled={
                isEntranceAnimating ||
                isSettingsOpen ||
                isCelebrating ||
                isTurnFinishedModalOpen ||
                isTimeUp
              }
              isSoundMuted={isVoiceMuted}
            />
          </aside>
        </div>

        {/* Center Confetti Burst on Goal Completion */}
        {isCelebrating && (
          <CelebrationConfetti key={`group-confetti-${board.signature}`} />
        )}

        {/* Turn / Stage Result Summary Modal */}
        <AnimatePresence>
          {isTurnFinishedModalOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="group-turn-result-title"
              className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-emerald-950/55 backdrop-blur-xs overflow-hidden"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.88, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 10 }}
                transition={{ type: 'spring', stiffness: 300, damping: 23 }}
                className="relative z-10 w-full max-w-md max-h-[94dvh] overflow-x-hidden overflow-y-auto bg-white rounded-[28px] border-4 border-amber-300 px-5 pt-5 pb-8 sm:px-6 sm:pt-6 sm:pb-9 text-center shadow-[0_24px_60px_rgba(6,78,59,0.34)] flex flex-col items-center gap-3"
              >
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex items-center gap-1.5">
                  <VoiceControlToggleButton size="compact" />
                  {didCompleteGoal && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!isNarrationMuted) {
                          playTurnVictoryNarration();
                        }
                      }}
                      disabled={isNarrationMuted}
                      aria-label={
                        isNarrationMuted
                          ? 'Suara narasi sedang dimatikan'
                          : 'Putar ulang ucapan selamat misi berhasil'
                      }
                      title={
                        isNarrationMuted
                          ? 'Suara narasi dimatikan'
                          : 'Putar ulang ucapan selamat'
                      }
                      className={`min-w-[38px] min-h-[38px] sm:min-w-[42px] sm:min-h-[42px] rounded-2xl border-2 flex items-center justify-center shadow-xs transition-all active:scale-95 focus-visible:outline-4 focus-visible:outline-emerald-700 ${
                        isNarrationMuted
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          : isVictoryNarrationPlaying
                            ? 'bg-sky-500 border-sky-600 text-white ring-4 ring-sky-200 cursor-pointer'
                            : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-800 cursor-pointer'
                      }`}
                    >
                      <Volume2
                        className={`w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5] ${
                          isVictoryNarrationPlaying ? 'scale-110' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                <div
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full ${props.groupIdentity.badgeBgClass} ${props.groupIdentity.badgeTextClass} font-display font-bold text-xs sm:text-sm shadow-2xs`}
                >
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isStudentTurn
                      ? `${props.groupName} · Siswa ${props.studentNumber}`
                      : `${props.groupName} · ${props.stageSpec.title}`}
                  </span>
                </div>

                <h2
                  id="group-turn-result-title"
                  className="font-display text-xl sm:text-2xl font-extrabold text-emerald-950 m-0"
                >
                  {didCompleteGoal
                    ? 'Hore! Misi Berhasil Diselesaikan!'
                    : 'Waktu Habis (60 Detik)!'}
                </h2>

                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-amber-50 border-2 border-amber-200 p-2 flex items-center justify-center">
                  <GameAssetImage
                    src={didCompleteGoal ? happyPlayerSrc : dizzyPlayerSrc}
                    alt="Karakter Selesai Giliran"
                    fallbackLabel="Satwa"
                    fallbackClassName="bg-amber-100 text-amber-900 border-amber-300"
                    className="w-full h-full object-contain"
                  />
                </div>

                {/* Detailed Score Breakdown Card */}
                <div className="w-full rounded-2xl bg-slate-50 border-2 border-slate-200 p-3.5 text-left flex flex-col gap-2 text-xs sm:text-sm font-bold text-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Poin Selesai Misi:</span>
                    </span>
                    <span className="font-extrabold text-emerald-700 tabular-nums">
                      +{computedTurnScore.completionPoints} poin
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <Footprints className="w-4 h-4 text-sky-600 shrink-0" />
                      <span>
                        Efisiensi Langkah ({computedTurnScore.stepsTaken}/
                        {computedTurnScore.optimalSteps} ·{' '}
                        {computedTurnScore.efficiencyPercent}%):
                      </span>
                    </span>
                    <span className="font-extrabold text-sky-700 tabular-nums">
                      +{computedTurnScore.efficiencyBonus} poin
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>
                        Penalti Rintangan ({computedTurnScore.obstacleHits}x tabrak):
                      </span>
                    </span>
                    <span className="font-extrabold text-rose-600 tabular-nums">
                      -{computedTurnScore.penaltyPoints} poin
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-200 pt-1.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Timer className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Sisa Waktu Tercatat:</span>
                    </span>
                    <span className="font-extrabold text-amber-700 tabular-nums">
                      {computedTurnScore.remainingSeconds} detik
                    </span>
                  </div>
                </div>

                {/* Total Earned Turn Points Pill */}
                <div className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-300 border-2 border-amber-500 px-5 py-1.5 text-amber-950 font-display font-extrabold text-base sm:text-lg shadow-[0_3px_0_#d97706] tabular-nums">
                  <Star
                    className="w-5 h-5 fill-amber-500 text-amber-800 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Skor Giliran Ini: +{computedTurnScore.totalTurnPoints} Poin
                  </span>
                </div>

                <div className="relative inline-flex w-full sm:w-auto justify-center mt-1 mb-3">
                  <button
                    type="button"
                    data-voice-primary="true"
                    onClick={handleConfirmFinish}
                    className="w-full sm:w-auto min-h-[50px] px-7 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-0.5 text-white font-display font-bold text-base sm:text-lg shadow-[0_4px_0_#047857] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-4 focus-visible:outline-amber-400"
                  >
                    <span>
                      {isStudentTurn
                        ? props.studentNumber < (props.totalStudents ?? 5)
                          ? `Lanjut ke Siswa ${props.studentNumber + 1}`
                          : `Lihat Rekap Skor ${props.groupName}`
                        : props.stageSpec.stageNumber === 1
                          ? 'Lanjut Misi Kebersihan (Tahap 2/2)'
                          : `Selesai Babak Seri ${props.groupName}`}
                    </span>
                    <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
                  </button>
                  <TapHintCursor />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
};
