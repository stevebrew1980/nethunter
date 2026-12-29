/**
 * Adaptive display scaling engine anchored to the 1080 x 2400 (9:20) Android standard.
 * Computes proportional root typography, layout mode, and safe scale variables
 * across phones, raw 1080x2400 portrait viewports, tablets, and desktop monitors.
 * Written with ES2018-safe primitives for older Android WebView compatibility.
 */

export const STANDARD_DISPLAY_WIDTH = 1080;
export const STANDARD_DISPLAY_HEIGHT = 2400;
export const STANDARD_ASPECT_RATIO = STANDARD_DISPLAY_WIDTH / STANDARD_DISPLAY_HEIGHT; // 0.45 (9:20)

export type DisplayProfile =
  | 'standard-1080x2400'
  | 'phone-portrait'
  | 'tablet-portrait'
  | 'compact-landscape'
  | 'desktop-split';

export type DisplayLayoutMode = 'phone-tabs' | 'portrait-stack' | 'landscape-split';

export interface DisplayMetrics {
  viewportWidth: number;
  viewportHeight: number;
  devicePixelRatio: number;
  aspectRatio: number;
  isPortrait: boolean;
  /** True when the screen matches or closely resembles a 1080x2400 (9:20) display (logical or physical) */
  isStandardRatio: boolean;
  profile: DisplayProfile;
  layoutMode: DisplayLayoutMode;
  /** Relative scale factor vs the 1080x2400 baseline (1.0 on 360x800 @3x / standard reference) */
  scaleFactor: number;
  /** Computed CSS root font size in px (clamped for crisp legibility on all devices) */
  rootFontPx: number;
  /** Ratio fitting 1080x2400 into the current viewport */
  fitRatioToStandard: number;
}

function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function computeDisplayMetrics(
  rawWidth: number,
  rawHeight: number,
  rawDpr = 1
): DisplayMetrics {
  const viewportWidth = Math.max(240, Math.round(rawWidth || STANDARD_DISPLAY_WIDTH));
  const viewportHeight = Math.max(320, Math.round(rawHeight || STANDARD_DISPLAY_HEIGHT));
  const devicePixelRatio = clamp(rawDpr || 1, 1, 4);
  const aspectRatio = viewportWidth / viewportHeight;
  const isPortrait = viewportHeight >= viewportWidth;
  const isStandardRatio = isPortrait && Math.abs(aspectRatio - STANDARD_ASPECT_RATIO) <= 0.08;

  const fitRatioToStandard = Math.min(
    viewportWidth / STANDARD_DISPLAY_WIDTH,
    viewportHeight / STANDARD_DISPLAY_HEIGHT
  );

  let profile: DisplayProfile;
  let layoutMode: DisplayLayoutMode;
  let scaleFactor: number;
  let rootFontPx: number;

  if (isPortrait && viewportWidth >= 640 && viewportWidth <= 1280 && viewportHeight >= 1100 && aspectRatio <= 0.62) {
    // Raw 1080x2400 (or tall FHD+/QHD+ portrait) viewport
    profile = 'standard-1080x2400';
    layoutMode = 'portrait-stack';
    const rawFit = clamp(fitRatioToStandard, 0.72, 1.35);
    scaleFactor = roundTo(clamp(rawFit * 1.125, 0.96, 1.3), 3);
    rootFontPx = roundTo(clamp(16 * scaleFactor, 15.5, 20), 2);
  } else if (isPortrait && viewportWidth < 640) {
    // Mobile portrait phone (e.g. 360x800 @3x == 1080x2400 physical, 393x873, 412x915, 320x568)
    profile = 'phone-portrait';
    layoutMode = 'phone-tabs';
    // 360px CSS width corresponds to 1080px @ 3x DPR (1.0x reference)
    const cssScale = viewportWidth / 360;
    scaleFactor = roundTo(clamp(cssScale, 0.875, 1.08), 3);
    rootFontPx = roundTo(clamp(16 * scaleFactor, 13.75, 16.75), 2);
  } else if (isPortrait) {
    // Tablet portrait (e.g. 768x1024, 820x1180)
    profile = 'tablet-portrait';
    layoutMode = 'portrait-stack';
    scaleFactor = roundTo(clamp(viewportWidth / 820, 0.94, 1.12), 3);
    rootFontPx = roundTo(clamp(16 * scaleFactor, 15, 17.5), 2);
  } else if (viewportWidth < 1024) {
    // Rotated compact phone landscape (e.g. 800x360, 915x412)
    profile = 'compact-landscape';
    layoutMode = viewportHeight >= 520 && viewportWidth >= 720 ? 'landscape-split' : 'phone-tabs';
    scaleFactor = roundTo(clamp(viewportHeight / 420, 0.82, 0.96), 3);
    rootFontPx = roundTo(clamp(15 * scaleFactor, 13, 15.25), 2);
  } else {
    // Desktop / wide landscape split (e.g. 1280x720, 1440x900, 1920x1080, 2560x1440)
    profile = 'desktop-split';
    layoutMode = 'landscape-split';
    const widthNorm = clamp(0.95 + (viewportWidth - 1280) / 5600, 0.92, 1.12);
    const heightGuard = clamp(viewportHeight / 780, 0.92, 1.1);
    scaleFactor = roundTo(clamp(Math.min(widthNorm, heightGuard), 0.92, 1.12), 3);
    rootFontPx = roundTo(clamp(16 * scaleFactor, 14.75, 17.75), 2);
  }

  return {
    viewportWidth,
    viewportHeight,
    devicePixelRatio,
    aspectRatio: roundTo(aspectRatio, 4),
    isPortrait,
    isStandardRatio,
    profile,
    layoutMode,
    scaleFactor,
    rootFontPx,
    fitRatioToStandard: roundTo(fitRatioToStandard, 4),
  };
}

/**
 * Applies computed display scaling tokens directly onto `document.documentElement`
 * so Tailwind rem-based typography, spacing, and layout rules adapt automatically.
 */
export function applyDisplayScaling(): DisplayMetrics {
  const win = typeof window !== 'undefined' ? window : null;
  const width =
    win && win.visualViewport && win.visualViewport.width
      ? win.visualViewport.width
      : win
      ? win.innerWidth
      : STANDARD_DISPLAY_WIDTH;
  const height =
    win && win.visualViewport && win.visualViewport.height
      ? win.visualViewport.height
      : win
      ? win.innerHeight
      : STANDARD_DISPLAY_HEIGHT;
  const dpr = win && win.devicePixelRatio ? win.devicePixelRatio : 1;

  const metrics = computeDisplayMetrics(width, height, dpr);

  if (typeof document !== 'undefined' && document.documentElement) {
    const root = document.documentElement;
    root.style.fontSize = `${metrics.rootFontPx}px`;
    root.style.setProperty('--app-scale', String(metrics.scaleFactor));
    root.style.setProperty('--app-vw', `${metrics.viewportWidth}px`);
    root.style.setProperty('--app-vh', `${metrics.viewportHeight}px`);
    root.style.setProperty('--app-fit-std', String(metrics.fitRatioToStandard));
    root.setAttribute('data-display-profile', metrics.profile);
    root.setAttribute('data-layout-mode', metrics.layoutMode);
    root.setAttribute('data-std-ratio', metrics.isStandardRatio ? 'true' : 'false');
  }

  return metrics;
}

/**
 * Installs listeners for resize, orientation changes, and Android visualViewport updates.
 * Returns a cleanup callback suitable for React `useEffect`.
 */
export function initDisplayScaling(): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  let rafId = 0;
  const scheduleUpdate = () => {
    if (rafId) return;
    if (typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        applyDisplayScaling();
      });
    } else {
      applyDisplayScaling();
    }
  };

  applyDisplayScaling();
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  window.addEventListener('orientationchange', scheduleUpdate, { passive: true });
  const vv = window.visualViewport;
  if (vv && typeof vv.addEventListener === 'function') {
    vv.addEventListener('resize', scheduleUpdate);
  }

  return () => {
    if (rafId && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(rafId);
    }
    window.removeEventListener('resize', scheduleUpdate);
    window.removeEventListener('orientationchange', scheduleUpdate);
    if (vv && typeof vv.removeEventListener === 'function') {
      vv.removeEventListener('resize', scheduleUpdate);
    }
  };
}
