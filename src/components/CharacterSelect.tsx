import { useState } from 'react';
import { ArrowLeft, Check, Swords } from 'lucide-react';
import { computeHeroStats, HERO_INFO, STANCES } from '../data/gameData';
import { SpriteAtlas } from '../engine/spriteLoader';
import { soundEngine } from '../audio/soundEngine';
import { AnimState, GameScreen, PlayerProgress, StanceId } from '../types/game';
import { SpritePreviewCanvas } from './SpritePreviewCanvas';

interface CharacterSelectProps {
  atlas: SpriteAtlas;
  progress: PlayerProgress;
  onSelectStance: (stance: StanceId) => void;
  onNavigate: (screen: GameScreen) => void;
}

const ANIM_OPTIONS: { key: AnimState; label: string }[] = [
  { key: 'idle', label: 'Idle' },
  { key: 'attack', label: 'Attack' },
  { key: 'defense', label: 'Defense' },
  { key: 'skill', label: 'Skill' },
  { key: 'ultimate', label: 'Ultimate' },
  { key: 'hurt', label: 'Hurt' },
  { key: 'victory', label: 'Victory' },
  { key: 'defeat', label: 'Defeat' },
];

export function CharacterSelect({
  atlas,
  progress,
  onSelectStance,
  onNavigate,
}: CharacterSelectProps) {
  const [previewAnim, setPreviewAnim] = useState<AnimState>('idle');
  const stats = computeHeroStats(progress);

  return (
    <div className="min-h-screen bg-[#09070F] text-[#F5EFE0] flex flex-col">
      {/* Top Bar */}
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
          CHARACTER SELECTION · นักรบแห่งกาลเวลา
        </h1>

        <button
          onClick={() => {
            soundEngine.playClick();
            onNavigate('ERA_SELECT');
          }}
          className="rpg-btn-gold px-4 py-2 rounded-md text-xs font-bold flex items-center gap-2 cursor-pointer"
        >
          <Swords className="w-4 h-4" />
          <span>เลือกยุคต่อสู้</span>
        </button>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Pixel Art Sprite Showcase & Animation Tester */}
        <section className="lg:col-span-5 rpg-panel-gold rounded-lg p-6 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-amber-300">{HERO_INFO.name}</h2>
              <p className="text-xs text-stone-300">
                {HERO_INFO.className} · Lv. <span className="font-mono-num">{progress.level}</span>
              </p>
            </div>
            <img
              src={atlas.fighters.hero.portraitDataUrl}
              alt={HERO_INFO.name}
              className="w-16 h-16 object-contain pixelated border border-amber-500/60 bg-[#0B0714] p-1 rounded"
            />
          </div>

          <div className="w-full aspect-square max-h-[260px] bg-gradient-to-b from-[#1D1230] to-[#0B0713] border border-amber-500/30 rounded-md flex items-center justify-center relative overflow-hidden">
            <SpritePreviewCanvas
              atlas={atlas}
              fighterKey="hero"
              anim={previewAnim}
              scale={2.7}
              width={250}
              height={240}
            />
          </div>

          <div className="w-full mt-4">
            <p className="text-xs text-stone-400 mb-2">ทดสอบแอนิเมชัน Sprite (8 ท่วงท่า):</p>
            <div className="grid grid-cols-4 gap-1.5">
              {ANIM_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => {
                    soundEngine.playClick();
                    setPreviewAnim(opt.key);
                  }}
                  className={`py-1.5 px-2 text-xs rounded font-medium transition-colors cursor-pointer ${
                    previewAnim === opt.key
                      ? 'bg-amber-500 text-stone-950 font-bold'
                      : 'bg-[#1A122B] text-stone-300 hover:bg-[#281C40] border border-amber-500/20'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full mt-5 pt-4 border-t border-amber-500/20 text-xs text-stone-300 space-y-1.5">
            <div>
              <span className="text-amber-300 font-semibold">อาวุธ:</span> {HERO_INFO.weapon}
            </div>
            <div>
              <span className="text-amber-300 font-semibold">ชุดเกราะ:</span> {HERO_INFO.armor}
            </div>
            <p className="text-stone-400 pt-1 leading-relaxed">{HERO_INFO.description}</p>
          </div>
        </section>

        {/* Right: Live Stats & Combat Stance Selection */}
        <section className="lg:col-span-7 space-y-5">
          {/* Computed Stats Grid */}
          <div className="rpg-panel rounded-lg p-6">
            <h3 className="text-base font-bold text-amber-300 mb-4">
              ค่าสถานะการรบปัจจุบัน (คำนวณจากเลเวล + อัปเกรด + เพลงดาบ)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono-num">
              <div className="bg-[#110B1E] border border-amber-500/20 rounded p-3">
                <div className="text-xs text-stone-400">HP สูงสุด</div>
                <div className="text-xl font-bold text-emerald-400 mt-1">{stats.maxHp}</div>
              </div>
              <div className="bg-[#110B1E] border border-amber-500/20 rounded p-3">
                <div className="text-xs text-stone-400">MP สูงสุด</div>
                <div className="text-xl font-bold text-sky-400 mt-1">{stats.maxMp}</div>
              </div>
              <div className="bg-[#110B1E] border border-amber-500/20 rounded p-3">
                <div className="text-xs text-stone-400">พลังโจมตี</div>
                <div className="text-xl font-bold text-rose-400 mt-1">{stats.atk}</div>
              </div>
              <div className="bg-[#110B1E] border border-amber-500/20 rounded p-3">
                <div className="text-xs text-stone-400">พลังป้องกัน</div>
                <div className="text-xl font-bold text-amber-300 mt-1">{stats.def}</div>
              </div>
              <div className="bg-[#110B1E] border border-amber-500/20 rounded p-3">
                <div className="text-xs text-stone-400">โอกาสคริฯ</div>
                <div className="text-xl font-bold text-purple-300 mt-1">
                  {Math.round(stats.critRate * 100)}%
                </div>
              </div>
            </div>
          </div>

          {/* Combat Stances */}
          <div className="rpg-panel rounded-lg p-6">
            <h3 className="text-base font-bold text-amber-300 mb-3">
              เลือกเพลงดาบประจำตัว (Combat Stance)
            </h3>
            <div className="space-y-3">
              {STANCES.map((stance) => {
                const active = progress.selectedStance === stance.id;
                return (
                  <button
                    key={stance.id}
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectStance(stance.id);
                    }}
                    className={`w-full text-left p-4 rounded-md border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#26173C] border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.18)]'
                        : 'bg-[#120C1F] border-amber-500/20 hover:border-amber-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm sm:text-base text-amber-100 flex items-center gap-2">
                          <span
                            className="inline-block w-2.5 h-2.5 rounded-xs"
                            style={{ backgroundColor: stance.accentColor }}
                          />
                          <span>{stance.name}</span>
                        </div>
                        <div className="text-xs text-amber-300/80 mt-0.5">{stance.subtitle}</div>
                      </div>
                      {active && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 shrink-0">
                          <Check className="w-4 h-4" /> กำลังใช้งาน
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-300 mt-2">{stance.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <button
              onClick={() => {
                soundEngine.playClick();
                onNavigate('UPGRADE');
              }}
              className="rpg-btn-dark px-5 py-3 rounded-md text-sm font-semibold cursor-pointer"
            >
              ไปอัปเกรดค่าพลัง
            </button>
            <button
              onClick={() => {
                soundEngine.playClick();
                onNavigate('ERA_SELECT');
              }}
              className="rpg-btn-gold px-6 py-3 rounded-md text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <Swords className="w-4 h-4" />
              <span>ยืนยันตัวละครและเลือกบอส</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
