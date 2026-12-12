import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Check, Lock, Trophy, X } from 'lucide-react';
import {
  coordKey,
  findHintPathSteps,
  GridCoord,
  HintStep,
  isSameCoord,
} from '../data/level1Data';
import {
  Bonus2GeneratedBoard,
  generateBonus2Board,
  HEALTHY_FOOD_META,
  HEALTHY_FOOD_ORDER,
  LEVEL_BONUS2_ASSETS,
} from '../data/levelBonus2Data';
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
import { LevelBonus2Prologue } from './LevelBonus2Prologue';
import { CelebrationConfetti } from './CelebrationConfetti';
import { VictoryModal } from './VictoryModal';
import { BonusAwardModal } from './BonusAwardModal';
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
import { MISSION_BRIEFINGS } from '../data/missionBriefings';
import { FUN_FACTS_BY_ANIMAL, FunFactSpeaker } from '../data/funFactsData';
import { useLevelTimer } from '../hooks/useLevelTimer';
import { useSmartIdleHint } from '../hooks/useSmartIdleHint';
import { useBoardHitFeedback } from '../hooks/useBoardHitFeedback';
import { useGameplayMusic } from '../hooks/useGameplayMusic';
import { useGameplaySettingsSync } from '../hooks/useGameplaySettingsSync';
import { useBoardEntranceAnimation } from '../hooks/useBoardEntranceAnimation';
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

interface LevelBonus2GameProps {
  baseScore?: number;
  onExitToHome: () => void;
  onNextLevel?: (completedScore: number) => void;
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

export const LevelBonus2Game: React.FC<LevelBonus2GameProps> = ({
  baseScore = 0,
  onExitToHome,
  onNextLevel,
  onViewStickerBook,
}) => {
  const [showPrologue, setShowPrologue] = useState(true);
  const [bonusBoardData, setBonusBoardData] = useState<Bonus2GeneratedBoard>(
    () => generateBonus2Board()
  );
  const { board, foodByKey } = bonusBoardData;

  const [muridPos, setMuridPos] = useState<GridCoord>(() => board.start);
  const [facing, setFacing] = useState<FacingDirection>('right');
  const [hopCount, setHopCount] = useState(0);
  const [collectedFoodKeys, setCollectedFoodKeys] = useState<string[]>([]);
  const [livesRemaining, setLivesRemaining] = useState(5);
  const [lifeLostCount, setLifeLostCount] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [earnedScore, setEarnedScore] = useState(0);
  const [floatingScores, setFloatingScores] = useState<FloatingScoreItem[]>([]);
  const [footsteps, setFootsteps] = useState<FootstepParticle[]>([]);
  const [isSick, setIsSick] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);
  const [sparkleKey, setSparkleKey] = useState<string | null>(null);
  const [lockedHintVisible, setLockedHintVisible] = useState(false);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [showAwardModal, setShowAwardModal] = useState(false);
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

  const sickTimerRef = useRef<number | null>(null);
  const sparkleTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const pathHintTimerRef = useRef<number | null>(null);
  const victoryTimerRef = useRef<number | null>(null);
  const gameOverTimerRef = useRef<number | null>(null);
  const floatingScoreIdRef = useRef(0);
  const floatingTimersRef = useRef<number[]>([]);
  const footstepIdRef = useRef(0);
  const footstepTimersRef = useRef<number[]>([]);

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
    isActive: !showPrologue && !showMissionBriefing,
    boardSignature: board.signature,
    collectibleKeys,
    isMuted: isVoiceMuted,
  });

  const totalScore = baseScore + earnedScore;
  const levelDurationSeconds = getLevelTimeLimitSeconds(8); // 80 detik
  const isTimerPaused =
    showPrologue ||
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
      if (sickTimerRef.current) window.clearTimeout(sickTimerRef.current);
      if (pathHintTimerRef.current) window.clearTimeout(pathHintTimerRef.current);
      setIsSick(false);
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
    currentPos: muridPos,
    collectedKeys: collectedFoodKeys,
    isPaused: isTimerPaused || isTimeUp,
    isManualHintActive: activeHintSteps.length > 0,
  });

  const obstacleSet = useMemo(
    () => new Set(board.bushes.map(coordKey)),
    [board.bushes]
  );
  const foodKeySet = useMemo(
    () => new Set(board.apples.map(coordKey)),
    [board.apples]
  );

  const collectedFoodTypes = useMemo(() => {
    const set = new Set<string>();
    collectedFoodKeys.forEach((k) => {
      const fType = foodByKey[k];
      if (fType) set.add(fType);
    });
    return set;
  }, [collectedFoodKeys, foodByKey]);

  const totalFoods = board.apples.length;
  const foodCount = collectedFoodKeys.length;
  const isGateUnlocked = foodCount === totalFoods;

  // Preload local SFX & music setup (100% local audio)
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
      if (sickTimerRef.current) window.clearTimeout(sickTimerRef.current);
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
    showPrologue ||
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
      ambientAudio.start('bonus2');
    }
  }, [shouldPauseOrStopAmbient, isAmbientMuted, ambientVolume]);

  useGameplayMusic({
    showMissionBriefing: showPrologue || showMissionBriefing,
    isCelebrating,
    isVictory,
    isGameOver,
    isTimeUp,
    livesRemaining,
    isPausedByUser,
    isFunFactOpen: activeFunFact !== null,
  });

  const handleStartFromPrologue = useCallback(() => {
    const saved = loadGameSettings();
    setIsMusicMuted(saved.musicMuted);
    setMusicVolume(saved.musicVolume);
    setIsVoiceMuted(saved.sfxMuted && saved.narrationMuted);
    bgMusic.stop();
    bgMusic.setVolume(saved.musicVolume / 100);
    bgMusic.setMuted(saved.musicMuted);
    setShowPrologue(false);
    setShowMissionBriefing(true);
  }, []);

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
      ambientAudio.start('bonus2');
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
        ambientAudio.start('bonus2');
      }
    }
  };

  const handleOpenFunFact = useCallback(
    (speaker: FunFactSpeaker) => {
      if (
        showPrologue ||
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
      const total = FUN_FACTS_BY_ANIMAL.makan_sehat[speaker].length;
      setFactIndices((prev) => ({
        ...prev,
        [speaker]: (prev[speaker] + 1) % total,
      }));
      setActiveFunFact(speaker);
    },
    [
      showPrologue,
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
    const total = FUN_FACTS_BY_ANIMAL.makan_sehat[activeFunFact].length;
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
      showPrologue ||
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

    const hintSteps = findHintPathSteps(board, muridPos, collectedFoodKeys, 3);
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
    showPrologue,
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
    muridPos,
    collectedFoodKeys,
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
    if (sickTimerRef.current) window.clearTimeout(sickTimerRef.current);
    if (sparkleTimerRef.current) window.clearTimeout(sparkleTimerRef.current);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    if (pathHintTimerRef.current) window.clearTimeout(pathHintTimerRef.current);
    if (victoryTimerRef.current) window.clearTimeout(victoryTimerRef.current);
    if (gameOverTimerRef.current) window.clearTimeout(gameOverTimerRef.current);
    floatingTimersRef.current.forEach((id) => window.clearTimeout(id));
    floatingTimersRef.current = [];
    footstepTimersRef.current.forEach((id) => window.clearTimeout(id));
    footstepTimersRef.current = [];

    const nextBonusBoard = generateBonus2Board(board.signature);
    setBonusBoardData(nextBonusBoard);
    setMuridPos(nextBonusBoard.board.start);
    setFacing('right');
    setHopCount(0);
    setCollectedFoodKeys([]);
    setLivesRemaining(5);
    setLifeLostCount(0);
    setIsGameOver(false);
    setEarnedScore(0);
    setFloatingScores([]);
    setFootsteps([]);
    setIsSick(false);
    setSparkleKey(null);
    setLockedHintVisible(false);
    setActiveHintSteps([]);
    setHintsRemaining(3);
    setActiveFunFact(null);
    setIsCelebrating(false);
    setIsVictory(false);
    setShowAwardModal(false);
    setIsSettingsOpen(false);
    setIsPausedByUser(false);
    notifyActivity();
    resetTimer();

    setShowPrologue(false);
    setShowMissionBriefing(false);
    replayEntrance();
    bgMusic.stop();
    bgMusic.start();
    if (!isVoiceMuted) {
      playSoftChime('tap');
    }
  }, [
    board.signature,
    isVoiceMuted,
    notifyActivity,
    replayEntrance,
    resetBoardHit,
    resetTimer,
  ]);

  const handlePauseGame = useCallback(() => {
    if (
      showPrologue ||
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
    showPrologue,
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

  const moveMurid = useCallback(
    (dRow: number, dCol: number) => {
      if (
        showPrologue ||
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

      const nextRow = muridPos.row + dRow;
      const nextCol = muridPos.col + dCol;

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

      // 1. Check uncovered street snacks with flies (jajanan-lalat) collision
      if (obstacleSet.has(targetKey)) {
        playObstacleHitSound(isVoiceMuted);
        playObstacleWarningVoice(isVoiceMuted);
        triggerBoardHit();
        const nextLives = Math.max(0, livesRemaining - 1);
        setLivesRemaining(nextLives);
        setLifeLostCount((prev) => prev + 1);
        setIsSick(true);
        setShakeCount((prev) => prev + 1);

        if (sickTimerRef.current) {
          window.clearTimeout(sickTimerRef.current);
        }

        if (nextLives === 0) {
          if (gameOverTimerRef.current) {
            window.clearTimeout(gameOverTimerRef.current);
          }
          gameOverTimerRef.current = window.setTimeout(() => {
            setIsSick(false);
            setIsGameOver(true);
          }, 520);
        } else {
          sickTimerRef.current = window.setTimeout(() => {
            setIsSick(false);
          }, 1200);
        }
        return;
      }

      // 2. Check Pintu Utama before all 5 nutritious foods are collected
      if (isSameCoord(target, board.finish) && !isGateUnlocked) {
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

      // 3. Valid move: advance Murid, spawn sneaker footprints, clear active hint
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
          coord: muridPos,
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

      setMuridPos(target);
      setHopCount((prev) => prev + 1);
      playStepSound(isVoiceMuted);

      // Check nutritious food collection (+10 score & floating popup)
      if (foodKeySet.has(targetKey) && !collectedFoodKeys.includes(targetKey)) {
        const foodType = foodByKey[targetKey] ?? 'telur';
        const foodMeta = HEALTHY_FOOD_META[foodType];
        const points = foodMeta.points;

        setCollectedFoodKeys((prev) => [...prev, targetKey]);
        setEarnedScore((prev) => prev + points);
        setSparkleKey(targetKey);

        const floatId = ++floatingScoreIdRef.current;
        setFloatingScores((prev) => [
          ...prev,
          { id: floatId, coord: target, points },
        ]);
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

      // Check victory upon reaching Pintu Utama after collecting all 5 healthy foods
      if (isSameCoord(target, board.finish) && isGateUnlocked) {
        stopObstacleWarningVoice();
        stopHintGuideVoice();
        setIsCelebrating(true);
        if (victoryTimerRef.current) {
          window.clearTimeout(victoryTimerRef.current);
        }
        victoryTimerRef.current = window.setTimeout(() => {
          setIsVictory(true);
        }, 520);
        return;
      }
    },
    [
      showPrologue,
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
      muridPos,
      board.gridSize,
      board.finish,
      obstacleSet,
      foodKeySet,
      foodByKey,
      isVoiceMuted,
      isGateUnlocked,
      collectedFoodKeys,
      notifyActivity,
      triggerBoardHit,
    ]
  );

  // Keyboard support: Arrow Keys & WASD
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        showPrologue ||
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
          moveMurid(-1, 0);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          moveMurid(1, 0);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          moveMurid(0, -1);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          moveMurid(0, 1);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    moveMurid,
    showPrologue,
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

  // Show the uniform Level 1-style Opening Story Prologue before entering the maze
  if (showPrologue) {
    return (
      <MotionConfig reducedMotion="user">
        <LevelBonus2Prologue
          onStartGame={handleStartFromPrologue}
          onExitToHome={onExitToHome}
        />
      </MotionConfig>
    );
  }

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
            {/* Level Bonus 2 Capsule + Total Score + Countdown Timer */}
            <div className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0">
              <div
                aria-label="Lokasi Saat Ini: Level Bonus 2 Istirahat dan Makan Sehat"
                className="min-h-[40px] sm:min-h-[44px] px-2 sm:px-3.5 py-1.5 rounded-2xl bg-amber-400/95 border-2 border-amber-500 text-amber-950 font-display font-bold text-xs sm:text-base flex items-center gap-1 sm:gap-2 shadow-xs whitespace-nowrap shrink-0"
              >
                <span
                  className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-600 shrink-0"
                  aria-hidden="true"
                />
                <span>Bonus 2</span>
              </div>

              <ScoreBadge score={totalScore} />

              <LevelTimerBar
                remainingMs={remainingMs}
                totalSeconds={levelDurationSeconds}
                isPaused={isTimerPaused}
              />
            </div>

            {/* Desktop & Landscape: 5 Student Lives Bar */}
            <div className="hidden md:flex landscape:flex items-center justify-center shrink-0">
              <LivesBar
                livesRemaining={livesRemaining}
                characterSrc={LEVEL_BONUS2_ASSETS.muridLapar}
                characterName="Murid"
                lostTriggerCount={lifeLostCount}
              />
            </div>

            {/* Top-Right Pause (Desktop/Landscape) + Audio Settings Gear + Exit (X) */}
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

          {/* Unified Portrait Row: Mission Capsule (Makanan: 0/5 -> Pintu Utama) + Pause + 5 Lives */}
          <div className="level-top-mission-lives-row w-full items-center justify-between gap-1 min-[390px]:gap-1.5 sm:gap-2">
            <div className="w-fit min-w-0 shrink flex items-center gap-1 sm:gap-1.5 bg-white/95 border-2 border-amber-400 rounded-2xl px-1.5 sm:px-3 py-1 shadow-xs font-display font-bold text-[10px] min-[390px]:text-[11px] sm:text-xs text-slate-800 whitespace-nowrap">
              <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
                <img
                  src={LEVEL_BONUS2_ASSETS.botolSusu}
                  alt="Makanan Sehat"
                  referrerPolicy="no-referrer"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain inline-block shrink-0"
                />
                <span>
                  Gizi:{' '}
                  <span className="text-emerald-700">
                    {foodCount}/{totalFoods}
                  </span>
                </span>
              </span>
              <span aria-hidden="true" className="text-amber-600 shrink-0">
                →
              </span>
              <span
                className={`inline-flex items-center gap-1 min-w-0 ${
                  isGateUnlocked ? 'text-emerald-700' : 'text-slate-700'
                }`}
              >
                <img
                  src={LEVEL_BONUS2_ASSETS.pintuUtama}
                  alt="Pintu Utama"
                  referrerPolicy="no-referrer"
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain inline-block shrink-0"
                />
                <span className="truncate">Pintu Utama</span>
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
              characterSrc={LEVEL_BONUS2_ASSETS.muridLapar}
              characterName="Murid"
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
          {/* Portrait: Avatars & Hint Button aligned directly above the 5x5 Park Rest-Area Board */}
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
              aria-label="Papan Labirin Level Bonus 2: Area Istirahat dan Makan Sehat"
              className={`level1-board-size relative aspect-square shrink-0 rounded-3xl border-4 border-amber-500 bg-amber-200/90 p-2 sm:p-2.5 shadow-[0_14px_34px_rgba(146,64,14,0.22)] transition-[border-color,box-shadow] duration-200 ${
                isBoardHitAlert ? 'maze-board-hit-alert' : ''
              }`}
            >
              {/* Dynamic 5x5 Sunny Park Rest-Area Grid */}
              <div
                className={`maze-board-grid relative w-full h-full grid ${gridClass} rounded-2xl overflow-hidden border-2 border-amber-400/80 bg-emerald-50 transition-[border-color,box-shadow] duration-200`}
              >
                {cells.map((cell) => {
                  const key = coordKey(cell);
                  const isCheckerAlt = (cell.row + cell.col) % 2 === 1;
                  const isStart = isSameCoord(cell, board.start);
                  const isFinish = isSameCoord(cell, board.finish);
                  const isObstacle = obstacleSet.has(key);
                  const hasFood =
                    foodKeySet.has(key) && !collectedFoodKeys.includes(key);
                  const foodType = foodByKey[key];
                  const foodMeta = foodType
                    ? HEALTHY_FOOD_META[foodType]
                    : undefined;
                  const showSparkle = sparkleKey === key;
                  const matchedHintStep = displayedHintSteps.find((step) =>
                    isSameCoord(cell, step.nextCell)
                  );

                  return (
                    <div
                      key={`${board.signature}-${key}`}
                      className={`relative border border-emerald-300/75 flex items-center justify-center p-0.5 transition-colors duration-300 ${
                        isFinish && isGateUnlocked
                          ? 'bg-gradient-to-br from-emerald-200 via-lime-100 to-amber-100 ring-2 ring-inset ring-emerald-500 shadow-[inset_0_0_20px_rgba(16,185,129,0.55)]'
                          : isFinish
                            ? 'bg-amber-50/95'
                            : isStart
                              ? 'bg-amber-100/90'
                              : isCheckerAlt
                                ? 'bg-emerald-100/80'
                                : 'bg-lime-50/95'
                      }`}
                    >
                      {/* Uncovered Street Snack with Flies Obstacle */}
                      {isObstacle && (
                        <div
                          className={`w-[82%] h-[82%] flex items-center justify-center ${wave1Class}`}
                        >
                          <JajananLalatObstacle />
                        </div>
                      )}

                      {/* Collectible Healthy Food (Telur / Ayam / Bayam / Jeruk / Susu) */}
                      <AnimatePresence>
                        {hasFood && foodMeta && (
                          <CollectibleItem
                            src={foodMeta.src}
                            alt={foodMeta.label}
                            fallbackLabel={foodMeta.fallbackLabel}
                            fallbackClassName={foodMeta.fallbackClassName}
                            entranceClassName={getCollectiblePopClass(key)}
                          />
                        )}
                      </AnimatePresence>

                      {/* Twinkling Star Particle Burst on Food Pickup */}
                      <AnimatePresence>
                        {showSparkle && <CollectibleBurst />}
                      </AnimatePresence>

                      {/* Multi-Step Path Hint Overlay */}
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

                      {/* Finish: Pintu Utama Taman */}
                      {isFinish && (
                        <div
                          className={`relative w-full h-full flex items-center justify-center ${wave1Class}`}
                        >
                          <div
                            className={`w-[92%] h-[92%] flex items-center justify-center transition-all duration-300 ${
                              isGateUnlocked
                                ? 'drop-shadow-[0_0_10px_rgba(16,185,129,0.95)] scale-105'
                                : 'opacity-95'
                            }`}
                          >
                            <GameAssetImage
                              src={LEVEL_BONUS2_ASSETS.pintuUtama}
                              alt="Pintu Utama Taman Satwa"
                              fallbackLabel="Pintu Utama"
                              fallbackClassName="bg-amber-100 text-amber-950 border-amber-500"
                              className="w-full h-full object-contain"
                            />
                          </div>

                          {/* Lock Badge while foodCount < 5 */}
                          {!isGateUnlocked && (
                            <div
                              title="Kumpulkan semua 5 makanan bergizi dulu"
                              className="absolute top-0.5 right-0.5 bg-amber-100 border border-amber-400 rounded-full px-1 py-0.5 text-[9px] font-bold text-amber-950 flex items-center gap-0.5 shadow-xs"
                            >
                              <Lock
                                className="w-2.5 h-2.5 text-amber-700 shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                {foodCount}/{totalFoods}
                              </span>
                            </div>
                          )}

                          {/* Unlocked Label */}
                          {isGateUnlocked && (
                            <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 bg-emerald-600 text-white font-display font-bold text-[8px] sm:text-[10px] px-1.5 py-0.5 rounded-full whitespace-nowrap shadow-xs">
                              Lanjut!
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Animated Sneaker Footstep Trail */}
                <FootstepsLayer
                  items={footsteps}
                  gridSize={board.gridSize}
                  animal="murid"
                />

                {/* Smoothly Animated Murid Player Overlay (murid-lapar -> murid-sakit on hit) */}
                <AnimatedMazePlayer
                  boardSignature={board.signature}
                  pos={muridPos}
                  cellSizeClass={playerCellSizeClass}
                  defaultFacing="right"
                  facing={facing}
                  hopTrigger={hopCount}
                  isDizzy={isSick}
                  shakeCount={shakeCount}
                  isPaused={isTimerPaused}
                  standardSrc={LEVEL_BONUS2_ASSETS.muridLapar}
                  dizzySrc={LEVEL_BONUS2_ASSETS.muridSakit}
                  standardAlt="Murid Sedang Lapar Mencari Makanan Sehat"
                  dizzyAlt="Murid Sakit Perut Karena Jajanan Terbuka"
                  standardFallback="Murid"
                  dizzyFallback="Sakit Perut!"
                  normalFallbackClassName="bg-amber-100 text-amber-950 border-amber-500"
                  sizePercentClass="w-[88%] h-[88%]"
                  entranceClassName={playerPopClass}
                />
              </div>

              {/* Floating +10 Score Popups over collected foods */}
              <FloatingScoreLayer items={floatingScores} gridSize={board.gridSize} />

              {/* Speech Bubble Hint if reaching Pintu Utama before collecting all 5 foods */}
              <AnimatePresence>
                {lockedHintVisible && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.94 }}
                    className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-50 bg-white border-3 border-amber-400 text-amber-950 font-display font-bold text-xs sm:text-sm px-3.5 py-2 rounded-2xl shadow-lg whitespace-nowrap inline-flex items-center gap-1.5"
                  >
                    <span>Kumpulkan semua 5 makanan sehat dulu yuk!</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          </div>

          {/* Right Panel on Desktop & Landscape / Bottom Controls on Phone Portrait */}
          <aside className="level1-side-panel shrink-0">
            {/* Desktop & Landscape: Avatars + Hint Tool Button */}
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

            {/* Mission Summary Card with 5-Item Healthy Food Checklist */}
            <div className="level1-side-mission flex-col items-center gap-1.5 bg-white/95 border-3 border-amber-400 rounded-3xl px-4 py-2.5 md:px-5 md:py-3.5 shadow-[0_8px_22px_rgba(15,23,42,0.08)] text-center w-full">
              <span className="text-[11px] md:text-xs font-extrabold text-amber-800 uppercase tracking-wider">
                LEVEL BONUS 2 • MAKAN SEHAT
              </span>

              {/* Visual 5 Nutritious Food Checklist */}
              <div className="flex items-center justify-center gap-1.5 py-0.5">
                {HEALTHY_FOOD_ORDER.map((foodType) => {
                  const meta = HEALTHY_FOOD_META[foodType];
                  const collected = collectedFoodTypes.has(foodType);
                  return (
                    <div
                      key={foodType}
                      title={meta.label}
                      className={`relative w-9 h-9 md:w-10 md:h-10 rounded-xl border-2 p-1 flex items-center justify-center transition-all ${
                        collected
                          ? 'bg-emerald-50 border-emerald-400 scale-105 shadow-xs'
                          : 'bg-slate-50 border-slate-200 opacity-55 grayscale-[35%]'
                      }`}
                    >
                      <img
                        src={meta.src}
                        alt={meta.label}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-full h-full object-contain"
                      />
                      {collected && (
                        <span
                          aria-hidden="true"
                          className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-emerald-500 border border-white text-white flex items-center justify-center"
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3.5]" />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <span
                className={`inline-flex items-center justify-center gap-1.5 text-xs md:text-sm font-bold ${
                  isGateUnlocked ? 'text-emerald-700' : 'text-amber-800'
                }`}
              >
                <img
                  src={LEVEL_BONUS2_ASSETS.pintuUtama}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 object-contain inline-block shrink-0"
                />
                <span>
                  {isGateUnlocked
                    ? 'Ayo Menuju Pintu Utama!'
                    : `Makanan Bergizi: ${foodCount}/${totalFoods}`}
                </span>
              </span>
            </div>

            {/* Single-Row Horizontal 4-Way Cursor Buttons */}
            <DirectionPad
              ariaLabel="Kontrol Arah Murid"
              onMove={moveMurid}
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

        {/* Fun Fact Pop-up Dialog (Makanan Sehat & Bergizi) */}
        <AnimatePresence>
          {activeFunFact && (
            <FunFactModal
              speaker={activeFunFact}
              animal="makan_sehat"
              factText={
                FUN_FACTS_BY_ANIMAL.makan_sehat[activeFunFact][
                  Math.max(0, factIndices[activeFunFact])
                ]
              }
              factIndex={Math.max(0, factIndices[activeFunFact])}
              totalFacts={FUN_FACTS_BY_ANIMAL.makan_sehat[activeFunFact].length}
              isVoiceMuted={isVoiceMuted}
              onNextFact={handleNextFunFact}
              onClose={handleCloseFunFact}
            />
          )}
        </AnimatePresence>

        {/* Mission Briefing Modal Level Bonus 2 */}
        <AnimatePresence>
          {showMissionBriefing && (
            <MissionBriefingModal
              mission={MISSION_BRIEFINGS.bonus2}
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
              levelNumber={8}
              levelLabel="Level Bonus 2"
              characterSrc={LEVEL_BONUS2_ASSETS.muridLapar}
              characterAlt="Murid"
              characterFallback="Murid"
              onResume={handleResumeGame}
            />
          )}
        </AnimatePresence>

        {/* Game Over / Time Up Retry Modal with murid-sakit.png + kalah.mp3 */}
        <AnimatePresence>
          {(isGameOver || isTimeUp) && (
            <GameOverModal
              levelNumber={8}
              levelLabel="Level Bonus 2"
              reason={isTimeUp ? 'timeout' : 'lives'}
              animalSrc={LEVEL_BONUS2_ASSETS.muridSakit}
              animalAlt={
                isTimeUp
                  ? 'Waktu Level Bonus 2 Habis'
                  : 'Murid Sakit Perut Karena Jajanan Terbuka'
              }
              animalFallback="Murid Sakit Perut"
              isSoundMuted={isVoiceMuted}
              onRetryLevel={handleReset}
            />
          )}
        </AnimatePresence>

        {/* Center-Screen Celebration Confetti Burst */}
        {isCelebrating && (
          <CelebrationConfetti key={`confetti-${board.signature}`} />
        )}

        {/* Victory Modal Level Bonus 2 Selesai -> "Lihat Penghargaan" */}
        {isVictory && !showAwardModal && (
          <VictoryModal
            isVoiceMuted={isVoiceMuted}
            victoryAudioSrc=""
            onPlayAgain={handleReset}
            primaryActionLabel="Lihat Penghargaan"
            primaryActionIcon={
              <Trophy className="w-5 h-5 shrink-0" aria-hidden="true" />
            }
            onPrimaryAction={() => {
              if (!isVoiceMuted) {
                playSoftChime('tap');
              }
              setShowAwardModal(true);
            }}
            totalScore={totalScore}
            levelNumber={8}
            levelBadgeLabel="Level Bonus 2 Selesai!"
            victoryTitle="Istirahat & Makan Sehat Selesai!"
            showExtraStars={true}
            onViewStickerBook={onViewStickerBook}
            happyAnimalSrc={LEVEL_BONUS2_ASSETS.muridKenyang}
            happyAnimalAlt="Murid Kenyang dan Ceria Setelah Makan Makanan Bergizi"
            happyAnimalFallback="Murid Kenyang"
            messageContent={
              <>
                Yey! Perut sudah{' '}
                <span className="text-emerald-700 font-extrabold">
                  kenyang dan sehat
                </span>{' '}
                dengan{' '}
                <span className="text-amber-700 font-extrabold">
                  telur, ayam, bayam, jeruk, dan susu
                </span>
                ! Yuk terima penghargaanmu sebelum lanjut bantu satwa terakhir!
              </>
            }
            comingSoonLabel="Lanjut ke Level 9"
            comingSoonNotice="Tekan Lihat Penghargaan untuk menerima Piagam Aku Anak Sehat, lalu lanjutkan petualangan ke satwa yang terakhir!"
          />
        )}

        {/* Official Piagam Aku Anak Sehat Award Modal (piagam-anak-sehat.png + piagam-anak-sehat.mp3) */}
        {isVictory && showAwardModal && (
          <BonusAwardModal
            totalScore={totalScore}
            isVoiceMuted={isVoiceMuted}
            badgeLabel="PENGHARGAAN RESMI"
            title="PIAGAM AKU ANAK SEHAT!"
            awardImageSrc={LEVEL_BONUS2_ASSETS.piagamAnakSehat}
            awardImageAlt="Murid mengenakan selempang lencana dan medali bersama Piagam Aku Anak Sehat"
            awardAudioSrc={LEVEL_BONUS2_ASSETS.piagamAudio}
            replayAriaLabel="Putar ulang ucapan selamat Piagam Aku Anak Sehat"
            description="Hore! Selamat ya, kamu hebat! Pintar memilih makanan bergizi dan menghindari jajanan kotor. Kamu pantas mendapatkan medali dan piagam Aku Anak Sehat. Sekarang, ayo kita lanjutkan petualangannya bantu satwa yang terakhir."
            continueButtonLabel="Lanjutkan Petualangan"
            onContinueAdventure={() => {
              bgMusic.stop();
              ambientAudio.stop();
              stopLocalVoice();
              if (onNextLevel) {
                onNextLevel(totalScore);
              } else {
                onExitToHome();
              }
            }}
          />
        )}
      </main>
    </MotionConfig>
  );
};
