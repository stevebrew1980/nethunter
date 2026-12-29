import { isMembershipActive, type MembershipRecord } from './affiliateTypes.ts';

export const OFFLINE_ENTITLEMENT_KEY = 'rootshell_offline_entitlement_v1';

export interface OfflineEntitlement {
  userId: string;
  email: string;
  plan: 'lifetime';
  status: 'active';
  verifiedAtMs: number;
}

/**
 * Returns true only when the user holds an active Lifetime Access membership.
 * Monthly and yearly plans do not include offline access.
 */
export function isLifetimeMember(membership: MembershipRecord | null | undefined): boolean {
  if (!membership) return false;
  return isMembershipActive(membership) && membership.plan === 'lifetime' && membership.expiresAtMs === null;
}

/**
 * Builds the non-secret cached entitlement snapshot stored locally so a verified
 * Lifetime Access member can continue launching the app when completely offline.
 */
export function buildOfflineEntitlement(
  membership: MembershipRecord | null | undefined,
  nowMs = Date.now()
): OfflineEntitlement | null {
  if (!isLifetimeMember(membership) || !membership) return null;
  return {
    userId: membership.userId,
    email: membership.email,
    plan: 'lifetime',
    status: 'active',
    verifiedAtMs: nowMs,
  };
}

export function isValidOfflineEntitlement(raw: unknown): raw is OfflineEntitlement {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.userId === 'string' &&
    obj.userId.trim().length > 0 &&
    typeof obj.email === 'string' &&
    obj.plan === 'lifetime' &&
    obj.status === 'active' &&
    typeof obj.verifiedAtMs === 'number' &&
    Number.isFinite(obj.verifiedAtMs) &&
    obj.verifiedAtMs > 0
  );
}

export function saveOfflineEntitlement(entitlement: OfflineEntitlement): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(OFFLINE_ENTITLEMENT_KEY, JSON.stringify(entitlement));
  } catch {
    // Ignore storage quota or private-mode restrictions cleanly
  }
}

export function loadOfflineEntitlement(): OfflineEntitlement | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(OFFLINE_ENTITLEMENT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidOfflineEntitlement(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function clearOfflineEntitlement(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(OFFLINE_ENTITLEMENT_KEY);
  } catch {
    // Ignore storage errors cleanly
  }
}

/**
 * Determines whether the app may run in its current connectivity state.
 * Online users always have normal access; offline users require verified Lifetime Access.
 */
export function canRunInCurrentState(input: {
  isOnline: boolean;
  membership: MembershipRecord | null | undefined;
  cachedEntitlement: OfflineEntitlement | null;
}): boolean {
  if (input.isOnline) return true;
  if (isLifetimeMember(input.membership)) return true;
  return isValidOfflineEntitlement(input.cachedEntitlement);
}
