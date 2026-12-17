import { ArrowLeft, Crown, Swords } from 'lucide-react';
import { BOSSES } from '../data/gameData';
import { SpriteAtlas } from '../engine/spriteLoader';
import { soundEngine } from '../audio/soundEngine';
import { EraId, GameScreen, PlayerProgress } from '../types/game';
import { SpritePreviewCanvas } from './SpritePreviewCanvas';

interface EraSelectProps {
  atlas: SpriteAtlas;
  progress: PlayerProgress;
  onStartBattle: (era: EraId) => void;
  onNavigate: (screen: GameScreen) => void;
}

export function EraSelect({
  atlas,
  progress,
  onStartBattle,
  onNavigate,
}: EraSelectProps) {
  return (
    <div className="min-h-screen bg-[#09070F] text-[#F5EFE0] flex flex-col">
      <header className="px-6 lg:px-12 py-4 border-b border-amber-500/20 bg-[#100A1C] flex items-center justify-between gap-4">
        <button
          onClick={() => {
            soundEngine.playClick();
            onNavigate('MAIN_MENU');
          }}
          className="rpg-btn-dark px-4 py-2 rounded-md text-xs font-medium flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับหน้าหลัก</span>
        </button>

        <h1 className="font-display text-lg sm:text-xl font-bold text-amber-300 tracking-wide">
          ERA SELECTION · เลือกสมรภูมิ 4 ยุคประวัติศาสตร์
        </h1>

        <div className="text-xs font-mono-num text-amber-200">
          Lv. {progress.level} · ทอง {progress.gold}
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-stone-300">
            เลือกยุคที่ต้องการเข้าประลองกับจอมทัพในตำนาน ยุคที่ยากขึ้นจะมอบ EXP และทองคำมากขึ้น
          </p>
          <div className="text-xs text-amber-300 font-mono-num">
            พิชิตแล้ว {progress.defeatedEras.length} / 4 ยุค
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BOSSES.map((boss) => {
            const defeated = progress.defeatedEras.includes(boss.id);
            const portraitUrl = atlas.fighters[boss.id].portraitDataUrl;

            return (
              <article
                key={boss.id}
                className="rpg-panel-gold rounded-lg p-5 flex flex-col justify-between gap-4 relative overflow-hidden"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs text-amber-400 font-semibold">
                      ยุคที่ {boss.order} · {boss.eraName} · {boss.eraYear}
                    </div>
                    <h2 className="text-xl font-bold text-amber-100 mt-1 flex items-center gap-2">
                      <span>{boss.bossName}</span>
                      {defeated && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                          <Crown className="w-4 h-4 text-amber-400" /> พิชิตแล้ว
                        </span>
                      )}
                    </h2>
                    <p className="text-xs text-stone-400 mt-0.5">{boss.bossTitle}</p>
                  </div>

                  <img
                    src={portraitUrl}
                    alt={boss.bossName}
                    className="w-16 h-16 object-contain pixelated border border-amber-500/50 bg-[#0B0714] rounded p-1 shrink-0"
                  />
                </div>

                {/* Live Boss Animation Stage Preview */}
                <div className="grid grid-cols-12 gap-4 items-center bg-[#0C0816] border border-amber-500/20 rounded-md p-3">
                  <div className="col-span-5 flex items-center justify-center">
                    <SpritePreviewCanvas
                      atlas={atlas}
                      fighterKey={boss.id}
                      anim="idle"
                      scale={2.0}
                      width={150}
                      height={150}
                      flip
                    />
                  </div>
                  <div className="col-span-7 space-y-2 text-xs">
                    <p className="text-stone-300 leading-relaxed">{boss.description}</p>
                    <div className="pt-1 border-t border-amber-500/15 space-y-1">
                      <div>
                        <span className="text-rose-300 font-semibold">ท่าไม้ตาย:</span>{' '}
                        <span className="text-amber-200 font-semibold">{boss.ultimateName}</span>
                      </div>
                      <div className="text-stone-400">{boss.ultimateDesc}</div>
                    </div>
                  </div>
                </div>

                {/* Boss Combat Numbers & Challenge Button */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-3 text-xs font-mono-num text-stone-300">
                    <span>แนะนำ Lv.{boss.recommendedLevel}</span>
                    <span>·</span>
                    <span>HP {boss.maxHp}</span>
                    <span>·</span>
                    <span>ATK {boss.atk}</span>
                    <span>·</span>
                    <span className="text-amber-300">+{boss.expReward} EXP</span>
                  </div>

                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onStartBattle(boss.id);
                    }}
                    className="rpg-btn-gold px-5 py-2.5 rounded-md text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <Swords className="w-4 h-4" />
                    <span>{defeated ? 'ท้าดวลซ้ำ' : 'เข้าสู่สมรภูมิ'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
