import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Trophy,
  Crown,
  Sparkles,
  Play,
  RotateCcw,
  Home,
  Footprints,
  AlertTriangle,
  Clock,
  Edit3,
  Zap,
  ArrowRight,
  Lock,
  Swords,
} from 'lucide-react';
import {
  GroupCountOption,
  GROUP_IDENTITY_PRESETS,
  GROUP_ANIMAL_THEMES,
  GroupAnimalId,
  GroupAnimalTheme,
  GroupTeamState,
  FairMazeMapSpec,
  TieBreakerStageSpec,
  StudentTurnResult,
  TieBreakerResult,
  getGroupAnimalTheme,
  generateFairFiveMaps4x4,
  generateFairTieBreakerStages,
  aggregateGroupStats,
  findTiedGroupIds,
  rankGroupsWithTieBreaker,
  APPRECIATION_TITLES,
} from '../data/groupModeData';
import { GroupModeArena } from './GroupModeArena';
import { bgMusic } from '../utils/bgMusic';
import { briefingMusic } from '../utils/briefingMusic';
import { victoryMusic } from '../utils/victoryMusic';
import { playLocalVoice, stopLocalVoice } from '../utils/localVoice';
import {
  getEffectiveNarrationScale,
  isSchoolLicenseActive,
  loadGameSettings,
  subscribeGameSettings,
} from '../utils/gameSettings';
import { playSoftChime } from '../utils/speech';
import { playStartAdventureSound } from '../utils/soundFx';
import { CelebrationConfetti } from './CelebrationConfetti';
import { TapHintCursor } from './TapHintCursor';
import { VoiceControlToggleButton } from './VoiceControlToggleButton';
import { LicenseOfferModal } from './LicenseOfferModal';
import { LicensePurchaseModal } from './LicensePurchaseModal';
import { CoverSettingsModal } from './CoverSettingsModal';
import {
  DEFAULT_PURCHASE_DURATION_DAYS,
  DEFAULT_PURCHASE_LICENSE_TYPE,
} from '../data/licensePackages';

interface GroupModeScreenProps {
  onExitToHome: () => void;
}

type GroupFlowPhase =
  | 'SETUP'
  | 'ANIMAL_SELECT'
  | 'PLAY_TURN'
  | 'GROUP_RECAP'
  | 'TIE_BREAKER_INTRO'
  | 'TIE_BREAKER_PLAY'
  | 'PODIUM';

interface PartialTieBreakerStage1 {
  completed: boolean;
  totalStagePoints: number;
  efficiencyBonus: number;
  obstacleHits: number;
  penaltyPoints: number;
  remainingSeconds: number;
  remainingMsExact: number;
}

type SetupGuideStep = 'idle' | 'tabs' | 'input' | 'scroll' | 'start' | 'done';

/**
 * Clean SVG Pointing Hand with Orange/Yellow Pulse Ripple Rings.
 * Strictly pointer-events-none and z-50 so it never blocks user touches or clicks.
 */
const GuidePointingHand: React.FC<{
  className?: string;
  mode?: 'tap' | 'swipe';
}> = ({ className = '', mode = 'tap' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none select-none z-50 flex flex-col items-center ${className}`}
  >
    <div className="pointer-events-none relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
      {/* Orange / Yellow Expanding Tap & Pulse Rings at Fingertip */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0.5 left-1.5 w-8 h-8 rounded-full border-[3px] border-amber-400 bg-amber-300/35 shadow-[0_0_14px_rgba(245,158,11,0.75)] animate-ping"
        style={{ animationDuration: '1.15s' }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 left-2 w-7 h-7 rounded-full border-2 border-orange-500/85 bg-yellow-200/40 animate-pulse"
      />

      {/* Animated Hand Pointer SVG */}
      <motion.div
        animate={
          mode === 'swipe'
            ? { y: [12, -12, 12], scale: [0.96, 1.04, 0.96] }
            : { y: [0, -7, 0], scale: [1, 0.92, 1] }
        }
        transition={{
          duration: mode === 'swipe' ? 1.25 : 0.85,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="pointer-events-none relative z-10 w-11 h-11 sm:w-12 sm:h-12 drop-shadow-[0_6px_10px_rgba(74,34,16,0.38)]"
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none w-full h-full"
        >
          {/* Warm cream/golden pointing index hand with cocoa outline */}
          <path
            d="M24 10C24 6.68629 26.6863 4 30 4C33.3137 4 36 6.68629 36 10V26.5C36.8 25.9 37.85 25.5 39 25.5C41.7614 25.5 44 27.7386 44 30.5V31.2C44.8 30.6 45.85 30.2 47 30.2C49.7614 30.2 52 32.4386 52 35.2V43C52 52.3888 44.3888 60 35 60H29.5C21.8 60 16.4 55.2 13.6 48.2L9.4 38.4C8.1 35.4 9.5 31.9 12.5 30.6C15.2 29.4 18.4 30.5 19.9 33L24 39.5V10Z"
            fill="#FFE082"
            stroke="#4A2210"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Fingernail highlight */}
          <ellipse cx="30" cy="9.5" rx="3.2" ry="2.6" fill="#FFFDF7" opacity="0.85" />
          {/* Soft palm blush */}
          <ellipse cx="34" cy="48" rx="6.5" ry="3.8" fill="#F59E0B" opacity="0.32" />
        </svg>
      </motion.div>
    </div>
  </div>
);

export const GroupModeScreen: React.FC<GroupModeScreenProps> = ({
  onExitToHome,
}) => {
  const [phase, setPhase] = useState<GroupFlowPhase>('SETUP');
  const [groupCount, setGroupCount] = useState<GroupCountOption>(2);
  const [customGroupNames, setCustomGroupNames] = useState<Record<number, string>>({
    1: 'Kelompok 1',
    2: 'Kelompok 2',
    3: 'Kelompok 3',
    4: 'Kelompok 4',
    5: 'Kelompok 5',
    6: 'Kelompok 6',
  });

  // Active tournament state
  const [groups, setGroups] = useState<GroupTeamState[]>([]);
  const [fairMaps, setFairMaps] = useState<FairMazeMapSpec[]>([]);
  const [activeGroupIdx, setActiveGroupIdx] = useState<number>(0);
  const [activeStudentNum, setActiveStudentNum] = useState<number>(1); // 1..5
  const [selectedAnimalId, setSelectedAnimalId] = useState<GroupAnimalId>('rusa');

  // Tie-breaker state
  const [tiedGroupIds, setTiedGroupIds] = useState<number[]>([]);
  const [tieBreakerStages, setTieBreakerStages] = useState<
    [TieBreakerStageSpec, TieBreakerStageSpec] | null
  >(null);
  const [tbGroupQueueIdx, setTbGroupQueueIdx] = useState<number>(0);
  const [tbStageIdx, setTbStageIdx] = useState<0 | 1>(0); // 0 = Bonus 2 (Makan Sehat), 1 = Bonus 1 (Kebersihan)
  const [tbStage1Partial, setTbStage1Partial] =
    useState<PartialTieBreakerStage1 | null>(null);

  // License gating state (Mode Kelompok free limit s.d. Level 1)
  const [isLicensed, setIsLicensed] = useState<boolean>(() =>
    isSchoolLicenseActive()
  );
  const [licenseOfferLabel, setLicenseOfferLabel] = useState<string | null>(
    null
  );
  const [isLicenseOfferOpen, setIsLicenseOfferOpen] = useState(false);
  const [isLicensePurchaseOpen, setIsLicensePurchaseOpen] = useState(false);
  const [isLicenseSettingsOpen, setIsLicenseSettingsOpen] = useState(false);
  const [hasCompletedFreeGroupLevel1, setHasCompletedFreeGroupLevel1] =
    useState(false);
  const pendingAdvanceAfterLicenseRef = useRef(false);

  useEffect(() => {
    setIsLicensed(isSchoolLicenseActive());
    return subscribeGameSettings((nextSettings) => {
      const active = isSchoolLicenseActive(nextSettings);
      setIsLicensed(active);
      if (active) {
        setHasCompletedFreeGroupLevel1(false);
      }
    });
  }, []);

  const openGroupLicenseOffer = useCallback((blockedLabel?: string) => {
    playSoftChime('tap');
    setLicenseOfferLabel(blockedLabel ?? null);
    setIsLicenseOfferOpen(true);
  }, []);

  const handleOpenLicenseSettings = useCallback(() => {
    setIsLicenseOfferOpen(false);
    setIsLicenseSettingsOpen(true);
  }, []);

  const handleOpenLicensePurchase = useCallback(() => {
    setIsLicenseOfferOpen(false);
    setIsLicensePurchaseOpen(true);
  }, []);

  const handleBackToActivateFromPurchase = useCallback(() => {
    setIsLicensePurchaseOpen(false);
    setIsLicenseSettingsOpen(true);
  }, []);

  const handleCloseLicenseSettings = useCallback(() => {
    setIsLicenseSettingsOpen(false);
    if (isSchoolLicenseActive() && pendingAdvanceAfterLicenseRef.current) {
      pendingAdvanceAfterLicenseRef.current = false;
      setHasCompletedFreeGroupLevel1(false);
      const nextStudent = 2;
      setActiveStudentNum(nextStudent);
      const nextDefaultAnimal =
        GROUP_ANIMAL_THEMES[
          (activeGroupIdx * 5 + nextStudent - 1) % GROUP_ANIMAL_THEMES.length
        ];
      setSelectedAnimalId(nextDefaultAnimal.id);
      setPhase('ANIMAL_SELECT');
    }
  }, [activeGroupIdx]);

  // 4-Stage Animated Guide Pointer State ('idle' | 'tabs' | 'input' | 'scroll' | 'start' | 'done')
  const [guideStep, setGuideStep] = useState<SetupGuideStep>('idle');
  const [waitForScrollToStart, setWaitForScrollToStart] = useState(false);
  const startButtonRef = useRef<HTMLButtonElement | null>(null);
  const guideTimersRef = useRef<number[]>([]);
  const hasRunSetupGuideRef = useRef(false);
  const hasTriggeredStartPointerRef = useRef(false);

  const clearGuideTimers = useCallback(() => {
    if (typeof window !== 'undefined') {
      guideTimersRef.current.forEach((tid) => window.clearTimeout(tid));
    }
    guideTimersRef.current = [];
  }, []);

  const scheduleGuideTimer = useCallback((fn: () => void, delayMs: number) => {
    if (typeof window === 'undefined') return 0;
    const tid = window.setTimeout(fn, delayMs);
    guideTimersRef.current.push(tid);
    return tid;
  }, []);

  const isStartButtonVisibleInViewport = useCallback((): boolean => {
    const btn = startButtonRef.current;
    if (!btn || typeof window === 'undefined') return true;
    const rect = btn.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    return rect.top >= 0 && rect.bottom <= vh - 6;
  }, []);

  const triggerStage4StartPointer = useCallback(() => {
    if (hasTriggeredStartPointerRef.current) return;
    hasTriggeredStartPointerRef.current = true;
    setWaitForScrollToStart(false);
    clearGuideTimers();
    setGuideStep('start');
    scheduleGuideTimer(() => {
      setGuideStep('done');
    }, 2500);
  }, [clearGuideTimers, scheduleGuideTimer]);

  // Run the 4-stage animated pointer sequence once when entering SETUP phase
  useEffect(() => {
    if (phase !== 'SETUP') {
      clearGuideTimers();
      setWaitForScrollToStart(false);
      setGuideStep('done');
      return;
    }

    if (hasRunSetupGuideRef.current) {
      return;
    }
    hasRunSetupGuideRef.current = true;
    hasTriggeredStartPointerRef.current = false;
    setGuideStep('idle');

    // Start ~0.6s after "Persiapan Mode Kelompok" opens
    // Stage 1 ('tabs'): 2.5s -> 0.4s pause -> Stage 2 ('input'): 2.5s -> 0.4s pause -> Stage 3 ('scroll') or Stage 4 ('start')
    scheduleGuideTimer(() => {
      setGuideStep('tabs');

      scheduleGuideTimer(() => {
        setGuideStep('idle');

        scheduleGuideTimer(() => {
          setGuideStep('input');

          scheduleGuideTimer(() => {
            setGuideStep('idle');

            scheduleGuideTimer(() => {
              if (isStartButtonVisibleInViewport()) {
                // Start button already visible in viewport -> skip Stage 3 ('scroll') directly to Stage 4 ('start')
                triggerStage4StartPointer();
              } else {
                // Start button cut off below viewport -> show Stage 3 ('scroll') swipe-up gesture for 2.5s & watch scroll
                setGuideStep('scroll');
                setWaitForScrollToStart(true);

                scheduleGuideTimer(() => {
                  setGuideStep((prev) => (prev === 'scroll' ? 'idle' : prev));
                }, 2500);
              }
            }, 400);
          }, 2500);
        }, 400);
      }, 2500);
    }, 600);

    return () => {
      clearGuideTimers();
    };
  }, [
    phase,
    clearGuideTimers,
    scheduleGuideTimer,
    isStartButtonVisibleInViewport,
    triggerStage4StartPointer,
  ]);

  // Watch scroll / IntersectionObserver when waiting for the Start button to enter the viewport
  useEffect(() => {
    if (phase !== 'SETUP' || !waitForScrollToStart) return;
    const btn = startButtonRef.current;
    if (!btn || typeof window === 'undefined') return;

    let observer: IntersectionObserver | null = null;

    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
              triggerStage4StartPointer();
              break;
            }
          }
        },
        { threshold: [0.65, 0.9] }
      );
      observer.observe(btn);
    }

    const handleScrollCheck = () => {
      if (isStartButtonVisibleInViewport()) {
        triggerStage4StartPointer();
      }
    };

    window.addEventListener('scroll', handleScrollCheck, {
      passive: true,
      capture: true,
    });

    return () => {
      if (observer) {
        observer.disconnect();
      }
      window.removeEventListener('scroll', handleScrollCheck, {
        capture: true,
      });
    };
  }, [
    phase,
    waitForScrollToStart,
    isStartButtonVisibleInViewport,
    triggerStage4StartPointer,
  ]);

  // Smart Interruption: if teacher clicks a tab or edits/focuses group name input before guide finishes
  const handleSmartGuideInterrupt = useCallback(() => {
    if (guideStep === 'done' || guideStep === 'start') return;
    clearGuideTimers();
    if (!isStartButtonVisibleInViewport() && !hasTriggeredStartPointerRef.current) {
      // Stop current tab/input pointer and quietly wait for the Start button to scroll into view
      setGuideStep('idle');
      setWaitForScrollToStart(true);
    } else {
      setWaitForScrollToStart(false);
      setGuideStep('done');
    }
  }, [guideStep, clearGuideTimers, isStartButtonVisibleInViewport]);

  // Audio lifecycle management based on phase (100% local MP3 BGM + Podium Victory Narration Ducking)
  useEffect(() => {
    let podiumNarrationTimer: number | null = null;

    const applyPodiumVictoryDucking = (ducked: boolean, durationMs = 380) => {
      victoryMusic.setDucked(ducked);
      const internalPlayer = victoryMusic as unknown as {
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
        const targetVol = Math.max(
          0,
          Math.min(1, internalPlayer.volume * 0.55 * (ducked ? 0.28 : 1))
        );
        internalPlayer.rampVolume(targetVol, ducked ? 150 : durationMs);
      }
    };

    if (
      phase === 'SETUP' ||
      phase === 'ANIMAL_SELECT' ||
      phase === 'GROUP_RECAP' ||
      phase === 'TIE_BREAKER_INTRO'
    ) {
      stopLocalVoice();
      bgMusic.stop();
      victoryMusic.setDucked(false);
      victoryMusic.stop();
      briefingMusic.start();
    } else if (phase === 'PODIUM') {
      stopLocalVoice();
      bgMusic.stop();
      briefingMusic.stop();
      victoryMusic.setDucked(false);
      victoryMusic.start();

      if (getEffectiveNarrationScale() > 0) {
        podiumNarrationTimer = window.setTimeout(() => {
          podiumNarrationTimer = null;
          playLocalVoice('/assets/aistudio/narasi-menang_e68e4b86.mp3', {
            onStart: () => {
              applyPodiumVictoryDucking(true, 150);
            },
            onEnd: () => {
              applyPodiumVictoryDucking(false, 380);
            },
            onError: () => {
              applyPodiumVictoryDucking(false, 380);
            },
          });
        }, 180);
      }
    } else {
      stopLocalVoice();
      briefingMusic.stop();
      victoryMusic.setDucked(false);
      victoryMusic.stop();
    }

    return () => {
      if (podiumNarrationTimer !== null) {
        window.clearTimeout(podiumNarrationTimer);
      }
      if (
        phase === 'SETUP' ||
        phase === 'ANIMAL_SELECT' ||
        phase === 'GROUP_RECAP' ||
        phase === 'TIE_BREAKER_INTRO'
      ) {
        briefingMusic.stop();
      } else if (phase === 'PODIUM') {
        stopLocalVoice();
        victoryMusic.setDucked(false);
        victoryMusic.stop();
      } else {
        bgMusic.stop();
      }
    };
  }, [phase]);

  useEffect(() => {
    return () => {
      clearGuideTimers();
      stopLocalVoice();
      bgMusic.stop();
      briefingMusic.stop();
      victoryMusic.setDucked(false);
      victoryMusic.stop();
    };
  }, [clearGuideTimers]);

  const handleSelectGroupCount = (count: GroupCountOption) => {
    handleSmartGuideInterrupt();
    playSoftChime('tap');
    setGroupCount(count);
  };

  const handleNameChange = (id: number, value: string) => {
    handleSmartGuideInterrupt();
    setCustomGroupNames((prev) => ({
      ...prev,
      [id]: value.slice(0, 22),
    }));
  };

  const handleStartTournament = () => {
    clearGuideTimers();
    setWaitForScrollToStart(false);
    setGuideStep('done');
    playStartAdventureSound();
    const maps = generateFairFiveMaps4x4();
    const initialGroups: GroupTeamState[] = GROUP_IDENTITY_PRESETS.slice(
      0,
      groupCount
    ).map((preset) => ({
      id: preset.id,
      name:
        (customGroupNames[preset.id] || preset.defaultName).trim() ||
        preset.defaultName,
      identity: preset,
      turns: [],
      tieBreaker: undefined,
    }));
    setFairMaps(maps);
    setGroups(initialGroups);
    setActiveGroupIdx(0);
    setActiveStudentNum(1);
    setSelectedAnimalId(GROUP_ANIMAL_THEMES[0].id);
    setTiedGroupIds([]);
    setTieBreakerStages(null);
    setHasCompletedFreeGroupLevel1(false);
    pendingAdvanceAfterLicenseRef.current = false;
    setPhase('ANIMAL_SELECT');
  };

  const currentGroup = groups[activeGroupIdx];
  const currentGroupStats = currentGroup
    ? aggregateGroupStats(currentGroup)
    : null;
  const currentMap = fairMaps[activeStudentNum - 1];
  const selectedAnimal: GroupAnimalTheme = getGroupAnimalTheme(selectedAnimalId);

  const handleStartStudentTurn = (animalId?: GroupAnimalId) => {
    const targetAnimalId = animalId ?? selectedAnimalId;
    const targetAnimal = getGroupAnimalTheme(targetAnimalId);

    if (
      !isSchoolLicenseActive() &&
      (hasCompletedFreeGroupLevel1 ||
        activeGroupIdx > 0 ||
        activeStudentNum > 1 ||
        targetAnimal.levelOrigin > 1)
    ) {
      if (hasCompletedFreeGroupLevel1) {
        pendingAdvanceAfterLicenseRef.current = true;
      }
      openGroupLicenseOffer(
        hasCompletedFreeGroupLevel1
          ? 'Level 2'
          : `Level ${targetAnimal.levelOrigin} (${targetAnimal.shortName})`
      );
      return;
    }

    if (animalId) {
      setSelectedAnimalId(animalId);
    }
    stopLocalVoice();
    briefingMusic.stop();
    victoryMusic.setDucked(false);
    victoryMusic.stop();
    playStartAdventureSound();
    setPhase('PLAY_TURN');
  };

  const handleCompleteStudentTurn = (result: StudentTurnResult) => {
    stopLocalVoice();
    bgMusic.stop();
    victoryMusic.setDucked(false);
    victoryMusic.stop();
    const updatedGroups = groups.map((g, idx) => {
      if (idx !== activeGroupIdx) return g;
      return {
        ...g,
        turns: [...g.turns, result],
      };
    });
    setGroups(updatedGroups);

    // Enforce Mode Kelompok free limit (up to Level 1 only)
    if (!isSchoolLicenseActive()) {
      setHasCompletedFreeGroupLevel1(true);
      pendingAdvanceAfterLicenseRef.current = true;
      setSelectedAnimalId(GROUP_ANIMAL_THEMES[0].id);
      setPhase('ANIMAL_SELECT');
      openGroupLicenseOffer('Level 2');
      return;
    }

    if (activeStudentNum < 5) {
      const nextStudent = activeStudentNum + 1;
      setActiveStudentNum(nextStudent);
      const nextDefaultAnimal =
        GROUP_ANIMAL_THEMES[
          (activeGroupIdx * 5 + nextStudent - 1) % GROUP_ANIMAL_THEMES.length
        ];
      setSelectedAnimalId(nextDefaultAnimal.id);
      setPhase('ANIMAL_SELECT');
    } else {
      setPhase('GROUP_RECAP');
    }
  };

  const launchTieBreakerForGroups = (
    groupIdsToTieBreak: number[],
    sourceGroups: GroupTeamState[] = groups
  ) => {
    if (!isSchoolLicenseActive()) {
      openGroupLicenseOffer('Babak Penentuan Seri');
      return;
    }
    stopLocalVoice();
    bgMusic.stop();
    victoryMusic.setDucked(false);
    victoryMusic.stop();
    briefingMusic.stop();
    playStartAdventureSound();
    const stages = generateFairTieBreakerStages();
    // Clear any prior tieBreaker score for the competing groups
    const resetGroups = sourceGroups.map((g) =>
      groupIdsToTieBreak.includes(g.id) ? { ...g, tieBreaker: undefined } : g
    );
    setGroups(resetGroups);
    setTieBreakerStages(stages);
    setTiedGroupIds(groupIdsToTieBreak);
    setTbGroupQueueIdx(0);
    setTbStageIdx(0);
    setTbStage1Partial(null);
    setPhase('TIE_BREAKER_INTRO');
  };

  const handleProceedAfterGroupRecap = () => {
    if (!isSchoolLicenseActive()) {
      openGroupLicenseOffer('Level Berikutnya');
      return;
    }
    stopLocalVoice();
    bgMusic.stop();
    victoryMusic.setDucked(false);
    victoryMusic.stop();
    playStartAdventureSound();
    if (activeGroupIdx + 1 < groups.length) {
      const nextGroupIdx = activeGroupIdx + 1;
      setActiveGroupIdx(nextGroupIdx);
      setActiveStudentNum(1);
      const nextDefaultAnimal =
        GROUP_ANIMAL_THEMES[(nextGroupIdx * 5) % GROUP_ANIMAL_THEMES.length];
      setSelectedAnimalId(nextDefaultAnimal.id);
      setPhase('ANIMAL_SELECT');
    } else {
      // All groups finished! Check if 2 or more groups have identical totalPoints & totalRemainingSeconds
      const tiedIds = findTiedGroupIds(groups);
      if (tiedIds.length >= 2) {
        launchTieBreakerForGroups(tiedIds, groups);
      } else {
        briefingMusic.stop();
        setPhase('PODIUM');
      }
    }
  };

  const handleStartTieBreakerPlay = () => {
    stopLocalVoice();
    briefingMusic.stop();
    victoryMusic.setDucked(false);
    victoryMusic.stop();
    playStartAdventureSound();
    setTbGroupQueueIdx(0);
    setTbStageIdx(0);
    setTbStage1Partial(null);
    setPhase('TIE_BREAKER_PLAY');
  };

  const handleCompleteTieBreakerStage = (stageResult: {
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
  }) => {
    stopLocalVoice();
    bgMusic.stop();
    victoryMusic.setDucked(false);
    victoryMusic.stop();
    const activeTbGroupId = tiedGroupIds[tbGroupQueueIdx];

    if (tbStageIdx === 0) {
      // Stage 1 (Level Bonus 2: Istirahat & Makan Sehat) complete -> immediately launch Stage 2 (Level Bonus 1: Misi Kebersihan) without prologue
      setTbStage1Partial({
        completed: stageResult.completed,
        totalStagePoints: stageResult.totalStagePoints,
        efficiencyBonus: stageResult.efficiencyBonus,
        obstacleHits: stageResult.obstacleHits,
        penaltyPoints: stageResult.penaltyPoints,
        remainingSeconds: stageResult.remainingSeconds,
        remainingMsExact: stageResult.remainingMsExact,
      });
      setTbStageIdx(1);
    } else {
      // Stage 2 (Level Bonus 1: Misi Kebersihan) complete -> combine tie-breaker score for this group
      const s1 = tbStage1Partial ?? {
        completed: false,
        totalStagePoints: 0,
        efficiencyBonus: 0,
        obstacleHits: 0,
        penaltyPoints: 0,
        remainingSeconds: 0,
        remainingMsExact: 0,
      };

      const combinedTb: TieBreakerResult = {
        completedStages:
          (s1.completed ? 1 : 0) + (stageResult.completed ? 1 : 0),
        totalPoints: s1.totalStagePoints + stageResult.totalStagePoints,
        efficiencyBonus: s1.efficiencyBonus + stageResult.efficiencyBonus,
        obstacleHits: s1.obstacleHits + stageResult.obstacleHits,
        penaltyPoints: s1.penaltyPoints + stageResult.penaltyPoints,
        remainingSeconds: s1.remainingSeconds + stageResult.remainingSeconds,
        remainingMsExact: s1.remainingMsExact + stageResult.remainingMsExact,
      };

      const updatedGroups = groups.map((g) =>
        g.id === activeTbGroupId ? { ...g, tieBreaker: combinedTb } : g
      );
      setGroups(updatedGroups);

      if (tbGroupQueueIdx + 1 < tiedGroupIds.length) {
        setTbGroupQueueIdx(tbGroupQueueIdx + 1);
        setTbStageIdx(0);
        setTbStage1Partial(null);
      } else {
        briefingMusic.stop();
        setPhase('PODIUM');
      }
    }
  };

  const rankedGroups = rankGroupsWithTieBreaker(groups);

  // ============================================================================
  // RENDER: PLAY_TURN (5 Students x 4x4 Uniform Map)
  // ============================================================================
  if (phase === 'PLAY_TURN' && currentGroup && currentMap) {
    return (
      <GroupModeArena
        key={`turn-g${currentGroup.id}-s${activeStudentNum}`}
        mode="student_turn"
        groupName={currentGroup.name}
        groupIdentity={currentGroup.identity}
        studentNumber={activeStudentNum}
        totalStudents={5}
        mapSpec={currentMap}
        animalId={selectedAnimalId}
        onTurnComplete={handleCompleteStudentTurn}
        onExitGroupMode={onExitToHome}
      />
    );
  }

  // ============================================================================
  // RENDER: TIE_BREAKER_PLAY (Bonus 2 -> Bonus 1 without Prologue)
  // ============================================================================
  if (phase === 'TIE_BREAKER_PLAY' && tieBreakerStages) {
    const tbGroupId = tiedGroupIds[tbGroupQueueIdx];
    const tbGroup = groups.find((g) => g.id === tbGroupId) || groups[0];
    const currentStage = tieBreakerStages[tbStageIdx];

    if (tbGroup && currentStage) {
      return (
        <GroupModeArena
          key={`tb-g${tbGroup.id}-stage-${currentStage.stageKey}`}
          mode="tie_breaker_stage"
          groupName={tbGroup.name}
          groupIdentity={tbGroup.identity}
          stageSpec={currentStage}
          onStageComplete={handleCompleteTieBreakerStage}
          onExitGroupMode={onExitToHome}
        />
      );
    }
  }

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-start p-3 sm:p-6 overflow-y-auto relative select-none z-10">
      {/* Top Navigation Bar */}
      <div className="w-full max-w-5xl flex items-center justify-between gap-2 sm:gap-3 mb-4 z-10 flex-wrap">
        <button
          type="button"
          onClick={() => {
            bgMusic.stop();
            briefingMusic.stop();
            victoryMusic.stop();
            onExitToHome();
          }}
          className="flex items-center gap-2 bg-white/95 hover:bg-white text-slate-700 font-display font-extrabold px-4 py-2.5 rounded-2xl shadow-md border-2 border-slate-200 active:translate-y-0.5 transition-all cursor-pointer text-xs sm:text-base"
        >
          <Home className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
          <span>Halaman Utama</span>
        </button>

        <div className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-2xl shadow-md border-2 border-white">
          <Users className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="font-display font-extrabold text-xs sm:text-base tracking-wide uppercase">
            Mode Kelompok · Estafet 5 Siswa
          </span>
        </div>

        <div className="flex items-center gap-2">
          <VoiceControlToggleButton showLabel />
          {phase !== 'SETUP' && (
            <button
              type="button"
              onClick={() => {
                bgMusic.stop();
                victoryMusic.stop();
                playSoftChime('tap');
                setPhase('SETUP');
              }}
              className="flex items-center gap-1.5 bg-white/95 hover:bg-amber-50 text-amber-800 font-display font-extrabold px-3.5 py-2 rounded-2xl shadow-md border-2 border-amber-300 active:translate-y-0.5 transition-all cursor-pointer text-xs sm:text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Atur Kelompok</span>
            </button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* ====================================================================
            1. SETUP SCREEN: Pilih 2, 4, atau 6 Kelompok + Edit Nama Kelompok
           ==================================================================== */}
        {phase === 'SETUP' && (
          <motion.div
            key="phase-setup"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.97 }}
            className="w-full max-w-5xl bg-white/95 backdrop-blur-md rounded-[28px] shadow-[0_24px_60px_rgba(6,78,59,0.28)] border-4 border-amber-300 p-5 sm:p-8 z-10 my-auto"
          >
            <div className="text-center max-w-2xl mx-auto mb-6">
              <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-900 px-4 py-1.5 rounded-full font-display font-extrabold text-xs sm:text-sm uppercase tracking-wider mb-2 border-2 border-emerald-300">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                Pertandingan Estafet Kelas PAUD / TK
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-emerald-950 tracking-tight m-0">
                Persiapan Mode Kelompok
              </h1>
              <p className="text-slate-600 font-bold text-sm sm:text-base mt-1.5 mb-0">
                Setiap kelompok bermain estafet{' '}
                <span className="text-emerald-700 font-extrabold">5 Siswa</span>{' '}
                pada{' '}
                <span className="text-sky-700 font-extrabold">
                  5 Peta Labirin 4×4 Seragam
                </span>{' '}
                yang sama persis agar 100% adil!
              </p>
            </div>

            {/* 1. Sistem 3 Tab Horizontal ("2 Tim", "4 Tim", "6 Tim") + Kotak Ringkasan Info Ringkas */}
            <div className="mb-5">
              <h2 className="text-center font-display text-sm sm:text-base font-extrabold text-slate-700 uppercase tracking-wider mb-2.5">
                1. Pilih Jumlah Kelompok Bermain
              </h2>

              {/* Baris 3 Tab Sejajar (Grid 3 Kolom Sama Lebar) */}
              <div
                role="tablist"
                aria-label="Pilih Jumlah Kelompok Bermain"
                className="relative grid grid-cols-3 gap-2 sm:gap-3 p-1.5 rounded-2xl bg-slate-100/95 border-2 border-slate-200 mb-2.5"
              >
                {/* Tahap 1 ('tabs'): Pointer Animasi di Atas Area Baris 3 Tab */}
                <AnimatePresence>
                  {guideStep === 'tabs' && (
                    <motion.div
                      key="guide-pointer-tabs"
                      initial={{ opacity: 0, scale: 0.78, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.85, y: 6 }}
                      transition={{ duration: 0.24, ease: 'easeOut' }}
                      className="pointer-events-none select-none absolute -bottom-9 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center"
                    >
                      <GuidePointingHand mode="tap" />
                    </motion.div>
                  )}
                </AnimatePresence>

                {([2, 4, 6] as GroupCountOption[]).map((countOpt) => {
                  const isSelected = groupCount === countOpt;
                  return (
                    <button
                      key={countOpt}
                      type="button"
                      role="tab"
                      id={`group-count-tab-${countOpt}`}
                      aria-selected={isSelected}
                      aria-controls="group-count-summary-panel"
                      onClick={() => handleSelectGroupCount(countOpt)}
                      className={`min-h-[42px] sm:min-h-[46px] px-3 py-2 rounded-xl font-display font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer border-2 ${
                        isSelected
                          ? 'bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-100 border-amber-400 text-amber-950 shadow-[0_3px_0_#D97706] -translate-y-0.5'
                          : 'bg-white/90 hover:bg-white border-slate-200/80 text-slate-600 hover:text-slate-800'
                      }`}
                    >
                      <Users
                        className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
                          isSelected ? 'text-amber-600' : 'text-slate-400'
                        }`}
                      />
                      <span>{countOpt} Tim</span>
                    </button>
                  );
                })}
              </div>

              {/* Kotak Ringkasan Info Ringkas Tepat di Bawah Baris Tab */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`group-count-summary-${groupCount}`}
                  id="group-count-summary-panel"
                  role="tabpanel"
                  aria-labelledby={`group-count-tab-${groupCount}`}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="rounded-2xl bg-gradient-to-r from-amber-50/95 via-orange-50/90 to-yellow-50/95 border-2 border-amber-300 px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 text-center sm:text-left">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-amber-500 text-white font-display font-extrabold text-xs shrink-0">
                      {groupCount}
                    </span>
                    <span className="font-display font-extrabold text-xs sm:text-sm text-slate-800">
                      {groupCount === 2
                        ? '2 Kelompok · 10 Siswa (2 Tim × 5 Siswa)'
                        : groupCount === 4
                        ? '4 Kelompok · 20 Siswa (4 Tim × 5 Siswa)'
                        : '6 Kelompok · 30 Siswa (6 Tim × 5 Siswa)'}
                    </span>
                  </div>

                  {/* Deretan Ikon Avatar Satwa Sesuai Jumlah Tim (Muat 1 Baris di Ponsel Portrait) */}
                  <div className="flex items-center justify-center gap-1.5 shrink-0">
                    {GROUP_IDENTITY_PRESETS.slice(0, groupCount).map((preset) => (
                      <div
                        key={preset.id}
                        title={`${preset.defaultName} (${preset.colorName})`}
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border-2 ${preset.cardBorderClass} p-0.5 shadow-2xs flex items-center justify-center shrink-0`}
                      >
                        <img
                          src={preset.mascotSrc}
                          alt={preset.defaultName}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Editable Group Identity Cards */}
            <div className="mb-7">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                <h2 className="font-display text-sm sm:text-base font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-2 m-0">
                  <Edit3 className="w-4 h-4 text-emerald-600" />
                  <span>2. Identitas & Nama Kelompok (Bisa Diedit Guru)</span>
                </h2>
                <span className="text-xs font-bold text-slate-500">
                  Ketuk kotak nama untuk mengubah nama kelompok
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {GROUP_IDENTITY_PRESETS.slice(0, groupCount).map((preset) => (
                  <div
                    key={preset.id}
                    className={`relative flex items-center gap-3 p-3.5 rounded-2xl border-3 ${preset.cardBgClass} ${preset.cardBorderClass} shadow-xs`}
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl ${preset.badgeBgClass} p-1.5 flex items-center justify-center shadow-sm border-2 border-white shrink-0`}
                    >
                      <img
                        src={preset.mascotSrc}
                        alt={preset.defaultName}
                        className="w-full h-full object-contain drop-shadow"
                      />
                    </div>
                    <div className="relative flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className={`text-[10px] font-display font-extrabold uppercase px-2 py-0.5 rounded-full ${preset.badgeBgClass} ${preset.badgeTextClass}`}
                        >
                          Tim #{preset.id} · {preset.colorName}
                        </span>
                      </div>
                      <input
                        type="text"
                        value={customGroupNames[preset.id] ?? preset.defaultName}
                        onFocus={handleSmartGuideInterrupt}
                        onChange={(e) =>
                          handleNameChange(preset.id, e.target.value)
                        }
                        placeholder={preset.defaultName}
                        className="w-full bg-white/95 border-2 border-slate-200 focus:border-emerald-500 focus:outline-none rounded-xl px-3 py-1.5 text-sm sm:text-base font-display font-extrabold text-slate-800 shadow-inner"
                      />

                      {/* Tahap 2 ('input'): Pointer Animasi Tepat di Area Kotak Input Nama "Kelompok 1" */}
                      <AnimatePresence>
                        {preset.id === 1 && guideStep === 'input' && (
                          <motion.div
                            key="guide-pointer-input-1"
                            initial={{ opacity: 0, scale: 0.78, y: 8 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.85, y: 6 }}
                            transition={{ duration: 0.24, ease: 'easeOut' }}
                            className="pointer-events-none select-none absolute -bottom-8 right-3 z-50"
                          >
                            <GuidePointingHand mode="tap" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Scoring Rules Summary Banner */}
            <div className="bg-slate-50 rounded-2xl p-4 border-2 border-slate-200 mb-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                <div className="text-xs font-extrabold text-slate-500">
                  Misi Selesai
                </div>
                <div className="font-display text-lg font-extrabold text-emerald-600">
                  +20 Poin
                </div>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                <div className="text-xs font-extrabold text-slate-500">
                  Efisiensi Langkah
                </div>
                <div className="font-display text-lg font-extrabold text-sky-600">
                  s.d. +10 Poin
                </div>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                <div className="text-xs font-extrabold text-slate-500">
                  Tabrak Rintangan
                </div>
                <div className="font-display text-lg font-extrabold text-rose-600">
                  -2 Poin / Tabrak
                </div>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                <div className="text-xs font-extrabold text-slate-500">
                  Penentu Seri
                </div>
                <div className="font-display text-sm font-extrabold text-amber-600">
                  Sisa Waktu & Babak Bonus
                </div>
              </div>
            </div>

            {/* Start Button */}
            <div className="flex justify-center">
              <div className="relative inline-flex items-center">
                <button
                  ref={startButtonRef}
                  type="button"
                  data-voice-primary="true"
                  onClick={handleStartTournament}
                  className="relative group bg-gradient-to-b from-emerald-400 via-emerald-500 to-green-600 hover:from-emerald-500 hover:to-green-700 text-white font-display font-extrabold text-base sm:text-2xl px-8 sm:px-12 py-4 rounded-3xl shadow-[0_8px_0_#15803D] active:translate-y-1 active:shadow-[0_3px_0_#15803D] transition-all border-4 border-white flex items-center gap-3 cursor-pointer"
                >
                  <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-white" />
                  <span>MULAI ESTAFET {groupCount} KELOMPOK!</span>
                </button>

                {/* Tahap 4 ('start'): Pointer Animasi Tepat di Atas Tombol Mulai */}
                <AnimatePresence>
                  {guideStep === 'start' && (
                    <motion.div
                      key="guide-pointer-start"
                      initial={{ opacity: 0, scale: 0.78, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.85, y: 6 }}
                      transition={{ duration: 0.24, ease: 'easeOut' }}
                      className="pointer-events-none select-none absolute -bottom-7 -right-3 sm:-bottom-8 sm:-right-4 z-50"
                    >
                      <GuidePointingHand mode="tap" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Tahap 3 ('scroll'): Animasi Gestur Tangan Mengusap ke Atas (Kondisional saat Tombol Mulai Belum Terlihat) */}
            <AnimatePresence>
              {guideStep === 'scroll' && (
                <motion.div
                  key="guide-pointer-scroll"
                  initial={{ opacity: 0, y: 16, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.92 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className="pointer-events-none select-none fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-1.5"
                >
                  <GuidePointingHand mode="swipe" />
                  <div className="pointer-events-none px-3.5 py-1.5 rounded-full bg-[#FFFDF5]/95 border-2 border-amber-400 text-[#4A2210] font-display font-extrabold text-xs sm:text-sm shadow-[0_4px_14px_rgba(15,23,42,0.22)] whitespace-nowrap">
                    Geser ke bawah untuk tombol Mulai
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ====================================================================
            2. ANIMAL SELECTION SCREEN: Giliran Kelompok [X] - Siswa [1-5]
           ==================================================================== */}
        {phase === 'ANIMAL_SELECT' && currentGroup && currentMap && (
          <motion.div
            key={`animal-select-g${currentGroup.id}-s${activeStudentNum}`}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.97 }}
            className="w-full max-w-5xl bg-white/95 backdrop-blur-md rounded-[28px] shadow-[0_24px_60px_rgba(6,78,59,0.28)] border-4 border-amber-300 p-5 sm:p-7 z-10 my-auto"
          >
            {/* Header Banner for Active Group & Student Turn */}
            <div
              className={`rounded-3xl p-4 sm:p-5 ${currentGroup.identity.badgeBgClass} ${currentGroup.identity.badgeTextClass} shadow-lg border-4 border-white mb-5 flex flex-col sm:flex-row items-center justify-between gap-4`}
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/95 p-2 shadow-md flex items-center justify-center shrink-0">
                  <img
                    src={currentGroup.identity.mascotSrc}
                    alt={currentGroup.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 bg-black/20 text-white px-3 py-1 rounded-full text-xs sm:text-sm font-display font-extrabold uppercase tracking-wider mb-1">
                    <span>
                      Kelompok {activeGroupIdx + 1} dari {groups.length}
                    </span>
                    <span>•</span>
                    <span>{currentMap.label} (Grid 4×4 Seragam)</span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight drop-shadow m-0">
                    Giliran {currentGroup.name} — Siswa {activeStudentNum}
                  </h1>
                </div>
              </div>

              {/* Relay Progress Pills (Siswa 1..5) */}
              <div className="flex items-center gap-1.5 bg-black/20 px-3.5 py-2.5 rounded-2xl">
                {[1, 2, 3, 4, 5].map((sNum) => {
                  const isDone = sNum < activeStudentNum;
                  const isCurrent = sNum === activeStudentNum;
                  return (
                    <div
                      key={sNum}
                      className={`w-9 h-9 rounded-xl font-display font-extrabold text-xs flex flex-col items-center justify-center border-2 transition-all ${
                        isCurrent
                          ? 'bg-yellow-300 text-slate-900 border-white scale-110 shadow-md'
                          : isDone
                          ? 'bg-emerald-400 text-white border-emerald-200'
                          : 'bg-white/25 text-white border-white/40'
                      }`}
                    >
                      <span>S{sNum}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Title: Pilih Satwa Favoritmu! */}
            <div className="text-center mb-4">
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-800 m-0">
                🐾 Pilih Satwa Favoritmu, Siswa {activeStudentNum}!
              </h2>
              <p className="text-xs sm:text-sm font-bold text-slate-600 mt-1 mb-0">
                Peta 4×4 otomatis menyesuaikan karakter, makanan, rintangan, dan
                tujuan akhir satwa pilihanmu (Target Optimal:{' '}
                <span className="text-emerald-700 font-extrabold">
                  {currentMap.optimalSteps} Langkah
                </span>
                )
              </p>
            </div>

            {/* 9 Animal Theme Cards (Level 1 to Level 9) */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 mb-6">
              {GROUP_ANIMAL_THEMES.map((animal) => {
                const isSelected = selectedAnimalId === animal.id;
                const isAnimalLocked = !isLicensed && animal.levelOrigin > 1;
                return (
                  <button
                    key={animal.id}
                    type="button"
                    onClick={() => {
                      if (isAnimalLocked) {
                        openGroupLicenseOffer(
                          `Level ${animal.levelOrigin} (${animal.shortName})`
                        );
                        return;
                      }
                      playSoftChime('tap');
                      setSelectedAnimalId(animal.id);
                    }}
                    className={`group relative rounded-2xl p-2.5 sm:p-3.5 transition-all cursor-pointer border-4 flex flex-col items-center text-center ${
                      isAnimalLocked
                        ? 'bg-slate-50/90 border-amber-300/80 shadow-[0_4px_0_#E2E8F0] hover:bg-amber-50'
                        : isSelected
                        ? 'bg-gradient-to-b from-amber-50 to-yellow-100 border-amber-400 shadow-[0_6px_0_#D97706] -translate-y-1'
                        : `${animal.cardBgClass} border-slate-200 shadow-[0_4px_0_#CBD5E1] hover:-translate-y-0.5`
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[10px] sm:text-xs font-display font-extrabold text-slate-600 mb-1">
                      <span className="bg-white px-2 py-0.5 rounded-full border border-slate-200">
                        Lv.{animal.levelOrigin}
                      </span>
                      {isAnimalLocked ? (
                        <span className="inline-flex items-center gap-0.5 bg-amber-300 text-[#4A2210] border border-[#4A2210]/40 px-1.5 py-0.5 rounded-full">
                          <Lock className="w-2.5 h-2.5 stroke-[2.8]" aria-hidden="true" />
                          <span>Lisensi</span>
                        </span>
                      ) : (
                        isSelected && (
                          <span className="bg-amber-500 text-white px-2 py-0.5 rounded-full">
                            Dipilih ✓
                          </span>
                        )
                      )}
                    </div>

                    <div className="w-14 h-14 sm:w-20 sm:h-20 flex items-center justify-center my-1">
                      <img
                        src={animal.standardSrc}
                        alt={animal.name}
                        className={`max-h-full max-w-full object-contain drop-shadow-md transition-transform ${
                          isAnimalLocked
                            ? 'opacity-65 grayscale-[30%]'
                            : 'group-hover:scale-105'
                        }`}
                      />
                    </div>

                    <div className="font-display text-xs sm:text-base font-extrabold text-slate-800 leading-tight mb-2">
                      {animal.name}
                    </div>

                    {/* Mini preview of Collectible -> Obstacle -> Goal */}
                    <div className="w-full bg-white/90 rounded-xl p-1.5 border border-slate-200 flex items-center justify-around gap-1">
                      <div
                        className="flex flex-col items-center"
                        title={`Kumpulkan: ${animal.collectibleName}`}
                      >
                        <img
                          src={animal.collectibleSrc}
                          alt={animal.collectibleName}
                          className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
                        />
                        <span className="text-[9px] font-bold text-emerald-700 truncate max-w-[52px]">
                          {animal.collectibleName}
                        </span>
                      </div>
                      <div
                        className="flex flex-col items-center"
                        title={`Hindari: ${animal.obstacleName}`}
                      >
                        <img
                          src={animal.obstacleSrc}
                          alt={animal.obstacleName}
                          className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
                        />
                        <span className="text-[9px] font-bold text-rose-600 truncate max-w-[52px]">
                          {animal.obstacleName}
                        </span>
                      </div>
                      <div
                        className="flex flex-col items-center"
                        title={`Tujuan: ${animal.finishName}`}
                      >
                        <img
                          src={animal.finishSrc}
                          alt={animal.finishName}
                          className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
                        />
                        <span className="text-[9px] font-bold text-sky-700 truncate max-w-[52px]">
                          {animal.finishName}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Animal Mission Bar & Start Turn CTA */}
            <div className="bg-emerald-50 rounded-3xl px-4 pt-4 pb-7 sm:px-5 sm:pt-4 sm:pb-8 border-2 border-emerald-300 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedAnimal.standardSrc}
                  alt={selectedAnimal.name}
                  className="w-14 h-14 object-contain bg-white rounded-2xl p-1.5 border-2 border-emerald-300 shadow-xs shrink-0"
                />
                <div>
                  <div className="text-xs font-display font-extrabold uppercase text-emerald-700">
                    Misi Siswa {activeStudentNum} ({selectedAnimal.name})
                  </div>
                  <div className="text-xs sm:text-base font-bold text-slate-700">
                    Kumpulkan semua{' '}
                    <span className="text-emerald-700 font-extrabold">
                      {selectedAnimal.collectibleName}
                    </span>
                    , jauhi{' '}
                    <span className="text-rose-600 font-extrabold">
                      {selectedAnimal.obstacleName}
                    </span>
                    , lalu pulang ke{' '}
                    <span className="text-sky-700 font-extrabold">
                      {selectedAnimal.finishName}
                    </span>
                    !
                  </div>
                </div>
              </div>

              <div className="relative inline-flex items-center w-full sm:w-auto justify-center mb-2 sm:mb-0">
                <button
                  type="button"
                  data-voice-primary="true"
                  onClick={() => handleStartStudentTurn()}
                  className="w-full sm:w-auto shrink-0 bg-gradient-to-b from-amber-400 via-amber-500 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white font-display font-extrabold text-base sm:text-xl px-7 py-3.5 rounded-2xl shadow-[0_6px_0_#C2410C] active:translate-y-1 active:shadow-[0_2px_0_#C2410C] transition-all border-2 border-white flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  {hasCompletedFreeGroupLevel1 && !isLicensed ? (
                    <>
                      <Lock className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
                      <span>Buka Level 2+ (Aktivasi Lisensi)</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-white" />
                      <span>Bantu Sekarang! (Siswa {activeStudentNum})</span>
                    </>
                  )}
                </button>
                <TapHintCursor />
              </div>
            </div>
          </motion.div>
        )}

        {/* ====================================================================
            3. GROUP RECAP SCREEN: Rekap Skor Kelompok [X] setelah Siswa 5
           ==================================================================== */}
        {phase === 'GROUP_RECAP' && currentGroup && currentGroupStats && (
          <motion.div
            key={`group-recap-g${currentGroup.id}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-4xl bg-white/95 backdrop-blur-md rounded-[28px] shadow-[0_24px_60px_rgba(6,78,59,0.28)] border-4 border-amber-300 p-5 sm:p-8 z-10 my-auto"
          >
            <div
              className={`rounded-3xl p-5 ${currentGroup.identity.badgeBgClass} ${currentGroup.identity.badgeTextClass} shadow-lg border-4 border-white mb-6 flex flex-col sm:flex-row items-center justify-between gap-4`}
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-2 shadow-md flex items-center justify-center shrink-0">
                  <img
                    src={currentGroup.identity.mascotSrc}
                    alt={currentGroup.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <span className="inline-block bg-black/20 text-white px-3 py-1 rounded-full text-xs font-display font-extrabold uppercase tracking-wider mb-1">
                    Estafet 5 Siswa Selesai!
                  </span>
                  <h1 className="font-display text-2xl sm:text-4xl font-extrabold drop-shadow m-0">
                    Rekap Skor {currentGroup.name}
                  </h1>
                </div>
              </div>

              <div className="bg-white/95 text-slate-900 px-5 py-3 rounded-2xl shadow-md text-center border-2 border-yellow-300">
                <div className="text-xs font-display font-extrabold uppercase text-slate-500">
                  Total Skor Tim
                </div>
                <div className="font-display text-3xl sm:text-4xl font-extrabold text-amber-600">
                  {currentGroupStats.totalPoints}{' '}
                  <span className="text-base">Poin</span>
                </div>
              </div>
            </div>

            {/* 4 Key Group Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3.5 text-center">
                <Trophy className="w-6 h-6 text-amber-500 mx-auto mb-1" />
                <div className="text-xs font-extrabold text-slate-500">
                  Total Poin
                </div>
                <div className="font-display text-2xl font-extrabold text-amber-700">
                  {currentGroupStats.totalPoints}
                </div>
              </div>
              <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl p-3.5 text-center">
                <Footprints className="w-6 h-6 text-sky-500 mx-auto mb-1" />
                <div className="text-xs font-extrabold text-slate-500">
                  Rata-rata Efisiensi
                </div>
                <div className="font-display text-2xl font-extrabold text-sky-700">
                  {currentGroupStats.averageEfficiencyPercent}%
                </div>
              </div>
              <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3.5 text-center">
                <AlertTriangle className="w-6 h-6 text-rose-500 mx-auto mb-1" />
                <div className="text-xs font-extrabold text-slate-500">
                  Total Tabrak (-2)
                </div>
                <div className="font-display text-2xl font-extrabold text-rose-600">
                  {currentGroupStats.totalObstacleHits}×
                </div>
              </div>
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3.5 text-center">
                <Clock className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
                <div className="text-xs font-extrabold text-slate-500">
                  Total Sisa Waktu
                </div>
                <div className="font-display text-2xl font-extrabold text-emerald-700">
                  {currentGroupStats.totalRemainingSeconds} dtk
                </div>
              </div>
            </div>

            {/* Per-Student Turn Breakdown */}
            <div className="space-y-2.5 mb-7">
              <h3 className="font-display text-xs sm:text-sm font-extrabold uppercase text-slate-500 tracking-wider m-0">
                Rincian Estafet 5 Siswa ({currentGroup.name})
              </h3>
              {currentGroup.turns.map((turn) => {
                const animal = getGroupAnimalTheme(turn.animalId);
                return (
                  <div
                    key={turn.studentNumber}
                    className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border-2 border-slate-200 rounded-2xl px-4 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-xl bg-slate-800 text-white font-display font-extrabold text-xs flex items-center justify-center">
                        S{turn.studentNumber}
                      </span>
                      <img
                        src={animal.standardSrc}
                        alt={animal.name}
                        className="w-10 h-10 object-contain bg-white rounded-xl p-1 border border-slate-200"
                      />
                      <div>
                        <div className="font-display font-extrabold text-slate-800 text-sm sm:text-base">
                          Siswa {turn.studentNumber} · {animal.name}
                        </div>
                        <div className="text-xs font-bold text-slate-500">
                          Peta {turn.mapIndex} · Langkah: {turn.stepsTaken}{' '}
                          (Optimal {turn.optimalSteps})
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-display font-extrabold flex-wrap">
                      <span className="bg-sky-100 text-sky-800 px-2.5 py-1 rounded-xl">
                        Efisiensi +{turn.efficiencyBonus}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-xl ${
                          turn.obstacleHits > 0
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        Tabrak: {turn.obstacleHits}× (
                        {turn.obstacleHits > 0 ? `-${turn.penaltyPoints}` : '0'}
                        )
                      </span>
                      <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-xl">
                        ⏱ {turn.remainingSeconds} dtk
                      </span>
                      <span className="bg-slate-800 text-white px-3 py-1 rounded-xl text-sm sm:text-base">
                        {turn.totalTurnPoints} Poin
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Next Group or Final Ranking CTA */}
            <div className="flex justify-center">
              <button
                type="button"
                data-voice-primary="true"
                onClick={handleProceedAfterGroupRecap}
                className="bg-gradient-to-b from-emerald-400 via-emerald-500 to-green-600 hover:from-emerald-500 hover:to-green-700 text-white font-display font-extrabold text-base sm:text-2xl px-8 py-4 rounded-3xl shadow-[0_8px_0_#15803D] active:translate-y-1 active:shadow-[0_3px_0_#15803D] transition-all border-4 border-white flex items-center gap-3 cursor-pointer"
              >
                {activeGroupIdx + 1 < groups.length ? (
                  <>
                    <span>Lanjut ke {groups[activeGroupIdx + 1].name}</span>
                    <ArrowRight className="w-6 h-6 sm:w-7 sm:h-7" />
                  </>
                ) : (
                  <>
                    <Trophy className="w-6 h-6 sm:w-7 sm:h-7" />
                    <span>Lihat Hasil & Podium Juara!</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}

        {/* ====================================================================
            4. TIE BREAKER INTRO: Babak Penentuan Seri (Bonus 2 -> Bonus 1)
           ==================================================================== */}
        {phase === 'TIE_BREAKER_INTRO' && (
          <motion.div
            key="tie-breaker-intro"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-3xl bg-white/95 backdrop-blur-md rounded-[28px] shadow-[0_24px_60px_rgba(6,78,59,0.28)] border-4 border-amber-400 p-6 sm:p-8 z-10 my-auto text-center"
          >
            <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-900 px-4 py-1.5 rounded-full font-display font-extrabold text-xs sm:text-sm uppercase tracking-wider mb-3 border-2 border-amber-300">
              <Swords className="w-5 h-5 text-amber-600" />
              Skor & Sisa Waktu Seri!
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-800 tracking-tight mb-2">
              ⚡ BABAK PENENTUAN SERI! ⚡
            </h1>
            <p className="text-slate-600 font-bold text-sm sm:text-lg max-w-xl mx-auto mb-6">
              Panggil{' '}
              <span className="text-amber-700 font-extrabold">
                1 Perwakilan Terbaik
              </span>{' '}
              dari masing-masing kelompok yang seri untuk maju memainkan{' '}
              <span className="text-emerald-700 font-extrabold">
                2 Misi Level Bonus Beruntun Tanpa Prolog
              </span>
              !
            </p>

            {/* Tied Groups Cards */}
            <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
              {tiedGroupIds.map((gid) => {
                const g = groups.find((grp) => grp.id === gid);
                if (!g) return null;
                const gStats = aggregateGroupStats(g);
                return (
                  <div
                    key={g.id}
                    className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl ${g.identity.badgeBgClass} ${g.identity.badgeTextClass} shadow-lg border-4 border-white`}
                  >
                    <img
                      src={g.identity.mascotSrc}
                      alt={g.name}
                      className="w-12 h-12 object-contain bg-white rounded-xl p-1"
                    />
                    <div className="text-left">
                      <div className="text-xs font-display font-extrabold uppercase opacity-90">
                        Perwakilan Tim
                      </div>
                      <div className="font-display text-lg sm:text-xl font-extrabold">
                        {g.name}
                      </div>
                      <div className="text-xs font-bold opacity-95">
                        {gStats.totalPoints} Poin • ⏱{' '}
                        {gStats.totalRemainingSeconds} dtk
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 2 Bonus Missions Relay Preview (No Prologue) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-7 text-left">
              <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex items-center gap-3.5">
                <img
                  src="/assets/aistudio/murid-lapar_0032d275.png"
                  alt="Makan Sehat"
                  className="w-16 h-16 object-contain bg-white rounded-2xl p-1.5 border border-amber-200 shrink-0"
                />
                <div>
                  <span className="inline-block bg-amber-500 text-white text-[10px] font-display font-extrabold uppercase px-2.5 py-0.5 rounded-full mb-1">
                    Tahap 1 • Tanpa Prolog
                  </span>
                  <h3 className="font-display font-extrabold text-slate-800 text-base m-0">
                    Misi Level Bonus 2: Makan Sehat
                  </h3>
                  <p className="text-xs font-bold text-slate-600 mt-1 mb-0">
                    Kumpulkan 5 Makanan Bergizi, jauhi Jajanan Lalat (-2 poin),
                    menuju Pintu Utama!
                  </p>
                </div>
              </div>

              <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-4 flex items-center gap-3.5">
                <img
                  src="/assets/aistudio/murid_48fb939a.png"
                  alt="Misi Kebersihan"
                  className="w-16 h-16 object-contain bg-white rounded-2xl p-1.5 border border-emerald-200 shrink-0"
                />
                <div>
                  <span className="inline-block bg-emerald-600 text-white text-[10px] font-display font-extrabold uppercase px-2.5 py-0.5 rounded-full mb-1">
                    Tahap 2 • Penutup Penentuan
                  </span>
                  <h3 className="font-display font-extrabold text-slate-800 text-base m-0">
                    Misi Level Bonus 1: Kebersihan Taman
                  </h3>
                  <p className="text-xs font-bold text-slate-600 mt-1 mb-0">
                    Kumpulkan 5 Sampah Taman, jauhi Lubang Selokan (-2 poin),
                    buang ke Tempat Sampah!
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              data-voice-primary="true"
              onClick={handleStartTieBreakerPlay}
              className="bg-gradient-to-b from-amber-400 via-amber-500 to-orange-600 hover:from-amber-500 hover:to-orange-700 text-white font-display font-extrabold text-base sm:text-2xl px-10 py-4 rounded-3xl shadow-[0_8px_0_#B45309] active:translate-y-1 active:shadow-[0_3px_0_#B45309] transition-all border-4 border-white inline-flex items-center gap-3 cursor-pointer"
            >
              <Zap className="w-6 h-6 sm:w-7 sm:h-7 fill-white" />
              <span>MULAI BABAK PENENTUAN SERI!</span>
            </button>
          </motion.div>
        )}

        {/* ====================================================================
            5. FINAL PODIUM & LEADERBOARD (with bgm-menang.mp3)
           ==================================================================== */}
        {phase === 'PODIUM' && (
          <motion.div
            key="phase-podium"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-5xl bg-white/95 backdrop-blur-md rounded-[28px] shadow-[0_24px_60px_rgba(6,78,59,0.28)] border-4 border-amber-300 p-5 sm:p-8 z-10 my-auto relative overflow-hidden"
          >
            <CelebrationConfetti />

            <div className="text-center mb-6 relative z-10">
              <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-900 px-4 py-1.5 rounded-full font-display font-extrabold text-xs sm:text-sm uppercase tracking-wider mb-2 border-2 border-amber-300">
                <Crown className="w-4 h-4 text-amber-600" />
                Podium Akhir & Papan Peringkat Kelas
              </div>
              <h1 className="font-display text-2xl sm:text-5xl font-extrabold text-slate-800 tracking-tight m-0">
                🎉 Selamat kepada Seluruh Kelompok! 🎉
              </h1>
              <p className="text-slate-600 font-bold text-sm sm:text-base mt-1.5 mb-0">
                Semua siswa sudah bekerja sama dengan hebat membantu satwa di
                Hexago Park!
              </p>
            </div>

            {/* Top Champion Highlight Banner */}
            {rankedGroups[0] && (
              <div
                className={`relative z-10 rounded-3xl p-5 sm:p-6 ${rankedGroups[0].identity.badgeBgClass} ${rankedGroups[0].identity.badgeTextClass} shadow-xl border-4 border-yellow-300 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4`}
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white p-2.5 shadow-lg flex items-center justify-center border-4 border-yellow-300">
                      <img
                        src={rankedGroups[0].identity.mascotSrc}
                        alt={rankedGroups[0].name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-yellow-400 text-slate-900 flex items-center justify-center shadow-md border-2 border-white">
                      <Crown className="w-6 h-6 fill-amber-700 text-amber-900" />
                    </div>
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1.5 bg-yellow-300 text-slate-900 px-3 py-1 rounded-full text-xs sm:text-sm font-display font-extrabold uppercase mb-1 shadow-xs">
                      <span>🏆 {APPRECIATION_TITLES[1].badge}</span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-4xl font-extrabold drop-shadow m-0">
                      {rankedGroups[0].name}
                    </h2>
                    <p className="text-xs sm:text-sm font-bold opacity-95 mt-0.5 mb-0">
                      {APPRECIATION_TITLES[1].title} —{' '}
                      {APPRECIATION_TITLES[1].subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-white/95 text-slate-800 px-5 py-3.5 rounded-2xl shadow-md border-2 border-yellow-300">
                  <div className="text-center pr-3 border-r border-slate-200">
                    <div className="text-[11px] font-display font-extrabold uppercase text-slate-500">
                      Total Skor
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-extrabold text-amber-600">
                      {rankedGroups[0].totalPoints}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[11px] font-display font-extrabold uppercase text-slate-500">
                      Sisa Waktu
                    </div>
                    <div className="font-display text-xl sm:text-2xl font-extrabold text-emerald-600">
                      {rankedGroups[0].totalRemainingSeconds} dtk
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Full Leaderboard Cards for All Groups */}
            <div className="space-y-3 mb-7 relative z-10">
              {rankedGroups.map((group, index) => {
                const rank = index + 1;
                const appreciation =
                  APPRECIATION_TITLES[rank] || APPRECIATION_TITLES[6];
                const tbRes = group.tieBreaker;

                return (
                  <div
                    key={group.groupId}
                    className={`rounded-2xl p-4 border-3 transition-all flex flex-col sm:flex-row items-center justify-between gap-4 ${
                      rank === 1
                        ? 'bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-100 border-amber-400 shadow-md'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 w-full sm:w-auto">
                      <div
                        className={`w-11 h-11 rounded-2xl font-display font-extrabold text-lg flex items-center justify-center shrink-0 border-2 ${
                          rank === 1
                            ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                            : rank === 2
                            ? 'bg-slate-400 text-white border-slate-500'
                            : rank === 3
                            ? 'bg-orange-400 text-white border-orange-500'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        #{rank}
                      </div>

                      <div
                        className={`w-13 h-13 rounded-2xl ${group.identity.badgeBgClass} p-1.5 flex items-center justify-center border-2 border-white shadow-xs shrink-0`}
                      >
                        <img
                          src={group.identity.mascotSrc}
                          alt={group.name}
                          className="w-full h-full object-contain"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-800 m-0">
                            {group.name}
                          </h3>
                          <span
                            className={`text-xs font-display font-extrabold px-2.5 py-0.5 rounded-full ${group.identity.badgeBgClass} ${group.identity.badgeTextClass}`}
                          >
                            {appreciation.badge} · {appreciation.title}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-500 mt-0.5 mb-0">
                          {appreciation.subtitle}
                        </p>
                        {tbRes && (
                          <div className="mt-1 inline-flex items-center gap-1.5 bg-amber-200/80 text-amber-950 px-2.5 py-0.5 rounded-lg text-[11px] font-display font-extrabold">
                            <Zap className="w-3.5 h-3.5" />
                            <span>
                              Skor Babak Seri: +{tbRes.totalPoints} Poin (Sisa
                              Waktu {tbRes.remainingSeconds} dtk)
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 w-full sm:w-auto text-center">
                      <div className="bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                        <div className="text-[10px] font-extrabold text-slate-400 uppercase">
                          Efisiensi
                        </div>
                        <div className="font-display text-sm sm:text-base font-extrabold text-sky-700">
                          {group.averageEfficiencyPercent}%
                        </div>
                      </div>
                      <div className="bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                        <div className="text-[10px] font-extrabold text-slate-400 uppercase">
                          Tabrak
                        </div>
                        <div className="font-display text-sm sm:text-base font-extrabold text-rose-600">
                          {group.totalObstacleHits}×
                        </div>
                      </div>
                      <div className="bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                        <div className="text-[10px] font-extrabold text-slate-400 uppercase">
                          Sisa Waktu
                        </div>
                        <div className="font-display text-sm sm:text-base font-extrabold text-emerald-700">
                          {group.totalRemainingSeconds}s
                        </div>
                      </div>
                      <div className="bg-slate-800 text-white px-3.5 py-1.5 rounded-xl">
                        <div className="text-[10px] font-extrabold text-slate-300 uppercase">
                          Total Poin
                        </div>
                        <div className="font-display text-base sm:text-lg font-extrabold text-yellow-300">
                          {group.totalPoints}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions: Optional Manual Tie-Breaker Trigger for Teachers, Replay, Home */}
            <div className="flex flex-wrap items-center justify-center gap-3 relative z-10">
              {rankedGroups.length >= 2 && (
                <button
                  type="button"
                  onClick={() =>
                    launchTieBreakerForGroups(
                      [rankedGroups[0].groupId, rankedGroups[1].groupId],
                      groups
                    )
                  }
                  className="bg-amber-100 hover:bg-amber-200 text-amber-950 font-display font-extrabold text-xs sm:text-base px-5 py-3.5 rounded-2xl border-2 border-amber-400 shadow-xs active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Swords className="w-5 h-5 text-amber-700 shrink-0" />
                  <span>
                    Babak Penentuan Seri ({rankedGroups[0].name} vs{' '}
                    {rankedGroups[1].name})
                  </span>
                </button>
              )}

              <button
                type="button"
                data-voice-primary="true"
                onClick={() => {
                  bgMusic.stop();
                  victoryMusic.stop();
                  playStartAdventureSound();
                  setPhase('SETUP');
                }}
                className="bg-gradient-to-b from-emerald-400 to-green-600 hover:from-emerald-500 hover:to-green-700 text-white font-display font-extrabold text-xs sm:text-base px-6 py-3.5 rounded-2xl shadow-[0_5px_0_#15803D] active:translate-y-0.5 transition-all border-2 border-white flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Main Mode Kelompok Lagi</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  bgMusic.stop();
                  briefingMusic.stop();
                  victoryMusic.stop();
                  onExitToHome();
                }}
                className="bg-white hover:bg-slate-100 text-slate-700 font-display font-extrabold text-xs sm:text-base px-6 py-3.5 rounded-2xl border-2 border-slate-300 shadow-xs active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Home className="w-5 h-5 text-slate-600" />
                <span>Halaman Utama</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* License Offer Pop-Up (Mode Kelompok free limit s.d. Level 1) */}
      <AnimatePresence>
        {isLicenseOfferOpen && (
          <LicenseOfferModal
            mode="group"
            blockedLevelLabel={licenseOfferLabel ?? undefined}
            onOpenLicenseSettings={handleOpenLicenseSettings}
            onOpenPurchase={handleOpenLicensePurchase}
            onClose={() => setIsLicenseOfferOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* License Purchase Modal (Default: Publik, 3 Hari, active deviceId) */}
      <AnimatePresence>
        {isLicensePurchaseOpen && (
          <LicensePurchaseModal
            deviceId={loadGameSettings().deviceId}
            initialLicenseType={DEFAULT_PURCHASE_LICENSE_TYPE}
            initialDurationDays={DEFAULT_PURCHASE_DURATION_DAYS}
            onBackToActivateCode={handleBackToActivateFromPurchase}
            onClose={() => setIsLicensePurchaseOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Direct License Activation Settings Modal */}
      <AnimatePresence>
        {isLicenseSettingsOpen && (
          <CoverSettingsModal
            initialTab="lisensi"
            autoFocusLicenseInput
            onClose={handleCloseLicenseSettings}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
