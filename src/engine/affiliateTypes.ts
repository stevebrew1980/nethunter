import { isValidImageSource } from './affiliateImages.ts';

export type AffiliateCategory = 'Hardware' | 'Books' | 'Courses' | 'Software' | 'Accessories';
export type SplashAccent = 'emerald' | 'amber' | 'cyan';

export interface SplashConfig {
  enabled: boolean;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  disclosureText: string;
  themeAccent: SplashAccent;
  updatedAt?: string | null;
  updatedBy?: string | null;
}

export interface AffiliateProduct {
  id: string;
  title: string;
  description: string;
  category: AffiliateCategory;
  affiliateUrl: string;
  imageUrl: string;
  priceLabel: string;
  badge: string;
  sortOrder: number;
  active: boolean;
  featured: boolean;
  createdAtMs?: number;
  updatedAt?: string | null;
  updatedBy?: string | null;
}

export type MembershipPlanId = 'monthly' | 'yearly' | 'lifetime';
export type MembershipStatus = 'active' | 'pending_payment' | 'expired' | 'cancelled';

export interface MembershipPlanDef {
  id: MembershipPlanId;
  label: string;
  priceGbp: number;
  billingLabel: string;
  durationDays: number | null; // null = lifetime
  badge?: string;
  savingsNote?: string;
  features: string[];
}

export const MEMBERSHIP_PLANS: readonly MembershipPlanDef[] = [
  {
    id: 'monthly',
    label: '1 Month Access',
    priceGbp: 1,
    billingLabel: '£1 / month',
    durationDays: 30,
    features: [
      'Removes all affiliate splash screens',
      'Includes all app updates during membership',
      'Syncs across signed-in devices',
    ],
  },
  {
    id: 'yearly',
    label: '1 Year Access',
    priceGbp: 8,
    billingLabel: '£8 / year',
    durationDays: 365,
    badge: 'Best Value',
    savingsNote: 'Save £4 vs monthly',
    features: [
      'Removes all affiliate splash screens',
      'Includes all app updates during membership',
      'Syncs across signed-in devices',
    ],
  },
  {
    id: 'lifetime',
    label: 'Lifetime Access',
    priceGbp: 15,
    billingLabel: '£15 one-time',
    durationDays: null,
    badge: 'Founder',
    savingsNote: 'Pay once — ad-free & offline forever',
    features: [
      'Permanent ad-free experience',
      'Offline Use (installable app & full cached labs)',
      'Includes all future app updates',
      'Priority support for new lab packs',
    ],
  },
];

export interface MembershipRecord {
  userId: string;
  email: string;
  plan: MembershipPlanId;
  priceGbp: number;
  status: MembershipStatus;
  includesUpdates: boolean;
  expiresAtMs: number | null; // null = lifetime
  authMethod: 'google' | 'password';
  twoFactorEnabled: boolean;
  updatedAt?: string | null;
}

export interface AffiliateStatRecord {
  productId: string;
  title: string;
  impressions: number;
  clicks: number;
  lastShownAtMs: number | null;
  lastClickedAtMs: number | null;
}

export function getPlanById(planId: MembershipPlanId): MembershipPlanDef {
  return MEMBERSHIP_PLANS.find((p) => p.id === planId) ?? MEMBERSHIP_PLANS[0];
}

export function getPlanExpiryMs(planId: MembershipPlanId, startMs = Date.now()): number | null {
  const plan = getPlanById(planId);
  if (plan.durationDays === null) return null;
  return startMs + plan.durationDays * 24 * 60 * 60 * 1000;
}

export function isMembershipActive(
  record: MembershipRecord | null | undefined,
  nowMs = Date.now()
): boolean {
  if (!record || record.status !== 'active') return false;
  if (record.plan === 'lifetime' || record.expiresAtMs === null) return true;
  return record.expiresAtMs > nowMs;
}

export function formatGbp(amount: number): string {
  return `£${amount.toFixed(amount % 1 === 0 ? 0 : 2)}`;
}

/**
 * Verified administrator accounts authorized to manage app settings and affiliate links.
 * Includes both @gmail.com and @googlemail.com aliases for the same Google account.
 */
export const ADMIN_EMAILS: readonly string[] = [
  'brew.stephen@gmail.com',
  'brew.stephen@googlemail.com',
];

export const AFFILIATE_CATEGORIES: readonly AffiliateCategory[] = [
  'Hardware',
  'Books',
  'Courses',
  'Software',
  'Accessories',
];

export const SPLASH_ACCENTS: readonly { id: SplashAccent; label: string; hex: string }[] = [
  { id: 'emerald', label: 'Emerald', hex: '#34f5a8' },
  { id: 'amber', label: 'Amber', hex: '#f2b84b' },
  { id: 'cyan', label: 'Cyan', hex: '#4cd8ff' },
];

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const HTTPS_URL_PATTERN = /^https:\/\/[^\s]+$/;
export const OPTIONAL_HTTPS_URL_PATTERN = /^(|https:\/\/[^\s]+)$/;

export const SPLASH_LIMITS = {
  headlineMin: 2,
  headlineMax: 80,
  subheadlineMax: 200,
  ctaLabelMin: 2,
  ctaLabelMax: 40,
  disclosureMax: 240,
} as const;

export const PRODUCT_LIMITS = {
  idMin: 1,
  idMax: 64,
  titleMin: 2,
  titleMax: 80,
  descriptionMax: 220,
  urlMax: 500,
  priceMax: 32,
  badgeMax: 24,
  sortOrderMin: 0,
  sortOrderMax: 999,
} as const;

export const DEFAULT_SPLASH_CONFIG: SplashConfig = {
  enabled: true,
  headline: 'Recommended Hacking Gear & Labs',
  subheadline: 'Curated tools, adapters, and learning resources for your ethical hacking setup.',
  ctaLabel: 'Continue to Results',
  disclosureText: 'Contains affiliate links. Purchases may support RootShell at no extra cost to you.',
  themeAccent: 'emerald',
};

export interface AdminUserLike {
  email?: string | null;
  emailVerified?: boolean | null;
}

export function isUserAdmin(user: AdminUserLike | null | undefined): boolean {
  if (!user || !user.email || user.emailVerified !== true) return false;
  const normalized = user.email.trim().toLowerCase();
  return ADMIN_EMAILS.includes(normalized);
}

export function isValidHttpsUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > PRODUCT_LIMITS.urlMax) return false;
  if (!HTTPS_URL_PATTERN.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

export function isValidProductId(id: string): boolean {
  return (
    id.length >= PRODUCT_LIMITS.idMin &&
    id.length <= PRODUCT_LIMITS.idMax &&
    ID_PATTERN.test(id)
  );
}

export function createProductId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const stamp = Date.now().toString(36).slice(-5);
  const base = slug || 'gear';
  return `${base}-${stamp}`.slice(0, PRODUCT_LIMITS.idMax);
}

export function sanitizeSplashConfig(input: Partial<SplashConfig>): SplashConfig {
  const headlineRaw = String(input.headline ?? DEFAULT_SPLASH_CONFIG.headline)
    .trim()
    .slice(0, SPLASH_LIMITS.headlineMax);
  const ctaRaw = String(input.ctaLabel ?? DEFAULT_SPLASH_CONFIG.ctaLabel)
    .trim()
    .slice(0, SPLASH_LIMITS.ctaLabelMax);
  const accent: SplashAccent =
    input.themeAccent === 'amber' || input.themeAccent === 'cyan' || input.themeAccent === 'emerald'
      ? input.themeAccent
      : 'emerald';

  return {
    enabled: Boolean(input.enabled),
    headline: headlineRaw.length >= SPLASH_LIMITS.headlineMin ? headlineRaw : DEFAULT_SPLASH_CONFIG.headline,
    subheadline: String(input.subheadline ?? '').trim().slice(0, SPLASH_LIMITS.subheadlineMax),
    ctaLabel: ctaRaw.length >= SPLASH_LIMITS.ctaLabelMin ? ctaRaw : DEFAULT_SPLASH_CONFIG.ctaLabel,
    disclosureText: String(input.disclosureText ?? '').trim().slice(0, SPLASH_LIMITS.disclosureMax),
    themeAccent: accent,
  };
}

export interface ProductValidationResult {
  valid: boolean;
  error?: string;
  product?: Omit<AffiliateProduct, 'updatedAt' | 'updatedBy'>;
}

export function validateAndSanitizeProduct(
  input: Partial<AffiliateProduct>
): ProductValidationResult {
  const title = String(input.title ?? '').trim().slice(0, PRODUCT_LIMITS.titleMax);
  if (title.length < PRODUCT_LIMITS.titleMin) {
    return { valid: false, error: 'Product title must be at least 2 characters.' };
  }

  const affiliateUrl = String(input.affiliateUrl ?? '').trim();
  if (!isValidHttpsUrl(affiliateUrl)) {
    return { valid: false, error: 'Affiliate link must be a valid https:// URL.' };
  }

  const imageUrlRaw = String(input.imageUrl ?? '').trim();
  if (imageUrlRaw.length > 0 && !isValidImageSource(imageUrlRaw)) {
    return {
      valid: false,
      error: 'Image must be empty, a valid https:// URL, or a local /affiliate-images/ file.',
    };
  }

  const rawId = String(input.id ?? '').trim();
  const id = rawId && isValidProductId(rawId) ? rawId : createProductId(title);

  const category: AffiliateCategory = AFFILIATE_CATEGORIES.includes(input.category as AffiliateCategory)
    ? (input.category as AffiliateCategory)
    : 'Hardware';

  const sortNum = Number(input.sortOrder ?? 0);
  const sortOrder = Number.isFinite(sortNum)
    ? Math.max(PRODUCT_LIMITS.sortOrderMin, Math.min(PRODUCT_LIMITS.sortOrderMax, Math.round(sortNum)))
    : 0;

  const createdRaw = Number(input.createdAtMs ?? Date.now());
  const createdAtMs = Number.isFinite(createdRaw) && createdRaw > 0 ? Math.round(createdRaw) : Date.now();

  return {
    valid: true,
    product: {
      id,
      title,
      description: String(input.description ?? '').trim().slice(0, PRODUCT_LIMITS.descriptionMax),
      category,
      affiliateUrl,
      imageUrl: imageUrlRaw,
      priceLabel: String(input.priceLabel ?? '').trim().slice(0, PRODUCT_LIMITS.priceMax),
      badge: String(input.badge ?? '').trim().slice(0, PRODUCT_LIMITS.badgeMax),
      sortOrder,
      active: input.active !== false,
      featured: Boolean(input.featured),
      createdAtMs,
    },
  };
}

export function getVisibleProducts(products: AffiliateProduct[]): AffiliateProduct[] {
  return [...products]
    .filter((p) => p.active && isValidHttpsUrl(p.affiliateUrl))
    .sort((a, b) => {
      const aTime = a.createdAtMs ?? 0;
      const bTime = b.createdAtMs ?? 0;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      if (bTime !== aTime) return bTime - aTime;
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.title.localeCompare(b.title);
    });
}
