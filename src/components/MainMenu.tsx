import { useEffect, useRef } from 'react';
import { Swords, Shield, Sparkles, Compass, Volume2, VolumeX } from 'lucide-react';
import { BOSSES, computeHeroStats, expForNextLevel } from '../data/gameData';
import { SpriteAtlas } from '../engine/spriteLoader';
import { drawAnimatedStageOverlay } from '../engine/stageRenderer';
import { soundEngine } from '../audio/soundEngine';
import { EraId, GameScreen, PlayerProgress } from '../types/game';

interface MainMenuProps {
  atlas: SpriteAtlas;
  progress: PlayerProgress;
  muted: boolean;
  onToggleMute: () => void;
  onNavigate: (screen: GameScreen) => void;
  onQuickBattle: (era: EraId) => void;
}

export function MainMenu({
  atlas,
  progress,
  muted,
  onToggleMute,
  onNavigate,
  onQuickBattle,
}: MainMenuProps) {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stats = computeHeroStats(progress);
  const nextExp = expForNextLevel(progress.level);

  const nextBoss =
    BOSSES.find((b) => !progress.defeatedEras.includes(b.id)) ?? BOSSES[BOSSES.length - 1];

  useEffect(() => {
    let raf = 0;
    let start = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      const canvas = bgCanvasRef.current;
      if (!canvas) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = 960;
      const H = 540;
      ctx.imageSmoothingEnabled = false;
      drawAnimatedStageOverlay(ctx, 'menu', elapsed, W, H);

      const heroPack = atlas.fighters.hero;
      const hFrames = heroPack.animations.idle;
      const hSprite = heroPack.frames[hFrames[Math.floor(elapsed * 2.4) % hFrames.length]];
      const hs = 2.9;
      const hBob = Math.round(Math.sin(elapsed * 3.6) * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(150, 412, 100, 14);
      ctx.drawImage(
        hSprite,
        Math.round(200 - (hSprite.width * hs) / 2),
        Math.round(418 - hSprite.height * hs + hBob),
        Math.round(hSprite.width * hs),
        Math.round(hSprite.height * hs)
      );

      const bossPack = atlas.fighters[nextBoss.id];
      const bFrames = bossPack.animations.idle;
      const bSprite = bossPack.frames[bFrames[Math.floor(elapsed * 2.1) % bFrames.length]];
      const bs = hs * 1.3;
      const bBob = Math.round(Math.sin(elapsed * 3 + 1) * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(695, 410, 130, 16);
      ctx.save();
      ctx.translate(760, Math.round(418 - bSprite.height * bs + bBob));
      ctx.scale(-1, 1);
      ctx.drawImage(
        bSprite,
        Math.round((-bSprite.width * bs) / 2),
        0,
        Math.round(bSprite.width * bs),
        Math.round(bSprite.height * bs)
      );
      ctx.restore();

      const grad = ctx.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H * 0.42, 420);
      grad.addColorStop(0, 'rgba(9, 7, 15, 0.72)');
      grad.addColorStop(1, 'rgba(9, 7, 15, 0.15)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [atlas, nextBoss.id]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#09070F] flex flex-col justify-between">
      <canvas
        ref={bgCanvasRef}
        width={960}
        height={540}
        className="absolute inset-0 w-full h-full object-cover pixelated opacity-75 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#09070F]/80 via-[#09070F]/35 to-[#09070F]/95 pointer-events-none" />

      {/* Top Utility Bar */}
      <header className="relative z-10 flex items-center justify-between px-6 lg:px-12 py-5 border-b border-amber-500/20 bg-[#09070F]/65 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <img
            src={atlas.fighters.hero.portraitDataUrl}
            alt="Siam Guardian"
            className="w-11 h-11 object-contain pixelated border border-amber-400/60 bg-[#140D22] p-0.5"
          />
          <div>
            <div className="text-sm font-semibold text-amber-200">
              Siam Guardian · Lv. <span className="font-mono-num">{progress.level}</span>
            </div>
            <div className="text-xs text-stone-300 font-mono-num">
              EXP {progress.exp}/{nextExp} · ทอง {progress.gold} · พิชิตแล้ว{' '}
              {progress.defeatedEras.length}/4 ยุค
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            soundEngine.playClick();
            onToggleMute();
          }}
          className="rpg-btn-dark px-3.5 py-2 rounded-md flex items-center gap-2 text-xs font-medium whitespace-nowrap cursor-pointer"
          aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-rose-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-amber-400" />
          )}
          <span>{muted ? 'ปิดเสียงอยู่' : 'เปิดเสียงเอฟเฟกต์'}</span>
        </button>
      </header>

      {/* Center Focal Title & Action Deck */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-10">
        <div className="max-w-2xl w-full text-center">
          <p className="text-xs md:text-sm tracking-[0.26em] uppercase text-amber-400 font-semibold mb-3">
            Action RPG Turn-Based Battle · Pixel Art HD
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-[#FFF3C4] via-[#F2C14E] to-[#B7791F] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] tracking-wide">
            SIAM CHRONICLES
          </h1>
          <p className="text-xl sm:text-2xl font-bold text-amber-100 mt-2 tracking-wide drop-shadow">
            ดวลเดือดข้ามกาลเวลา
          </p>
          <p className="text-sm sm:text-base text-stone-300 mt-4 max-w-xl mx-auto leading-relaxed">
            สวมบท <span className="text-amber-300 font-semibold">Siam Guardian</span>{' '}
            ท้าดวลจอมทัพทั้ง 4 ยุคประวัติศาสตร์ไทย พร้อมระบบต่อสู้อัตโนมัติ (Auto-Battle) อัญเชิญมังกรเวทสีม่วง
            และท่าไม้ตาย Cut-in วงเวทไทยสุดอลังการ
          </p>

          {/* Primary Menu Buttons */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-xl mx-auto">
            <button
              onClick={() => {
                soundEngine.playClick();
                onQuickBattle(nextBoss.id);
              }}
              className="rpg-btn-gold py-3.5 px-6 rounded-md font-bold text-base flex items-center justify-center gap-2.5 cursor-pointer sm:col-span-2"
            >
              <Swords className="w-5 h-5" />
              <span>เข้าสู่สนามรบทันที ({nextBoss.eraName} · {nextBoss.bossName})</span>
            </button>

            <button
              onClick={() => {
                soundEngine.playClick();
                onNavigate('ERA_SELECT');
              }}
              className="rpg-btn-dark py-3.5 px-5 rounded-md font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Compass className="w-4 h-4 text-amber-400" />
              <span>เลือกยุคประวัติศาสตร์ (4 บอส)</span>
            </button>

            <button
              onClick={() => {
                soundEngine.playClick();
                onNavigate('CHARACTER_SELECT');
              }}
              className="rpg-btn-dark py-3.5 px-5 rounded-md font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Shield className="w-4 h-4 text-sky-400" />
              <span>ตัวละคร &amp; เพลงดาบ</span>
            </button>

            <button
              onClick={() => {
                soundEngine.playClick();
                onNavigate('UPGRADE');
              }}
              className="rpg-btn-dark py-3.5 px-5 rounded-md font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer sm:col-span-2"
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>โรงตีเหล็ก &amp; อัปเกรดนักรบ (ทองคงเหลือ: {progress.gold})</span>
            </button>
          </div>

          {/* Creator Credit */}
          <p className="mt-7 text-sm font-medium text-amber-300/90 tracking-wide">
            Created by <span className="font-display font-bold text-amber-200">suthipong</span>
          </p>
        </div>
      </main>

      {/* Bottom Summary Strip */}
      <footer className="relative z-10 px-6 lg:px-12 py-4 border-t border-amber-500/15 bg-[#09070F]/80 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-400">
        <div className="flex flex-wrap items-center gap-4 font-mono-num">
          <span>HP {stats.maxHp}</span>
          <span>·</span>
          <span>MP {stats.maxMp}</span>
          <span>·</span>
          <span>ATK {stats.atk}</span>
          <span>·</span>
          <span>DEF {stats.def}</span>
          <span>·</span>
          <span>CRIT {Math.round(stats.critRate * 100)}%</span>
        </div>
        <div>
          Credit: <span className="font-semibold text-amber-300">suthipong</span>
        </div>
      </footer>
    </div>
  );
}
