import { EraId } from '../types/game';

const STAGE_W = 320;
const STAGE_H = 180;

const cachedStages: Partial<Record<EraId | 'menu', HTMLCanvasElement>> = {};

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawChedi(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  scale: number,
  bodyColor: string,
  highlightColor: string
) {
  const s = scale;
  // Base tiers
  px(ctx, cx - 18 * s, baseY - 8 * s, 36 * s, 8 * s, bodyColor);
  px(ctx, cx - 14 * s, baseY - 14 * s, 28 * s, 6 * s, highlightColor);
  px(ctx, cx - 11 * s, baseY - 22 * s, 22 * s, 8 * s, bodyColor);
  // Bell dome
  px(ctx, cx - 9 * s, baseY - 34 * s, 18 * s, 12 * s, bodyColor);
  px(ctx, cx - 7 * s, baseY - 38 * s, 14 * s, 4 * s, highlightColor);
  // Harmika & Spire
  px(ctx, cx - 4 * s, baseY - 43 * s, 8 * s, 5 * s, bodyColor);
  px(ctx, cx - 2 * s, baseY - 56 * s, 4 * s, 13 * s, highlightColor);
  px(ctx, cx - 1 * s, baseY - 64 * s, 2 * s, 8 * s, '#FDE68A');
}

function drawPrang(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  scale: number,
  darkColor: string,
  midColor: string,
  trimColor: string
) {
  const s = scale;
  px(ctx, cx - 16 * s, baseY - 10 * s, 32 * s, 10 * s, darkColor);
  px(ctx, cx - 13 * s, baseY - 22 * s, 26 * s, 12 * s, midColor);
  px(ctx, cx - 10 * s, baseY - 34 * s, 20 * s, 12 * s, darkColor);
  px(ctx, cx - 7 * s, baseY - 45 * s, 14 * s, 11 * s, midColor);
  px(ctx, cx - 5 * s, baseY - 54 * s, 10 * s, 9 * s, darkColor);
  px(ctx, cx - 3 * s, baseY - 62 * s, 6 * s, 8 * s, midColor);
  px(ctx, cx - 1 * s, baseY - 70 * s, 2 * s, 8 * s, trimColor);
  // Arch niche
  px(ctx, cx - 4 * s, baseY - 18 * s, 8 * s, 10 * s, '#0B060D');
  px(ctx, cx - 3 * s, baseY - 20 * s, 6 * s, 2 * s, trimColor);
}

function drawGrandPalaceRoof(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  width: number,
  wallColor: string,
  roofColor: string,
  goldColor: string
) {
  // White marble wall
  px(ctx, cx - width / 2, baseY - 26, width, 26, wallColor);
  px(ctx, cx - width / 2, baseY - 26, width, 2, goldColor);
  // Pillars
  for (let x = -width / 2 + 6; x < width / 2 - 4; x += 14) {
    px(ctx, cx + x, baseY - 24, 3, 24, '#D6D3D1');
    px(ctx, cx + x, baseY - 24, 3, 2, goldColor);
  }
  // Multi-tiered Thai roof
  px(ctx, cx - width / 2 - 4, baseY - 32, width + 8, 6, roofColor);
  px(ctx, cx - width / 2 - 4, baseY - 27, width + 8, 1, goldColor);
  px(ctx, cx - width / 2 + 6, baseY - 38, width - 12, 6, '#B91C1C');
  px(ctx, cx - width / 2 + 6, baseY - 33, width - 12, 1, goldColor);
  px(ctx, cx - width / 2 + 16, baseY - 44, width - 32, 6, roofColor);
  // Mondop spire
  px(ctx, cx - 6, baseY - 52, 12, 8, goldColor);
  px(ctx, cx - 3, baseY - 62, 6, 10, '#FACC15');
  px(ctx, cx - 1, baseY - 72, 2, 10, '#FEF08A');
}

function drawTiledStoneFloor(
  ctx: CanvasRenderingContext2D,
  topY: number,
  c1: string,
  c2: string,
  c3: string,
  lineColor: string
) {
  px(ctx, 0, topY, STAGE_W, STAGE_H - topY, c1);
  px(ctx, 0, topY, STAGE_W, 2, lineColor);
  px(ctx, 0, topY + 2, STAGE_W, 3, c2);

  // Perspective pixel flagstones
  for (let row = 0; row < 5; row++) {
    const ry = topY + 6 + row * 8;
    px(ctx, 0, ry, STAGE_W, 1, c3);
    const step = 20 + row * 6;
    const offset = (row % 2) * (step / 2);
    for (let x = -20; x < STAGE_W + 20; x += step) {
      px(ctx, x + offset, ry, 1, 8, c3);
    }
  }
}

export function getStageCanvas(era: EraId | 'menu'): HTMLCanvasElement {
  const existing = cachedStages[era];
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = STAGE_W;
  canvas.height = STAGE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  if (era === 'sukhothai') {
    // Sunset amber & deep purple sky
    const bands = ['#160C24', '#271338', '#441C42', '#6E283A', '#9A432C', '#C46F2D'];
    bands.forEach((col, i) => px(ctx, 0, i * 20, STAGE_W, 22, col));
    // Pixel sun disk
    px(ctx, 146, 54, 28, 28, '#F59E0B');
    px(ctx, 150, 50, 20, 36, '#F59E0B');
    px(ctx, 152, 56, 16, 20, '#FDE047');

    // Distant mountains
    for (let x = 0; x < STAGE_W; x += 2) {
      const mh = 18 + Math.round(Math.sin(x * 0.04) * 9 + Math.cos(x * 0.09) * 5);
      px(ctx, x, 122 - mh, 2, mh, '#22112B');
    }

    // Ancient Sukhothai lotus chedi & sandstone pillars
    drawChedi(ctx, 74, 122, 0.9, '#3A2324', '#5B372B');
    drawChedi(ctx, 248, 122, 1.05, '#331E20', '#543228');
    drawChedi(ctx, 160, 122, 0.72, '#2B181E', '#482A24');

    // Foreground ruined pillars + stone lanterns
    [24, 290].forEach((tx) => {
      px(ctx, tx, 82, 10, 44, '#4B3228');
      px(ctx, tx - 2, 80, 14, 4, '#6B4935');
      px(ctx, tx + 2, 74, 6, 6, '#EA580C');
      px(ctx, tx + 3, 75, 4, 4, '#FDE047');
    });

    drawTiledStoneFloor(ctx, 124, '#2A1D1B', '#3E2B25', '#1C1211', '#854D27');
  } else if (era === 'ayutthaya') {
    // Crimson twilight & fiery smoke sky
    const bands = ['#0D0614', '#1F0B24', '#3C0E26', '#5F1622', '#8B241E', '#B43E1D'];
    bands.forEach((col, i) => px(ctx, 0, i * 20, STAGE_W, 22, col));
    // Moon veiled by war smoke
    px(ctx, 232, 24, 18, 18, '#FDE68A');
    px(ctx, 234, 26, 14, 14, '#FEF9C3');

    // Silhouette battlements
    px(ctx, 0, 104, STAGE_W, 22, '#1A0B14');
    for (let x = 0; x < STAGE_W; x += 12) {
      px(ctx, x, 98, 6, 6, '#1A0B14');
    }

    // Grand Ayutthaya Brick Prangs
    drawPrang(ctx, 88, 122, 0.95, '#3F1818', '#5D241E', '#D97706');
    drawPrang(ctx, 160, 122, 1.15, '#331214', '#4F1E1A', '#F59E0B');
    drawPrang(ctx, 234, 122, 0.9, '#3F1818', '#5D241E', '#D97706');

    // War banners
    [40, 278].forEach((bx) => {
      px(ctx, bx, 64, 2, 60, '#78350F');
      px(ctx, bx + 2, 66, 12, 26, '#991B1B');
      px(ctx, bx + 5, 72, 6, 10, '#F59E0B');
    });

    drawTiledStoneFloor(ctx, 124, '#241414', '#3B1E1A', '#170B0B', '#991B1B');
  } else if (era === 'thonburi') {
    // Deep sapphire & crimson war dusk over Chao Phraya river
    const bands = ['#050816', '#0A122A', '#101F42', '#192E5A', '#293D6B', '#4A2642'];
    bands.forEach((col, i) => px(ctx, 0, i * 18, STAGE_W, 20, col));

    // Distant fortified walls across river
    px(ctx, 0, 96, STAGE_W, 12, '#0B1328');
    for (let x = 6; x < STAGE_W; x += 18) {
      px(ctx, x, 91, 8, 5, '#0B1328');
    }
    drawPrang(ctx, 160, 104, 0.65, '#131D3B', '#1E2C54', '#EAB308');

    // River reflection strip
    px(ctx, 0, 106, STAGE_W, 18, '#0F1C3A');
    for (let x = 4; x < STAGE_W; x += 16) {
      px(ctx, x, 110, 8, 1, '#3B82F6');
      px(ctx, x + 5, 116, 10, 1, '#EF4444');
    }

    // Thonburi river bastion parapet
    [18, 286].forEach((fx) => {
      px(ctx, fx, 70, 16, 54, '#1E293B');
      px(ctx, fx + 2, 74, 12, 46, '#334155');
      px(ctx, fx + 6, 56, 2, 16, '#94A3B8');
      px(ctx, fx + 8, 58, 10, 12, '#DC2626');
    });

    drawTiledStoneFloor(ctx, 124, '#141B2D', '#232F4A', '#0D121F', '#3B82F6');
  } else if (era === 'rattanakosin') {
    // Celestial royal midnight purple & gold aurora
    const bands = ['#090414', '#130926', '#1E0F3D', '#2D1759', '#3F1F6B', '#58287A'];
    bands.forEach((col, i) => px(ctx, 0, i * 20, STAGE_W, 22, col));

    // Pixel stars
    const stars = [
      [24, 18], [62, 34], [98, 14], [134, 28], [186, 16], [228, 30], [274, 14], [302, 38],
      [44, 52], [116, 48], [208, 46], [258, 54],
    ];
    stars.forEach(([sx, sy], i) => {
      px(ctx, sx, sy, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1, i % 2 === 0 ? '#FEF08A' : '#E9D5FF');
    });

    // Grand Palace Architecture
    drawGrandPalaceRoof(ctx, 160, 124, 152, '#E7E5E4', '#1D4ED8', '#FACC15');
    drawChedi(ctx, 48, 124, 0.85, '#B45309', '#FACC15');
    drawChedi(ctx, 272, 124, 0.85, '#B45309', '#FACC15');

    // Ceremonial gold lanterns
    [22, 294].forEach((lx) => {
      px(ctx, lx, 84, 3, 40, '#92400E');
      px(ctx, lx - 3, 80, 9, 8, '#FACC15');
      px(ctx, lx - 1, 82, 5, 4, '#FEF9C3');
    });

    drawTiledStoneFloor(ctx, 124, '#1B112B', '#2C1B44', '#120A1E', '#EAB308');
  } else {
    // Menu / Chronicle backdrop
    const bands = ['#07050E', '#120B21', '#1D1134', '#2A1745', '#3B1C48', '#52243A'];
    bands.forEach((col, i) => px(ctx, 0, i * 22, STAGE_W, 24, col));
    drawGrandPalaceRoof(ctx, 160, 132, 130, '#3B2B54', '#581C87', '#D97706');
    drawChedi(ctx, 56, 132, 0.8, '#2C1A3D', '#B45309');
    drawChedi(ctx, 264, 132, 0.8, '#2C1A3D', '#B45309');
    drawTiledStoneFloor(ctx, 132, '#140C20', '#231538', '#0D0816', '#D97706');
  }

  cachedStages[era] = canvas;
  return canvas;
}

export function drawAnimatedStageOverlay(
  ctx: CanvasRenderingContext2D,
  era: EraId | 'menu',
  timeSec: number,
  width: number,
  height: number
) {
  const stage = getStageCanvas(era);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(stage, 0, 0, width, height);

  // Subtle animated pixel torch/lantern glow + drifting embers
  const sx = width / STAGE_W;
  const sy = height / STAGE_H;
  const pulse = 0.25 + 0.12 * Math.sin(timeSec * 6);

  if (era === 'sukhothai' || era === 'ayutthaya') {
    const glowSpots = era === 'sukhothai' ? [27, 293] : [46, 282];
    glowSpots.forEach((gx) => {
      ctx.fillStyle = `rgba(251, 146, 60, ${pulse})`;
      ctx.fillRect(Math.round((gx - 12) * sx), Math.round(64 * sy), Math.round(24 * sx), Math.round(24 * sy));
    });
  }

  // Drifting pixel motes
  const moteColor =
    era === 'ayutthaya'
      ? 'rgba(249, 115, 22, 0.7)'
      : era === 'thonburi'
      ? 'rgba(96, 165, 250, 0.65)'
      : 'rgba(253, 224, 71, 0.65)';

  ctx.fillStyle = moteColor;
  for (let i = 0; i < 16; i++) {
    const pxX = ((i * 67 + timeSec * (14 + (i % 4) * 5)) % STAGE_W) * sx;
    const pxY = ((STAGE_H - ((i * 39 + timeSec * (10 + (i % 3) * 6)) % 140))) * sy;
    const size = i % 3 === 0 ? 4 : 3;
    ctx.fillRect(Math.round(pxX), Math.round(pxY), size, size);
  }
}
