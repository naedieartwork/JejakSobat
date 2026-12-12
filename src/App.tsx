/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { ParkBackground } from './components/ParkBackground';
import { SplashScreen } from './components/SplashScreen';
import { CreditScreen } from './components/CreditScreen';
import { TitleScreen } from './components/TitleScreen';
import { PrologueStage } from './components/PrologueStage';
import { Level1Game } from './components/Level1Game';
import { Level2Game } from './components/Level2Game';
import { Level3Game } from './components/Level3Game';
import { Level4Game } from './components/Level4Game';
import { Level5Game } from './components/Level5Game';
import { LevelBonusGame } from './components/LevelBonusGame';
import { Level6Game } from './components/Level6Game';
import { Level7Game } from './components/Level7Game';
import { Level8Game } from './components/Level8Game';
import { LevelBonus2Game } from './components/LevelBonus2Game';
import { Level9Game } from './components/Level9Game';
import { Level6PrepScreen } from './components/Level6PrepScreen';
import { GroupModeScreen } from './components/GroupModeScreen';
import { VoiceControlHUD } from './components/VoiceControlHUD';
import { ScreenState } from './types/prologue';
import { playSoftChime } from './utils/speech';
import { stopLocalVoice } from './utils/localVoice';
import { playStartAdventureSound, stopGameOverSound } from './utils/soundFx';
import { bgMusic } from './utils/bgMusic';
import { briefingMusic } from './utils/briefingMusic';
import { victoryMusic } from './utils/victoryMusic';
import { ambientAudio } from './utils/ambientAudio';
import { coverPrologMusic } from './utils/coverPrologMusic';
import {
  GameSettings,
  loadGameSettings,
  updateGameSettings,
} from './utils/gameSettings';
import {
  LevelCompletionOptions,
  loadFlawlessStickerIds,
  loadUnlockedStickerIds,
  StickerId,
  unlockStickerForLevel,
} from './data/stickersData';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('SPLASH');
  const [isMusicMuted, setIsMusicMuted] = useState(
    () => loadGameSettings().musicMuted
  );
  const [musicVolume, setMusicVolume] = useState(
    () => loadGameSettings().musicVolume
  );
  const [levelBaseScore, setLevelBaseScore] = useState(0);
  const [unlockedStickerIds, setUnlockedStickerIds] = useState<StickerId[]>(() =>
    loadUnlockedStickerIds()
  );
  const [flawlessStickerIds, setFlawlessStickerIds] = useState<StickerId[]>(() =>
    loadFlawlessStickerIds()
  );
  const [openStickerBookOnCover, setOpenStickerBookOnCover] = useState(false);

  // Continuous Cover & Prologue MP3 BGM lifecycle
  useEffect(() => {
    if (screen === 'COVER' || screen === 'PROLOGUE') {
      briefingMusic.stop();
      bgMusic.stop();
      victoryMusic.stop();
      stopGameOverSound();
      coverPrologMusic.setVolume(musicVolume / 100);
      coverPrologMusic.setMuted(isMusicMuted);
      coverPrologMusic.start();
    } else if (screen !== 'CREDIT' && screen !== 'SPLASH') {
      coverPrologMusic.stopWithFade(220);
    }
    // Only trigger on screen transitions so volume sliders don't re-trigger start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  const handleSplashComplete = useCallback(() => {
    setScreen((prev) => (prev === 'SPLASH' ? 'COVER' : prev));
  }, []);

  const handleCreditComplete = useCallback(() => {
    setScreen((prev) => (prev === 'CREDIT' ? 'COVER' : prev));
  }, []);

  const handleToggleMusicMute = useCallback(() => {
    if (!isMusicMuted && coverPrologMusic.isWaitingForInteraction()) {
      coverPrologMusic.unlockAndPlay();
      return;
    }

    const nextMuted = !isMusicMuted;
    setIsMusicMuted(nextMuted);
    updateGameSettings({ musicMuted: nextMuted });
    coverPrologMusic.setMuted(nextMuted);
    if (!nextMuted && (screen === 'COVER' || screen === 'PROLOGUE')) {
      coverPrologMusic.start();
    }
  }, [isMusicMuted, screen]);

  const handleMusicVolumeChange = useCallback(
    (nextVal: number) => {
      setMusicVolume(nextVal);
      updateGameSettings({
        musicVolume: nextVal,
        musicMuted: nextVal === 0,
      });
      coverPrologMusic.setVolume(nextVal / 100);
      if (nextVal === 0) {
        setIsMusicMuted(true);
        coverPrologMusic.setMuted(true);
      } else {
        if (isMusicMuted) {
          setIsMusicMuted(false);
          coverPrologMusic.setMuted(false);
        }
        if (screen === 'COVER' || screen === 'PROLOGUE') {
          coverPrologMusic.start();
        }
      }
    },
    [isMusicMuted, screen]
  );

  const handleSyncSettingsFromCover = useCallback(
    (nextSettings: GameSettings) => {
      setMusicVolume(nextSettings.musicVolume);
      setIsMusicMuted(nextSettings.musicMuted);
      coverPrologMusic.setVolume(nextSettings.musicVolume / 100);
      coverPrologMusic.setMuted(nextSettings.musicMuted);
      if (
        !nextSettings.musicMuted &&
        nextSettings.musicVolume > 0 &&
        (screen === 'COVER' || screen === 'PROLOGUE')
      ) {
        coverPrologMusic.start();
      }
    },
    [screen]
  );

  const handleStartPrologue = () => {
    playStartAdventureSound();
    if (!isMusicMuted) {
      coverPrologMusic.unlockAndPlay();
    }
    setLevelBaseScore(0);
    setScreen('PROLOGUE');
  };

  const handleStartGroupMode = () => {
    stopLocalVoice();
    coverPrologMusic.setDucked(false);
    coverPrologMusic.stopWithFade(220);
    playStartAdventureSound();
    setLevelBaseScore(0);
    setScreen('GROUP_MODE');
  };

  const handlePrologueComplete = () => {
    stopLocalVoice();
    coverPrologMusic.setDucked(false);
    coverPrologMusic.stopWithFade(300);
    setLevelBaseScore(0);
    setScreen('LEVEL_1');
  };

  const handleGoToLevel2 = (completedScore: number) => {
    stopLocalVoice();
    victoryMusic.stop();
    playSoftChime('tap');
    setLevelBaseScore(completedScore);
    setScreen('LEVEL_2');
  };

  const handleGoToLevel3 = (completedScore: number) => {
    stopLocalVoice();
    victoryMusic.stop();
    playSoftChime('tap');
    setLevelBaseScore(completedScore);
    setScreen('LEVEL_3');
  };

  const handleGoToLevel4 = (completedScore: number) => {
    stopLocalVoice();
    victoryMusic.stop();
    playSoftChime('tap');
    setLevelBaseScore(completedScore);
    setScreen('LEVEL_4');
  };

  const handleGoToLevel5 = (completedScore: number) => {
    stopLocalVoice();
    victoryMusic.stop();
    playSoftChime('tap');
    setLevelBaseScore(completedScore);
    setScreen('LEVEL_5');
  };

  const handleGoToBonusLevel = (completedScore: number) => {
    stopLocalVoice();
    victoryMusic.stop();
    playSoftChime('tap');
    setLevelBaseScore(completedScore);
    setScreen('LEVEL_BONUS');
  };

  const handleGoToLevel6 = (completedScore: number) => {
    stopLocalVoice();
    bgMusic.stop();
    victoryMusic.stop();
    ambientAudio.stop();
    playSoftChime('tap');
    setLevelBaseScore(completedScore);
    setScreen('LEVEL_6');
  };

  const handleGoToLevel7 = (completedScore: number) => {
    stopLocalVoice();
    bgMusic.stop();
    victoryMusic.stop();
    ambientAudio.stop();
    playSoftChime('tap');
    setLevelBaseScore(completedScore);
    setScreen('LEVEL_7');
  };

  const handleGoToLevel8 = (completedScore: number) => {
    stopLocalVoice();
    bgMusic.stop();
    victoryMusic.stop();
    ambientAudio.stop();
    playSoftChime('tap');
    setLevelBaseScore(completedScore);
    setScreen('LEVEL_8');
  };

  const handleGoToBonus2Level = (completedScore: number) => {
    stopLocalVoice();
    bgMusic.stop();
    victoryMusic.stop();
    ambientAudio.stop();
    playSoftChime('tap');
    setLevelBaseScore(completedScore);
    setScreen('LEVEL_BONUS_2');
  };

  const handleGoToLevel9 = (completedScore: number) => {
    stopLocalVoice();
    bgMusic.stop();
    victoryMusic.stop();
    ambientAudio.stop();
    playSoftChime('tap');
    setLevelBaseScore(completedScore);
    setScreen('LEVEL_9');
  };

  const handleSelectScreenFromPrep = (
    target: ScreenState,
    carryScore = 0
  ) => {
    stopLocalVoice();
    bgMusic.stop();
    victoryMusic.stop();
    ambientAudio.stop();
    playSoftChime('tap');
    setLevelBaseScore(carryScore);
    setOpenStickerBookOnCover(false);
    setScreen(target);
  };

  const handleExitToCover = () => {
    stopLocalVoice();
    stopGameOverSound();
    briefingMusic.stop();
    bgMusic.stop();
    victoryMusic.stop();
    ambientAudio.stop();
    playSoftChime('tap');
    setLevelBaseScore(0);
    setOpenStickerBookOnCover(false);
    setScreen('COVER');
  };

  const handleLevelComplete = useCallback(
    (levelNumber: number, options?: LevelCompletionOptions) => {
      const result = unlockStickerForLevel(levelNumber, options);
      setUnlockedStickerIds(result.unlockedIds);
      setFlawlessStickerIds(result.flawlessIds);
      return result;
    },
    []
  );

  const handleViewStickerBookFromVictory = useCallback(() => {
    stopLocalVoice();
    briefingMusic.stop();
    bgMusic.stop();
    victoryMusic.stop();
    playSoftChime('tap');
    setLevelBaseScore(0);
    setOpenStickerBookOnCover(true);
    setScreen('COVER');
  }, []);

  const handleAutoOpenHandled = useCallback(() => {
    setOpenStickerBookOnCover(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {screen === 'SPLASH' && (
          <SplashScreen key="custom-splash" onComplete={handleSplashComplete} />
        )}
        {screen === 'CREDIT' && (
          <CreditScreen key="credit-splash" onComplete={handleCreditComplete} />
        )}
      </AnimatePresence>

      <ParkBackground>
        {screen === 'COVER' && (
          <TitleScreen
            onStartPrologue={handleStartPrologue}
            onStartGroupMode={handleStartGroupMode}
            unlockedStickerIds={unlockedStickerIds}
            flawlessStickerIds={flawlessStickerIds}
            autoOpenStickerBook={openStickerBookOnCover}
            onAutoOpenStickerBookHandled={handleAutoOpenHandled}
            onAudioSettingsApplied={handleSyncSettingsFromCover}
          />
        )}
        {screen === 'PROLOGUE' && (
          <PrologueStage
            isMusicMuted={isMusicMuted}
            musicVolume={musicVolume}
            onToggleMusicMute={handleToggleMusicMute}
            onMusicVolumeChange={handleMusicVolumeChange}
            onComplete={handlePrologueComplete}
          />
        )}
        {screen === 'LEVEL_1' && (
          <Level1Game
            baseScore={levelBaseScore}
            onExitToHome={handleExitToCover}
            onNextLevel={handleGoToLevel2}
            onLevelComplete={(options) => handleLevelComplete(1, options)}
          />
        )}
        {screen === 'LEVEL_2' && (
          <Level2Game
            baseScore={levelBaseScore}
            onExitToHome={handleExitToCover}
            onNextLevel={handleGoToLevel3}
            onLevelComplete={(options) => handleLevelComplete(2, options)}
          />
        )}
        {screen === 'LEVEL_3' && (
          <Level3Game
            baseScore={levelBaseScore}
            onExitToHome={handleExitToCover}
            onNextLevel={handleGoToLevel4}
            onLevelComplete={(options) => handleLevelComplete(3, options)}
            onViewStickerBook={handleViewStickerBookFromVictory}
          />
        )}
        {screen === 'LEVEL_4' && (
          <Level4Game
            baseScore={levelBaseScore}
            onExitToHome={handleExitToCover}
            onNextLevel={handleGoToLevel5}
            onLevelComplete={(options) => handleLevelComplete(4, options)}
            onViewStickerBook={handleViewStickerBookFromVictory}
          />
        )}
        {screen === 'LEVEL_5' && (
          <Level5Game
            baseScore={levelBaseScore}
            onExitToHome={handleExitToCover}
            onNextLevel={handleGoToBonusLevel}
            onLevelComplete={(options) => handleLevelComplete(5, options)}
            onViewStickerBook={handleViewStickerBookFromVictory}
          />
        )}
        {screen === 'LEVEL_BONUS' && (
          <LevelBonusGame
            baseScore={levelBaseScore}
            onExitToHome={handleExitToCover}
            onViewStickerBook={handleViewStickerBookFromVictory}
            onContinueToLevel6={handleGoToLevel6}
          />
        )}
        {screen === 'LEVEL_6' && (
          <Level6Game
            baseScore={levelBaseScore}
            onExitToHome={handleExitToCover}
            onNextLevel={handleGoToLevel7}
            onLevelComplete={(options) => handleLevelComplete(6, options)}
            onViewStickerBook={handleViewStickerBookFromVictory}
          />
        )}
        {screen === 'LEVEL_7' && (
          <Level7Game
            baseScore={levelBaseScore}
            onExitToHome={handleExitToCover}
            onNextLevel={handleGoToLevel8}
            onLevelComplete={(options) => handleLevelComplete(7, options)}
            onViewStickerBook={handleViewStickerBookFromVictory}
          />
        )}
        {screen === 'LEVEL_8' && (
          <Level8Game
            baseScore={levelBaseScore}
            onExitToHome={handleExitToCover}
            onNextLevel={handleGoToBonus2Level}
            onLevelComplete={(options) => handleLevelComplete(8, options)}
            onViewStickerBook={handleViewStickerBookFromVictory}
          />
        )}
        {screen === 'LEVEL_BONUS_2' && (
          <LevelBonus2Game
            baseScore={levelBaseScore}
            onExitToHome={handleExitToCover}
            onNextLevel={handleGoToLevel9}
            onViewStickerBook={handleViewStickerBookFromVictory}
          />
        )}
        {screen === 'LEVEL_9' && (
          <Level9Game
            baseScore={levelBaseScore}
            onExitToHome={handleExitToCover}
            onLevelComplete={(options) => handleLevelComplete(9, options)}
            onViewStickerBook={handleViewStickerBookFromVictory}
          />
        )}
        {screen === 'LEVEL_6_PREP' && (
          <Level6PrepScreen
            totalScore={levelBaseScore}
            onSelectScreen={handleSelectScreenFromPrep}
            onViewStickerBook={handleViewStickerBookFromVictory}
          />
        )}
        {screen === 'GROUP_MODE' && (
          <GroupModeScreen onExitToHome={handleExitToCover} />
        )}
      </ParkBackground>

      {/* Global Voice Control Command Badge ("🎙️ Atas!", "🎙️ Bawah!", "🎙️ Kanan!", "🎙️ Kiri!", "🎙️ Oke!") & Offline Toast */}
      <VoiceControlHUD />
    </MotionConfig>
  );
}
