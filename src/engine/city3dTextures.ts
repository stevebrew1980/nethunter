import * as THREE from 'three';

export interface FacadeTextureSet {
  office: THREE.CanvasTexture;
  hotel: THREE.CanvasTexture;
  cafe: THREE.CanvasTexture;
  retail: THREE.CanvasTexture;
  library: THREE.CanvasTexture;
  civic: THREE.CanvasTexture;
  road: THREE.CanvasTexture;
  plazaBump: THREE.CanvasTexture;
  waterRipple: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
}

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function configureTexture(
  tex: THREE.CanvasTexture,
  anisotropy: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function makeWindowFacade(
  opts: {
    baseHex: string;
    mullionHex: string;
    glassDark: string;
    litColors: string[];
    cols: number;
    rows: number;
    litChance: number;
    seed: number;
    storefrontWarm?: boolean;
  },
  anisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(opts.seed);

  ctx.fillStyle = opts.baseHex;
  ctx.fillRect(0, 0, size, size);

  const cellW = size / opts.cols;
  const cellH = size / opts.rows;
  const padX = Math.max(2, cellW * 0.16);
  const padY = Math.max(2, cellH * 0.22);

  for (let r = 0; r < opts.rows; r += 1) {
    // Horizontal floor slab line
    ctx.fillStyle = opts.mullionHex;
    ctx.fillRect(0, r * cellH, size, Math.max(2, cellH * 0.1));

    for (let c = 0; c < opts.cols; c += 1) {
      const x = c * cellW + padX;
      const y = r * cellH + padY;
      const w = cellW - padX * 2;
      const h = cellH - padY * 1.5;

      const isGround = opts.storefrontWarm && r === opts.rows - 1;
      const isLit = isGround ? rand() < 0.85 : rand() < opts.litChance;

      if (isLit) {
        const pick = opts.litColors[Math.floor(rand() * opts.litColors.length)];
        ctx.fillStyle = pick;
      } else {
        ctx.fillStyle = opts.glassDark;
      }
      ctx.fillRect(x, y, w, h);

      // Subtle window sheen highlight
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(x, y, w * 0.35, h);
    }
  }

  return configureTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 1, 1);
}

function makeRoadTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(9911);

  ctx.fillStyle = '#1b242c';
  ctx.fillRect(0, 0, w, h);

  // Subtle asphalt grain
  for (let i = 0; i < 1600; i += 1) {
    const shade = 24 + Math.floor(rand() * 20);
    ctx.fillStyle = `rgb(${shade},${shade + 6},${shade + 12})`;
    ctx.fillRect(rand() * w, rand() * h, 2, 2);
  }

  return configureTexture(new THREE.CanvasTexture(canvas), anisotropy, true, 8, 8);
}

function makePlazaBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#909090';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#505050';
  ctx.lineWidth = 2;
  const step = 32;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  return configureTexture(new THREE.CanvasTexture(canvas), anisotropy, false, 6, 6);
}

function makeWaterRippleTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(4409);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 8) {
    for (let i = 0; i < 5; i += 1) {
      const x = rand() * size;
      const len = 24 + rand() * 52;
      const g = Math.floor(110 + rand() * 55);
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      ctx.fillRect(x, y, len, 2 + rand() * 2);
    }
  }

  return configureTexture(new THREE.CanvasTexture(canvas), anisotropy, false, 14, 14);
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(2, 6, 10, 0.58)');
  grad.addColorStop(0.55, 'rgba(2, 6, 10, 0.24)');
  grad.addColorStop(1, 'rgba(2, 6, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCityTextureSet(maxAnisotropy: number): FacadeTextureSet {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));
  return {
    office: makeWindowFacade(
      {
        baseHex: '#20313d',
        mullionHex: '#121d24',
        glassDark: '#162936',
        litColors: ['#4cd8ff', '#a7e8f5', '#f2dfa4', '#316a82', '#64c6de'],
        cols: 8,
        rows: 10,
        litChance: 0.42,
        seed: 101,
      },
      aniso
    ),
    hotel: makeWindowFacade(
      {
        baseHex: '#332f42',
        mullionHex: '#1e1b29',
        glassDark: '#1e1f2c',
        litColors: ['#ffdca8', '#f2b84b', '#b89cff', '#f0e2c9'],
        cols: 7,
        rows: 9,
        litChance: 0.48,
        seed: 202,
      },
      aniso
    ),
    cafe: makeWindowFacade(
      {
        baseHex: '#463529',
        mullionHex: '#291e17',
        glassDark: '#261e1a',
        litColors: ['#ffcf86', '#f2b84b', '#ffe6b8'],
        cols: 5,
        rows: 3,
        litChance: 0.62,
        seed: 303,
        storefrontWarm: true,
      },
      aniso
    ),
    retail: makeWindowFacade(
      {
        baseHex: '#2b3a36',
        mullionHex: '#192421',
        glassDark: '#182422',
        litColors: ['#d7ffea', '#7be8be', '#ffe9b8', '#4cd8ff'],
        cols: 6,
        rows: 2,
        litChance: 0.72,
        seed: 404,
        storefrontWarm: true,
      },
      aniso
    ),
    library: makeWindowFacade(
      {
        baseHex: '#323f4d',
        mullionHex: '#1d2630',
        glassDark: '#1b2633',
        litColors: ['#ffdfad', '#a8c8f5', '#e8eef5'],
        cols: 6,
        rows: 4,
        litChance: 0.56,
        seed: 505,
      },
      aniso
    ),
    civic: makeWindowFacade(
      {
        baseHex: '#2c4245',
        mullionHex: '#1a292b',
        glassDark: '#172a2e',
        litColors: ['#95f5dc', '#7ae0ff', '#eef9ff'],
        cols: 7,
        rows: 5,
        litChance: 0.52,
        seed: 606,
        storefrontWarm: true,
      },
      aniso
    ),
    road: makeRoadTexture(aniso),
    plazaBump: makePlazaBumpTexture(aniso),
    waterRipple: makeWaterRippleTexture(aniso),
    contactShadow: makeContactShadowTexture(),
  };
}

/**
 * Generates a crisp floating label sprite for district names (zero external fonts required).
 */
export function createLabelSprite(
  title: string,
  subtitle: string,
  accentColor: string,
  scaleX = 16,
  scaleY = 4.2
): THREE.Sprite {
  const w = 512;
  const h = 136;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Soft dark rounded badge
  ctx.fillStyle = 'rgba(7, 14, 20, 0.88)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  roundRect(ctx, 10, 10, w - 20, h - 20, 20);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#edf7f3';
  ctx.font = '700 44px system-ui, -apple-system, sans-serif';
  ctx.fillText(title, w / 2, 54);

  ctx.fillStyle = accentColor;
  ctx.font = '600 24px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(subtitle, w / 2, 98);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scaleX, scaleY, 1);
  sprite.renderOrder = 10;
  return sprite;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function disposeTextureSet(set: FacadeTextureSet) {
  Object.values(set).forEach((tex) => tex.dispose());
}
