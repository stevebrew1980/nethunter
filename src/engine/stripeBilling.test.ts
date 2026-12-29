import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSafeReturnUrl,
  computeSubscriptionExpiryMs,
  isValidMembershipPlanId,
  isValidStripeCheckoutUrl,
  isValidStripePortalUrl,
  mapStripeSubscriptionStatus,
  resolvePlanFromStripeMetadata,
  STRIPE_PLAN_SPECS,
} from './stripeBilling.ts';

describe('stripeBilling pure helpers', () => {
  it('defines accurate GBP pence amounts and modes matching membership plans', () => {
    assert.equal(STRIPE_PLAN_SPECS.monthly.unitAmountPence, 100);
    assert.equal(STRIPE_PLAN_SPECS.monthly.mode, 'subscription');
    assert.equal(STRIPE_PLAN_SPECS.monthly.interval, 'month');

    assert.equal(STRIPE_PLAN_SPECS.yearly.unitAmountPence, 800);
    assert.equal(STRIPE_PLAN_SPECS.yearly.mode, 'subscription');
    assert.equal(STRIPE_PLAN_SPECS.yearly.interval, 'year');

    assert.equal(STRIPE_PLAN_SPECS.lifetime.unitAmountPence, 1500);
    assert.equal(STRIPE_PLAN_SPECS.lifetime.mode, 'payment');
    assert.equal(STRIPE_PLAN_SPECS.lifetime.interval, null);
  });

  it('validates plan IDs strictly', () => {
    assert.equal(isValidMembershipPlanId('monthly'), true);
    assert.equal(isValidMembershipPlanId('yearly'), true);
    assert.equal(isValidMembershipPlanId('lifetime'), true);
    assert.equal(isValidMembershipPlanId('free'), false);
    assert.equal(isValidMembershipPlanId(null), false);
  });

  it('maps Stripe subscription statuses to app MembershipStatus', () => {
    assert.equal(mapStripeSubscriptionStatus('active'), 'active');
    assert.equal(mapStripeSubscriptionStatus('trialing'), 'active');
    assert.equal(mapStripeSubscriptionStatus('past_due'), 'pending_payment');
    assert.equal(mapStripeSubscriptionStatus('unpaid'), 'pending_payment');
    assert.equal(mapStripeSubscriptionStatus('incomplete'), 'pending_payment');
    assert.equal(mapStripeSubscriptionStatus('canceled'), 'cancelled');
    assert.equal(mapStripeSubscriptionStatus('incomplete_expired'), 'expired');
  });

  it('resolves plan from metadata, interval, or unit amount fallback', () => {
    assert.equal(resolvePlanFromStripeMetadata('yearly', 100, 'month'), 'yearly');
    assert.equal(resolvePlanFromStripeMetadata(undefined, null, 'year'), 'yearly');
    assert.equal(resolvePlanFromStripeMetadata(undefined, null, 'month'), 'monthly');
    assert.equal(resolvePlanFromStripeMetadata(undefined, 1500, null), 'lifetime');
    assert.equal(resolvePlanFromStripeMetadata(undefined, 800, null), 'yearly');
    assert.equal(resolvePlanFromStripeMetadata(undefined, 100, null), 'monthly');
    assert.equal(resolvePlanFromStripeMetadata('', null, null), 'monthly');
  });

  it('computes expiry timestamps properly', () => {
    assert.equal(computeSubscriptionExpiryMs('lifetime', 1900000000), null);
    assert.equal(computeSubscriptionExpiryMs('monthly', 1800000000), 1800000000 * 1000);
    const fallback = computeSubscriptionExpiryMs('yearly', null, 1_000_000);
    assert.equal(fallback, 1_000_000 + 365 * 24 * 60 * 60 * 1000);
  });

  it('builds safe return URLs and blocks open-redirect Origin spoofing', () => {
    const spoofed = buildSafeReturnUrl({
      originHeader: 'https://evil.example.com',
      hostHeader: 'myapp.run.app',
      forwardedProto: 'https',
      queryParams: { billing: 'success', membership: '1' },
    });
    assert.equal(spoofed, 'https://myapp.run.app/?billing=success&membership=1');

    const envPreferred = buildSafeReturnUrl({
      appUrlEnv: 'https://rootshell.example.com',
      originHeader: 'https://evil.example.com',
      hostHeader: 'myapp.run.app',
      queryParams: { billing: 'cancelled', membership: '1' },
    });
    assert.equal(envPreferred, 'https://rootshell.example.com/?billing=cancelled&membership=1');

    const localDev = buildSafeReturnUrl({
      originHeader: 'http://localhost:3000',
      hostHeader: 'localhost:3000',
      forwardedProto: 'http',
      queryParams: { membership: '1', session_id: '{CHECKOUT_SESSION_ID}' },
    });
    assert.equal(localDev, 'http://localhost:3000/?membership=1&session_id={CHECKOUT_SESSION_ID}');
  });

  it('validates Stripe Checkout and Customer Portal redirect hosts strictly', () => {
    assert.equal(isValidStripeCheckoutUrl('https://checkout.stripe.com/c/pay/cs_test_123'), true);
    assert.equal(isValidStripeCheckoutUrl('https://evil.com/checkout.stripe.com'), false);
    assert.equal(isValidStripeCheckoutUrl('http://checkout.stripe.com/c/pay/cs_test_123'), false);

    assert.equal(isValidStripePortalUrl('https://billing.stripe.com/p/session/bps_123'), true);
    assert.equal(isValidStripePortalUrl('https://evil.com/billing.stripe.com'), false);
    assert.equal(isValidStripePortalUrl('javascript:alert(1)'), false);
  });
});
