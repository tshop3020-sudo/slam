import { AnimState, EraId } from '../types/game';

export type FighterSpriteKey = 'hero' | EraId;

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface FighterSpritePack {
  portrait: HTMLCanvasElement;
  portraitDataUrl: string;
  frames: HTMLCanvasElement[];
  animations: Record<AnimState, number[]>;
}

export interface SpriteAtlas {
  fighters: Record<FighterSpriteKey, FighterSpritePack>;
  npcs: {
    canvas: HTMLCanvasElement;
    dataUrl: string;
  }[];
}

const PORTRAIT_RECTS: Record<FighterSpriteKey, CropRect> = {
  hero: { x: 4, y: 39, w: 175, h: 211 },
  sukhothai: { x: 589, y: 39, w: 135, h: 213 },
  ayutthaya: { x: 4, y: 299, w: 178, h: 208 },
  thonburi: { x: 576, y: 299, w: 151, h: 205 },
  rattanakosin: { x: 10, y: 551, w: 147, h: 174 },
};

const FRAME_RECTS: Record<FighterSpriteKey, CropRect[]> = {
  hero: [
    // Row 1
    { x: 184, y: 41, w: 64, h: 75 },
    { x: 257, y: 41, w: 55, h: 75 },
    { x: 329, y: 41, w: 62, h: 75 },
    { x: 408, y: 41, w: 68, h: 75 },
    { x: 488, y: 41, w: 60, h: 75 },
    // Row 2
    { x: 184, y: 118, w: 64, h: 75 },
    { x: 256, y: 118, w: 65, h: 75 },
    { x: 334, y: 118, w: 75, h: 75 },
    { x: 410, y: 118, w: 70, h: 75 },
    { x: 480, y: 118, w: 68, h: 75 },
    // Row 3
    { x: 184, y: 194, w: 70, h: 56 },
    { x: 256, y: 194, w: 54, h: 56 },
    { x: 325, y: 194, w: 85, h: 56 },
    { x: 406, y: 194, w: 65, h: 56 },
    { x: 476, y: 194, w: 72, h: 56 },
  ],
  sukhothai: [
    // Row 1
    { x: 727, y: 42, w: 50, h: 76 },
    { x: 796, y: 42, w: 68, h: 76 },
    { x: 866, y: 42, w: 59, h: 76 },
    { x: 943, y: 42, w: 78, h: 76 },
    { x: 1024, y: 42, w: 68, h: 76 },
    // Row 2
    { x: 725, y: 120, w: 69, h: 72 },
    { x: 795, y: 120, w: 62, h: 72 },
    { x: 872, y: 120, w: 56, h: 72 },
    { x: 936, y: 120, w: 82, h: 72 },
    { x: 1014, y: 120, w: 78, h: 72 },
    // Row 3
    { x: 732, y: 194, w: 62, h: 57 },
    { x: 800, y: 194, w: 64, h: 57 },
    { x: 872, y: 194, w: 63, h: 57 },
    { x: 936, y: 194, w: 82, h: 57 },
    { x: 1022, y: 194, w: 66, h: 57 },
  ],
  ayutthaya: [
    // Row 1
    { x: 183, y: 303, w: 68, h: 80 },
    { x: 263, y: 303, w: 60, h: 80 },
    { x: 334, y: 303, w: 55, h: 80 },
    { x: 406, y: 303, w: 80, h: 80 },
    { x: 488, y: 303, w: 60, h: 80 },
    // Row 2
    { x: 184, y: 386, w: 66, h: 70 },
    { x: 255, y: 386, w: 77, h: 70 },
    { x: 333, y: 386, w: 72, h: 70 },
    { x: 404, y: 386, w: 76, h: 70 },
    { x: 480, y: 386, w: 68, h: 70 },
    // Row 3
    { x: 186, y: 458, w: 66, h: 49 },
    { x: 256, y: 458, w: 52, h: 49 },
    { x: 324, y: 458, w: 78, h: 49 },
    { x: 402, y: 458, w: 57, h: 49 },
    { x: 472, y: 458, w: 76, h: 49 },
  ],
  thonburi: [
    // Row 1
    { x: 728, y: 304, w: 50, h: 79 },
    { x: 800, y: 304, w: 64, h: 79 },
    { x: 871, y: 304, w: 50, h: 79 },
    { x: 938, y: 304, w: 76, h: 79 },
    { x: 1024, y: 304, w: 56, h: 79 },
    // Row 2
    { x: 726, y: 392, w: 66, h: 65 },
    { x: 792, y: 392, w: 68, h: 65 },
    { x: 868, y: 392, w: 50, h: 65 },
    { x: 939, y: 392, w: 76, h: 65 },
    { x: 1014, y: 392, w: 78, h: 65 },
    // Row 3
    { x: 732, y: 458, w: 60, h: 55 },
    { x: 795, y: 458, w: 62, h: 55 },
    { x: 863, y: 458, w: 80, h: 55 },
    { x: 956, y: 458, w: 52, h: 55 },
    { x: 1028, y: 458, w: 66, h: 55 },
  ],
  rattanakosin: [
    // Row 1
    { x: 157, y: 557, w: 60, h: 76 },
    { x: 237, y: 557, w: 59, h: 76 },
    { x: 316, y: 557, w: 62, h: 76 },
    { x: 399, y: 557, w: 88, h: 76 },
    { x: 493, y: 557, w: 56, h: 76 },
    // Row 2
    { x: 156, y: 636, w: 62, h: 79 },
    { x: 238, y: 636, w: 80, h: 79 },
    { x: 324, y: 636, w: 62, h: 79 },
    { x: 395, y: 636, w: 102, h: 79 },
    { x: 498, y: 636, w: 52, h: 79 },
  ],
};

const ANIMATION_MAPS: Record<FighterSpriteKey, Record<AnimState, number[]>> = {
  hero: {
    idle: [0, 1],
    attack: [3, 4, 6, 9],
    defense: [2, 5, 13],
    skill: [7, 8, 9, 12],
    ultimate: [4, 7, 8, 12, 9],
    hurt: [11],
    victory: [0, 2, 7],
    defeat: [11, 14],
  },
  sukhothai: {
    idle: [0, 1],
    attack: [3, 4, 8, 9],
    defense: [2, 5, 12],
    skill: [6, 8, 9, 13],
    ultimate: [4, 8, 9, 13],
    hurt: [10, 11],
    victory: [0, 1, 7],
    defeat: [11, 14],
  },
  ayutthaya: {
    idle: [0, 1],
    attack: [3, 6, 8, 9],
    defense: [2, 5, 13],
    skill: [4, 7, 9, 14],
    ultimate: [3, 8, 9, 14],
    hurt: [11, 12],
    victory: [0, 1, 7],
    defeat: [11, 13],
  },
  thonburi: {
    idle: [0, 1],
    attack: [3, 4, 8, 9],
    defense: [2, 5, 13],
    skill: [6, 8, 9, 12],
    ultimate: [4, 8, 9, 12],
    hurt: [10, 11],
    victory: [0, 1, 7],
    defeat: [11, 14],
  },
  rattanakosin: {
    idle: [0, 1],
    attack: [2, 3, 4, 8],
    defense: [1, 5],
    skill: [3, 6, 8, 4],
    ultimate: [3, 6, 8, 9],
    hurt: [5, 7],
    victory: [0, 2, 6],
    defeat: [7, 9],
  },
};

const NPC_RECTS: CropRect[] = [
  { x: 650, y: 566, w: 76, h: 154 },
  { x: 747, y: 572, w: 70, h: 148 },
  { x: 833, y: 568, w: 77, h: 152 },
  { x: 921, y: 564, w: 83, h: 156 },
  { x: 1013, y: 572, w: 78, h: 148 },
];

/**
 * Slices a sub-region from the sprite sheet and removes exterior black background
 * using a border BFS flood-fill so internal dark outlines and hair stay 100% opaque.
 */
function extractTransparentSprite(
  img: HTMLImageElement,
  rect: CropRect,
  trim = true
): HTMLCanvasElement {
  const pad = 1;
  const cw = rect.w + pad * 2;
  const ch = rect.h + pad * 2;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h, pad, pad, rect.w, rect.h);

  const imgData = ctx.getImageData(0, 0, cw, ch);
  const data = imgData.data;
  const total = cw * ch;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBg = (idx: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const a = data[p + 3];
    return a === 0 || (r < 24 && g < 24 && b < 24);
  };

  // Seed flood fill from outer 1px transparent padding ring
  for (let x = 0; x < cw; x++) {
    const top = x;
    const bot = (ch - 1) * cw + x;
    visited[top] = 1;
    queue[tail++] = top;
    if (!visited[bot]) {
      visited[bot] = 1;
      queue[tail++] = bot;
    }
  }
  for (let y = 1; y < ch - 1; y++) {
    const left = y * cw;
    const right = y * cw + (cw - 1);
    if (!visited[left]) {
      visited[left] = 1;
      queue[tail++] = left;
    }
    if (!visited[right]) {
      visited[right] = 1;
      queue[tail++] = right;
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    data[cur * 4 + 3] = 0;
    const cx = cur % cw;
    const cy = (cur / cw) | 0;

    if (cx > 0) {
      const n = cur - 1;
      if (!visited[n] && isBg(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cx < cw - 1) {
      const n = cur + 1;
      if (!visited[n] && isBg(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cy > 0) {
      const n = cur - cw;
      if (!visited[n] && isBg(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cy < ch - 1) {
      const n = cur + cw;
      if (!visited[n] && isBg(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  if (!trim) return canvas;

  let minX = cw;
  let minY = ch;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      if (data[(y * cw + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return canvas;

  const tw = maxX - minX + 1;
  const th = maxY - minY + 1;
  const trimmed = document.createElement('canvas');
  trimmed.width = tw;
  trimmed.height = th;
  const tctx = trimmed.getContext('2d');
  if (tctx) {
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(canvas, minX, minY, tw, th, 0, 0, tw, th);
  }
  return trimmed;
}

let cachedAtlasPromise: Promise<SpriteAtlas> | null = null;

export function loadSpriteAtlas(): Promise<SpriteAtlas> {
  if (cachedAtlasPromise) return cachedAtlasPromise;

  cachedAtlasPromise = new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const keys: FighterSpriteKey[] = [
        'hero',
        'sukhothai',
        'ayutthaya',
        'thonburi',
        'rattanakosin',
      ];
      const fighters = {} as Record<FighterSpriteKey, FighterSpritePack>;

      for (const key of keys) {
        const portrait = extractTransparentSprite(img, PORTRAIT_RECTS[key], true);
        const frames = FRAME_RECTS[key].map((r) => extractTransparentSprite(img, r, true));
        fighters[key] = {
          portrait,
          portraitDataUrl: portrait.toDataURL('image/png'),
          frames,
          animations: ANIMATION_MAPS[key],
        };
      }

      const npcs = NPC_RECTS.map((r) => {
        const canvas = extractTransparentSprite(img, r, true);
        return {
          canvas,
          dataUrl: canvas.toDataURL('image/png'),
        };
      });

      resolve({ fighters, npcs });
    };
    img.onerror = () => {
      reject(new Error('Failed to load sprite sheet /assets/aistudio/image_4b308496.png'));
    };
    img.src = '/assets/aistudio/image_4b308496.png';
  });

  return cachedAtlasPromise;
}
