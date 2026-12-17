import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Flame,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { BOSSES, computeHeroStats, HERO_INFO } from '../data/gameData';
import { SpriteAtlas } from '../engine/spriteLoader';
import { VfxAtlas } from '../engine/vfxSpriteLoader';
import {
  AnimState,
  BattleResult,
  CombatLogEntry,
  EraId,
  PlayerProgress,
} from '../types/game';
import { BattleCanvas, BattleCanvasHandle } from './BattleCanvas';

interface BattleScreenProps {
  atlas: SpriteAtlas;
  vfxAtlas: VfxAtlas;
  eraId: EraId;
  progress: PlayerProgress;
  autoBattle: boolean;
  onToggleAutoBattle: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onFinishBattle: (result: BattleResult) => void;
  onExitToMenu: () => void;
}

type TurnPhase = 'PLAYER_INPUT' | 'ANIMATING' | 'ULTIMATE_CINEMATIC' | 'BOSS_TURN' | 'ENDED';

export function BattleScreen({
  atlas,
  vfxAtlas,
  eraId,
  progress,
  autoBattle,
  onToggleAutoBattle,
  muted,
  onToggleMute,
  onFinishBattle,
  onExitToMenu,
}: BattleScreenProps) {
  const boss = BOSSES.find((b) => b.id === eraId) ?? BOSSES[0];
  const heroStats = computeHeroStats(progress);

  const [heroHp, setHeroHp] = useState(heroStats.maxHp);
  const [heroMp, setHeroMp] = useState(Math.round(heroStats.maxMp * 0.7));
  const [bossHp, setBossHp] = useState(boss.maxHp);
  const [bossFury, setBossFury] = useState(0);
  const [heroGuarding, setHeroGuarding] = useState(false);

  const [heroAnim, setHeroAnim] = useState<AnimState>('idle');
  const [bossAnim, setBossAnim] = useState<AnimState>('idle');
  const [phase, setPhase] = useState<TurnPhase>('PLAYER_INPUT');

  const [turnCount, setTurnCount] = useState(1);
  const [totalDamageDealt, setTotalDamageDealt] = useState(0);
  const [ultimatesUsed, setUltimatesUsed] = useState(0);

  const [logs, setLogs] = useState<CombatLogEntry[]>([
    {
      id: 1,
      actor: 'system',
      text: `การดวลเริ่มต้น! ${HERO_INFO.name} เผชิญหน้า ${boss.bossName} แห่ง${boss.eraName}`,
    },
  ]);
  const nextLogId = useRef(2);
  const canvasRef = useRef<BattleCanvasHandle | null>(null);
  const timersRef = useRef<number[]>([]);

  const heroHpRef = useRef(heroHp);
  const bossHpRef = useRef(bossHp);
  const heroGuardingRef = useRef(heroGuarding);
  const bossFuryRef = useRef(bossFury);
  const totalDmgRef = useRef(totalDamageDealt);
  const turnCountRef = useRef(turnCount);
  const ultimatesUsedRef = useRef(ultimatesUsed);

  heroHpRef.current = heroHp;
  bossHpRef.current = bossHp;
  heroGuardingRef.current = heroGuarding;
  bossFuryRef.current = bossFury;
  totalDmgRef.current = totalDamageDealt;
  turnCountRef.current = turnCount;
  ultimatesUsedRef.current = ultimatesUsed;

  const addLog = useCallback((actor: CombatLogEntry['actor'], text: string) => {
    setLogs((prev) => [{ id: nextLogId.current++, actor, text }, ...prev].slice(0, 4));
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const concludeBattle = useCallback(
    (victory: boolean) => {
      setPhase('ENDED');
      if (victory) {
        setHeroAnim('victory');
        setBossAnim('defeat');
        soundEngine.playVictory();
      } else {
        setHeroAnim('defeat');
        setBossAnim('victory');
        soundEngine.playDefeat();
      }

      schedule(() => {
        onFinishBattle({
          victory,
          eraId: boss.id,
          turnsTaken: turnCountRef.current,
          damageDealt: totalDmgRef.current,
          expEarned: victory
            ? boss.expReward + ultimatesUsedRef.current * 20
            : Math.round(boss.expReward * 0.25),
          goldEarned: victory
            ? boss.goldReward + ultimatesUsedRef.current * 30
            : Math.round(boss.goldReward * 0.2),
          leveledUp: false,
          newLevel: progress.level,
          ultimatesUsed: ultimatesUsedRef.current,
          remainingBossHp: Math.max(0, bossHpRef.current),
          bossMaxHp: boss.maxHp,
        });
      }, 1350);
    },
    [boss, onFinishBattle, progress.level, schedule]
  );

  // Boss AI Turn execution (Red Slash & Fire Explosion VFX)
  const runBossTurn = useCallback(() => {
    setPhase('BOSS_TURN');
    const currentFury = bossFuryRef.current;
    const isBossUlt = currentFury >= 100;
    const isBossSkill = !isBossUlt && Math.random() < 0.38;

    const actionAnim: AnimState = isBossUlt ? 'ultimate' : isBossSkill ? 'skill' : 'attack';
    setBossAnim(actionAnim);

    if (isBossUlt) {
      soundEngine.playUltimateExplosion(false);
    } else if (isBossSkill) {
      soundEngine.playSkill();
    } else {
      soundEngine.playSlash();
    }

    schedule(() => {
      const variance = 0.92 + Math.random() * 0.16;
      const mult = isBossUlt ? 1.85 : isBossSkill ? 1.35 : 1.0;
      const isCrit = !isBossUlt && Math.random() < boss.critRate;
      const critMult = isCrit ? 1.45 : 1.0;

      const raw = boss.atk * mult * critMult * variance;
      const mitigated = Math.max(8, Math.round(raw - heroStats.def * 0.45));
      const finalDmg = heroGuardingRef.current
        ? Math.max(4, Math.round(mitigated * 0.35))
        : mitigated;

      canvasRef.current?.spawnBossAttackOnHero(isBossUlt, isCrit);
      soundEngine.playHurt();
      setHeroAnim('hurt');

      const dmgLabel = `-${finalDmg}`;
      const subLabel = heroGuardingRef.current
        ? 'BLOCKED!'
        : isBossUlt
        ? boss.ultimateName
        : isCrit
        ? 'CRIT!'
        : undefined;
      canvasRef.current?.spawnDamage(
        'hero',
        dmgLabel,
        heroGuardingRef.current ? '#38BDF8' : '#FB7185',
        subLabel,
        isBossUlt ? 1.15 : 1
      );

      const nextHp = Math.max(0, heroHpRef.current - finalDmg);
      setHeroHp(nextHp);
      setHeroGuarding(false);

      const nextFury = isBossUlt ? 0 : Math.min(100, currentFury + 34);
      setBossFury(nextFury);

      const moveTitle = isBossUlt
        ? `ท่าไม้ตาย "${boss.ultimateName}"`
        : isBossSkill
        ? `สกิล "${boss.skillName}"`
        : 'โจมตี';
      addLog(
        'boss',
        `${boss.bossName} ใช้${moveTitle} สร้างความเสียหาย ${finalDmg}${
          heroGuardingRef.current ? ' (เกราะวารีลดดาเมจ 65%!)' : isCrit ? ' (คริติคอล!)' : ''
        }`
      );

      schedule(() => {
        setBossAnim('idle');
        if (nextHp <= 0) {
          concludeBattle(false);
        } else {
          setHeroAnim('idle');
          setTurnCount((t) => t + 1);
          setPhase('PLAYER_INPUT');
        }
      }, 520);
    }, 380);
  }, [addLog, boss, concludeBattle, heroStats.def, schedule]);

  // Normal Attack (Gold Slash) & Skill (Purple Dragon Summon)
  const strikeBoss = useCallback(
    (kind: 'attack' | 'skill') => {
      setHeroAnim(kind);

      if (kind === 'attack') soundEngine.playSlash();
      else soundEngine.playDragonSummon();

      schedule(() => {
        const variance = 0.94 + Math.random() * 0.14;
        const naturalCrit = kind === 'attack' && Math.random() < heroStats.critRate;
        const skillCrit = kind === 'skill' && Math.random() < heroStats.critRate + 0.12;
        const isCrit = naturalCrit || skillCrit;

        const mult =
          kind === 'attack' ? (isCrit ? 1.6 : 1.0) : isCrit ? 2.35 : 1.85;
        const defIgnore = kind === 'attack' ? 0.45 : 0.28;

        const dmg = Math.max(
          14,
          Math.round((heroStats.atk * mult - boss.def * defIgnore) * variance)
        );

        if (kind === 'attack') {
          canvasRef.current?.spawnSlashOnBoss(isCrit);
        } else {
          canvasRef.current?.spawnSkillOnBoss();
        }

        soundEngine.playHurt();
        setBossAnim('hurt');

        const sub = isCrit
          ? 'CRITICAL!'
          : kind === 'skill'
          ? 'อัญเชิญมังกรเวท!'
          : undefined;
        canvasRef.current?.spawnDamage(
          'boss',
          `-${dmg}`,
          isCrit ? '#FDE047' : kind === 'skill' ? '#E9D5FF' : '#FFFFFF',
          sub,
          isCrit ? 1.18 : kind === 'skill' ? 1.12 : 1.0
        );

        const nextBossHp = Math.max(0, bossHpRef.current - dmg);
        setBossHp(nextBossHp);
        setTotalDamageDealt((d) => d + dmg);

        if (kind === 'attack') {
          addLog(
            'player',
            `${HERO_INFO.name} ฟันดาบสีทอง${isCrit ? 'คริติคอล' : ''} ทำดาเมจ ${dmg} (+15 MP)`
          );
        } else {
          addLog(
            'player',
            `${HERO_INFO.name} อัญเชิญมังกรเวทสีม่วง "${HERO_INFO.skillName}" ทำดาเมจ ${dmg}!`
          );
        }

        schedule(() => {
          setHeroAnim('idle');
          if (nextBossHp <= 0) {
            concludeBattle(true);
          } else {
            setBossAnim('idle');
            runBossTurn();
          }
        }, kind === 'skill' ? 620 : 520);
      }, kind === 'skill' ? 360 : 300);
    },
    [addLog, boss.def, concludeBattle, heroStats.atk, heroStats.critRate, runBossTurn, schedule]
  );

  // 5-Stage Cinematic Ultimate Sequence (No Quiz Required!)
  const unleash5StageUltimate = useCallback(() => {
    setPhase('ULTIMATE_CINEMATIC');
    setHeroGuarding(false);
    setHeroMp((mp) => Math.max(0, mp - HERO_INFO.ultimateCost));
    setUltimatesUsed((u) => u + 1);

    // Stage 1 (0.0s): Cut-in straight-facing portrait
    soundEngine.playUltimateCutIn();
    canvasRef.current?.startUltimateCutIn();
    addLog('player', `${HERO_INFO.name} ปลุกท่าไม้ตาย "${HERO_INFO.ultimateName}"!`);

    // Stage 2 (0.65s): Hero gathers power
    schedule(() => {
      setHeroAnim('skill');
    }, 650);

    // Stage 3 (1.15s): Thai Magic Circle behind Hero
    schedule(() => {
      soundEngine.playSkill();
      setHeroAnim('defense');
    }, 1150);

    // Stage 4 (1.85s): Unleash full-screen blade waves & fire explosion
    schedule(() => {
      setHeroAnim('ultimate');
      canvasRef.current?.triggerUltimateStage4Explosion();
      soundEngine.playUltimateExplosion(true);
    }, 1850);

    // Stage 5 (2.40s): Final flash explosion & giant Damage Number
    schedule(() => {
      const variance = 0.96 + Math.random() * 0.12;
      const dmg = Math.max(
        60,
        Math.round((heroStats.atk * 3.85 - boss.def * 0.18) * variance)
      );

      canvasRef.current?.triggerUltimateStage5Aftermath();
      setBossAnim('hurt');
      soundEngine.playHurt();

      canvasRef.current?.spawnDamage(
        'boss',
        `-${dmg}`,
        '#FDE047',
        HERO_INFO.ultimateName,
        1.35
      );

      const nextBossHp = Math.max(0, bossHpRef.current - dmg);
      setBossHp(nextBossHp);
      setTotalDamageDealt((d) => d + dmg);

      addLog(
        'player',
        `${HERO_INFO.name} ปล่อยคลื่นดาบและแสงระเบิดเต็มหน้าจอ ทำดาเมจมหาศาล ${dmg}!`
      );

      // End sequence (3.15s)
      schedule(() => {
        setHeroAnim('idle');
        if (nextBossHp <= 0) {
          concludeBattle(true);
        } else {
          setBossAnim('idle');
          runBossTurn();
        }
      }, 750);
    }, 2400);
  }, [addLog, boss.def, concludeBattle, heroStats.atk, runBossTurn, schedule]);

  // Player Action Handlers
  const handleAttack = useCallback(() => {
    if (phase !== 'PLAYER_INPUT') return;
    setPhase('ANIMATING');
    setHeroGuarding(false);
    setHeroMp((mp) => Math.min(heroStats.maxMp, mp + 15));
    strikeBoss('attack');
  }, [heroStats.maxMp, phase, strikeBoss]);

  const handleDefense = useCallback(() => {
    if (phase !== 'PLAYER_INPUT') return;
    setPhase('ANIMATING');
    setHeroGuarding(true);
    setHeroAnim('defense');
    soundEngine.playShield();
    canvasRef.current?.spawnShieldOnHero();

    const mpGain = 25;
    const healHp = Math.round(heroStats.maxHp * 0.06);
    setHeroMp((mp) => Math.min(heroStats.maxMp, mp + mpGain));
    setHeroHp((hp) => Math.min(heroStats.maxHp, hp + healHp));

    canvasRef.current?.spawnDamage('hero', `+${healHp}`, '#38BDF8', 'BLUE GUARD +25 MP', 0.92);
    addLog(
      'player',
      `${HERO_INFO.name} กางม่านพลังป้องกันสีน้ำเงิน! ลดดาเมจ 65% ฟื้นฟู +${healHp} HP และ +${mpGain} MP`
    );

    schedule(() => {
      runBossTurn();
    }, 560);
  }, [addLog, heroStats.maxHp, heroStats.maxMp, phase, runBossTurn, schedule]);

  const handleSkill = useCallback(() => {
    if (phase !== 'PLAYER_INPUT' || heroMp < HERO_INFO.skillCost) return;
    setPhase('ANIMATING');
    setHeroGuarding(false);
    setHeroMp((mp) => Math.max(0, mp - HERO_INFO.skillCost));
    strikeBoss('skill');
  }, [heroMp, phase, strikeBoss]);

  const handleUltimate = useCallback(() => {
    if (phase !== 'PLAYER_INPUT' || heroMp < HERO_INFO.ultimateCost) return;
    unleash5StageUltimate();
  }, [heroMp, phase, unleash5StageUltimate]);

  // AUTO-BATTLE AI Loop
  useEffect(() => {
    if (!autoBattle || phase !== 'PLAYER_INPUT') return;

    const autoTimer = window.setTimeout(() => {
      if (heroHp < heroStats.maxHp * 0.34 && heroMp < HERO_INFO.skillCost) {
        handleDefense();
      } else if (heroMp >= HERO_INFO.ultimateCost) {
        handleUltimate();
      } else if (heroMp >= HERO_INFO.skillCost) {
        handleSkill();
      } else {
        handleAttack();
      }
    }, 480);

    return () => window.clearTimeout(autoTimer);
  }, [
    autoBattle,
    phase,
    heroHp,
    heroMp,
    heroStats.maxHp,
    handleAttack,
    handleDefense,
    handleSkill,
    handleUltimate,
  ]);

  const heroHpPct = Math.max(0, Math.min(100, (heroHp / heroStats.maxHp) * 100));
  const heroMpPct = Math.max(0, Math.min(100, (heroMp / heroStats.maxMp) * 100));
  const bossHpPct = Math.max(0, Math.min(100, (bossHp / boss.maxHp) * 100));

  const isPlayerReady = phase === 'PLAYER_INPUT' && !autoBattle;

  return (
    <div className="min-h-screen bg-[#07050C] text-[#F5EFE0] flex flex-col justify-between select-none">
      {/* Top Battle HUD */}
      <header className="px-4 lg:px-8 py-3 border-b border-amber-500/25 bg-[#0E0819]/95">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
          {/* Top-Left: Player HUD */}
          <div className="md:col-span-5 rpg-panel rounded-lg p-3 flex items-center gap-3">
            <img
              src={atlas.fighters.hero.portraitDataUrl}
              alt={HERO_INFO.name}
              className="w-14 h-14 object-contain pixelated border-2 border-amber-400/70 bg-[#0A0612] rounded p-0.5 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="truncate">
                  <span className="font-display text-sm sm:text-base font-bold text-amber-200">
                    {HERO_INFO.name}
                  </span>
                  <span className="text-xs text-stone-400 ml-2">Lv.{progress.level}</span>
                </div>
                {heroGuarding && (
                  <span className="text-xs font-bold text-sky-300 shrink-0">เกราะสีน้ำเงิน</span>
                )}
              </div>

              <div className="mt-1.5">
                <div className="flex justify-between text-[11px] font-mono-num text-stone-300 mb-0.5">
                  <span>HP</span>
                  <span>
                    {heroHp} / {heroStats.maxHp}
                  </span>
                </div>
                <div className="h-2.5 bg-black/70 rounded-sm overflow-hidden border border-emerald-500/30">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-[width] duration-200"
                    style={{ width: `${heroHpPct}%` }}
                  />
                </div>
              </div>

              <div className="mt-1.5">
                <div className="flex justify-between text-[11px] font-mono-num text-stone-300 mb-0.5">
                  <span>MP</span>
                  <span>
                    {heroMp} / {heroStats.maxMp}
                  </span>
                </div>
                <div className="h-2 bg-black/70 rounded-sm overflow-hidden border border-sky-500/30">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-[width] duration-200"
                    style={{ width: `${heroMpPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Center Controls: Turn, AUTO, Mute, Exit */}
          <div className="md:col-span-1 flex md:flex-col items-center justify-between md:justify-center gap-1.5 text-center">
            <div className="font-display text-xs sm:text-sm font-extrabold text-amber-400">
              TURN <span className="font-mono-num">{turnCount}</span>
            </div>

            <button
              onClick={() => {
                soundEngine.playClick();
                onToggleAutoBattle();
              }}
              className={`px-2.5 py-1 rounded text-xs font-bold flex items-center gap-1 border transition-all cursor-pointer ${
                autoBattle
                  ? 'bg-amber-500 text-stone-950 border-yellow-200 shadow-[0_0_12px_rgba(245,158,11,0.5)]'
                  : 'bg-[#181028] text-stone-300 border-amber-500/35 hover:border-amber-400'
              }`}
              title="เปิด/ปิดระบบต่อสู้อัตโนมัติ"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>{autoBattle ? 'AUTO: ON' : 'AUTO'}</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                onClick={onToggleMute}
                className="p-1.5 rounded bg-[#181028] border border-amber-500/30 hover:border-amber-400 cursor-pointer"
                title={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
              >
                {muted ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                )}
              </button>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  onExitToMenu();
                }}
                className="p-1.5 rounded bg-[#181028] border border-amber-500/30 hover:border-amber-400 cursor-pointer"
                title="ถอยทัพกลับเมนู"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-stone-300" />
              </button>
            </div>
          </div>

          {/* Top-Right: Boss HUD */}
          <div className="md:col-span-5 rpg-panel rounded-lg p-3 flex items-center gap-3">
            <div className="flex-1 min-w-0 text-right">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono-num text-rose-300 shrink-0">
                  {bossFury >= 100 ? 'เตือน: ท่าไม้ตายพร้อม!' : `พลังโกรธ ${bossFury}%`}
                </span>
                <div className="truncate">
                  <span className="text-xs text-stone-400 mr-2">
                    {boss.eraName} · Lv.{boss.recommendedLevel}
                  </span>
                  <span className="font-display text-sm sm:text-base font-bold text-amber-200">
                    {boss.bossName}
                  </span>
                </div>
              </div>

              <div className="mt-1.5">
                <div className="flex justify-between text-[11px] font-mono-num text-stone-300 mb-0.5">
                  <span>
                    {bossHp} / {boss.maxHp}
                  </span>
                  <span>BOSS HP</span>
                </div>
                <div className="h-3 bg-black/70 rounded-sm overflow-hidden border border-rose-500/40">
                  <div
                    className="h-full bg-gradient-to-r from-rose-700 via-red-500 to-amber-500 transition-[width] duration-200 ml-auto"
                    style={{ width: `${bossHpPct}%` }}
                  />
                </div>
              </div>

              <div className="mt-1.5">
                <div className="h-1.5 bg-black/70 rounded-sm overflow-hidden border border-amber-500/20">
                  <div
                    className="h-full bg-gradient-to-r from-purple-600 to-rose-500 transition-[width] duration-200 ml-auto"
                    style={{ width: `${bossFury}%` }}
                  />
                </div>
              </div>
            </div>

            <img
              src={atlas.fighters[boss.id].portraitDataUrl}
              alt={boss.bossName}
              className="w-14 h-14 object-contain pixelated border-2 border-rose-500/70 bg-[#0A0612] rounded p-0.5 shrink-0"
            />
          </div>
        </div>
      </header>

      {/* Center Stage: BattleCanvas */}
      <main className="flex-1 flex flex-col items-center justify-center px-3 py-2 bg-[#07050C]">
        <div className="w-full max-w-5xl aspect-video max-h-[60vh] rounded-lg overflow-hidden border-2 border-amber-500/45 shadow-[0_0_40px_rgba(0,0,0,0.85)] bg-black relative">
          <BattleCanvas
            ref={canvasRef}
            atlas={atlas}
            vfxAtlas={vfxAtlas}
            era={boss.id}
            heroAnim={heroAnim}
            bossAnim={bossAnim}
            heroGuarding={heroGuarding}
            bossAuraColor={boss.auraColor}
          />

          <div className="absolute top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded bg-black/75 border border-amber-500/40 text-xs font-semibold text-amber-200 pointer-events-none">
            {phase === 'PLAYER_INPUT' &&
              (autoBattle
                ? 'ระบบ AUTO กำลังตัดสินใจ...'
                : 'เทิร์นของคุณ · เลือกคำสั่งโจมตี')}
            {phase === 'ANIMATING' && 'กำลังโจมตี!'}
            {phase === 'ULTIMATE_CINEMATIC' && `ท่าไม้ตาย: ${HERO_INFO.ultimateName}!`}
            {phase === 'BOSS_TURN' && `เทิร์นของ ${boss.bossName}...`}
            {phase === 'ENDED' && (bossHp <= 0 ? 'ชัยชนะ!' : 'พ่ายแพ้...')}
          </div>
        </div>

        <div className="w-full max-w-5xl mt-2 px-4 py-2 rounded-md bg-[#110B1D] border border-amber-500/20 text-xs text-stone-200 truncate">
          <span className="text-amber-400 font-bold mr-2">บันทึกการรบ:</span>
          <span>{logs[0]?.text}</span>
        </div>
      </main>

      {/* Bottom Action Command Bar */}
      <footer className="px-4 lg:px-8 py-3 border-t border-amber-500/25 bg-[#0E0819]/95">
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-5 gap-3">
          {/* 1. Attack (Gold Wide Slash) */}
          <button
            disabled={!isPlayerReady}
            onClick={handleAttack}
            className="rpg-btn-dark rounded-lg p-3 text-left flex flex-col justify-between gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed hover:border-amber-400"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-amber-200">Attack</span>
              <Swords className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xs text-stone-300">ฟันดาบสีทอง · +15 MP</div>
          </button>

          {/* 2. Defense (Blue Shield & Energy Wave) */}
          <button
            disabled={!isPlayerReady}
            onClick={handleDefense}
            className="rpg-btn-dark rounded-lg p-3 text-left flex flex-col justify-between gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed hover:border-sky-400"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-sky-200">Defense</span>
              <Shield className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-xs text-stone-300">พลังสีน้ำเงิน · +25 MP</div>
          </button>

          {/* 3. Skill (Purple Dragon Summon) */}
          <button
            disabled={!isPlayerReady || heroMp < HERO_INFO.skillCost}
            onClick={handleSkill}
            className="rpg-btn-dark rounded-lg p-3 text-left flex flex-col justify-between gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:border-purple-400"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-purple-200">Skill</span>
              <Sparkles className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-xs text-stone-300">
              อัญเชิญมังกร · <span className="font-mono-num text-purple-300">{HERO_INFO.skillCost} MP</span>
            </div>
          </button>

          {/* 4. Ultimate (5-Stage Cinematic, No Quiz!) */}
          <button
            disabled={!isPlayerReady || heroMp < HERO_INFO.ultimateCost}
            onClick={handleUltimate}
            className={`rounded-lg p-3 text-left flex flex-col justify-between gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              isPlayerReady && heroMp >= HERO_INFO.ultimateCost
                ? 'rpg-btn-gold'
                : 'rpg-btn-dark'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm flex items-center gap-1">
                <Zap className="w-4 h-4" /> Ultimate
              </span>
              <Flame className="w-4 h-4" />
            </div>
            <div className="text-xs font-medium opacity-90">
              ท่าไม้ตาย · <span className="font-mono-num">{HERO_INFO.ultimateCost} MP</span>
            </div>
          </button>

          {/* 5. Auto-Battle Toggle */}
          <button
            onClick={() => {
              soundEngine.playClick();
              onToggleAutoBattle();
            }}
            className={`col-span-2 sm:col-span-1 rounded-lg p-3 text-left flex flex-col justify-between gap-1 cursor-pointer border transition-all ${
              autoBattle
                ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.25)]'
                : 'rpg-btn-dark'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm">Auto Battle</span>
              <Bot className={`w-4 h-4 ${autoBattle ? 'text-amber-300' : 'text-stone-400'}`} />
            </div>
            <div className="text-xs text-stone-300">
              {autoBattle ? 'กำลังสู้แบบอัตโนมัติ' : 'กดเพื่อเปิดระบบออโต้'}
            </div>
          </button>
        </div>
      </footer>
    </div>
  );
}
