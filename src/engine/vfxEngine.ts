import { VfxAtlas } from './vfxSpriteLoader';

export interface PixelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity?: number;
}

export type FlipbookKind =
  | 'goldSlash'
  | 'goldCrit'
  | 'goldCircle'
  | 'redWave'
  | 'redExplosion'
  | 'purpleMagic'
  | 'purpleDragon'
  | 'blueDefense'
  | 'blueDragon'
  | 'ultExplosion';

export interface FlipbookEffect {
  kind: FlipbookKind;
  x: number;
  y: number;
  endX?: number;
  endY?: number;
  scale: number;
  scaleEnd: number;
  flip?: boolean;
  rotation?: number;
  life: number;
  maxLife: number;
  delay?: number;
  glowColor: string;
  waveAmp?: number;
  trailParticles?: string[];
}

export interface UltimateCinematicState {
  active: boolean;
  elapsed: number;
  totalDuration: number;
}

export interface BannerPopup {
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export class VfxSystem {
  public particles: PixelParticle[] = [];
  public effects: FlipbookEffect[] = [];
  public banner: BannerPopup | null = null;
  public shakeTime = 0;
  public shakeIntensity = 0;
  public flashAlpha = 0;
  public flashColor = '#FFFFFF';
  public ultimate: UltimateCinematicState = {
    active: false,
    elapsed: 0,
    totalDuration: 3.15,
  };

  triggerShake(intensity: number, duration: number) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  triggerFlash(color: string, alpha = 0.55) {
    this.flashColor = color;
    this.flashAlpha = alpha;
  }

  showBanner(text: string, color = '#FACC15', duration = 1.3) {
    this.banner = { text, color, life: duration, maxLife: duration };
  }

  getCameraZoom(): number {
    if (!this.ultimate.active) return 1;
    const t = this.ultimate.elapsed;
    if (t < 0.7) return 1 + easeOutCubic(t / 0.7) * 0.05;
    if (t < 1.85) return 1.05 + easeInOutQuad((t - 0.7) / 1.15) * 0.06;
    if (t < 2.45) return 1.11 - ((t - 1.85) / 0.6) * 0.04;
    return 1.07 - easeOutCubic(Math.min(1, (t - 2.45) / 0.7)) * 0.07;
  }

  // Gold: 5-frame sweeping sword slash (+ Gold Burst & Circle on Crit)
  spawnGoldSlash(x: number, y: number, isCrit = false) {
    this.effects.push({
      kind: 'goldSlash',
      x: x - 48,
      y: y - 10,
      endX: x + 10,
      endY: y - 16,
      scale: isCrit ? 1.15 : 0.9,
      scaleEnd: isCrit ? 1.38 : 1.08,
      life: 0.42,
      maxLife: 0.42,
      glowColor: 'rgba(250, 204, 21, 0.45)',
      trailParticles: ['#FDE047', '#F59E0B', '#FFFBEB'],
    });

    if (isCrit) {
      this.effects.push({
        kind: 'goldCircle',
        x,
        y: y + 48,
        scale: 0.72,
        scaleEnd: 0.92,
        life: 0.55,
        maxLife: 0.55,
        delay: 0.06,
        glowColor: 'rgba(251, 191, 36, 0.4)',
      });
      this.effects.push({
        kind: 'goldCrit',
        x,
        y: y - 18,
        scale: 0.85,
        scaleEnd: 1.18,
        life: 0.5,
        maxLife: 0.5,
        delay: 0.1,
        glowColor: 'rgba(254, 240, 138, 0.55)',
      });
      this.showBanner('CRITICAL HIT!', '#FDE047', 1.05);
    }

    this.emitParticles(x, y, isCrit ? 30 : 16, ['#FDE047', '#F59E0B', '#FEF9C3'], 230);
    this.triggerShake(isCrit ? 8 : 3, isCrit ? 0.24 : 0.12);
    if (isCrit) this.triggerFlash('#FEF08A', 0.28);
  }

  // Purple: 6-frame Magic Circle -> Crystal Pillar -> Purple Dragon lunging across arena
  spawnPurpleDragonSkill(heroX: number, heroY: number, bossX: number, bossY: number) {
    this.effects.push({
      kind: 'purpleMagic',
      x: heroX + 28,
      y: heroY + 24,
      scale: 0.95,
      scaleEnd: 1.25,
      life: 0.56,
      maxLife: 0.56,
      glowColor: 'rgba(168, 85, 247, 0.5)',
      trailParticles: ['#C084FC', '#A855F7', '#FDE047'],
    });

    this.effects.push({
      kind: 'purpleDragon',
      x: heroX + 95,
      y: heroY - 22,
      endX: bossX + 35,
      endY: bossY - 20,
      scale: 0.92,
      scaleEnd: 1.16,
      life: 0.64,
      maxLife: 0.64,
      delay: 0.14,
      waveAmp: 12,
      glowColor: 'rgba(147, 51, 234, 0.55)',
      trailParticles: ['#C084FC', '#A855F7', '#E9D5FF'],
    });

    this.emitParticles(bossX, bossY - 10, 34, ['#C084FC', '#A855F7', '#FDE047'], 240);
    this.triggerShake(8, 0.34);
    this.triggerFlash('#A855F7', 0.24);
  }

  // Blue: 6-frame Water/Energy Shield Wave & Blue Dome around Hero
  spawnBlueDefenseWave(heroX: number, heroY: number) {
    this.effects.push({
      kind: 'blueDefense',
      x: heroX + 6,
      y: heroY - 2,
      scale: 0.92,
      scaleEnd: 1.15,
      life: 0.62,
      maxLife: 0.62,
      glowColor: 'rgba(56, 189, 248, 0.5)',
      trailParticles: ['#38BDF8', '#60A5FA', '#E0F2FE'],
    });
    this.effects.push({
      kind: 'blueDragon',
      x: heroX - 15,
      y: heroY - 18,
      endX: heroX + 55,
      endY: heroY - 28,
      scale: 0.72,
      scaleEnd: 0.88,
      life: 0.54,
      maxLife: 0.54,
      delay: 0.12,
      waveAmp: 8,
      glowColor: 'rgba(37, 99, 235, 0.45)',
    });
    this.emitParticles(heroX, heroY - 15, 22, ['#38BDF8', '#60A5FA', '#BAE6FD'], 150);
  }

  // Red: 3-frame Red Fire Dragon Wave surging from Boss + 2-frame Crimson Explosion
  spawnRedBossAttack(
    bossX: number,
    bossY: number,
    heroX: number,
    heroY: number,
    isBossUltimate: boolean,
    isCrit: boolean
  ) {
    this.effects.push({
      kind: 'redWave',
      x: bossX - 60,
      y: bossY - 18,
      endX: heroX + 10,
      endY: heroY - 14,
      flip: true,
      scale: isBossUltimate ? 1.18 : 0.92,
      scaleEnd: isBossUltimate ? 1.35 : 1.08,
      life: 0.42,
      maxLife: 0.42,
      waveAmp: 6,
      glowColor: 'rgba(239, 68, 68, 0.5)',
      trailParticles: ['#EF4444', '#F97316', '#FCA5A5'],
    });

    if (isBossUltimate || isCrit) {
      this.effects.push({
        kind: 'redExplosion',
        x: heroX,
        y: heroY + 6,
        scale: isBossUltimate ? 1.12 : 0.82,
        scaleEnd: isBossUltimate ? 1.32 : 0.98,
        life: 0.52,
        maxLife: 0.52,
        delay: 0.16,
        glowColor: 'rgba(220, 38, 38, 0.55)',
      });
    }

    this.emitParticles(
      heroX,
      heroY - 16,
      isBossUltimate ? 38 : 18,
      ['#EF4444', '#F97316', '#FCA5A5'],
      220
    );
    this.triggerShake(isBossUltimate ? 11 : isCrit ? 6 : 3, isBossUltimate ? 0.34 : 0.15);
    if (isBossUltimate) this.triggerFlash('#EF4444', 0.34);
  }

  // Ultimate 5-Stage Seamless Sequence
  startUltimateCinematic() {
    this.ultimate = {
      active: true,
      elapsed: 0,
      totalDuration: 3.15,
    };
  }

  spawnUltimateStage4Impact(heroX: number, bossX: number, bossY: number) {
    // Sweeping 5-frame Gold Slash + surging Red Fire Dragon Wave
    this.effects.push({
      kind: 'goldSlash',
      x: heroX + 60,
      y: bossY - 24,
      endX: bossX + 20,
      endY: bossY - 16,
      scale: 1.45,
      scaleEnd: 1.85,
      life: 0.48,
      maxLife: 0.48,
      glowColor: 'rgba(250, 204, 21, 0.65)',
      trailParticles: ['#FDE047', '#FFFBEB', '#F59E0B'],
    });
    this.effects.push({
      kind: 'redWave',
      x: heroX + 80,
      y: bossY - 10,
      endX: bossX + 35,
      endY: bossY - 18,
      scale: 1.28,
      scaleEnd: 1.55,
      life: 0.52,
      maxLife: 0.52,
      delay: 0.08,
      glowColor: 'rgba(239, 68, 68, 0.55)',
      trailParticles: ['#EF4444', '#F97316', '#FDE047'],
    });
    this.triggerShake(13, 0.45);
  }

  spawnUltimateStage5Aftermath(bossX: number, bossY: number) {
    this.effects.push({
      kind: 'ultExplosion',
      x: bossX - 10,
      y: bossY - 18,
      scale: 1.05,
      scaleEnd: 1.26,
      life: 0.82,
      maxLife: 0.82,
      glowColor: 'rgba(253, 224, 71, 0.72)',
      trailParticles: ['#FDE047', '#F59E0B', '#FFFFFF'],
    });
    this.effects.push({
      kind: 'redExplosion',
      x: bossX,
      y: bossY + 12,
      scale: 1.1,
      scaleEnd: 1.38,
      life: 0.64,
      maxLife: 0.64,
      delay: 0.06,
      glowColor: 'rgba(249, 115, 22, 0.5)',
    });
    this.triggerFlash('#FFFBEB', 0.65);
    this.triggerShake(15, 0.42);
    this.emitParticles(bossX, bossY - 30, 64, ['#FDE047', '#F59E0B', '#EF4444', '#FFFFFF'], 330);
    this.showBanner('มหาพิฆาตข้ามกาลเวลา!', '#FDE047', 1.35);
  }

  private emitParticles(
    x: number,
    y: number,
    count: number,
    palette: string[],
    maxSpeed: number
  ) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * maxSpeed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: i % 3 === 0 ? 5 : 3,
        color: palette[i % palette.length],
        life: 0.38 + Math.random() * 0.42,
        maxLife: 0.8,
        gravity: 170,
      });
    }
  }

  update(dt: number) {
    if (this.ultimate.active) {
      this.ultimate.elapsed += dt;
      if (this.ultimate.elapsed >= this.ultimate.totalDuration) {
        this.ultimate.active = false;
      }
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeIntensity = 0;
    }
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.65);
    }
    if (this.banner) {
      this.banner.life -= dt;
      if (this.banner.life <= 0) this.banner = null;
    }

    this.particles = this.particles.filter((p) => {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.gravity) p.vy += p.gravity * dt;
      return p.life > 0;
    });

    this.effects = this.effects.filter((ef) => {
      if (ef.delay && ef.delay > 0) {
        ef.delay -= dt;
        return true;
      }
      ef.life -= dt;

      // Emit trailing sparks during motion
      if (ef.trailParticles && Math.random() < 0.65) {
        const prog = 1 - Math.max(0, ef.life) / ef.maxLife;
        const ease = easeOutCubic(prog);
        const cx = ef.endX !== undefined ? ef.x + (ef.endX - ef.x) * ease : ef.x;
        const cy = ef.endY !== undefined ? ef.y + (ef.endY - ef.y) * ease : ef.y;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 40,
          y: cy + (Math.random() - 0.5) * 32,
          vx: (Math.random() - 0.5) * 80,
          vy: -30 - Math.random() * 60,
          size: 3,
          color: ef.trailParticles[Math.floor(Math.random() * ef.trailParticles.length)],
          life: 0.28,
          maxLife: 0.28,
        });
      }

      return ef.life > 0;
    });
  }

  private resolveFrames(vfxAtlas: VfxAtlas, kind: FlipbookKind): HTMLCanvasElement[] {
    switch (kind) {
      case 'goldSlash':
        return vfxAtlas.goldSlash;
      case 'goldCrit':
        return [vfxAtlas.goldBurst];
      case 'goldCircle':
        return [vfxAtlas.goldCircle];
      case 'redWave':
        return vfxAtlas.redWave;
      case 'redExplosion':
        return vfxAtlas.redExplosion;
      case 'purpleMagic':
        return vfxAtlas.purpleSeq;
      case 'purpleDragon':
        return [vfxAtlas.purpleDragon];
      case 'blueDefense':
        return vfxAtlas.blueSeq;
      case 'blueDragon':
        return [vfxAtlas.blueDragon];
      case 'ultExplosion':
        return [vfxAtlas.ultExplosion];
    }
  }

  drawUltimateStageBackLayer(
    ctx: CanvasRenderingContext2D,
    vfxAtlas: VfxAtlas,
    width: number,
    height: number,
    heroX: number,
    groundY: number
  ) {
    if (!this.ultimate.active) return;
    const t = this.ultimate.elapsed;

    // Smooth cinematic darkening veil
    if (t < 2.6) {
      const veilAlpha =
        t < 0.25 ? (t / 0.25) * 0.68 : t > 2.25 ? (1 - (t - 2.25) / 0.35) * 0.68 : 0.68;
      ctx.save();
      ctx.fillStyle = `rgba(8, 4, 16, ${Math.max(0, veilAlpha)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // Stage 2 (0.65 - 1.45s): Hero Gathering Power (pulsing golden aura + swirling burst)
    if (t >= 0.62 && t < 1.55) {
      const prog = (t - 0.62) / 0.93;
      const alpha = prog < 0.2 ? prog / 0.2 : prog > 0.75 ? (1 - prog) / 0.25 : 1;
      const burst = vfxAtlas.goldBurst;
      const sc = 0.85 + easeOutCubic(prog) * 0.32;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, alpha * 0.85);
      ctx.drawImage(
        burst,
        Math.round(heroX - (burst.width * sc) / 2),
        Math.round(groundY - burst.height * sc + 18),
        Math.round(burst.width * sc),
        Math.round(burst.height * sc)
      );
      ctx.restore();
    }

    // Stage 3 (1.15 - 2.15s): Colossal Thai Magic Circle blossoms behind Hero
    if (t >= 1.1 && t < 2.2) {
      const prog = (t - 1.1) / 1.1;
      const alpha = prog < 0.2 ? prog / 0.2 : prog > 0.72 ? (1 - prog) / 0.28 : 1;

      const circleRing = vfxAtlas.goldCircle;
      const palaceCircle = vfxAtlas.ultGatherCircle;

      const ringSc = 0.8 + easeOutCubic(Math.min(1, prog * 1.4)) * 0.35;
      const palaceSc = 0.72 + easeOutCubic(Math.min(1, prog * 1.3)) * 0.34;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, alpha * 0.9);

      // Floor Thai Crown Magic Ring
      ctx.drawImage(
        circleRing,
        Math.round(heroX - (circleRing.width * ringSc) / 2 + 12),
        Math.round(groundY - circleRing.height * ringSc + 28),
        Math.round(circleRing.width * ringSc),
        Math.round(circleRing.height * ringSc)
      );

      // Thai Palace & Sun Halo Circle behind Hero
      ctx.drawImage(
        palaceCircle,
        Math.round(heroX - (palaceCircle.width * palaceSc) / 2 + 18),
        Math.round(groundY - palaceCircle.height * palaceSc + 22),
        Math.round(palaceCircle.width * palaceSc),
        Math.round(palaceCircle.height * palaceSc)
      );
      ctx.restore();
    }
  }

  drawFrontLayer(
    ctx: CanvasRenderingContext2D,
    vfxAtlas: VfxAtlas,
    width: number,
    height: number
  ) {
    ctx.imageSmoothingEnabled = true;

    // 1. Draw multi-frame Flipbook Effects with motion easing, glow & afterimage ghosting
    for (const ef of this.effects) {
      if (ef.delay && ef.delay > 0) continue;
      const frames = this.resolveFrames(vfxAtlas, ef.kind);
      if (frames.length === 0) continue;

      const prog = Math.max(0, Math.min(1, 1 - ef.life / ef.maxLife));
      const ease = easeOutCubic(prog);

      const curX = ef.endX !== undefined ? ef.x + (ef.endX - ef.x) * ease : ef.x;
      const waveY = ef.waveAmp ? Math.sin(prog * Math.PI * 3) * ef.waveAmp : 0;
      const curY =
        (ef.endY !== undefined ? ef.y + (ef.endY - ef.y) * ease : ef.y) + waveY;

      const sc = ef.scale + (ef.scaleEnd - ef.scale) * ease;
      const alpha = prog < 0.12 ? prog / 0.12 : prog > 0.75 ? (1 - prog) / 0.25 : 1;

      const frameIdx = Math.min(frames.length - 1, Math.floor(prog * frames.length));
      const sprite = frames[frameIdx];

      // Ambient soft glow under effect
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, alpha * 0.65);
      const r = Math.max(sprite.width, sprite.height) * sc * 0.48;
      const grad = ctx.createRadialGradient(curX, curY, r * 0.08, curX, curY, r);
      grad.addColorStop(0, ef.glowColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(curX, curY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Ghost afterimage if moving or multi-frame
      if (prog > 0.08 && (ef.endX !== undefined || frameIdx > 0)) {
        const prevIdx = Math.max(0, frameIdx - 1);
        const prevSprite = frames[prevIdx];
        const prevEase = easeOutCubic(Math.max(0, prog - 0.08));
        const px = ef.endX !== undefined ? ef.x + (ef.endX - ef.x) * prevEase : curX;
        const py = ef.endY !== undefined ? ef.y + (ef.endY - ef.y) * prevEase : curY;
        const pw = prevSprite.width * sc * 0.96;
        const ph = prevSprite.height * sc * 0.96;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.max(0, alpha * 0.34);
        ctx.translate(px, py);
        if (ef.flip) ctx.scale(-1, 1);
        ctx.drawImage(prevSprite, -pw / 2, -ph / 2, pw, ph);
        ctx.restore();
      }

      // Main crisp frame
      const dw = sprite.width * sc;
      const dh = sprite.height * sc;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(curX, curY);
      if (ef.flip) ctx.scale(-1, 1);
      if (ef.rotation) ctx.rotate(ef.rotation);
      ctx.drawImage(sprite, -dw / 2, -dh / 2, dw, dh);

      // Subtle additive pass for luminous core
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, alpha * 0.28);
      ctx.drawImage(sprite, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }

    // 2. Stage 1 of Ultimate: Seamless Straight-Facing Cut-in (0.0s - 0.78s)
    if (this.ultimate.active && this.ultimate.elapsed < 0.78) {
      const t = this.ultimate.elapsed;
      const inEase = easeOutCubic(Math.min(1, t / 0.22));
      const outEase = t > 0.56 ? easeInOutQuad((t - 0.56) / 0.22) : 0;

      const cut = vfxAtlas.ultCutIn;
      const targetH = height * 0.6;
      const sc = (targetH / cut.height) * (1 + inEase * 0.04);
      const dw = cut.width * sc;
      const dh = cut.height * sc;

      const xPos = -dw * 0.4 + (dw * 0.4 + 45) * inEase - outEase * 120;
      const yPos = (height - dh) / 2;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, inEase * (1 - outEase)));

      // Soft cinematic strip gradient instead of hard box
      const stripGrad = ctx.createLinearGradient(0, yPos, 0, yPos + dh);
      stripGrad.addColorStop(0, 'rgba(12, 4, 20, 0)');
      stripGrad.addColorStop(0.18, 'rgba(12, 4, 20, 0.85)');
      stripGrad.addColorStop(0.82, 'rgba(12, 4, 20, 0.85)');
      stripGrad.addColorStop(1, 'rgba(12, 4, 20, 0)');
      ctx.fillStyle = stripGrad;
      ctx.fillRect(0, yPos - 18, width, dh + 36);

      // Horizontal golden speed streaks
      ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
      for (let i = 0; i < 6; i++) {
        const sy = yPos + 24 + i * 48;
        const sx = ((t * 1400 + i * 190) % (width + 260)) - 260;
        ctx.fillRect(sx, sy, 220, 2);
      }

      ctx.drawImage(cut, xPos, yPos, dw, dh);

      // Animated "ท่าไม้ตาย" Thai label beside Cut-in
      ctx.font = 'bold 34px "Cinzel", "Noto Sans Thai", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#09030F';
      ctx.fillText('ท่าไม้ตาย!', xPos + dw - 18, yPos + dh * 0.55 + 3);
      ctx.fillStyle = '#FDE047';
      ctx.fillText('ท่าไม้ตาย!', xPos + dw - 20, yPos + dh * 0.55);
      ctx.restore();
    }

    // 3. Draw pixel particles
    ctx.imageSmoothingEnabled = false;
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.5)));
      ctx.fillStyle = p.color;
      const sz = Math.max(2, Math.round(p.size));
      ctx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
      ctx.restore();
    }

    // 4. Screen flash bloom
    if (this.flashAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // 5. Skill/Crit Banner inside Canvas
    if (this.banner) {
      const progress = 1 - this.banner.life / this.banner.maxLife;
      const scalePop = progress < 0.14 ? 0.72 + (progress / 0.14) * 0.36 : 1;
      ctx.save();
      ctx.translate(width / 2, height * 0.2);
      ctx.scale(scalePop, scalePop);
      ctx.font = 'bold 34px "Cinzel", "Noto Sans Thai", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#09070F';
      ctx.fillText(this.banner.text, 3, 3);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#7C2D12';
      ctx.strokeText(this.banner.text, 0, 0);
      ctx.fillStyle = this.banner.color;
      ctx.fillText(this.banner.text, 0, 0);
      ctx.restore();
    }
  }
}
