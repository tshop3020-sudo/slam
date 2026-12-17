import { useState } from 'react';
import { ArrowLeft, Coins, RotateCcw, Shield, Sparkles, Swords, Heart } from 'lucide-react';
import { computeHeroStats, getUpgradeCost } from '../data/gameData';
import { SpriteAtlas } from '../engine/spriteLoader';
import { soundEngine } from '../audio/soundEngine';
import { GameScreen, PlayerProgress, PlayerUpgrades } from '../types/game';
import { SpritePreviewCanvas } from './SpritePreviewCanvas';

interface UpgradeScreenProps {
  atlas: SpriteAtlas;
  progress: PlayerProgress;
  onUpgradeStat: (stat: keyof PlayerUpgrades) => void;
  onResetProgress: () => void;
  onNavigate: (screen: GameScreen) => void;
}

export function UpgradeScreen({
  atlas,
  progress,
  onUpgradeStat,
  onResetProgress,
  onNavigate,
}: UpgradeScreenProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const stats = computeHeroStats(progress);

  const upgradeItems: {
    key: keyof PlayerUpgrades;
    title: string;
    desc: string;
    bonusLabel: string;
    currentVal: string;
    icon: typeof Swords;
    color: string;
  }[] = [
    {
      key: 'atkLevel',
      title: 'ตีบวกคมดาบสุวรรณ (ATK)',
      desc: 'เพิ่มพลังโจมตีพื้นฐาน +8 ต่อขั้น (คูณตามเพลงดาบ)',
      bonusLabel: 'พลังโจมตีรวม',
      currentVal: `${stats.atk}`,
      icon: Swords,
      color: 'text-rose-400',
    },
    {
      key: 'hpLevel',
      title: 'เสริมเกราะเหล็กกล้า (Max HP)',
      desc: 'เพิ่มพลังชีวิตสูงสุด +45 ต่อขั้น ยืนระยะในการดวลบอส',
      bonusLabel: 'HP สูงสุด',
      currentVal: `${stats.maxHp}`,
      icon: Heart,
      color: 'text-emerald-400',
    },
    {
      key: 'mpLevel',
      title: 'ปลุกพลังมานาโบราณ (Max MP)',
      desc: 'เพิ่มพลังเวทสูงสุด +18 ต่อขั้น ใช้สกิลและท่าไม้ตายได้บ่อยขึ้น',
      bonusLabel: 'MP สูงสุด',
      currentVal: `${stats.maxMp}`,
      icon: Sparkles,
      color: 'text-sky-400',
    },
    {
      key: 'defLevel',
      title: 'ฝึกกระบวนท่ารับและคริติคอล (DEF / CRIT)',
      desc: 'เพิ่มพลังป้องกัน +4 และโอกาสคริติคอล +2% ต่อขั้น',
      bonusLabel: 'DEF / CRIT',
      currentVal: `${stats.def} / ${Math.round(stats.critRate * 100)}%`,
      icon: Shield,
      color: 'text-amber-300',
    },
  ];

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
          ROYAL ARMORY · โรงตีเหล็กและอัปเกรดนักรบ
        </h1>

        <div className="flex items-center gap-2 text-sm font-mono-num text-amber-300 font-bold">
          <Coins className="w-4 h-4 text-amber-400" />
          <span>{progress.gold} ทอง</span>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Sage NPC & Hero Stats */}
        <aside className="lg:col-span-4 rpg-panel-gold rounded-lg p-6 flex flex-col items-center text-center">
          <div className="w-full bg-[#0C0816] border border-amber-500/25 rounded-md py-3 flex items-center justify-center">
            <SpritePreviewCanvas
              atlas={atlas}
              fighterKey="hero"
              npcIndex={4}
              width={180}
              height={180}
            />
          </div>
          <h2 className="text-lg font-bold text-amber-200 mt-4">พระอาจารย์แห่งศาสตราวุธ</h2>
          <p className="text-xs text-stone-300 mt-1 leading-relaxed">
            “จงนำทองคำจากการพิชิตจอมทัพทั้ง 4 ยุคมาหลอมรวม เพื่อเสริมความแกร่งให้ดาบและเกราะของเจ้า”
          </p>

          <div className="w-full mt-5 pt-4 border-t border-amber-500/20 text-left space-y-2 text-xs font-mono-num">
            <div className="flex justify-between">
              <span className="text-stone-400">ระดับนักรบ</span>
              <span className="text-amber-300 font-bold">Lv. {progress.level}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-400">HP / MP</span>
              <span className="text-emerald-300">
                {stats.maxHp} / {stats.maxMp}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-400">ATK / DEF</span>
              <span className="text-rose-300">
                {stats.atk} / {stats.def}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-400">CRIT RATE</span>
              <span className="text-purple-300">{Math.round(stats.critRate * 100)}%</span>
            </div>
          </div>

          <div className="w-full mt-6 pt-4 border-t border-amber-500/20">
            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="text-xs text-stone-400 hover:text-rose-300 flex items-center justify-center gap-1.5 w-full py-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>รีเซ็ตข้อมูลการเล่นทั้งหมด</span>
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-rose-300">ยืนยันรีเซ็ตเลเวล ทอง และอัปเกรดทั้งหมด?</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="flex-1 py-1.5 rounded bg-rose-700 hover:bg-rose-600 text-xs font-bold cursor-pointer"
                  >
                    ยืนยัน
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 py-1.5 rounded bg-stone-800 hover:bg-stone-700 text-xs cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Right: Upgrade Cards */}
        <section className="lg:col-span-8 space-y-4">
          {upgradeItems.map((item) => {
            const level = progress.upgrades[item.key];
            const cost = getUpgradeCost(level);
            const canAfford = progress.gold >= cost;
            const Icon = item.icon;

            return (
              <div
                key={item.key}
                className="rpg-panel rounded-lg p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-5 h-5 ${item.color}`} />
                    <h3 className="text-base font-bold text-amber-100">{item.title}</h3>
                    <span className="text-xs font-mono-num text-amber-300">
                      ขั้น {level}
                    </span>
                  </div>
                  <p className="text-xs text-stone-300">{item.desc}</p>
                  <div className="text-xs font-mono-num text-stone-400 pt-1">
                    {item.bonusLabel}: <span className="text-amber-200 font-bold">{item.currentVal}</span>
                  </div>
                </div>

                <button
                  disabled={!canAfford}
                  onClick={() => {
                    soundEngine.playLevelUp();
                    onUpgradeStat(item.key);
                  }}
                  className={`px-5 py-2.5 rounded-md text-xs sm:text-sm font-bold shrink-0 flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    canAfford ? 'rpg-btn-gold' : 'rpg-btn-dark'
                  }`}
                >
                  <Coins className="w-4 h-4" />
                  <span>อัปเกรด ({cost} ทอง)</span>
                </button>
              </div>
            );
          })}

          <div className="pt-2 flex justify-end">
            <button
              onClick={() => {
                soundEngine.playClick();
                onNavigate('ERA_SELECT');
              }}
              className="rpg-btn-gold px-6 py-3 rounded-md text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <Swords className="w-4 h-4" />
              <span>ออกศึกเลือกบอส</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
