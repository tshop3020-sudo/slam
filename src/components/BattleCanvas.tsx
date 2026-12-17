import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { SpriteAtlas } from '../engine/spriteLoader';
import { drawAnimatedStageOverlay } from '../engine/stageRenderer';
import { VfxSystem } from '../engine/vfxEngine';
import { VfxAtlas } from '../engine/vfxSpriteLoader';
import { AnimState, EraId, FloatingDamage } from '../types/game';

export interface BattleCanvasHandle {
  spawnSlashOnBoss: (isCrit: boolean) => void;
  spawnSkillOnBoss: () => void;
  startUltimateCutIn: () => void;
  triggerUltimateStage4Explosion: () => void;
  triggerUltimateStage5Aftermath: () => void;
  spawnShieldOnHero: () => void;
  spawnBossAttackOnHero: (isUltimate: boolean, isCrit: boolean) => void;
  spawnDamage: (
    target: 'hero' | 'boss',
    text: string,
    color: string,
    subText?: string,
    scale?: number
  ) => void;
}

interface BattleCanvasProps {
  atlas: SpriteAtlas;
  vfxAtlas: VfxAtlas;
  era: EraId;
  heroAnim: AnimState;
  bossAnim: AnimState;
  heroGuarding: boolean;
  bossAuraColor: string;
}

const CANVAS_W = 960;
const CANVAS_H = 540;
const HERO_BASE_X = 250;
const BOSS_BASE_X = 695;
const GROUND_Y = 412;

export const BattleCanvas = forwardRef<BattleCanvasHandle, BattleCanvasProps>(
  ({ atlas, vfxAtlas, era, heroAnim, bossAnim, heroGuarding, bossAuraColor }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const vfxRef = useRef(new VfxSystem());
    const damagesRef = useRef<FloatingDamage[]>([]);
    const nextDmgId = useRef(1);

    const stateRef = useRef({
      heroAnim,
      bossAnim,
      heroGuarding,
      era,
      bossAuraColor,
      heroOffsetX: 0,
      bossOffsetX: 0,
      heroFlash: 0,
      bossFlash: 0,
    });

    useEffect(() => {
      stateRef.current.heroAnim = heroAnim;
      stateRef.current.bossAnim = bossAnim;
      stateRef.current.heroGuarding = heroGuarding;
      stateRef.current.era = era;
      stateRef.current.bossAuraColor = bossAuraColor;

      if (heroAnim === 'hurt') stateRef.current.heroFlash = 0.25;
      if (bossAnim === 'hurt') stateRef.current.bossFlash = 0.25;
    }, [heroAnim, bossAnim, heroGuarding, era, bossAuraColor]);

    useImperativeHandle(ref, () => ({
      spawnSlashOnBoss(isCrit: boolean) {
        vfxRef.current.spawnGoldSlash(BOSS_BASE_X - 18, GROUND_Y - 95, isCrit);
      },
      spawnSkillOnBoss() {
        vfxRef.current.spawnPurpleDragonSkill(
          HERO_BASE_X,
          GROUND_Y - 85,
          BOSS_BASE_X,
          GROUND_Y - 95
        );
      },
      startUltimateCutIn() {
        vfxRef.current.startUltimateCinematic();
      },
      triggerUltimateStage4Explosion() {
        vfxRef.current.spawnUltimateStage4Impact(HERO_BASE_X, BOSS_BASE_X, GROUND_Y - 95);
      },
      triggerUltimateStage5Aftermath() {
        vfxRef.current.spawnUltimateStage5Aftermath(BOSS_BASE_X, GROUND_Y - 95);
      },
      spawnShieldOnHero() {
        vfxRef.current.spawnBlueDefenseWave(HERO_BASE_X, GROUND_Y - 80);
      },
      spawnBossAttackOnHero(isUltimate: boolean, isCrit: boolean) {
        vfxRef.current.spawnRedBossAttack(
          BOSS_BASE_X,
          GROUND_Y - 95,
          HERO_BASE_X + 10,
          GROUND_Y - 82,
          isUltimate,
          isCrit
        );
      },
      spawnDamage(target, text, color, subText, scale = 1) {
        const baseX = target === 'boss' ? BOSS_BASE_X : HERO_BASE_X;
        const baseY = target === 'boss' ? GROUND_Y - 195 : GROUND_Y - 165;
        damagesRef.current.push({
          id: nextDmgId.current++,
          x: baseX + (Math.random() - 0.5) * 34,
          y: baseY,
          vy: -62,
          text,
          subText,
          color,
          scale,
          life: 1.35,
          maxLife: 1.35,
        });
      },
    }));

    useEffect(() => {
      let animId = 0;
      let lastTime = performance.now();
      let elapsed = 0;

      const render = (now: number) => {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        elapsed += dt;

        const canvas = canvasRef.current;
        if (!canvas) {
          animId = requestAnimationFrame(render);
          return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const st = stateRef.current;
        const vfx = vfxRef.current;
        vfx.update(dt);

        if (st.heroFlash > 0) st.heroFlash = Math.max(0, st.heroFlash - dt);
        if (st.bossFlash > 0) st.bossFlash = Math.max(0, st.bossFlash - dt);

        // Smooth lunge & recoil offsets
        const targetHeroX =
          st.heroAnim === 'attack'
            ? 145
            : st.heroAnim === 'skill'
            ? 175
            : st.heroAnim === 'ultimate'
            ? vfx.ultimate.active && vfx.ultimate.elapsed < 1.8
              ? 60
              : 245
            : st.heroAnim === 'hurt'
            ? -22
            : 0;
        const targetBossX =
          st.bossAnim === 'attack'
            ? -135
            : st.bossAnim === 'skill' || st.bossAnim === 'ultimate'
            ? -180
            : st.bossAnim === 'hurt'
            ? 24
            : 0;

        st.heroOffsetX += (targetHeroX - st.heroOffsetX) * Math.min(1, dt * 14);
        st.bossOffsetX += (targetBossX - st.bossOffsetX) * Math.min(1, dt * 14);

        damagesRef.current = damagesRef.current.filter((d) => {
          d.life -= dt;
          d.y += d.vy * dt;
          d.vy *= 0.94;
          return d.life > 0;
        });

        ctx.save();
        ctx.imageSmoothingEnabled = false;

        // Dynamic camera zoom + screen shake
        const zoom = vfx.getCameraZoom();
        if (zoom !== 1) {
          ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
          ctx.scale(zoom, zoom);
          ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2);
        }

        if (vfx.shakeTime > 0 && vfx.shakeIntensity > 0) {
          const sx = (Math.random() - 0.5) * 2 * vfx.shakeIntensity;
          const sy = (Math.random() - 0.5) * 2 * vfx.shakeIntensity;
          ctx.translate(Math.round(sx), Math.round(sy));
        }

        // 1. Pixel Art Era Stage
        drawAnimatedStageOverlay(ctx, st.era, elapsed, CANVAS_W, CANVAS_H);

        const heroX = Math.round(HERO_BASE_X + st.heroOffsetX);
        const bossX = Math.round(BOSS_BASE_X + st.bossOffsetX);

        // 2. Ground shadows
        ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.fillRect(heroX - 46, GROUND_Y - 6, 92, 14);
        ctx.fillRect(bossX - 64, GROUND_Y - 8, 128, 18);

        // Boss ambient power aura
        if (st.bossAnim !== 'defeat') {
          const auraPulse = 0.14 + 0.08 * Math.sin(elapsed * 4.5);
          ctx.fillStyle = st.bossAuraColor;
          ctx.save();
          ctx.globalAlpha = auraPulse;
          ctx.fillRect(bossX - 58, GROUND_Y - 220, 116, 214);
          ctx.restore();
        }

        // 3. Ultimate Stage 2-3 Back Layer (Power Gather + Thai Magic Circle behind Hero!)
        vfx.drawUltimateStageBackLayer(ctx, vfxAtlas, CANVAS_W, CANVAS_H, heroX, GROUND_Y);

        // 4. Draw Hero Sprite (Siam Guardian - left side, facing right)
        const heroPack = atlas.fighters.hero;
        const heroFrameList = heroPack.animations[st.heroAnim] ?? heroPack.animations.idle;
        const heroFps = st.heroAnim === 'idle' ? 2.4 : st.heroAnim === 'defeat' ? 1.5 : 8;
        const heroFrameIdx = heroFrameList[Math.floor(elapsed * heroFps) % heroFrameList.length];
        const heroSprite = heroPack.frames[heroFrameIdx] ?? heroPack.frames[0];

        const heroScale = 2.65;
        const heroBob =
          st.heroAnim === 'idle'
            ? Math.round(Math.sin(elapsed * 4) * 2)
            : st.heroAnim === 'victory'
            ? Math.round(Math.abs(Math.sin(elapsed * 6)) * -6)
            : 0;
        const hw = Math.round(heroSprite.width * heroScale);
        const hh = Math.round(heroSprite.height * heroScale);

        ctx.save();
        if (st.heroFlash > 0 && Math.floor(elapsed * 30) % 2 === 0) {
          ctx.filter = 'brightness(2.2) saturate(0.2)';
        }
        ctx.drawImage(
          heroSprite,
          Math.round(heroX - hw / 2),
          Math.round(GROUND_Y - hh + heroBob),
          hw,
          hh
        );
        ctx.restore();

        // Hero Defense Blue Sapphire Thai Dome Barrier (only when guarding)
        if (st.heroGuarding) {
          const dome = vfxAtlas.blueSeq[5] ?? vfxAtlas.blueSeq[0];
          const pulse = 0.96 + 0.04 * Math.sin(elapsed * 6);
          const sc = 0.92 * pulse;
          const dw = dome.width * sc;
          const dh = dome.height * sc;
          ctx.save();
          ctx.imageSmoothingEnabled = true;
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.55 + 0.15 * Math.sin(elapsed * 5);
          ctx.drawImage(dome, heroX - dw / 2, GROUND_Y - dh + 16, dw, dh);
          ctx.restore();
        }

        // 5. Draw Boss Sprite (Right side, facing left, 1.3x scale vs Player!)
        const bossPack = atlas.fighters[st.era];
        const bossFrameList = bossPack.animations[st.bossAnim] ?? bossPack.animations.idle;
        const bossFps = st.bossAnim === 'idle' ? 2.2 : st.bossAnim === 'defeat' ? 1.5 : 8;
        const bossFrameIdx = bossFrameList[Math.floor(elapsed * bossFps) % bossFrameList.length];
        const bossSprite = bossPack.frames[bossFrameIdx] ?? bossPack.frames[0];

        const bossScale = heroScale * 1.3;
        const bossBob =
          st.bossAnim === 'idle' ? Math.round(Math.sin(elapsed * 3.2 + 1) * 2.5) : 0;
        const bw = Math.round(bossSprite.width * bossScale);
        const bh = Math.round(bossSprite.height * bossScale);

        ctx.save();
        ctx.translate(bossX, Math.round(GROUND_Y - bh + bossBob));
        ctx.scale(-1, 1);
        if (st.bossFlash > 0 && Math.floor(elapsed * 30) % 2 === 0) {
          ctx.filter = 'brightness(2.2) saturate(0.2)';
        }
        ctx.drawImage(bossSprite, Math.round(-bw / 2), 0, bw, bh);
        ctx.restore();

        // 6. Front VFX Sprites, Ultimate Cut-in, Particles, Flash & Banner
        vfx.drawFrontLayer(ctx, vfxAtlas, CANVAS_W, CANVAS_H);

        // 7. Floating Damage Numbers
        for (const d of damagesRef.current) {
          const alpha = Math.min(1, d.life / 0.35);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(Math.round(d.x), Math.round(d.y));
          ctx.scale(d.scale, d.scale);
          ctx.textAlign = 'center';

          if (d.subText) {
            ctx.font = 'bold 14px "Cinzel", "Noto Sans Thai", sans-serif';
            ctx.fillStyle = '#09070F';
            ctx.fillText(d.subText, 2, -28);
            ctx.fillStyle = '#FEF08A';
            ctx.fillText(d.subText, 0, -30);
          }

          ctx.font = 'bold 32px "JetBrains Mono", monospace';
          ctx.lineWidth = 5;
          ctx.strokeStyle = '#09070F';
          ctx.strokeText(d.text, 0, 0);
          ctx.fillStyle = d.color;
          ctx.fillText(d.text, 0, 0);
          ctx.restore();
        }

        ctx.restore();
        animId = requestAnimationFrame(render);
      };

      animId = requestAnimationFrame(render);
      return () => cancelAnimationFrame(animId);
    }, [atlas, vfxAtlas]);

    return (
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        className="w-full h-full object-contain pixelated select-none"
      />
    );
  }
);

BattleCanvas.displayName = 'BattleCanvas';
