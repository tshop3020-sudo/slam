import { useEffect, useRef } from 'react';
import { FighterSpriteKey, SpriteAtlas } from '../engine/spriteLoader';
import { AnimState } from '../types/game';

interface SpritePreviewCanvasProps {
  atlas: SpriteAtlas;
  fighterKey: FighterSpriteKey;
  anim?: AnimState;
  scale?: number;
  width?: number;
  height?: number;
  flip?: boolean;
  npcIndex?: number;
  className?: string;
}

export function SpritePreviewCanvas({
  atlas,
  fighterKey,
  anim = 'idle',
  scale = 2.2,
  width = 200,
  height = 200,
  flip = false,
  npcIndex,
  className = '',
}: SpritePreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let raf = 0;
    let start = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      const canvas = canvasRef.current;
      if (!canvas) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingEnabled = false;

      if (typeof npcIndex === 'number') {
        const npc = atlas.npcs[npcIndex] ?? atlas.npcs[0];
        const bob = Math.round(Math.sin(elapsed * 3) * 1.5);
        const targetH = height * 0.84;
        const sc = targetH / npc.canvas.height;
        const dw = Math.round(npc.canvas.width * sc);
        const dh = Math.round(npc.canvas.height * sc);
        ctx.drawImage(
          npc.canvas,
          Math.round((width - dw) / 2),
          Math.round(height - dh - 8 + bob),
          dw,
          dh
        );
      } else {
        const pack = atlas.fighters[fighterKey];
        const list = pack.animations[anim] ?? pack.animations.idle;
        const fps = anim === 'idle' ? 2.4 : anim === 'defeat' ? 1.5 : 6;
        const frameIdx = list[Math.floor(elapsed * fps) % list.length];
        const sprite = pack.frames[frameIdx] ?? pack.frames[0];
        const bob = anim === 'idle' ? Math.round(Math.sin(elapsed * 3.8) * 2) : 0;

        const dw = Math.round(sprite.width * scale);
        const dh = Math.round(sprite.height * scale);

        ctx.save();
        ctx.translate(Math.round(width / 2), Math.round(height - dh - 10 + bob));
        if (flip) ctx.scale(-1, 1);
        ctx.drawImage(sprite, Math.round(-dw / 2), 0, dw, dh);
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [atlas, fighterKey, anim, scale, width, height, flip, npcIndex]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`pixelated ${className}`}
    />
  );
}
