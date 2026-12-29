import { AffiliateProduct, AffiliateStatRecord, isValidHttpsUrl } from './affiliateTypes';

const ROTATION_STORAGE_KEY = 'rootshell_affiliate_rotation_v1';

export interface RotationState {
  /** Tracks last timestamp (ms) each affiliate product ID was shown to this player */
  lastShownMap: Record<string, number>;
  /** Total rotation cycles completed */
  totalShown: number;
  /** ID of the most recently displayed product to avoid immediate back-to-back repeats */
  lastProductId: string | null;
}

export type AffiliateStatsMap = Record<string, Pick<AffiliateStatRecord, 'impressions' | 'clicks'>>;

export interface ProductDisplayWeight {
  productId: string;
  impressions: number;
  clicks: number;
  rawCtrPct: number;
  smoothedCtrPct: number;
  weight: number;
}

/**
 * Bayesian/Laplace prior prevents brand-new products from starving at 0%
 * while ensuring products with stronger click-through rates earn higher display frequency.
 */
const PRIOR_CLICKS = 1;
const PRIOR_IMPRESSIONS = 10;
const BASE_FLOOR_WEIGHT = 0.35;
const CTR_WEIGHT_SCALE = 10;
const MIN_WEIGHT = 0.25;

export function createEmptyRotationState(): RotationState {
  return {
    lastShownMap: {},
    totalShown: 0,
    lastProductId: null,
  };
}

export function loadRotationState(): RotationState {
  try {
    const raw = localStorage.getItem(ROTATION_STORAGE_KEY);
    if (!raw) return createEmptyRotationState();
    const parsed = JSON.parse(raw) as Partial<RotationState>;
    return {
      lastShownMap:
        parsed.lastShownMap && typeof parsed.lastShownMap === 'object'
          ? parsed.lastShownMap
          : {},
      totalShown: typeof parsed.totalShown === 'number' ? parsed.totalShown : 0,
      lastProductId: typeof parsed.lastProductId === 'string' ? parsed.lastProductId : null,
    };
  } catch {
    return createEmptyRotationState();
  }
}

export function saveRotationState(state: RotationState): void {
  try {
    localStorage.setItem(ROTATION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors on restricted WebViews
  }
}

export function computeCtrPct(clicks: number, impressions: number): number {
  if (!Number.isFinite(clicks) || !Number.isFinite(impressions) || impressions <= 0) return 0;
  return Math.round((clicks / impressions) * 1000) / 10;
}

export function computeProductDisplayWeight(
  productId: string,
  stat?: Pick<AffiliateStatRecord, 'impressions' | 'clicks'> | null
): ProductDisplayWeight {
  const impressions = Math.max(0, Number.isFinite(stat?.impressions) ? Number(stat?.impressions) : 0);
  const clicks = Math.max(
    0,
    Math.min(impressions > 0 ? impressions : Number.MAX_SAFE_INTEGER, Number.isFinite(stat?.clicks) ? Number(stat?.clicks) : 0)
  );
  const smoothedCtr = (clicks + PRIOR_CLICKS) / (impressions + PRIOR_IMPRESSIONS);
  const weight = Math.max(MIN_WEIGHT, BASE_FLOOR_WEIGHT + smoothedCtr * CTR_WEIGHT_SCALE);
  return {
    productId,
    impressions,
    clicks,
    rawCtrPct: computeCtrPct(clicks, impressions),
    smoothedCtrPct: Math.round(smoothedCtr * 1000) / 10,
    weight: Math.round(weight * 1000) / 1000,
  };
}

/**
 * Returns each active product's expected display probability share (0–100%).
 */
export function computeDisplayShareMap(
  products: AffiliateProduct[],
  statsMap?: AffiliateStatsMap | null
): Record<string, number> {
  const active = products.filter((p) => p.active && isValidHttpsUrl(p.affiliateUrl));
  if (active.length === 0) return {};

  const weights = active.map((p) => computeProductDisplayWeight(p.id, statsMap?.[p.id]));
  const totalWeight = weights.reduce((sum, w) => sum + w.weight, 0);
  if (totalWeight <= 0) return {};

  const out: Record<string, number> = {};
  for (const w of weights) {
    out[w.productId] = Math.round((w.weight / totalWeight) * 1000) / 10;
  }
  return out;
}

/**
 * Selects exactly one active affiliate product at random, weighted by learned
 * click-through rate (more clicks per view => displayed more frequently),
 * while avoiding immediate back-to-back repeats when 2+ active products exist.
 */
export function selectNextAffiliateProduct(
  products: AffiliateProduct[],
  state: RotationState,
  statsMap?: AffiliateStatsMap | null,
  rng: () => number = Math.random
): AffiliateProduct | null {
  const active = products.filter((p) => p.active && isValidHttpsUrl(p.affiliateUrl));
  if (active.length === 0) return null;
  if (active.length === 1) return active[0];

  const candidates = active.filter((p) => p.id !== state.lastProductId);
  const pool = candidates.length > 0 ? candidates : active;

  const weighted = pool.map((product) => ({
    product,
    weight: computeProductDisplayWeight(product.id, statsMap?.[product.id]).weight,
  }));
  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight <= 0) {
    return pool[Math.floor(Math.max(0, Math.min(0.999999, rng())) * pool.length)];
  }

  let threshold = Math.max(0, Math.min(0.999999, rng())) * totalWeight;
  for (const item of weighted) {
    threshold -= item.weight;
    if (threshold < 0) return item.product;
  }
  return weighted[weighted.length - 1].product;
}

export function markAffiliateProductShown(
  state: RotationState,
  productId: string,
  nowMs = Date.now()
): RotationState {
  const prevMax = Object.values(state.lastShownMap).reduce((m, v) => (v > m ? v : m), 0);
  const monotonicStamp = nowMs > prevMax ? nowMs : prevMax + 1;
  return {
    lastShownMap: {
      ...state.lastShownMap,
      [productId]: monotonicStamp,
    },
    totalShown: state.totalShown + 1,
    lastProductId: productId,
  };
}
