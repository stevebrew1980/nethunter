import type { MembershipPlanId, MembershipStatus } from './affiliateTypes.ts';

export interface StripePlanSpec {
  id: MembershipPlanId;
  productName: string;
  description: string;
  mode: 'subscription' | 'payment';
  unitAmountPence: number;
  currency: 'gbp';
  interval: 'month' | 'year' | null;
  priceEnvKey: string;
}

export const STRIPE_PLAN_SPECS: Record<MembershipPlanId, StripePlanSpec> = {
  monthly: {
    id: 'monthly',
    productName: 'RootShell: NetHunter (Beta) — 1 Month Access',
    description: 'Removes affiliate splash screens and includes app updates for 1 month.',
    mode: 'subscription',
    unitAmountPence: 100,
    currency: 'gbp',
    interval: 'month',
    priceEnvKey: 'STRIPE_PRICE_MONTHLY',
  },
  yearly: {
    id: 'yearly',
    productName: 'RootShell: NetHunter (Beta) — 1 Year Access',
    description: 'Removes affiliate splash screens and includes app updates for 1 year.',
    mode: 'subscription',
    unitAmountPence: 800,
    currency: 'gbp',
    interval: 'year',
    priceEnvKey: 'STRIPE_PRICE_YEARLY',
  },
  lifetime: {
    id: 'lifetime',
    productName: 'RootShell: NetHunter (Beta) — Lifetime Access',
    description: 'Permanent ad-free access including all future app updates.',
    mode: 'payment',
    unitAmountPence: 1500,
    currency: 'gbp',
    interval: null,
    priceEnvKey: 'STRIPE_PRICE_LIFETIME',
  },
};

export function isValidMembershipPlanId(value: unknown): value is MembershipPlanId {
  return value === 'monthly' || value === 'yearly' || value === 'lifetime';
}

export function mapStripeSubscriptionStatus(stripeStatus: string): MembershipStatus {
  switch (stripeStatus) {
    case 'active':
    case 'trialing':
      return 'active';
    case 'past_due':
    case 'unpaid':
    case 'incomplete':
    case 'paused':
      return 'pending_payment';
    case 'canceled':
      return 'cancelled';
    case 'incomplete_expired':
      return 'expired';
    default:
      return 'pending_payment';
  }
}

export function resolvePlanFromStripeMetadata(
  planIdMeta: string | null | undefined,
  unitAmountPence?: number | null,
  interval?: string | null
): MembershipPlanId {
  if (isValidMembershipPlanId(planIdMeta)) {
    return planIdMeta;
  }
  if (interval === 'year') return 'yearly';
  if (interval === 'month') return 'monthly';
  if (typeof unitAmountPence === 'number') {
    if (unitAmountPence >= 1500) return 'lifetime';
    if (unitAmountPence >= 800) return 'yearly';
    return 'monthly';
  }
  return 'monthly';
}

export function computeSubscriptionExpiryMs(
  planId: MembershipPlanId,
  periodEndUnixSec: number | null | undefined,
  fallbackStartMs = Date.now()
): number | null {
  if (planId === 'lifetime') return null;
  if (typeof periodEndUnixSec === 'number' && Number.isFinite(periodEndUnixSec) && periodEndUnixSec > 0) {
    return Math.round(periodEndUnixSec * 1000);
  }
  const days = planId === 'yearly' ? 365 : 30;
  return fallbackStartMs + days * 24 * 60 * 60 * 1000;
}

function isAllowedOrigin(origin: URL): boolean {
  if (origin.protocol === 'https:') {
    return Boolean(origin.hostname);
  }
  if (origin.protocol === 'http:') {
    return (
      origin.hostname === 'localhost' ||
      origin.hostname === '127.0.0.1' ||
      origin.hostname === '0.0.0.0'
    );
  }
  return false;
}

/**
 * Builds a safe same-origin return URL for Stripe Checkout / Customer Portal redirects.
 * Rejects arbitrary external origins to prevent open-redirect vulnerabilities.
 */
export function buildSafeReturnUrl(options: {
  appUrlEnv?: string;
  originHeader?: string;
  hostHeader?: string;
  forwardedProto?: string;
  queryParams: Record<string, string>;
}): string {
  const { appUrlEnv, originHeader, hostHeader, forwardedProto, queryParams } = options;

  let baseOrigin: string | null = null;

  // 1. Prefer explicitly configured APP_URL if valid
  if (appUrlEnv && appUrlEnv.trim()) {
    try {
      const parsed = new URL(appUrlEnv.trim());
      if (isAllowedOrigin(parsed)) {
        baseOrigin = parsed.origin;
      }
    } catch {
      // Ignore malformed APP_URL
    }
  }

  // 2. Allow Origin header only when it matches the server's Host header
  const cleanHost = (hostHeader ?? '').split(',')[0].trim().toLowerCase();
  if (!baseOrigin && originHeader && originHeader.trim() && cleanHost) {
    try {
      const parsed = new URL(originHeader.trim());
      if (isAllowedOrigin(parsed) && parsed.host.toLowerCase() === cleanHost) {
        baseOrigin = parsed.origin;
      }
    } catch {
      // Ignore malformed Origin
    }
  }

  // 3. Fall back to reconstructed host origin
  if (!baseOrigin && cleanHost) {
    const protoRaw = (forwardedProto ?? '').split(',')[0].trim().toLowerCase();
    const isLocal =
      cleanHost.startsWith('localhost') ||
      cleanHost.startsWith('127.0.0.1') ||
      cleanHost.startsWith('0.0.0.0');
    const proto = protoRaw === 'https' || !isLocal ? 'https' : 'http';
    try {
      const parsed = new URL(`${proto}://${cleanHost}`);
      if (isAllowedOrigin(parsed)) {
        baseOrigin = parsed.origin;
      }
    } catch {
      // Ignore invalid host
    }
  }

  if (!baseOrigin) {
    baseOrigin = 'http://localhost:3000';
  }

  const target = new URL('/', baseOrigin);
  for (const [k, v] of Object.entries(queryParams)) {
    target.searchParams.set(k, v);
  }
  // Stripe requires the literal {CHECKOUT_SESSION_ID} placeholder unencoded
  return target.toString().replace(/%7BCHECKOUT_SESSION_ID%7D/gi, '{CHECKOUT_SESSION_ID}');
}

export function isValidStripeCheckoutUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' && parsed.hostname === 'checkout.stripe.com';
  } catch {
    return false;
  }
}

export function isValidStripePortalUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' && parsed.hostname === 'billing.stripe.com';
  } catch {
    return false;
  }
}
