import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AffiliateProduct,
  formatGbp,
  getPlanExpiryMs,
  isMembershipActive,
  MEMBERSHIP_PLANS,
} from './affiliateTypes';
import {
  computeCtrPct,
  computeDisplayShareMap,
  computeProductDisplayWeight,
  createEmptyRotationState,
  markAffiliateProductShown,
  selectNextAffiliateProduct,
} from './affiliateRotation';

function mkProd(id: string, createdAtMs: number, active = true): AffiliateProduct {
  return {
    id,
    title: id,
    description: '',
    category: 'Hardware',
    affiliateUrl: `https://example.com/${id}`,
    imageUrl: '',
    priceLabel: '£10',
    badge: '',
    sortOrder: 10,
    active,
    featured: false,
    createdAtMs,
  };
}

function makeSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('random weighted rotation favors higher click-through products and ignores paused items', () => {
  const hot = mkProd('hot-item', 1000);
  const average = mkProd('avg-item', 2000);
  const cold = mkProd('cold-item', 3000);
  const paused = mkProd('paused-item', 9999, false);
  const list = [hot, average, cold, paused];

  const statsMap = {
    'hot-item': { impressions: 60, clicks: 30 }, // 50% CTR
    'avg-item': { impressions: 60, clicks: 6 }, // 10% CTR
    'cold-item': { impressions: 60, clicks: 0 }, // 0% CTR
  };

  assert.ok(
    computeProductDisplayWeight('hot-item', statsMap['hot-item']).weight >
      computeProductDisplayWeight('avg-item', statsMap['avg-item']).weight
  );
  assert.ok(
    computeProductDisplayWeight('avg-item', statsMap['avg-item']).weight >
      computeProductDisplayWeight('cold-item', statsMap['cold-item']).weight
  );

  const shares = computeDisplayShareMap(list, statsMap);
  assert.ok(shares['hot-item'] > shares['avg-item']);
  assert.ok(shares['avg-item'] > shares['cold-item']);
  assert.equal(shares['paused-item'], undefined);
  assert.ok(shares['cold-item'] > 0); // Still keeps exploration floor

  const rng = makeSeededRng(42);
  let state = createEmptyRotationState();
  const counts: Record<string, number> = { 'hot-item': 0, 'avg-item': 0, 'cold-item': 0 };

  let prevId: string | null = null;
  for (let i = 0; i < 600; i++) {
    const pick = selectNextAffiliateProduct(list, state, statsMap, rng)!;
    assert.ok(pick.id !== 'paused-item');
    assert.notEqual(pick.id, prevId, 'Should not repeat the same product back-to-back');
    counts[pick.id] += 1;
    prevId = pick.id;
    state = markAffiliateProductShown(state, pick.id, 1000 + i);
  }

  assert.ok(counts['hot-item'] > counts['avg-item']);
  assert.ok(counts['avg-item'] > counts['cold-item']);
  assert.ok(counts['cold-item'] > 0);
});

test('selectNextAffiliateProduct handles 0 and 1 active products cleanly', () => {
  const empty = createEmptyRotationState();
  assert.equal(selectNextAffiliateProduct([], empty), null);
  assert.equal(selectNextAffiliateProduct([mkProd('paused', 1000, false)], empty), null);

  const only = mkProd('solo', 1000, true);
  assert.equal(selectNextAffiliateProduct([only], empty)?.id, 'solo');
});

test('membership plans enforce exact GBP pricing and expiry rules', () => {
  const monthly = MEMBERSHIP_PLANS.find((p) => p.id === 'monthly')!;
  const yearly = MEMBERSHIP_PLANS.find((p) => p.id === 'yearly')!;
  const lifetime = MEMBERSHIP_PLANS.find((p) => p.id === 'lifetime')!;

  assert.equal(monthly.priceGbp, 1);
  assert.equal(yearly.priceGbp, 8);
  assert.equal(lifetime.priceGbp, 15);
  assert.equal(formatGbp(monthly.priceGbp), '£1');
  assert.equal(formatGbp(yearly.priceGbp), '£8');
  assert.equal(formatGbp(lifetime.priceGbp), '£15');

  const now = 1_700_000_000_000;
  assert.equal(getPlanExpiryMs('lifetime', now), null);
  assert.ok((getPlanExpiryMs('yearly', now) ?? 0) > (getPlanExpiryMs('monthly', now) ?? 0));

  assert.equal(
    isMembershipActive(
      {
        userId: 'u1',
        email: 'a@b.com',
        plan: 'lifetime',
        priceGbp: 15,
        status: 'active',
        includesUpdates: true,
        expiresAtMs: null,
        authMethod: 'google',
        twoFactorEnabled: false,
      },
      now
    ),
    true
  );

  assert.equal(
    isMembershipActive(
      {
        userId: 'u1',
        email: 'a@b.com',
        plan: 'monthly',
        priceGbp: 1,
        status: 'active',
        includesUpdates: true,
        expiresAtMs: now - 1000,
        authMethod: 'password',
        twoFactorEnabled: true,
      },
      now
    ),
    false
  );

  assert.equal(
    isMembershipActive(
      {
        userId: 'u1',
        email: 'a@b.com',
        plan: 'yearly',
        priceGbp: 8,
        status: 'pending_payment',
        includesUpdates: true,
        expiresAtMs: now + 100000,
        authMethod: 'password',
        twoFactorEnabled: true,
      },
      now
    ),
    false
  );
});

test('computeCtrPct calculates click-through rate safely', () => {
  assert.equal(computeCtrPct(0, 0), 0);
  assert.equal(computeCtrPct(3, 10), 30);
  assert.equal(computeCtrPct(1, 3), 33.3);
});
