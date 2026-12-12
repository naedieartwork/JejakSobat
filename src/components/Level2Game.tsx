import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  Lock,
  X,
} from 'lucide-react';
import {
  coordKey,
  findHintPathSteps,
  GeneratedBoard,
  generateSolvableBoard,
  GridCoord,
  HintStep,
  isSameCoord,
} from '../data/level1Data';
import { LEVEL_2_ASSETS, LEVEL_2_CONFIG } from '../data/level2Data';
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

interface Level2GameProps {
  baseScore?: number;
  onExitToHome: () => void;
  onNextLevel: (completedScore: number) => void;
  onLevelComplete?: (options?: LevelCompletionOptions) => LevelUnlockResult;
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

export const Level2Game: React.FC<Level2GameProps> = ({
  baseScore = 0,
  onExitToHome,
  onNextLevel,
  onLevelComplete,
}) => {
  const [board, setBoard] = useState<GeneratedBoard>(() =>
    generateSolvableBoard(LEVEL_2_CONFIG)
  );
  const [kelinciPos, setKelinciPos] = useState<GridCoord>(() => board.start);
  const [facing, setFacing] = useState<FacingDirection>('left');
  const [hopCount, setHopCount] = useState(0);
  const [collectedCarrots, setCollectedCarrots] = useState<string[]>([]);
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
  const levelDurationSeconds = getLevelTimeLimitSeconds(2);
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
    currentPos: kelinciPos,
    collectedKeys: collectedCarrots,
    isPaused: isTimerPaused || isTimeUp,
    isManualHintActive: activeHintSteps.length > 0,
  });

  const fenceSet = useMemo(
    () => new Set(board.bushes.map(coordKey)),
    [board.bushes]
  );
  const carrotSet = useMemo(
    () => new Set(board.apples.map(coordKey)),
    [board.apples]
  );

  const totalCarrots = board.apples.length;
  const carrotsCount = collectedCarrots.length;
  const isHutchUnlocked = carrotsCount === totalCarrots;

  // Keep cheerful background music playing during Level 2 & preload warning/hint audio
  useEffect(() => {
    setObstacleWarningMuted(isVoiceMuted);
    setHintGuideMuted(isVoiceMuted);
    preloadCoreSfx();
    preloadObstacleWarningVoice();
    preloadHintGuideVoice();

    bgMusic.stop();
    bgMusic.setDucked(false);
    bgMusic.setVolume(musicVolume / 100);
    bgMusic.setMuted(isMusicMuted);
    bgMusic.preload();

    return () => {
      bgMusic.stop();
      ambientAudio.stop();
      stopLocalVoice();
      stopStepSound();
      stopObstacleHitSound();
      stopGameOverSound();
      stopObstacleWarningVoice();
      stopHintGuideVoice();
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
      ambientAudio.start(2);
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
      ambientAudio.start(2);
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
        ambientAudio.start(2);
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
      const total = FUN_FACTS_BY_ANIMAL.kelinci[speaker].length;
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
    const total = FUN_FACTS_BY_ANIMAL.kelinci[activeFunFact].length;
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

    const hintSteps = findHintPathSteps(board, kelinciPos, collectedCarrots, 3);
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
    kelinciPos,
    collectedCarrots,
    isVoiceMuted,
    notifyActivity,
  ]);

  const handleReset = useCallback(() => {
    stopLocalVoice();
    stopStepSound();
    stopObstacleHitSound();
    stopGameOverSound();
    stopObstacleWarningVoice();
    stopHintGuideVoice();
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

    const nextBoard = generateSolvableBoard(LEVEL_2_CONFIG, board.signature);
    setBoard(nextBoard);
    setKelinciPos(nextBoard.start);
    setFacing('left');
    setHopCount(0);
    setCollectedCarrots([]);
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

  const moveKelinci = useCallback(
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

      const nextRow = kelinciPos.row + dRow;
      const nextCol = kelinciPos.col + dCol;

      // Stay cleanly inside the 4x4 grid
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

      // 1. Check fence (pagar) collision
      if (fenceSet.has(targetKey)) {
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

      // 2. Check locked rabbit hutch finish before all 4 carrots are collected
      if (isSameCoord(target, board.finish) && !isHutchUnlocked) {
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

      // 3. Valid move: advance Kelinci, spawn footstep trail, and clear active path hint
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
          coord: kelinciPos,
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

      setKelinciPos(target);
      setHopCount((prev) => prev + 1);
      playStepSound(isVoiceMuted);

      // Check carrot collection (+10 score & floating popup)
      if (carrotSet.has(targetKey) && !collectedCarrots.includes(targetKey)) {
        setCollectedCarrots((prev) => [...prev, targetKey]);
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

      // Check victory upon entering unlocked rabbit hutch
      if (isSameCoord(target, board.finish) && isHutchUnlocked) {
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
            : unlockStickerForLevel(2, { isFlawless });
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
      kelinciPos,
      board.gridSize,
      board.finish,
      fenceSet,
      carrotSet,
      isVoiceMuted,
      isHutchUnlocked,
      collectedCarrots,
      onLevelComplete,
      notifyActivity,
      triggerBoardHit,
    ]
  );

  // Keyboard support: Arrow Keys & WASD (disabled while Briefing, Paused, Game Over, Time Up or Fun Fact modal is open)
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
          moveKelinci(-1, 0);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          moveKelinci(1, 0);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          moveKelinci(0, -1);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          moveKelinci(0, 1);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    moveKelinci,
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

  const gridClass = GRID_CLASS_MAP[board.gridSize] ?? 'grid-cols-4 grid-rows-4';
  const playerCellSizeClass =
    PLAYER_CELL_SIZE_MAP[board.gridSize] ?? 'w-1/4 h-1/4';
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
                aria-label="Lokasi Saat Ini: Level 2"
                className="min-h-[40px] sm:min-h-[44px] px-2 sm:px-3.5 py-1.5 rounded-2xl bg-white/95 border-2 border-emerald-300 text-emerald-950 font-display font-bold text-xs sm:text-base flex items-center gap-1 sm:gap-2 shadow-xs whitespace-nowrap shrink-0"
              >
                <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
                <span>Level 2</span>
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
                characterSrc={LEVEL_2_ASSETS.kelinciStandar}
                characterName="Kelinci"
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
                  src={LEVEL_2_ASSETS.wortel}
                  alt="Wortel"
                  referrerPolicy="no-referrer"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain inline-block shrink-0"
                />
                <span>
                  Wortel:{' '}
                  <span className="text-orange-600">
                    {carrotsCount}/{totalCarrots}
                  </span>
                </span>
              </span>
              <span aria-hidden="true" className="text-amber-600 shrink-0">➔</span>
              <span
                className={`inline-flex items-center gap-1 min-w-0 ${
                  isHutchUnlocked ? 'text-emerald-700' : 'text-slate-700'
                }`}
              >
                <img
                  src={LEVEL_2_ASSETS.kandangKelinci}
                  alt="Kandang Kelinci"
                  referrerPolicy="no-referrer"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain inline-block shrink-0"
                />
                <span className="truncate">Kandang Kelinci</span>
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
              characterSrc={LEVEL_2_ASSETS.kelinciStandar}
              characterName="Kelinci"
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
          {/* Portrait: Fakta Unik Avatars left-aligned directly above the 4x4 Meadow Maze Board */}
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
              aria-label="Papan Labirin Level 2: Menuju Kandang Kelinci"
              className={`level1-board-size relative aspect-square shrink-0 rounded-3xl border-4 border-emerald-500 bg-emerald-200/90 p-2 sm:p-2.5 shadow-[0_14px_34px_rgba(6,78,59,0.2)] transition-[border-color,box-shadow] duration-200 ${
                isBoardHitAlert ? 'maze-board-hit-alert' : ''
              }`}
            >
            {/* Dynamic 4x4 Grid Cells */}
            <div
              className={`maze-board-grid relative w-full h-full grid ${gridClass} rounded-2xl overflow-hidden border-2 border-emerald-400/80 bg-emerald-50 transition-[border-color,box-shadow] duration-200`}
            >
              {cells.map((cell) => {
                const key = coordKey(cell);
                const isCheckerAlt = (cell.row + cell.col) % 2 === 1;
                const isStart = isSameCoord(cell, board.start);
                const isFinish = isSameCoord(cell, board.finish);
                const isFence = fenceSet.has(key);
                const hasCarrot =
                  carrotSet.has(key) && !collectedCarrots.includes(key);
                const showSparkle = sparkleKey === key;
                const matchedHintStep = displayedHintSteps.find((step) =>
                  isSameCoord(cell, step.nextCell)
                );

                return (
                  <div
                    key={`${board.signature}-${key}`}
                    className={`relative border border-emerald-300/70 flex items-center justify-center p-0.5 sm:p-1 transition-colors duration-300 ${
                      isFinish && isHutchUnlocked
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
                    {/* Fence Obstacle (74%) */}
                    {isFence && (
                      <div
                        className={`w-[74%] h-[74%] flex items-center justify-center ${wave1Class}`}
                      >
                        <GameAssetImage
                          src={LEVEL_2_ASSETS.pagar}
                          alt="Pagar"
                          fallbackLabel="Pagar"
                          fallbackClassName="bg-amber-900/15 text-amber-950 border-amber-700/40"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}

                    {/* Collectible Carrot Item (50% + subtle bounce/pulse) */}
                    <AnimatePresence>
                      {hasCarrot && (
                        <CollectibleItem
                          src={LEVEL_2_ASSETS.wortel}
                          alt="Wortel"
                          fallbackLabel="Wortel"
                          fallbackClassName="bg-orange-100 text-orange-900 border-orange-300"
                          entranceClassName={getCollectiblePopClass(key)}
                        />
                      )}
                    </AnimatePresence>

                    {/* Magical Twinkling Star Particle Burst on Carrot Pickup */}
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

                    {/* Finish: Kandang Kelinci (74%) */}
                    {isFinish && (
                      <div
                        className={`relative w-full h-full flex items-center justify-center ${wave1Class}`}
                      >
                        <div
                          className={`w-[74%] h-[74%] flex items-center justify-center transition-all duration-300 ${
                            isHutchUnlocked
                              ? 'drop-shadow-[0_0_10px_rgba(251,191,36,0.9)] scale-105'
                              : 'opacity-90'
                          }`}
                        >
                          <GameAssetImage
                            src={LEVEL_2_ASSETS.kandangKelinci}
                            alt="Kandang Kelinci"
                            fallbackLabel="Kandang Kelinci"
                            fallbackClassName="bg-emerald-200 text-emerald-950 border-emerald-500"
                            className="w-full h-full object-contain"
                          />
                        </div>

                        {/* Lock/Carrot Badge while carrots < 4 */}
                        {!isHutchUnlocked && (
                          <div
                            title="Kumpulkan semua wortel dulu"
                            className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 bg-amber-100 border border-amber-400 rounded-full px-1 sm:px-1.5 py-0.5 text-[10px] font-bold text-amber-950 flex items-center gap-0.5 shadow-xs"
                          >
                            <Lock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-700 shrink-0" aria-hidden="true" />
                            <img
                              src={LEVEL_2_ASSETS.wortel}
                              alt="Wortel"
                              referrerPolicy="no-referrer"
                              className="w-3 h-3 sm:w-3.5 sm:h-3.5 object-contain inline-block shrink-0"
                            />
                          </div>
                        )}

                        {/* Unlocked Label */}
                        {isHutchUnlocked && (
                          <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 bg-emerald-600 text-white font-display font-bold text-[9px] sm:text-[11px] px-1.5 sm:px-2 py-0.5 rounded-full whitespace-nowrap shadow-xs">
                            Tujuan Terbuka!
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
                animal="kelinci"
              />

              {/* Smoothly Animated Kelinci Player Overlay */}
              <AnimatedMazePlayer
                boardSignature={board.signature}
                pos={kelinciPos}
                cellSizeClass={playerCellSizeClass}
                defaultFacing="left"
                facing={facing}
                hopTrigger={hopCount}
                isDizzy={isDizzy}
                shakeCount={shakeCount}
                isPaused={isTimerPaused}
                standardSrc={LEVEL_2_ASSETS.kelinciStandar}
                dizzySrc={LEVEL_2_ASSETS.kelinciPusing}
                standardAlt="Kelinci Kecil"
                dizzyAlt="Kelinci Pusing"
                standardFallback="Kelinci"
                dizzyFallback="Kelinci Pusing!"
                normalFallbackClassName="bg-orange-100 text-orange-900 border-orange-400"
                sizePercentClass="w-[84%] h-[84%]"
                entranceClassName={playerPopClass}
              />
            </div>

            {/* Floating +10 Score Popups over collected items */}
            <FloatingScoreLayer items={floatingScores} gridSize={board.gridSize} />

            {/* Short Speech Bubble Hint if entering Rabbit Hutch before collecting all 4 carrots */}
            <AnimatePresence>
              {lockedHintVisible && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.94 }}
                  className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-50 bg-white border-3 border-amber-400 text-amber-950 font-display font-bold text-xs sm:text-sm px-3.5 py-2 rounded-2xl shadow-lg whitespace-nowrap inline-flex items-center gap-1.5"
                >
                  <span>Kumpulkan semua wortel dulu yuk!</span>
                  <img
                    src={LEVEL_2_ASSETS.wortel}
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
                LEVEL 2 • KANDANG KELINCI
              </span>
              <div className="inline-flex items-center justify-center gap-2 font-display font-bold text-base md:text-xl text-slate-800 tabular-nums">
                <img
                  src={LEVEL_2_ASSETS.wortel}
                  alt="Wortel"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 object-contain inline-block shrink-0"
                />
                <span>
                  Wortel:{' '}
                  <span className="text-orange-600">
                    {carrotsCount}/{totalCarrots}
                  </span>
                </span>
              </div>
              <span
                className={`inline-flex items-center justify-center gap-1.5 text-xs md:text-sm font-bold ${
                  isHutchUnlocked ? 'text-emerald-700' : 'text-amber-800'
                }`}
              >
                <img
                  src={LEVEL_2_ASSETS.kandangKelinci}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 object-contain inline-block shrink-0"
                />
                <span>
                  {isHutchUnlocked
                    ? 'Kandang Kelinci Terbuka!'
                    : `Kumpulkan ${totalCarrots} wortel dulu`}
                </span>
              </span>
            </div>

            {/* Single-Row Horizontal 4-Way Cursor Buttons inside Frosted Glass Panel */}
            <DirectionPad
              ariaLabel="Kontrol Arah Kelinci"
              onMove={moveKelinci}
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
              animal="kelinci"
              factText={
                FUN_FACTS_BY_ANIMAL.kelinci[activeFunFact][
                  Math.max(0, factIndices[activeFunFact])
                ]
              }
              factIndex={Math.max(0, factIndices[activeFunFact])}
              totalFacts={FUN_FACTS_BY_ANIMAL.kelinci[activeFunFact].length}
              isVoiceMuted={isVoiceMuted}
              onNextFact={handleNextFunFact}
              onClose={handleCloseFunFact}
            />
          )}
        </AnimatePresence>

        {/* Mission Briefing Modal */}
        <AnimatePresence>
          {showMissionBriefing && (
            <MissionBriefingModal
              mission={MISSION_BRIEFINGS[2]}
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
              levelNumber={2}
              characterSrc={LEVEL_2_ASSETS.kelinciStandar}
              characterAlt="Kelinci Kecil"
              characterFallback="Kelinci"
              onResume={handleResumeGame}
            />
          )}
        </AnimatePresence>

        {/* Game Over / Time Up Retry Modal */}
        <AnimatePresence>
          {(isGameOver || isTimeUp) && (
            <GameOverModal
              levelNumber={2}
              reason={isTimeUp ? 'timeout' : 'lives'}
              animalSrc={LEVEL_2_ASSETS.kelinciPusing}
              animalAlt={
                isTimeUp ? 'Waktu Level 2 Habis' : 'Kelinci Kecil Menabrak Pagar'
              }
              animalFallback="Kelinci"
              onRetryLevel={handleReset}
            />
          )}
        </AnimatePresence>

        {/* Center-Screen Celebration Confetti Burst on Goal Reached */}
        {isCelebrating && <CelebrationConfetti key={`confetti-${board.signature}`} />}

        {/* Victory Modal Level 2 */}
        {isVictory && (
          <VictoryModal
            isVoiceMuted={isVoiceMuted}
            onPlayAgain={handleReset}
            totalScore={totalScore}
            levelNumber={2}
            earnedSticker={rewardStickerInfo?.sticker}
            isNewSticker={rewardStickerInfo?.isNew}
            isFlawlessRun={rewardStickerInfo?.isFlawless}
            isAchievementBadgeNewlyUnlocked={
              rewardStickerInfo?.isBadgeNewlyUnlocked
            }
            happyAnimalSrc={LEVEL_2_ASSETS.kelinciBahagia}
            happyAnimalAlt="Kelinci Kecil Bahagia"
            happyAnimalFallback="Kelinci Bahagia"
            messageContent={
              <>
                Hore!{' '}
                <span className="text-orange-600 font-extrabold">
                  Kelinci kecil
                </span>{' '}
                sudah kenyang makan{' '}
                <span className="text-amber-600 font-extrabold">wortel</span>{' '}
                dan sampai di{' '}
                <span className="text-emerald-700 font-extrabold">
                  kandangnya
                </span>{' '}
                dengan selamat!
              </>
            }
            onNextLevel={() => onNextLevel(totalScore)}
            nextLevelLabel="Lanjut ke Level 3"
          />
        )}
      </main>
    </MotionConfig>
  );
};
