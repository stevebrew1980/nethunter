import test from 'node:test';
import assert from 'node:assert/strict';
import type { MembershipRecord } from './affiliateTypes.ts';
import {
  buildOfflineEntitlement,
  canRunInCurrentState,
  isLifetimeMember,
  isValidOfflineEntitlement,
} from './offlineAccess.ts';

function makeMembership(overrides: Partial<MembershipRecord> = {}): MembershipRecord {
  return {
    userId: 'uid-123',
    email: 'user@example.com',
    plan: 'lifetime',
    priceGbp: 15,
    status: 'active',
    includesUpdates: true,
    expiresAtMs: null,
    authMethod: 'google',
    twoFactorEnabled: false,
    ...overrides,
  };
}

test('only active Lifetime Access memberships qualify for offline access', () => {
  assert.equal(isLifetimeMember(makeMembership()), true);
  assert.equal(isLifetimeMember(makeMembership({ plan: 'monthly', expiresAtMs: Date.now() + 86400000 })), false);
  assert.equal(isLifetimeMember(makeMembership({ plan: 'yearly', expiresAtMs: Date.now() + 86400000 })), false);
  assert.equal(isLifetimeMember(makeMembership({ status: 'cancelled' })), false);
  assert.equal(isLifetimeMember(makeMembership({ status: 'pending_payment' })), false);
  assert.equal(isLifetimeMember(makeMembership({ status: 'expired' })), false);
  assert.equal(isLifetimeMember(null), false);
});

test('offline entitlement snapshot validates strictly and enforces offline gating', () => {
  const ent = buildOfflineEntitlement(makeMembership(), 1700000000000);
  assert.ok(ent);
  assert.equal(isValidOfflineEntitlement(ent), true);
  assert.equal(isValidOfflineEntitlement({ ...ent, plan: 'monthly' }), false);
  assert.equal(isValidOfflineEntitlement({ ...ent, userId: '' }), false);
  assert.equal(isValidOfflineEntitlement(null), false);

  assert.equal(buildOfflineEntitlement(makeMembership({ plan: 'yearly', expiresAtMs: Date.now() + 1000 })), null);

  // Online users can always run regardless of plan
  assert.equal(
    canRunInCurrentState({ isOnline: true, membership: null, cachedEntitlement: null }),
    true
  );
  // Offline non-Lifetime users are blocked with upgrade guidance
  assert.equal(
    canRunInCurrentState({
      isOnline: false,
      membership: makeMembership({ plan: 'monthly', expiresAtMs: Date.now() + 86400000 }),
      cachedEntitlement: null,
    }),
    false
  );
  // Offline verified Lifetime users are allowed to run
  assert.equal(
    canRunInCurrentState({ isOnline: false, membership: null, cachedEntitlement: ent }),
    true
  );
});
