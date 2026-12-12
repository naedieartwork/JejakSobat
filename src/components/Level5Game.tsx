import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Lock, X } from 'lucide-react';
import {
  coordKey,
  findHintPathSteps,
  GeneratedBoard,
  generateSolvableBoard,
  GridCoord,
  HintStep,
  isSameCoord,
} from '../data/level1Data';
import { LEVEL_5_ASSETS, LEVEL_5_CONFIG } from '../data/level5Data';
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
import { CelebrationConfetti } from './CelebrationConfetti';
import { VictoryModal } from './VictoryModal';
import { GameOverModal } from './GameOverModal';
import { LivesBar } from './LivesBar';
import { ScoreBadge } from './ScoreBadge';
import { getLevelTimeLimitSeconds, LevelTimerBar } from './LevelTimerBar';
import { AvatarFunFactBar } from './AvatarFunFactBar';
import { HintToolButton } from './HintToolButton';
import { HintCellOverlay } from './HintCellOverlay';
import { AudioSettingsMenu } from './AudioSettingsMenu';
import { ExitConfirmButton } from './ExitConfirmButton';
import { FunFactModal } from './FunFactModal';
import { MissionBriefingModal } from './MissionBriefingModal';
import { PauseButton } from './PauseButton';
import { PauseModal } from './PauseModal';
import { DirectionPad } from './DirectionPad';
import { FUN_FACTS_BY_ANIMAL, FunFactSpeaker } from '../data/funFactsData';
import { MISSION_BRIEFINGS } from '../data/missionBriefings';
import {
  AnimalSticker,
  LevelCompletionOptions,
  LevelUnlockResult,
  unlockStickerForLevel,
} from '../data/stickersData';
import { useLevelTimer } from '../hooks/useLevelTimer';
import { useSmartIdleHint } from '../hooks/useSmartIdleHint';
import { useBoardHitFeedback } from '../hooks/useBoardHitFeedback';
import { useBoardEntranceAnimation } from '../hooks/useBoardEntranceAnimation';
import { useGameplayMusic } from '../hooks/useGameplayMusic';
import { useGameplaySettingsSync } from '../hooks/useGameplaySettingsSync';
import { bgMusic } from '../utils/bgMusic';
import { ambientAudio } from '../utils/ambientAudio';
import {
  playAppleCollectSound,
  playEdgeTapSound,
  playFunFactOpenSound,
  playHintGuideVoice,
  playLockedHintSound,
  playObstacleHitSound,
  playObstacleWarningVoice,
  playStepSound,
  preloadCoreSfx,
  preloadHintGuideVoice,
  preloadObstacleWarningVoice,
  setHintGuideMuted,
  setObstacleWarningMuted,
  stopGameOverSound,
  stopHintGuideVoice,
  stopObstacleHitSound,
  stopObstacleWarningVoice,
  stopStepSound,
} from '../utils/soundFx';
import { playSoftChime } from '../utils/speech';
import { stopLocalVoice } from '../utils/localVoice';
import {
  isKeyboardControlEnabled,
  loadGameSettings,
  updateGameSettings,
} from '../utils/gameSettings';

interface Level5GameProps {
  baseScore?: number;
  onExitToHome: () => void;
  onNextLevel?: (completedScore: number) => void;
  onLevelComplete?: (options?: LevelCompletionOptions) => LevelUnlockResult;
  onViewStickerBook?: () => void;
}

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

export const Level5Game: React.FC<Level5GameProps> = ({
  baseScore = 0,
  onExitToHome,
  onNextLevel,
  onLevelComplete,
  onViewStickerBook,
}) => {
  const [board, setBoard] = useState<GeneratedBoard>(() =>
    generateSolvableBoard(LEVEL_5_CONFIG)
  );
  const [gajahPos, setGajahPos] = useState<GridCoord>(() => board.start);
  const [facing, setFacing] = useState<FacingDirection>('right');
  const [hopCount, setHopCount] = useState(0);
  const [collectedPapayas, setCollectedPapayas] = useState<string[]>([]);
  const [livesRemaining, setLivesRemaining] = useState(5);
  const [lifeLostCount, setLifeLostCount] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [earnedScore, setEarnedScore] = useState(0);
  const [floatingScores, setFloatingScores] = useState<FloatingScoreItem[]>([]);
  const [footsteps, setFootsteps] = useState<FootstepParticle[]>([]);
  const [rewardStickerInfo, setRewardStickerInfo] = useState<{
    sticker?: AnimalSticker;
    isNew: boolean;
    isFlawless: boolean;
    isBadgeNewlyUnlocked: boolean;
  } | null>(null);
  const [isDizzy, setIsDizzy] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);
  const [sparkleKey, setSparkleKey] = useState<string | null>(null);
  const [lockedHintVisible, setLockedHintVisible] = useState(false);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [showMissionBriefing, setShowMissionBriefing] = useState(true);
  const [hintsRemaining, setHintsRemaining] = useState(3);
  const [activeHintSteps, setActiveHintSteps] = useState<HintStep[]>([]);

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
  const [isPausedByUser, setIsPausedByUser] = useState(false);

  const { handleSettingsOpenChange } = useGameplaySettingsSync({
    isPausedByUser,
    setIsSettingsOpen,
    setIsVoiceMuted,
    setIsMusicMuted,
    setMusicVolume,
  });

  const [activeFunFact, setActiveFunFact] = useState<FunFactSpeaker | null>(
    null
  );
  const [factIndices, setFactIndices] = useState<Record<FunFactSpeaker, number>>({
    guru: -1,
    zookeeper: -1,
  });

  const dizzyTimerRef = useRef<number | null>(null);
  const sparkleTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const pathHintTimerRef = useRef<number | null>(null);
  const victoryTimerRef = useRef<number | null>(null);
  const gameOverTimerRef = useRef<number | null>(null);
  const floatingScoreIdRef = useRef(0);
  const floatingTimersRef = useRef<number[]>([]);
  const footstepIdRef = useRef(0);
  const footstepTimersRef = useRef<number[]>([]);

  const totalScore = baseScore + earnedScore;
  const levelDurationSeconds = getLevelTimeLimitSeconds(5);
  const collectibleKeys = useMemo(
    () => board.apples.map(coordKey),
    [board.apples]
  );
  const {
    isAnimating: isEntranceAnimating,
    wave1Class,
    getCollectiblePopClass,
    playerPopClass,
    replayEntrance,
  } = useBoardEntranceAnimation({
    isActive: !showMissionBriefing,
    boardSignature: board.signature,
    collectibleKeys,
    isMuted: isVoiceMuted,
  });

  const isTimerPaused =
    showMissionBriefing ||
    isEntranceAnimating ||
    activeFunFact !== null ||
    isSettingsOpen ||
    isPausedByUser ||
    isCelebrating ||
    isVictory ||
    isGameOver ||
    livesRemaining <= 0;

  const { remainingMs, isTimeUp, resetTimer } = useLevelTimer({
    totalSeconds: levelDurationSeconds,
    isPaused: isTimerPaused,
    onTimeUp: () => {
      stopObstacleWarningVoice();
      stopHintGuideVoice();
      if (dizzyTimerRef.current) window.clearTimeout(dizzyTimerRef.current);
      if (pathHintTimerRef.current) window.clearTimeout(pathHintTimerRef.current);
      setIsDizzy(false);
      setActiveHintSteps([]);
    },
  });

  const {
    isBoardHitAlert,
    boardShakeControls,
    triggerBoardHit,
    resetBoardHit,
  } = useBoardHitFeedback();

  const { smartHintSteps, notifyActivity } = useSmartIdleHint({
    board,
    currentPos: gajahPos,
    collectedKeys: collectedPapayas,
    isPaused: isTimerPaused || isTimeUp,
    isManualHintActive: activeHintSteps.length > 0,
  });

  const beeSwarmSet = useMemo(
    () => new Set(board.bushes.map(coordKey)),
    [board.bushes]
  );
  const papayaSet = useMemo(
    () => new Set(board.apples.map(coordKey)),
    [board.apples]
  );

  const totalPapayas = board.apples.length;
  const papayaCount = collectedPapayas.length;
  const isParentsUnlocked = papayaCount === totalPapayas;

  // Keep cheerful background music playing during Level 5 & preload local voices
  useEffect(() => {
    setObstacleWarningMuted(isVoiceMuted);
    setHintGuideMuted(isVoiceMuted);
    preloadObstacleWarningVoice();
    preloadHintGuideVoice();
    preloadCoreSfx();

    bgMusic.stop();
    bgMusic.setDucked(false);
    bgMusic.setVolume(musicVolume / 100);
    bgMusic.setMuted(isMusicMuted);
    bgMusic.preload();

    return () => {
      bgMusic.stop();
      ambientAudio.stop();
      stopLocalVoice();
      stopObstacleWarningVoice();
      stopHintGuideVoice();
      stopStepSound();
      stopObstacleHitSound();
      stopGameOverSound();
      if (dizzyTimerRef.current) window.clearTimeout(dizzyTimerRef.current);
      if (sparkleTimerRef.current) window.clearTimeout(sparkleTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      if (pathHintTimerRef.current) window.clearTimeout(pathHintTimerRef.current);
      if (victoryTimerRef.current) window.clearTimeout(victoryTimerRef.current);
      if (gameOverTimerRef.current) window.clearTimeout(gameOverTimerRef.current);
      floatingTimersRef.current.forEach((id) => window.clearTimeout(id));
      floatingTimersRef.current = [];
      footstepTimersRef.current.forEach((id) => window.clearTimeout(id));
      footstepTimersRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shouldPauseOrStopAmbient =
    showMissionBriefing ||
    activeFunFact !== null ||
    isPausedByUser ||
    isCelebrating ||
    isVictory ||
    isGameOver ||
    isTimeUp ||
    livesRemaining <= 0;

  useEffect(() => {
    ambientAudio.setVolumePercent(ambientVolume);
    ambientAudio.setMuted(isAmbientMuted);
    if (shouldPauseOrStopAmbient || isAmbientMuted || ambientVolume === 0) {
      ambientAudio.stop();
    } else {
      ambientAudio.start(5);
    }
  }, [shouldPauseOrStopAmbient, isAmbientMuted, ambientVolume]);

  useGameplayMusic({
    showMissionBriefing,
    isCelebrating,
    isVictory,
    isGameOver,
    isTimeUp,
    livesRemaining,
    isPausedByUser,
    isFunFactOpen: activeFunFact !== null,
  });

  const handleToggleVoice = () => {
    const nextMuted = !isVoiceMuted;
    setIsVoiceMuted(nextMuted);
    setObstacleWarningMuted(nextMuted);
    setHintGuideMuted(nextMuted);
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
    if (!nextMuted && !shouldPauseOrStopAmbient && ambientVolume > 0) {
      ambientAudio.start(5);
    }
  };

  const handleAmbientVolumeChange = (nextVal: number) => {
    setAmbientVolume(nextVal);
    ambientAudio.setVolumePercent(nextVal);
    if (nextVal === 0) {
      setIsAmbientMuted(true);
    } else {
      if (isAmbientMuted) {
        setIsAmbientMuted(false);
      }
      if (!shouldPauseOrStopAmbient) {
        ambientAudio.start(5);
      }
    }
  };

  const handleOpenFunFact = useCallback(
    (speaker: FunFactSpeaker) => {
      if (
        showMissionBriefing ||
        isEntranceAnimating ||
        isSettingsOpen ||
        isPausedByUser ||
        isCelebrating ||
        isVictory ||
        isGameOver ||
        isTimeUp
      ) {
        return;
      }
      bgMusic.pause();
      stopObstacleWarningVoice();
      stopHintGuideVoice();
      if (!isVoiceMuted) {
        playFunFactOpenSound(speaker);
      }
      const total = FUN_FACTS_BY_ANIMAL.gajah[speaker].length;
      setFactIndices((prev) => ({
        ...prev,
        [speaker]: (prev[speaker] + 1) % total,
      }));
      setActiveFunFact(speaker);
    },
    [
      showMissionBriefing,
      isEntranceAnimating,
      isSettingsOpen,
      isPausedByUser,
      isCelebrating,
      isVictory,
      isGameOver,
      isTimeUp,
      isVoiceMuted,
    ]
  );

  const handleNextFunFact = useCallback(() => {
    if (!activeFunFact) return;
    const total = FUN_FACTS_BY_ANIMAL.gajah[activeFunFact].length;
    setFactIndices((prev) => ({
      ...prev,
      [activeFunFact]: (prev[activeFunFact] + 1) % total,
    }));
  }, [activeFunFact]);

  const handleCloseFunFact = useCallback(() => {
    stopLocalVoice();
    setActiveFunFact(null);
    bgMusic.resume();
  }, []);

  const handleUseHint = useCallback(() => {
    if (
      showMissionBriefing ||
      isEntranceAnimating ||
      isSettingsOpen ||
      isPausedByUser ||
      isCelebrating ||
      isVictory ||
      isGameOver ||
      isTimeUp ||
      livesRemaining <= 0 ||
      activeFunFact !== null ||
      hintsRemaining <= 0 ||
      activeHintSteps.length > 0
    ) {
      return;
    }

    const hintSteps = findHintPathSteps(board, gajahPos, collectedPapayas, 3);
    if (hintSteps.length === 0) return;

    notifyActivity();
    setHintsRemaining((prev) => Math.max(0, prev - 1));
    setActiveHintSteps(hintSteps);

    playHintGuideVoice(isVoiceMuted);

    if (pathHintTimerRef.current) {
      window.clearTimeout(pathHintTimerRef.current);
    }
    pathHintTimerRef.current = window.setTimeout(() => {
      setActiveHintSteps([]);
    }, 3800);
  }, [
    showMissionBriefing,
    isEntranceAnimating,
    isSettingsOpen,
    isPausedByUser,
    isCelebrating,
    isVictory,
    isGameOver,
    isTimeUp,
    livesRemaining,
    activeFunFact,
    hintsRemaining,
    activeHintSteps.length,
    board,
    gajahPos,
    collectedPapayas,
    isVoiceMuted,
    notifyActivity,
  ]);

  const handleReset = useCallback(() => {
    stopLocalVoice();
    stopObstacleWarningVoice();
    stopHintGuideVoice();
    stopStepSound();
    stopObstacleHitSound();
    stopGameOverSound();
    resetBoardHit();
    if (dizzyTimerRef.current) window.clearTimeout(dizzyTimerRef.current);
    if (sparkleTimerRef.current) window.clearTimeout(sparkleTimerRef.current);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    if (pathHintTimerRef.current) window.clearTimeout(pathHintTimerRef.current);
    if (victoryTimerRef.current) window.clearTimeout(victoryTimerRef.current);
    if (gameOverTimerRef.current) window.clearTimeout(gameOverTimerRef.current);
    floatingTimersRef.current.forEach((id) => window.clearTimeout(id));
    floatingTimersRef.current = [];
    footstepTimersRef.current.forEach((id) => window.clearTimeout(id));
    footstepTimersRef.current = [];

    const nextBoard = generateSolvableBoard(LEVEL_5_CONFIG, board.signature);
    setBoard(nextBoard);
    setGajahPos(nextBoard.start);
    setFacing('right');
    setHopCount(0);
    setCollectedPapayas([]);
    setLivesRemaining(5);
    setLifeLostCount(0);
    setIsGameOver(false);
    setEarnedScore(0);
    setFloatingScores([]);
    setFootsteps([]);
    setIsDizzy(false);
    setSparkleKey(null);
    setLockedHintVisible(false);
    setActiveHintSteps([]);
    setHintsRemaining(3);
    setActiveFunFact(null);
    setIsCelebrating(false);
    setIsVictory(false);
    setRewardStickerInfo(null);
    setIsSettingsOpen(false);
    setIsPausedByUser(false);
    notifyActivity();
    resetTimer();

    setShowMissionBriefing(false);
    replayEntrance();
    bgMusic.stop();
    bgMusic.start();
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
  }, [
    board.signature,
    isMusicMuted,
    isVoiceMuted,
    notifyActivity,
    replayEntrance,
    resetBoardHit,
    resetTimer,
  ]);

  const handlePauseGame = useCallback(() => {
    if (
      showMissionBriefing ||
      isEntranceAnimating ||
      isSettingsOpen ||
      isPausedByUser ||
      isCelebrating ||
      isVictory ||
      isGameOver ||
      isTimeUp ||
      livesRemaining <= 0 ||
      activeFunFact !== null
    ) {
      return;
    }
    bgMusic.pause();
    stopLocalVoice();
    stopObstacleWarningVoice();
    stopHintGuideVoice();
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
    setIsPausedByUser(true);
  }, [
    showMissionBriefing,
    isEntranceAnimating,
    isSettingsOpen,
    isPausedByUser,
    isCelebrating,
    isVictory,
    isGameOver,
    isTimeUp,
    livesRemaining,
    activeFunFact,
    isVoiceMuted,
  ]);

  const handleResumeGame = useCallback(() => {
    setIsPausedByUser(false);
    if (!isMusicMuted) {
      bgMusic.resume();
    }
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
  }, [isMusicMuted, isVoiceMuted]);

  const moveGajah = useCallback(
    (dRow: number, dCol: number) => {
      if (
        showMissionBriefing ||
        isEntranceAnimating ||
        isSettingsOpen ||
        isPausedByUser ||
        isCelebrating ||
        isVictory ||
        isGameOver ||
        isTimeUp ||
        livesRemaining <= 0 ||
        activeFunFact !== null
      ) {
        return;
      }

      notifyActivity();

      const nextRow = gajahPos.row + dRow;
      const nextCol = gajahPos.col + dCol;

      // Stay cleanly inside the 5x5 grid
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

      // 1. Check angry bee swarm (kawanan lebah marah) collision
      if (beeSwarmSet.has(targetKey)) {
        playObstacleHitSound(isVoiceMuted);
        playObstacleWarningVoice(isVoiceMuted);
        triggerBoardHit();
        const nextLives = Math.max(0, livesRemaining - 1);
        setLivesRemaining(nextLives);
        setLifeLostCount((prev) => prev + 1);
        setIsDizzy(true);
        setShakeCount((prev) => prev + 1);

        if (dizzyTimerRef.current) {
          window.clearTimeout(dizzyTimerRef.current);
        }

        if (nextLives === 0) {
          if (gameOverTimerRef.current) {
            window.clearTimeout(gameOverTimerRef.current);
          }
          gameOverTimerRef.current = window.setTimeout(() => {
            setIsDizzy(false);
            setIsGameOver(true);
          }, 520);
        } else {
          dizzyTimerRef.current = window.setTimeout(() => {
            setIsDizzy(false);
          }, 1200);
        }
        return;
      }

      // 2. Check Orang Tua Gajah destination before all 5 papayas are collected
      if (isSameCoord(target, board.finish) && !isParentsUnlocked) {
        if (!isVoiceMuted) {
          playLockedHintSound();
        }
        setLockedHintVisible(true);
        if (hintTimerRef.current) {
          window.clearTimeout(hintTimerRef.current);
        }
        hintTimerRef.current = window.setTimeout(() => {
          setLockedHintVisible(false);
        }, 2300);
        return;
      }

      // 3. Valid move: advance Gajah, spawn footstep trail, and clear active path hint
      if (pathHintTimerRef.current) {
        window.clearTimeout(pathHintTimerRef.current);
        pathHintTimerRef.current = null;
      }
      setActiveHintSteps([]);

      const stepId = ++footstepIdRef.current;
      setFootsteps((prev) => [
        ...prev,
        {
          id: stepId,
          coord: gajahPos,
          angleDeg: getStepAngleDeg(dRow, dCol),
          isMirrored: stepId % 2 === 1,
        },
      ]);
      const footstepTimer = window.setTimeout(() => {
        setFootsteps((prev) => prev.filter((item) => item.id !== stepId));
        footstepTimersRef.current = footstepTimersRef.current.filter(
          (id) => id !== footstepTimer
        );
      }, 1000);
      footstepTimersRef.current.push(footstepTimer);

      setGajahPos(target);
      setHopCount((prev) => prev + 1);
      playStepSound(isVoiceMuted);

      // Check fresh papaya collection (+10 score & floating popup)
      if (papayaSet.has(targetKey) && !collectedPapayas.includes(targetKey)) {
        setCollectedPapayas((prev) => [...prev, targetKey]);
        setEarnedScore((prev) => prev + 10);
        setSparkleKey(targetKey);

        const floatId = ++floatingScoreIdRef.current;
        setFloatingScores((prev) => [...prev, { id: floatId, coord: target }]);
        const floatTimer = window.setTimeout(() => {
          setFloatingScores((prev) => prev.filter((item) => item.id !== floatId));
          floatingTimersRef.current = floatingTimersRef.current.filter(
            (id) => id !== floatTimer
          );
        }, 1050);
        floatingTimersRef.current.push(floatTimer);

        if (!isVoiceMuted) {
          playAppleCollectSound();
        }
        if (sparkleTimerRef.current) {
          window.clearTimeout(sparkleTimerRef.current);
        }
        sparkleTimerRef.current = window.setTimeout(() => {
          setSparkleKey(null);
        }, 780);
        return;
      }

      // Check victory upon reaching Elephant Parents after collecting all 5 papayas
      if (isSameCoord(target, board.finish) && isParentsUnlocked) {
        stopObstacleWarningVoice();
        stopHintGuideVoice();
        setIsCelebrating(true);
        if (victoryTimerRef.current) {
          window.clearTimeout(victoryTimerRef.current);
        }
        victoryTimerRef.current = window.setTimeout(() => {
          const isFlawless = lifeLostCount === 0;
          const result = onLevelComplete
            ? onLevelComplete({ isFlawless })
            : unlockStickerForLevel(5, { isFlawless });
          setRewardStickerInfo({
            sticker: result.sticker,
            isNew: result.isNewlyUnlocked,
            isFlawless,
            isBadgeNewlyUnlocked: result.isAchievementBadgeNewlyUnlocked,
          });
          setIsVictory(true);
        }, 520);
        return;
      }
    },
    [
      showMissionBriefing,
      isEntranceAnimating,
      isSettingsOpen,
      isPausedByUser,
      isCelebrating,
      isVictory,
      isGameOver,
      isTimeUp,
      livesRemaining,
      lifeLostCount,
      activeFunFact,
      gajahPos,
      board.gridSize,
      board.finish,
      beeSwarmSet,
      papayaSet,
      isVoiceMuted,
      isParentsUnlocked,
      collectedPapayas,
      onLevelComplete,
      notifyActivity,
      triggerBoardHit,
    ]
  );

  // Keyboard support: Arrow Keys & WASD
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        showMissionBriefing ||
        isEntranceAnimating ||
        isSettingsOpen ||
        isPausedByUser ||
        isCelebrating ||
        isVictory ||
        isGameOver ||
        isTimeUp ||
        livesRemaining <= 0 ||
        activeFunFact !== null ||
        !isKeyboardControlEnabled()
      ) {
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          moveGajah(-1, 0);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          moveGajah(1, 0);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          moveGajah(0, -1);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          moveGajah(0, 1);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    moveGajah,
    showMissionBriefing,
    isEntranceAnimating,
    isSettingsOpen,
    isPausedByUser,
    isCelebrating,
    isVictory,
    isGameOver,
    isTimeUp,
    livesRemaining,
    activeFunFact,
  ]);

  const cells: GridCoord[] = [];
  for (let r = 0; r < board.gridSize; r++) {
    for (let c = 0; c < board.gridSize; c++) {
      cells.push({ row: r, col: c });
    }
  }

  const gridClass = GRID_CLASS_MAP[board.gridSize] ?? 'grid-cols-5 grid-rows-5';
  const playerCellSizeClass =
    PLAYER_CELL_SIZE_MAP[board.gridSize] ?? 'w-[20%] h-[20%]';
  const isManualHint = activeHintSteps.length > 0;
  const displayedHintSteps = isManualHint ? activeHintSteps : smartHintSteps;

  return (
    <MotionConfig reducedMotion="user">
      <main className="level1-main h-dvh max-h-dvh overflow-hidden flex flex-col w-full max-w-5xl mx-auto px-3 sm:px-5 pt-2.5 pb-3 sm:pt-3.5 sm:pb-4 gap-2">
        {/* Compact Top HUD */}
        <header className="w-full flex flex-col gap-1.5 shrink-0 z-30">
          <div className="flex items-center justify-between gap-1.5 sm:gap-2">
            {/* Level Location + Total Score + Countdown Timer Capsules */}
            <div className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0">
              <div
                aria-label="Lokasi Saat Ini: Level 5"
                className="min-h-[40px] sm:min-h-[44px] px-2 sm:px-3.5 py-1.5 rounded-2xl bg-white/95 border-2 border-emerald-300 text-emerald-950 font-display font-bold text-xs sm:text-base flex items-center gap-1 sm:gap-2 shadow-xs whitespace-nowrap shrink-0"
              >
                <span
                  className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-sky-500 shrink-0"
                  aria-hidden="true"
                />
                <span>Level 5</span>
              </div>

              <ScoreBadge score={totalScore} />

              <LevelTimerBar
                remainingMs={remainingMs}
                totalSeconds={levelDurationSeconds}
                isPaused={isTimerPaused}
              />
            </div>

            {/* Desktop & Landscape: 5 Character Lives Bar */}
            <div className="hidden md:flex landscape:flex items-center justify-center shrink-0">
              <LivesBar
                livesRemaining={livesRemaining}
                characterSrc={LEVEL_5_ASSETS.gajahStandar}
                characterName="Bayi Gajah"
                lostTriggerCount={lifeLostCount}
              />
            </div>

            {/* Top-Right Pause (Desktop/Landscape) + Audio Settings Gear + Exit (X) to Home */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <div className="hidden md:inline-flex landscape:inline-flex">
                <PauseButton
                  size="standard"
                  onClick={handlePauseGame}
                  isPaused={isPausedByUser}
                  disabled={
                    showMissionBriefing ||
                    isEntranceAnimating ||
                    isCelebrating ||
                    isVictory ||
                    isGameOver ||
                    isTimeUp ||
                    livesRemaining <= 0 ||
                    activeFunFact !== null
                  }
                />
              </div>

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
                onOpenChange={handleSettingsOpenChange}
              />

              <ExitConfirmButton
                onOpenChange={handleSettingsOpenChange}
                onConfirmExit={onExitToHome}
                message="Petualangan saat ini akan dihentikan dan kembali ke halaman utama."
              />
            </div>
          </div>

          {/* Unified Portrait Row: Compact Mission Capsule (Left) + Pause (Center) + 5 Character Lives (Right) */}
          <div className="level-top-mission-lives-row w-full items-center justify-between gap-1 min-[390px]:gap-1.5 sm:gap-2">
            <div className="w-fit min-w-0 shrink flex items-center gap-1 sm:gap-1.5 bg-white/95 border-2 border-amber-300 rounded-2xl px-1.5 sm:px-3 py-1 shadow-xs font-display font-bold text-[10px] min-[390px]:text-[11px] sm:text-xs text-slate-800 whitespace-nowrap">
              <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
                <img
                  src={LEVEL_5_ASSETS.buahPepaya}
                  alt="Pepaya"
                  referrerPolicy="no-referrer"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain inline-block shrink-0"
                />
                <span>
                  Pepaya:{' '}
                  <span className="text-orange-600">
                    {papayaCount}/{totalPapayas}
                  </span>
                </span>
              </span>
              <span aria-hidden="true" className="text-amber-600 shrink-0">
                ➔
              </span>
              <span
                className={`inline-flex items-center gap-1 min-w-0 ${
                  isParentsUnlocked ? 'text-emerald-700' : 'text-slate-700'
                }`}
              >
                <img
                  src={LEVEL_5_ASSETS.gajahKhawatir}
                  alt="Orang Tua Gajah"
                  referrerPolicy="no-referrer"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain inline-block shrink-0"
                />
                <span className="truncate">Orang Tua Gajah</span>
              </span>
            </div>

            <PauseButton
              size="compact"
              onClick={handlePauseGame}
              isPaused={isPausedByUser}
              disabled={
                showMissionBriefing ||
                isEntranceAnimating ||
                isCelebrating ||
                isVictory ||
                isGameOver ||
                isTimeUp ||
                livesRemaining <= 0 ||
                activeFunFact !== null
              }
            />

            <LivesBar
              livesRemaining={livesRemaining}
              characterSrc={LEVEL_5_ASSETS.gajahStandar}
              characterName="Bayi Gajah"
              lostTriggerCount={lifeLostCount}
            />
          </div>
        </header>

        {/* Main Play Area: Portrait Stacked vs Desktop/Landscape 2-Column */}
        <div
          className={`level1-play-area transition-[filter] duration-200 ${
            isPausedByUser ? 'blur-[4px] pointer-events-none select-none' : ''
          }`}
        >
          {/* Portrait: Avatars & Hint Button aligned directly above the 5x5 Maze Board */}
          <div className="flex flex-col items-start justify-center gap-1.5 shrink-0">
            <div className="level-board-funfact-portrait w-full items-center justify-between gap-2">
              <AvatarFunFactBar onSelectSpeaker={handleOpenFunFact} />
              <HintToolButton
                hintsRemaining={hintsRemaining}
                isHintActive={activeHintSteps.length > 0}
                disabled={
                  showMissionBriefing ||
                  isEntranceAnimating ||
                  isSettingsOpen ||
                  isPausedByUser ||
                  isCelebrating ||
                  isVictory ||
                  isGameOver ||
                  isTimeUp ||
                  livesRemaining <= 0 ||
                  activeFunFact !== null
                }
                onUseHint={handleUseHint}
              />
            </div>

            <motion.section
              animate={boardShakeControls}
              aria-label="Papan Labirin Level 5: Menuju Orang Tua Gajah"
              className={`level1-board-size relative aspect-square shrink-0 rounded-3xl border-4 border-emerald-500 bg-emerald-200/90 p-2 sm:p-2.5 shadow-[0_14px_34px_rgba(6,78,59,0.2)] transition-[border-color,box-shadow] duration-200 ${
                isBoardHitAlert ? 'maze-board-hit-alert' : ''
              }`}
            >
              {/* Dynamic 5x5 Grid Cells */}
              <div
                className={`maze-board-grid relative w-full h-full grid ${gridClass} rounded-2xl overflow-hidden border-2 border-emerald-400/80 bg-emerald-50`}
              >
                {cells.map((cell) => {
                  const key = coordKey(cell);
                  const isCheckerAlt = (cell.row + cell.col) % 2 === 1;
                  const isStart = isSameCoord(cell, board.start);
                  const isFinish = isSameCoord(cell, board.finish);
                  const isBeeSwarm = beeSwarmSet.has(key);
                  const hasPapaya =
                    papayaSet.has(key) && !collectedPapayas.includes(key);
                  const showSparkle = sparkleKey === key;
                  const matchedHintStep = displayedHintSteps.find((step) =>
                    isSameCoord(cell, step.nextCell)
                  );

                  return (
                    <div
                      key={`${board.signature}-${key}`}
                      className={`relative border border-emerald-300/70 flex items-center justify-center p-0.5 sm:p-1 transition-colors duration-300 ${
                        isFinish && isParentsUnlocked
                          ? 'bg-gradient-to-br from-amber-200 via-yellow-100 to-emerald-200 ring-2 ring-inset ring-amber-400 shadow-[inset_0_0_20px_rgba(251,191,36,0.65)]'
                          : isFinish
                            ? 'bg-emerald-100/95'
                            : isStart
                              ? 'bg-amber-50/90'
                              : isCheckerAlt
                                ? 'bg-lime-100/80'
                                : 'bg-emerald-50/95'
                      }`}
                    >
                      {/* Angry Bee Swarm Obstacle (76%) */}
                      {isBeeSwarm && (
                        <div
                          className={`w-[76%] h-[76%] flex items-center justify-center ${wave1Class}`}
                        >
                          <GameAssetImage
                            src={LEVEL_5_ASSETS.lebahMarah}
                            alt="Kawanan Lebah Marah"
                            fallbackLabel="Lebah"
                            fallbackClassName="bg-amber-100 text-amber-950 border-amber-500"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}

                      {/* Collectible Fresh Papaya Item */}
                      <AnimatePresence>
                        {hasPapaya && (
                          <CollectibleItem
                            src={LEVEL_5_ASSETS.buahPepaya}
                            alt="Buah Pepaya Segar"
                            fallbackLabel="Pepaya"
                            fallbackClassName="bg-orange-100 text-orange-900 border-orange-300"
                            entranceClassName={getCollectiblePopClass(key)}
                          />
                        )}
                      </AnimatePresence>

                      {/* Magical Twinkling Star Particle Burst on Papaya Pickup */}
                      <AnimatePresence>
                        {showSparkle && <CollectibleBurst />}
                      </AnimatePresence>

                      {/* Multi-Step Path Hint Highlight & Avatar Murid Guide */}
                      <AnimatePresence>
                        {matchedHintStep && (
                          <HintCellOverlay
                            direction={matchedHintStep.direction}
                            stepIndex={matchedHintStep.stepIndex}
                            isDestination={matchedHintStep.isDestination}
                            variant={isManualHint ? 'manual' : 'smart'}
                          />
                        )}
                      </AnimatePresence>

                      {/* Finish: Orang Tua Gajah (80%) */}
                      {isFinish && (
                        <div
                          className={`relative w-full h-full flex items-center justify-center ${wave1Class}`}
                        >
                          <div
                            className={`w-[82%] h-[82%] flex items-center justify-center transition-all duration-300 ${
                              isParentsUnlocked
                                ? 'drop-shadow-[0_0_10px_rgba(251,191,36,0.9)] scale-105'
                                : 'opacity-95'
                            }`}
                          >
                            <GameAssetImage
                              src={LEVEL_5_ASSETS.gajahKhawatir}
                              alt="Orang Tua Gajah Menunggu"
                              fallbackLabel="Orang Tua Gajah"
                              fallbackClassName="bg-sky-100 text-sky-950 border-sky-400"
                              className="w-full h-full object-contain"
                            />
                          </div>

                          {/* Lock/Papaya Badge while papaya < 5 */}
                          {!isParentsUnlocked && (
                            <div
                              title="Kumpulkan semua buah pepaya dulu"
                              className="absolute top-0.5 right-0.5 bg-amber-100 border border-amber-400 rounded-full px-1 py-0.5 text-[9px] font-bold text-amber-950 flex items-center gap-0.5 shadow-xs"
                            >
                              <Lock
                                className="w-2.5 h-2.5 text-amber-700 shrink-0"
                                aria-hidden="true"
                              />
                              <img
                                src={LEVEL_5_ASSETS.buahPepaya}
                                alt="Pepaya"
                                referrerPolicy="no-referrer"
                                className="w-3 h-3 object-contain inline-block shrink-0"
                              />
                            </div>
                          )}

                          {/* Unlocked Label */}
                          {isParentsUnlocked && (
                            <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 bg-emerald-600 text-white font-display font-bold text-[8px] sm:text-[10px] px-1.5 py-0.5 rounded-full whitespace-nowrap shadow-xs">
                              Tiba!
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Animated Footstep Trail Particles on Visited Grid Cells */}
                <FootstepsLayer
                  items={footsteps}
                  gridSize={board.gridSize}
                  animal="gajah"
                />

                {/* Smoothly Animated Bayi Gajah Player Overlay */}
                <AnimatedMazePlayer
                  boardSignature={board.signature}
                  pos={gajahPos}
                  cellSizeClass={playerCellSizeClass}
                  defaultFacing="right"
                  facing={facing}
                  hopTrigger={hopCount}
                  isDizzy={isDizzy}
                  shakeCount={shakeCount}
                  isPaused={isTimerPaused}
                  standardSrc={LEVEL_5_ASSETS.gajahStandar}
                  dizzySrc={LEVEL_5_ASSETS.gajahPusing}
                  standardAlt="Bayi Gajah Kecil"
                  dizzyAlt="Bayi Gajah Terkejut Dikelilingi Lebah"
                  standardFallback="Bayi Gajah"
                  dizzyFallback="Aduh!"
                  normalFallbackClassName="bg-sky-100 text-sky-900 border-sky-400"
                  sizePercentClass="w-[86%] h-[86%]"
                  entranceClassName={playerPopClass}
                />
              </div>

              {/* Floating +10 Score Popups over collected items */}
              <FloatingScoreLayer items={floatingScores} gridSize={board.gridSize} />

              {/* Short Speech Bubble Hint if reaching parents before collecting all 5 papayas */}
              <AnimatePresence>
                {lockedHintVisible && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.94 }}
                    className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-50 bg-white border-3 border-amber-400 text-amber-950 font-display font-bold text-xs sm:text-sm px-3.5 py-2 rounded-2xl shadow-lg whitespace-nowrap inline-flex items-center gap-1.5"
                  >
                    <span>Kumpulkan semua pepaya dulu yuk!</span>
                    <img
                      src={LEVEL_5_ASSETS.buahPepaya}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 object-contain inline-block shrink-0"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          </div>

          {/* Right Panel on Desktop & Landscape / Bottom Controls on Phone Portrait */}
          <aside className="level1-side-panel shrink-0">
            {/* Desktop & Landscape: Avatars + Hint Tool Button aligned above Mission Card */}
            <div className="level1-side-mission w-full items-center justify-between gap-2">
              <AvatarFunFactBar onSelectSpeaker={handleOpenFunFact} />
              <HintToolButton
                hintsRemaining={hintsRemaining}
                isHintActive={activeHintSteps.length > 0}
                disabled={
                  showMissionBriefing ||
                  isEntranceAnimating ||
                  isSettingsOpen ||
                  isPausedByUser ||
                  isCelebrating ||
                  isVictory ||
                  isGameOver ||
                  isTimeUp ||
                  livesRemaining <= 0 ||
                  activeFunFact !== null
                }
                onUseHint={handleUseHint}
              />
            </div>

            {/* Mission Summary Card (Visible on Desktop & Landscape right column) */}
            <div className="level1-side-mission flex-col items-center gap-1 md:gap-1.5 bg-white/95 border-3 border-amber-300 rounded-3xl px-4 py-2.5 md:px-5 md:py-3.5 shadow-[0_8px_22px_rgba(15,23,42,0.08)] text-center w-full">
              <span className="text-[11px] md:text-xs font-extrabold text-emerald-800 uppercase tracking-wider">
                LEVEL 5 • ORANG TUA GAJAH
              </span>
              <div className="inline-flex items-center justify-center gap-2 font-display font-bold text-base md:text-xl text-slate-800 tabular-nums">
                <img
                  src={LEVEL_5_ASSETS.buahPepaya}
                  alt="Pepaya"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 object-contain inline-block shrink-0"
                />
                <span>
                  Pepaya:{' '}
                  <span className="text-orange-600">
                    {papayaCount}/{totalPapayas}
                  </span>
                </span>
              </div>
              <span
                className={`inline-flex items-center justify-center gap-1.5 text-xs md:text-sm font-bold ${
                  isParentsUnlocked ? 'text-emerald-700' : 'text-amber-800'
                }`}
              >
                <img
                  src={LEVEL_5_ASSETS.gajahKhawatir}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 object-contain inline-block shrink-0"
                />
                <span>
                  {isParentsUnlocked
                    ? 'Ayo Temui Orang Tua Gajah!'
                    : `Kumpulkan ${totalPapayas} pepaya dulu`}
                </span>
              </span>
            </div>

            {/* Single-Row Horizontal 4-Way Cursor Buttons inside Frosted Glass Panel */}
            <DirectionPad
              ariaLabel="Kontrol Arah Bayi Gajah"
              onMove={moveGajah}
              disabled={
                showMissionBriefing ||
                isEntranceAnimating ||
                isSettingsOpen ||
                isPausedByUser ||
                isCelebrating ||
                isVictory ||
                isGameOver ||
                isTimeUp ||
                livesRemaining <= 0 ||
                activeFunFact !== null
              }
              isSoundMuted={isVoiceMuted}
            />
          </aside>
        </div>

        {/* Fun Fact Pop-up Dialog */}
        <AnimatePresence>
          {activeFunFact && (
            <FunFactModal
              speaker={activeFunFact}
              animal="gajah"
              factText={
                FUN_FACTS_BY_ANIMAL.gajah[activeFunFact][
                  Math.max(0, factIndices[activeFunFact])
                ]
              }
              factIndex={Math.max(0, factIndices[activeFunFact])}
              totalFacts={FUN_FACTS_BY_ANIMAL.gajah[activeFunFact].length}
              isVoiceMuted={isVoiceMuted}
              onNextFact={handleNextFunFact}
              onClose={handleCloseFunFact}
            />
          )}
        </AnimatePresence>

        {/* Mission Briefing Modal (No Audio Yet -> Speaker Icon Hidden) */}
        <AnimatePresence>
          {showMissionBriefing && (
            <MissionBriefingModal
              mission={MISSION_BRIEFINGS[5]}
              isVoiceMuted={isVoiceMuted}
              onStartMission={() => {
                setShowMissionBriefing(false);
                bgMusic.start();
              }}
            />
          )}
        </AnimatePresence>

        {/* Pause ("Istirahat Dulu") Modal */}
        <AnimatePresence>
          {isPausedByUser && (
            <PauseModal
              levelNumber={5}
              characterSrc={LEVEL_5_ASSETS.gajahStandar}
              characterAlt="Bayi Gajah Kecil"
              characterFallback="Bayi Gajah"
              onResume={handleResumeGame}
            />
          )}
        </AnimatePresence>

        {/* Game Over / Time Up Retry Modal */}
        <AnimatePresence>
          {(isGameOver || isTimeUp) && (
            <GameOverModal
              levelNumber={5}
              reason={isTimeUp ? 'timeout' : 'lives'}
              animalSrc={LEVEL_5_ASSETS.gajahPusing}
              animalAlt={
                isTimeUp
                  ? 'Waktu Level 5 Habis'
                  : 'Bayi Gajah Terkejut Dikelilingi Lebah'
              }
              animalFallback="Bayi Gajah"
              isSoundMuted={isVoiceMuted}
              onRetryLevel={handleReset}
            />
          )}
        </AnimatePresence>

        {/* Center-Screen Celebration Confetti Burst on Goal Reached */}
        {isCelebrating && (
          <CelebrationConfetti key={`confetti-${board.signature}`} />
        )}

        {/* Victory Modal Level 5 (Stage 1 Checkpoint before Bonus Level) */}
        {isVictory && (
          <VictoryModal
            isVoiceMuted={isVoiceMuted}
            onPlayAgain={handleReset}
            totalScore={totalScore}
            levelNumber={5}
            earnedSticker={rewardStickerInfo?.sticker}
            isNewSticker={rewardStickerInfo?.isNew}
            isFlawlessRun={rewardStickerInfo?.isFlawless}
            isAchievementBadgeNewlyUnlocked={
              rewardStickerInfo?.isBadgeNewlyUnlocked
            }
            onNextLevel={onNextLevel ? () => onNextLevel(totalScore) : undefined}
            nextLevelLabel="Lanjut ke Level Bonus"
            onViewStickerBook={onViewStickerBook}
            happyAnimalSrc={LEVEL_5_ASSETS.gajahSenang}
            happyAnimalAlt="Bayi Gajah Memeluk Ayah dan Ibu Gajah Dengan Bahagia"
            happyAnimalFallback="Reuni Gajah Bahagia"
            messageContent={
              <>
                Hore!{' '}
                <span className="text-sky-700 font-extrabold">Bayi gajah</span>{' '}
                sudah mengumpulkan semua{' '}
                <span className="text-orange-600 font-extrabold">
                  buah pepaya
                </span>{' '}
                dan kembali ke pelukan{' '}
                <span className="text-emerald-700 font-extrabold">
                  Ayah dan Ibu
                </span>{' '}
                dengan selamat!{' '}
                <span className="block mt-1.5 text-amber-800 font-extrabold">
                  Ingat ya, selalu tetap berada di dekat orang tua saat
                  bepergian!
                </span>
              </>
            }
            comingSoonLabel="Tahap 1 Selesai!"
            comingSoonNotice="Pencapaian Tahap 1 Selesai! Kamu sudah membantu Rusa, Kelinci, Kucing, Bayi Kambing, dan Bayi Gajah! Level Bonus seru segera hadir!"
          />
        )}
      </main>
    </MotionConfig>
  );
};
