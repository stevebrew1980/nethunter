import { auth } from '../firebase';
import type { MembershipPlanId, MembershipRecord } from '../engine/affiliateTypes';
import {
  isValidStripeCheckoutUrl,
  isValidStripePortalUrl,
} from '../engine/stripeBilling';

export interface StripeBillingStatus {
  configured: boolean;
  membership: MembershipRecord | null;
  hasBillingPortal: boolean;
}

async function getBearerHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first to manage your subscription.');
  }
  const token = await user.getIdToken();
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function startStripeCheckout(
  planId: MembershipPlanId
): Promise<{ url: string; sessionId: string }> {
  const headers = await getBearerHeaders();
  const res = await fetch('/api/stripe/create-checkout-session', {
    method: 'POST',
    headers,
    body: JSON.stringify({ planId }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    url?: string;
    sessionId?: string;
    error?: string;
  };

  if (!res.ok) {
    throw new Error(data.error || 'Could not start Stripe Checkout.');
  }
  if (!data.url || !isValidStripeCheckoutUrl(data.url)) {
    throw new Error('Received an invalid checkout redirect URL from the server.');
  }
  return { url: data.url, sessionId: data.sessionId ?? '' };
}

export async function openStripeCustomerPortal(): Promise<{ url: string }> {
  const headers = await getBearerHeaders();
  const res = await fetch('/api/stripe/create-portal-session', {
    method: 'POST',
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };

  if (!res.ok) {
    throw new Error(data.error || 'Could not open the Stripe billing portal.');
  }
  if (!data.url || !isValidStripePortalUrl(data.url)) {
    throw new Error('Received an invalid billing portal URL from the server.');
  }
  return { url: data.url };
}

export async function fetchStripeBillingStatus(): Promise<StripeBillingStatus> {
  const user = auth.currentUser;
  if (!user) {
    return { configured: false, membership: null, hasBillingPortal: false };
  }
  try {
    const token = await user.getIdToken();
    const res = await fetch('/api/stripe/billing-status', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      return { configured: false, membership: null, hasBillingPortal: false };
    }
    const data = (await res.json()) as Partial<StripeBillingStatus>;
    return {
      configured: Boolean(data.configured),
      membership: data.membership ?? null,
      hasBillingPortal: Boolean(data.hasBillingPortal),
    };
  } catch {
    return { configured: false, membership: null, hasBillingPortal: false };
  }
}

export interface StripeConnectionCheck {
  secretKeyConfigured: boolean;
  keyMode: 'live' | 'test' | 'restricted' | 'missing';
  webhookSecretConfigured: boolean;
  webhookSecretFormatOk: boolean;
  apiConnected: boolean;
  webhookEndpointsCount: number | null;
  webhookMatchesApp: boolean;
  billingPortalActive: boolean | null;
  error?: string;
}

export async function verifyStripeConnection(): Promise<StripeConnectionCheck> {
  const headers = await getBearerHeaders();
  const res = await fetch('/api/stripe/verify-connection', {
    headers: { Authorization: headers.Authorization },
  });
  const data = (await res.json().catch(() => ({}))) as Partial<StripeConnectionCheck> & {
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || 'Could not verify Stripe connection.');
  }
  return {
    secretKeyConfigured: Boolean(data.secretKeyConfigured),
    keyMode: data.keyMode ?? 'missing',
    webhookSecretConfigured: Boolean(data.webhookSecretConfigured),
    webhookSecretFormatOk: Boolean(data.webhookSecretFormatOk),
    apiConnected: Boolean(data.apiConnected),
    webhookEndpointsCount:
      typeof data.webhookEndpointsCount === 'number' ? data.webhookEndpointsCount : null,
    webhookMatchesApp: Boolean(data.webhookMatchesApp),
    billingPortalActive:
      typeof data.billingPortalActive === 'boolean' ? data.billingPortalActive : null,
    error: data.error,
  };
}
