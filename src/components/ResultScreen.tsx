import { ArrowRight, Coins, Crown, RotateCcw, Sparkles, Trophy, Skull } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { BOSSES, expForNextLevel } from '../data/gameData';
import { SpriteAtlas } from '../engine/spriteLoader';
import { BattleResult, EraId, GameScreen, PlayerProgress } from '../types/game';
import { SpritePreviewCanvas } from './SpritePreviewCanvas';

interface ResultScreenProps {
  atlas: SpriteAtlas;
  result: BattleResult;
  progress: PlayerProgress;
  onRematch: (era: EraId) => void;
  onNextEra: (era: EraId) => void;
  onNavigate: (screen: GameScreen) => void;
}

export function ResultScreen({
  atlas,
  result,
  progress,
  onRematch,
  onNextEra,
  onNavigate,
}: ResultScreenProps) {
  const boss = BOSSES.find((b) => b.id === result.eraId) ?? BOSSES[0];
  const nextBoss = BOSSES.find((b) => b.order === boss.order + 1);
  const nextExp = expForNextLevel(progress.level);
  const expPct = Math.min(100, Math.round((progress.exp / nextExp) * 100));

  return (
    <div className="min-h-screen bg-[#09070F] text-[#F5EFE0] flex items-center justify-center p-6">
      <div className="max-w-2xl w-full rpg-panel-gold rounded-xl p-6 sm:p-8 text-center">
        {/* Status Icon & Title */}
        <div className="flex flex-col items-center">
          {result.victory ? (
            <div className="w-14 h-14 rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center mb-3">
              <Trophy className="w-7 h-7 text-amber-300" />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-full bg-rose-500/20 border border-rose-400 flex items-center justify-center mb-3">
              <Skull className="w-7 h-7 text-rose-400" />
            </div>
          )}

          <h1
            className={`font-display text-3xl sm:text-4xl font-extrabold tracking-wide ${
              result.victory ? 'text-amber-300' : 'text-rose-400'
            }`}
          >
            {result.victory ? 'VICTORY · มีชัยเหนือสมรภูมิ' : 'DEFEAT · พ่ายแพ้ในสมรภูมิ'}
          </h1>
          <p className="text-sm text-stone-300 mt-1">
            {result.victory
              ? `คุณพิชิต ${boss.bossName} แห่ง${boss.eraName}ได้สำเร็จ!`
              : `${boss.bossName} แห่ง${boss.eraName}ยังคงยืนหยัด (HP คงเหลือ ${result.remainingBossHp}/${result.bossMaxHp})`}
          </p>
        </div>

        {/* Pixel Sprite Pose */}
        <div className="my-5 flex justify-center bg-[#0D0818] border border-amber-500/25 rounded-lg py-2">
          <SpritePreviewCanvas
            atlas={atlas}
            fighterKey="hero"
            anim={result.victory ? 'victory' : 'defeat'}
            scale={2.5}
            width={220}
            height={175}
          />
        </div>

        {/* Level Up Banner */}
        {result.leveledUp && (
          <div className="mb-4 p-3 rounded-md bg-gradient-to-r from-amber-500/25 via-yellow-400/20 to-amber-500/25 border border-amber-300 flex items-center justify-center gap-2 text-amber-200 font-bold text-sm animate-crit-pop">
            <Crown className="w-5 h-5 text-yellow-300" />
            <span>LEVEL UP! เลื่อนขั้นเป็นระดับ Lv. {result.newLevel} แล้ว!</span>
          </div>
        )}

        {/* Battle & Reward Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left font-mono-num">
          <div className="bg-[#120B20] border border-amber-500/20 rounded p-3">
            <div className="text-xs text-stone-400">EXP ที่ได้รับ</div>
            <div className="text-lg font-bold text-emerald-400 mt-0.5">+{result.expEarned}</div>
          </div>
          <div className="bg-[#120B20] border border-amber-500/20 rounded p-3">
            <div className="text-xs text-stone-400">ทองคำที่ได้รับ</div>
            <div className="text-lg font-bold text-amber-300 mt-0.5 flex items-center gap-1">
              <Coins className="w-4 h-4" />+{result.goldEarned}
            </div>
          </div>
          <div className="bg-[#120B20] border border-amber-500/20 rounded p-3">
            <div className="text-xs text-stone-400">ดาเมจรวม</div>
            <div className="text-lg font-bold text-rose-300 mt-0.5">{result.damageDealt}</div>
          </div>
          <div className="bg-[#120B20] border border-amber-500/20 rounded p-3">
            <div className="text-xs text-stone-400">ท่าไม้ตายที่ใช้</div>
            <div className="text-lg font-bold text-purple-300 mt-0.5">
              {result.ultimatesUsed} ครั้ง
            </div>
          </div>
        </div>

        {/* EXP Bar */}
        <div className="mt-4 text-left">
          <div className="flex justify-between text-xs font-mono-num text-stone-300 mb-1">
            <span>Siam Guardian Lv. {progress.level}</span>
            <span>
              EXP {progress.exp} / {nextExp} ({expPct}%)
            </span>
          </div>
          <div className="h-2.5 bg-black/70 rounded-full overflow-hidden border border-amber-500/30">
            <div
              className="h-full bg-gradient-to-r from-amber-600 to-yellow-300 transition-[width] duration-300"
              style={{ width: `${expPct}%` }}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {result.victory && nextBoss && (
            <button
              onClick={() => {
                soundEngine.playClick();
                onNextEra(nextBoss.id);
              }}
              className="rpg-btn-gold px-5 py-3 rounded-md text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <span>สู้ต่อยุคถัดไป ({nextBoss.eraName})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => {
              soundEngine.playClick();
              onRematch(result.eraId);
            }}
            className={`${
              result.victory && nextBoss ? 'rpg-btn-dark' : 'rpg-btn-gold'
            } px-5 py-3 rounded-md text-sm font-bold flex items-center gap-2 cursor-pointer`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>{result.victory ? 'ดวลบอสนี้อีกครั้ง' : 'ท้าดวลใหม่อีกครั้ง'}</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              onNavigate('UPGRADE');
            }}
            className="rpg-btn-dark px-5 py-3 rounded-md text-sm font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-purple-300" />
            <span>อัปเกรดตัวละคร</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              onNavigate('ERA_SELECT');
            }}
            className="rpg-btn-dark px-4 py-3 rounded-md text-sm font-semibold cursor-pointer"
          >
            เลือกยุค
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              onNavigate('MAIN_MENU');
            }}
            className="rpg-btn-dark px-4 py-3 rounded-md text-sm font-semibold cursor-pointer"
          >
            หน้าหลัก
          </button>
        </div>
      </div>
    </div>
  );
}
