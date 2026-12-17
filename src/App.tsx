import { useEffect, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { BattleScreen } from './components/BattleScreen';
import { CharacterSelect } from './components/CharacterSelect';
import { EraSelect } from './components/EraSelect';
import { MainMenu } from './components/MainMenu';
import { ResultScreen } from './components/ResultScreen';
import { UpgradeScreen } from './components/UpgradeScreen';
import { expForNextLevel, getUpgradeCost, INITIAL_PROGRESS } from './data/gameData';
import { loadSpriteAtlas, SpriteAtlas } from './engine/spriteLoader';
import { loadVfxAtlas, VfxAtlas } from './engine/vfxSpriteLoader';
import {
  BattleResult,
  EraId,
  GameScreen,
  PlayerProgress,
  PlayerUpgrades,
  StanceId,
} from './types/game';

const STORAGE_KEY = 'siam_chronicles_save_v1';

function loadSavedProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      upgrades: {
        ...INITIAL_PROGRESS.upgrades,
        ...(parsed.upgrades ?? {}),
      },
      defeatedEras: Array.isArray(parsed.defeatedEras) ? parsed.defeatedEras : [],
      autoBattle: Boolean(parsed.autoBattle),
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export default function App() {
  const [atlas, setAtlas] = useState<SpriteAtlas | null>(null);
  const [vfxAtlas, setVfxAtlas] = useState<VfxAtlas | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [screen, setScreen] = useState<GameScreen>('MAIN_MENU');
  const [activeEra, setActiveEra] = useState<EraId>('sukhothai');
  const [battleKey, setBattleKey] = useState(1);
  const [lastResult, setLastResult] = useState<BattleResult | null>(null);
  const [progress, setProgress] = useState<PlayerProgress>(loadSavedProgress);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    Promise.all([loadSpriteAtlas(), loadVfxAtlas()])
      .then(([charAtlas, fxAtlas]) => {
        setAtlas(charAtlas);
        setVfxAtlas(fxAtlas);
      })
      .catch((err) => setLoadError(err instanceof Error ? err.message : 'ไม่สามารถโหลดสไปรต์ได้'));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const handleToggleMute = () => {
    const next = !muted;
    soundEngine.muted = next;
    setMuted(next);
  };

  const handleToggleAutoBattle = () => {
    setProgress((prev) => ({ ...prev, autoBattle: !prev.autoBattle }));
  };

  const handleStartBattle = (era: EraId) => {
    setActiveEra(era);
    setBattleKey((k) => k + 1);
    setScreen('BATTLE');
  };

  const handleFinishBattle = (result: BattleResult) => {
    let exp = progress.exp + result.expEarned;
    let newLevel = progress.level;
    let leveledUp = false;
    while (exp >= expForNextLevel(newLevel)) {
      exp -= expForNextLevel(newLevel);
      newLevel += 1;
      leveledUp = true;
    }

    const defeated =
      result.victory && !progress.defeatedEras.includes(result.eraId)
        ? [...progress.defeatedEras, result.eraId]
        : progress.defeatedEras;

    setProgress((prev) => ({
      ...prev,
      level: newLevel,
      exp,
      gold: prev.gold + result.goldEarned,
      defeatedEras: defeated,
      totalWins: prev.totalWins + (result.victory ? 1 : 0),
    }));

    if (leveledUp) {
      soundEngine.playLevelUp();
    }

    setLastResult({
      ...result,
      leveledUp,
      newLevel,
    });
    setScreen(result.victory ? 'VICTORY' : 'DEFEAT');
  };

  const handleSelectStance = (stance: StanceId) => {
    setProgress((prev) => ({ ...prev, selectedStance: stance }));
  };

  const handleUpgradeStat = (stat: keyof PlayerUpgrades) => {
    setProgress((prev) => {
      const currentLvl = prev.upgrades[stat];
      const cost = getUpgradeCost(currentLvl);
      if (prev.gold < cost) return prev;
      return {
        ...prev,
        gold: prev.gold - cost,
        upgrades: {
          ...prev.upgrades,
          [stat]: currentLvl + 1,
        },
      };
    });
  };

  const handleResetProgress = () => {
    setProgress(INITIAL_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#09070F] text-rose-300 flex items-center justify-center p-6 text-center">
        <div className="rpg-panel rounded-lg p-6 max-w-md">
          <h1 className="font-display text-xl font-bold text-amber-300 mb-2">
            เกิดข้อผิดพลาดในการโหลดทรัพยากร
          </h1>
          <p className="text-sm text-stone-300">{loadError}</p>
        </div>
      </div>
    );
  }

  if (!atlas || !vfxAtlas) {
    return (
      <div className="min-h-screen bg-[#09070F] text-amber-200 flex flex-col items-center justify-center p-6">
        <div className="font-display text-2xl font-bold tracking-wider text-amber-300 mb-2">
          SIAM CHRONICLES
        </div>
        <div className="text-sm text-stone-300">กำลังเตรียม Pixel Art Sprite และเอฟเฟกต์ท่าไม้ตาย...</div>
      </div>
    );
  }

  if (screen === 'MAIN_MENU') {
    return (
      <MainMenu
        atlas={atlas}
        progress={progress}
        muted={muted}
        onToggleMute={handleToggleMute}
        onNavigate={setScreen}
        onQuickBattle={handleStartBattle}
      />
    );
  }

  if (screen === 'CHARACTER_SELECT') {
    return (
      <CharacterSelect
        atlas={atlas}
        progress={progress}
        onSelectStance={handleSelectStance}
        onNavigate={setScreen}
      />
    );
  }

  if (screen === 'ERA_SELECT') {
    return (
      <EraSelect
        atlas={atlas}
        progress={progress}
        onStartBattle={handleStartBattle}
        onNavigate={setScreen}
      />
    );
  }

  if (screen === 'UPGRADE') {
    return (
      <UpgradeScreen
        atlas={atlas}
        progress={progress}
        onUpgradeStat={handleUpgradeStat}
        onResetProgress={handleResetProgress}
        onNavigate={setScreen}
      />
    );
  }

  if (screen === 'BATTLE') {
    return (
      <BattleScreen
        key={`${activeEra}-${battleKey}`}
        atlas={atlas}
        vfxAtlas={vfxAtlas}
        eraId={activeEra}
        progress={progress}
        autoBattle={progress.autoBattle}
        onToggleAutoBattle={handleToggleAutoBattle}
        muted={muted}
        onToggleMute={handleToggleMute}
        onFinishBattle={handleFinishBattle}
        onExitToMenu={() => setScreen('MAIN_MENU')}
      />
    );
  }

  if ((screen === 'VICTORY' || screen === 'DEFEAT') && lastResult) {
    return (
      <ResultScreen
        atlas={atlas}
        result={lastResult}
        progress={progress}
        onRematch={handleStartBattle}
        onNextEra={handleStartBattle}
        onNavigate={setScreen}
      />
    );
  }

  return null;
}
