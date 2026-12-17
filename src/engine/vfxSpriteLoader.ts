export interface VfxAtlas {
  goldSlash: HTMLCanvasElement[];
  goldBurst: HTMLCanvasElement;
  goldCircle: HTMLCanvasElement;
  redWave: HTMLCanvasElement[];
  redExplosion: HTMLCanvasElement[];
  purpleSeq: HTMLCanvasElement[];
  purpleDragon: HTMLCanvasElement;
  blueSeq: HTMLCanvasElement[];
  blueDragon: HTMLCanvasElement;
  ultCutIn: HTMLCanvasElement;
  ultGatherCircle: HTMLCanvasElement;
  ultExplosion: HTMLCanvasElement;
}

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const GOLD_SLASH_RECTS: CropRect[] = [
  { x: 14, y: 36, w: 168, h: 125 },
  { x: 182, y: 14, w: 210, h: 150 },
  { x: 318, y: 14, w: 266, h: 158 },
  { x: 506, y: 12, w: 278, h: 166 },
  { x: 778, y: 18, w: 208, h: 160 },
];

const RED_WAVE_RECTS: CropRect[] = [
  { x: 12, y: 202, w: 248, h: 104 },
  { x: 256, y: 182, w: 264, h: 130 },
  { x: 518, y: 184, w: 490, h: 138 },
];

const RED_EXPLOSION_RECTS: CropRect[] = [
  { x: 1004, y: 178, w: 308, h: 150 },
  { x: 1312, y: 180, w: 358, h: 152 },
];

const PURPLE_SEQ_RECTS: CropRect[] = [
  { x: 16, y: 334, w: 162, h: 136 },
  { x: 180, y: 320, w: 262, h: 152 },
  { x: 444, y: 340, w: 184, h: 136 },
  { x: 644, y: 336, w: 80, h: 132 },
  { x: 736, y: 324, w: 184, h: 154 },
  { x: 910, y: 330, w: 294, h: 156 },
];

const BLUE_SEQ_RECTS: CropRect[] = [
  { x: 12, y: 492, w: 234, h: 112 },
  { x: 222, y: 480, w: 276, h: 128 },
  { x: 496, y: 496, w: 284, h: 120 },
  { x: 780, y: 486, w: 106, h: 130 },
  { x: 884, y: 498, w: 192, h: 120 },
  { x: 1074, y: 482, w: 256, h: 136 },
];

function cropNativeAlpha(
  img: HTMLImageElement,
  rect: CropRect,
  featherEdgesPx = 0,
  featherBottomPx = 0
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = rect.w;
  canvas.height = rect.h;
  const ctx = canvas.getContext('2d', { willReadFrequently: featherEdgesPx > 0 || featherBottomPx > 0 });
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);

  if (featherEdgesPx > 0 || featherBottomPx > 0) {
    const imgData = ctx.getImageData(0, 0, rect.w, rect.h);
    const data = imgData.data;
    for (let y = 0; y < rect.h; y++) {
      let yFactor = 1;
      if (featherBottomPx > 0 && y > rect.h - featherBottomPx) {
        yFactor = (rect.h - y) / featherBottomPx;
      }
      for (let x = 0; x < rect.w; x++) {
        let xFactor = 1;
        if (featherEdgesPx > 0) {
          if (x < featherEdgesPx) xFactor = Math.min(xFactor, x / featherEdgesPx);
          if (x > rect.w - featherEdgesPx) xFactor = Math.min(xFactor, (rect.w - x) / featherEdgesPx);
        }
        const factor = Math.max(0, Math.min(1, xFactor * yFactor));
        if (factor < 1) {
          const p = (y * rect.w + x) * 4 + 3;
          data[p] = Math.round(data[p] * factor);
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  return canvas;
}

let cachedVfxPromise: Promise<VfxAtlas> | null = null;

export function loadVfxAtlas(): Promise<VfxAtlas> {
  if (cachedVfxPromise) return cachedVfxPromise;

  cachedVfxPromise = new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      resolve({
        goldSlash: GOLD_SLASH_RECTS.map((r) => cropNativeAlpha(img, r)),
        goldBurst: cropNativeAlpha(img, { x: 984, y: 6, w: 292, h: 172 }),
        goldCircle: cropNativeAlpha(img, { x: 1280, y: 0, w: 374, h: 178 }),
        redWave: RED_WAVE_RECTS.map((r) => cropNativeAlpha(img, r)),
        redExplosion: RED_EXPLOSION_RECTS.map((r) => cropNativeAlpha(img, r)),
        purpleSeq: PURPLE_SEQ_RECTS.map((r) => cropNativeAlpha(img, r)),
        purpleDragon: cropNativeAlpha(img, { x: 1206, y: 334, w: 458, h: 150 }),
        blueSeq: BLUE_SEQ_RECTS.map((r) => cropNativeAlpha(img, r)),
        blueDragon: cropNativeAlpha(img, { x: 1332, y: 486, w: 336, h: 130 }),
        ultCutIn: cropNativeAlpha(img, { x: 0, y: 616, w: 534, h: 316 }, 28, 16),
        ultGatherCircle: cropNativeAlpha(img, { x: 534, y: 616, w: 589, h: 316 }, 34, 18),
        ultExplosion: cropNativeAlpha(img, { x: 1123, y: 616, w: 549, h: 316 }, 28, 12),
      });
    };
    img.onerror = () => {
      reject(new Error('Failed to load VFX sprite sheet /assets/aistudio/image_cc0d38b8.png'));
    };
    img.src = '/assets/aistudio/image_cc0d38b8.png';
  });

  return cachedVfxPromise;
}
