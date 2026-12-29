/// <reference types="node" />
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore, type Firestore } from 'firebase-admin/firestore';
import Stripe from 'stripe';
import {
  AFFILIATE_IMAGES_URL_PREFIX,
  buildSafeImageFilename,
  detectImageFormat,
  isSafeStoredFilename,
  MAX_IMAGE_UPLOAD_BYTES,
  type LocalAffiliateImage,
} from './src/engine/affiliateImages.ts';
import {
  ADMIN_EMAILS,
  getPlanById,
  type MembershipPlanId,
  type MembershipRecord,
  type MembershipStatus,
} from './src/engine/affiliateTypes.ts';
import {
  buildSafeReturnUrl,
  computeSubscriptionExpiryMs,
  isValidMembershipPlanId,
  mapStripeSubscriptionStatus,
  resolvePlanFromStripeMetadata,
  STRIPE_PLAN_SPECS,
} from './src/engine/stripeBilling.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const IMAGES_DIR = path.resolve(__dirname, 'public', 'affiliate-images');
const DIST_DIR = path.resolve(__dirname, 'dist');
const FIREBASE_CONFIG_PATH = path.resolve(__dirname, 'firebase-applet-config.json');
const ADMIN_UID = 'GIWfUxbGVVM62s588wTgZzzHhiQ2';

fs.mkdirSync(IMAGES_DIR, { recursive: true });

interface FirebaseAppletConfig {
  apiKey: string;
  projectId: string;
  firestoreDatabaseId: string;
}

function readFirebaseConfig(): FirebaseAppletConfig {
  try {
    const raw = fs.readFileSync(FIREBASE_CONFIG_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<FirebaseAppletConfig>;
    return {
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      projectId: typeof parsed.projectId === 'string' ? parsed.projectId : '',
      firestoreDatabaseId:
        typeof parsed.firestoreDatabaseId === 'string' ? parsed.firestoreDatabaseId : '',
    };
  } catch {
    return { apiKey: '', projectId: '', firestoreDatabaseId: '' };
  }
}

const FIREBASE_CONFIG = readFirebaseConfig();
const FIREBASE_API_KEY = FIREBASE_CONFIG.apiKey;
const MEMBERSHIPS_COLLECTION = 'memberships';
const STRIPE_LINKS_COLLECTION = 'stripeBillingLinks';

let cachedAdminDb: Firestore | null = null;
function getAdminFirestore(): Firestore | null {
  if (cachedAdminDb) return cachedAdminDb;
  if (!FIREBASE_CONFIG.projectId) return null;
  const app = getApps().length
    ? getApp()
    : initializeApp({ projectId: FIREBASE_CONFIG.projectId });
  const dbId = FIREBASE_CONFIG.firestoreDatabaseId.trim();
  cachedAdminDb =
    dbId && dbId !== '(default)' ? getFirestore(app, dbId) : getFirestore(app);
  return cachedAdminDb;
}

function getStripeClient(): Stripe | null {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) return null;
  return new Stripe(secretKey);
}

function getStripeWebhookSecret(): string | null {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  return secret || null;
}

function resolveSafeImagePath(filename: string): string | null {
  if (!isSafeStoredFilename(filename)) return null;
  const resolved = path.resolve(IMAGES_DIR, filename);
  if (!resolved.startsWith(IMAGES_DIR + path.sep)) return null;
  return resolved;
}

interface VerifiedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

async function verifyUserBearer(
  authHeader: string | undefined
): Promise<{ user: VerifiedUser } | { status: number; error: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { status: 401, error: 'Authentication required. Please sign in first.' };
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 4096) {
    return { status: 401, error: 'Invalid authentication token.' };
  }
  if (!FIREBASE_API_KEY) {
    return { status: 500, error: 'Server Firebase configuration is missing.' };
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) {
      return { status: 401, error: 'Session expired or invalid. Please sign in again.' };
    }
    const data = (await res.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const account = data.users?.[0];
    if (!account || !account.localId) {
      return { status: 401, error: 'Could not verify user account.' };
    }
    return {
      user: {
        uid: account.localId,
        email: String(account.email ?? '').trim().toLowerCase(),
        emailVerified: account.emailVerified === true,
      },
    };
  } catch {
    return { status: 502, error: 'Unable to verify your session right now.' };
  }
}

async function verifyAdminBearer(
  authHeader: string | undefined
): Promise<{ admin: VerifiedUser } | { status: number; error: string }> {
  const result = await verifyUserBearer(authHeader);
  if ('error' in result) return result;
  if (!result.user.emailVerified) {
    return { status: 403, error: 'Verified administrator email is required.' };
  }
  const isAdmin = result.user.uid === ADMIN_UID || ADMIN_EMAILS.includes(result.user.email);
  if (!isAdmin) {
    return { status: 403, error: 'Only the app administrator can manage local product images.' };
  }
  return { admin: result.user };
}

function getHeaderString(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function buildReturnUrlFromReq(
  req: express.Request,
  queryParams: Record<string, string>
): string {
  return buildSafeReturnUrl({
    appUrlEnv: process.env.APP_URL,
    originHeader: getHeaderString(req.headers.origin),
    hostHeader: getHeaderString(req.headers['x-forwarded-host']) ?? getHeaderString(req.headers.host),
    forwardedProto: getHeaderString(req.headers['x-forwarded-proto']),
    queryParams,
  });
}

async function findStripeCustomerForUser(
  stripe: Stripe,
  user: VerifiedUser
): Promise<Stripe.Customer | null> {
  if (user.email) {
    const byEmail = await stripe.customers.list({ email: user.email, limit: 10 });
    const exactUid = byEmail.data.find((c) => !c.deleted && c.metadata?.firebaseUid === user.uid);
    if (exactUid) return exactUid;
    const firstActive = byEmail.data.find((c) => !c.deleted);
    if (firstActive) return firstActive;
  }

  try {
    const escapedUid = user.uid.replace(/[^a-zA-Z0-9_-]/g, '');
    if (escapedUid) {
      const search = await stripe.customers.search({
        query: `metadata['firebaseUid']:'${escapedUid}'`,
        limit: 1,
      });
      const match = search.data[0];
      if (match && !match.deleted) return match;
    }
  } catch {
    // Customer Search API may be unavailable in rare older accounts/modes; ignore cleanly
  }
  return null;
}

function extractSubscriptionPeriodEnd(sub: Stripe.Subscription): number | null {
  const firstItem = sub.items?.data?.[0];
  if (firstItem && typeof firstItem.current_period_end === 'number') {
    return firstItem.current_period_end;
  }
  return null;
}

function extractPlanFromSubscription(sub: Stripe.Subscription): MembershipPlanId {
  const firstItem = sub.items?.data?.[0];
  const price = firstItem?.price;
  return resolvePlanFromStripeMetadata(
    sub.metadata?.planId,
    price?.unit_amount ?? null,
    price?.recurring?.interval ?? null
  );
}

interface VerifiedBillingUpdate {
  eventId: string;
  eventType: string;
  firebaseUid: string | null;
  customerEmail: string | null;
  customerId: string | null;
  subscriptionId: string | null;
  planId: MembershipPlanId;
  status: MembershipStatus;
  expiresAtMs: number | null;
}

const SAFE_UID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

async function resolveFirebaseUidForBillingEvent(
  db: Firestore,
  stripe: Stripe,
  update: VerifiedBillingUpdate
): Promise<string | null> {
  if (update.firebaseUid && SAFE_UID_PATTERN.test(update.firebaseUid)) {
    return update.firebaseUid;
  }

  // Fallback 1: look up our server-only stripeBillingLinks collection by Stripe customer ID
  if (update.customerId) {
    try {
      const snap = await db
        .collection(STRIPE_LINKS_COLLECTION)
        .where('stripeCustomerId', '==', update.customerId)
        .limit(1)
        .get();
      if (!snap.empty) {
        const matchedUid = snap.docs[0].id;
        if (SAFE_UID_PATTERN.test(matchedUid)) return matchedUid;
      }
    } catch {
      // Continue to Stripe customer metadata lookup
    }

    // Fallback 2: read firebaseUid metadata from Stripe customer record
    try {
      const cust = await stripe.customers.retrieve(update.customerId);
      if (!cust.deleted && cust.metadata?.firebaseUid && SAFE_UID_PATTERN.test(cust.metadata.firebaseUid)) {
        return cust.metadata.firebaseUid;
      }
    } catch {
      // Unable to resolve customer metadata
    }
  }

  return null;
}

/**
 * Persists a cryptographically verified Stripe webhook event to Firestore via the Admin SDK.
 * Keeps memberships/{userId} strictly aligned with the existing 10-field schema in firestore.rules,
 * and stores Stripe customer/subscription IDs in the server-only stripeBillingLinks/{userId} collection.
 */
async function persistVerifiedBillingUpdate(
  stripe: Stripe,
  update: VerifiedBillingUpdate
): Promise<{ persisted: boolean; uid: string | null }> {
  const db = getAdminFirestore();
  if (!db) {
    console.error('[stripe-webhook] Firebase Admin Firestore is not configured.');
    return { persisted: false, uid: null };
  }

  const uid = await resolveFirebaseUidForBillingEvent(db, stripe, update);
  if (!uid) {
    console.warn(
      `[stripe-webhook] skipped=${update.eventType} reason=missing_firebase_uid customer=${update.customerId ?? 'none'}`
    );
    return { persisted: false, uid: null };
  }

  const membershipRef = db.collection(MEMBERSHIPS_COLLECTION).doc(uid);
  const linkRef = db.collection(STRIPE_LINKS_COLLECTION).doc(uid);

  const existingSnap = await membershipRef.get();
  const existing = existingSnap.exists ? existingSnap.data() ?? {} : {};

  let email =
    typeof existing.email === 'string' && existing.email.trim()
      ? existing.email.trim()
      : (update.customerEmail ?? '').trim();

  if (!email && update.customerId) {
    try {
      const cust = await stripe.customers.retrieve(update.customerId);
      if (!cust.deleted && cust.email) {
        email = cust.email.trim();
      }
    } catch {
      // Leave email blank if lookup fails
    }
  }

  const authMethod: 'google' | 'password' =
    existing.authMethod === 'password' ? 'password' : 'google';
  const twoFactorEnabled = Boolean(existing.twoFactorEnabled);
  const planDef = getPlanById(update.planId);

  // Never downgrade a paid lifetime membership from an unrelated recurring event
  const preserveLifetime =
    existing.plan === 'lifetime' &&
    existing.status === 'active' &&
    update.planId !== 'lifetime';

  const batch = db.batch();
  if (!preserveLifetime) {
    batch.set(membershipRef, {
      userId: uid,
      email: email.slice(0, 160),
      plan: update.planId,
      priceGbp: planDef.priceGbp,
      status: update.status,
      includesUpdates: true,
      expiresAtMs: update.expiresAtMs,
      authMethod,
      twoFactorEnabled,
      updatedAt: FieldValue.serverTimestamp(),
    });
  }

  batch.set(
    linkRef,
    {
      userId: uid,
      stripeCustomerId: update.customerId,
      stripeSubscriptionId: update.subscriptionId,
      lastEventId: update.eventId,
      lastEventType: update.eventType,
      status: preserveLifetime ? 'active' : update.status,
      plan: preserveLifetime ? 'lifetime' : update.planId,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  await batch.commit();
  console.log(
    `[stripe-webhook] persisted=${update.eventType} uid=${uid} plan=${preserveLifetime ? 'lifetime' : update.planId} status=${preserveLifetime ? 'active' : update.status}`
  );
  return { persisted: true, uid };
}

function listImagesOnDisk(): LocalAffiliateImage[] {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
  const entries = fs.readdirSync(IMAGES_DIR, { withFileTypes: true });
  const items: LocalAffiliateImage[] = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (!isSafeStoredFilename(entry.name)) continue;
    const fullPath = path.resolve(IMAGES_DIR, entry.name);
    if (!fullPath.startsWith(IMAGES_DIR + path.sep)) continue;
    try {
      const stat = fs.statSync(fullPath);
      items.push({
        filename: entry.name,
        url: `${AFFILIATE_IMAGES_URL_PREFIX}${entry.name}`,
        sizeBytes: stat.size,
        updatedAtMs: Math.round(stat.mtimeMs),
      });
    } catch {
      // Skip unreadable entries
    }
  }
  return items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  // 1. Stripe Webhook MUST receive the exact raw body before any JSON parser runs
  app.post(
    '/api/stripe-webhook',
    express.raw({ type: 'application/json' }),
    async (req, res) => {
      const stripe = getStripeClient();
      const webhookSecret = getStripeWebhookSecret();
      if (!stripe || !webhookSecret) {
        res.status(503).json({
          error:
            'Stripe webhook is not configured yet. Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET in server secrets.',
        });
        return;
      }

      const signature = getHeaderString(req.headers['stripe-signature']);
      if (!signature) {
        res.status(400).json({ error: 'Missing stripe-signature header.' });
        return;
      }

      let event: Stripe.Event;
      try {
        event = stripe.webhooks.constructEvent(req.body as Buffer, signature, webhookSecret);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Invalid Stripe signature.';
        res.status(400).json({ error: `Webhook signature verification failed: ${message}` });
        return;
      }

      try {
        let persisted = false;
        switch (event.type) {
          case 'checkout.session.completed': {
            const session = event.data.object as Stripe.Checkout.Session;
            const firebaseUid =
              session.client_reference_id ?? session.metadata?.firebaseUid ?? null;
            const planId = resolvePlanFromStripeMetadata(
              session.metadata?.planId,
              session.amount_total ?? null,
              session.mode === 'payment' ? null : 'month'
            );
            const customerId =
              typeof session.customer === 'string' ? session.customer : session.customer?.id ?? null;
            const subscriptionId =
              typeof session.subscription === 'string'
                ? session.subscription
                : session.subscription?.id ?? null;
            const isPaid =
              session.payment_status === 'paid' || session.payment_status === 'no_payment_required';
            let expiresAtMs: number | null =
              planId === 'lifetime' ? null : computeSubscriptionExpiryMs(planId, null);

            if (subscriptionId && planId !== 'lifetime') {
              try {
                const sub = await stripe.subscriptions.retrieve(subscriptionId);
                expiresAtMs = computeSubscriptionExpiryMs(
                  planId,
                  extractSubscriptionPeriodEnd(sub)
                );
              } catch {
                // Keep fallback period calculation if lookup fails transiently
              }
            }

            const result = await persistVerifiedBillingUpdate(stripe, {
              eventId: event.id,
              eventType: event.type,
              firebaseUid,
              customerEmail: session.customer_details?.email ?? session.customer_email ?? null,
              customerId,
              subscriptionId,
              planId,
              status: isPaid ? 'active' : 'pending_payment',
              expiresAtMs,
            });
            persisted = result.persisted;
            break;
          }

          case 'invoice.paid': {
            const invoice = event.data.object as Stripe.Invoice;
            const subRef = invoice.parent?.subscription_details?.subscription;
            const subscriptionId =
              typeof subRef === 'string' ? subRef : subRef?.id ?? null;
            const customerId =
              typeof invoice.customer === 'string'
                ? invoice.customer
                : invoice.customer?.id ?? null;
            let firebaseUid: string | null =
              invoice.parent?.subscription_details?.metadata?.firebaseUid ?? null;
            let planId: MembershipPlanId = resolvePlanFromStripeMetadata(
              invoice.parent?.subscription_details?.metadata?.planId,
              invoice.amount_paid ?? null,
              null
            );
            let expiresAtMs: number | null = computeSubscriptionExpiryMs(planId, null);

            if (subscriptionId) {
              try {
                const sub = await stripe.subscriptions.retrieve(subscriptionId);
                firebaseUid = sub.metadata?.firebaseUid ?? firebaseUid;
                planId = extractPlanFromSubscription(sub);
                expiresAtMs = computeSubscriptionExpiryMs(
                  planId,
                  extractSubscriptionPeriodEnd(sub)
                );
              } catch {
                // Keep fallback metadata if lookup fails transiently
              }
            }

            const result = await persistVerifiedBillingUpdate(stripe, {
              eventId: event.id,
              eventType: event.type,
              firebaseUid,
              customerEmail: invoice.customer_email ?? null,
              customerId,
              subscriptionId,
              planId,
              status: 'active',
              expiresAtMs,
            });
            persisted = result.persisted;
            break;
          }

          case 'customer.subscription.updated':
          case 'customer.subscription.deleted': {
            const sub = event.data.object as Stripe.Subscription;
            const planId = extractPlanFromSubscription(sub);
            const customerId =
              typeof sub.customer === 'string' ? sub.customer : sub.customer?.id ?? null;
            const status =
              event.type === 'customer.subscription.deleted'
                ? 'cancelled'
                : mapStripeSubscriptionStatus(sub.status);
            const result = await persistVerifiedBillingUpdate(stripe, {
              eventId: event.id,
              eventType: event.type,
              firebaseUid: sub.metadata?.firebaseUid ?? null,
              customerEmail: null,
              customerId,
              subscriptionId: sub.id,
              planId,
              status,
              expiresAtMs:
                status === 'cancelled'
                  ? Date.now()
                  : computeSubscriptionExpiryMs(planId, extractSubscriptionPeriodEnd(sub)),
            });
            persisted = result.persisted;
            break;
          }

          default:
            break;
        }

        res.json({ received: true, eventType: event.type, persisted });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Database update failed.';
        console.error('[stripe-webhook] failed:', message);
        res.status(500).json({ error: 'Failed to process Stripe webhook event.' });
      }
    }
  );

  // 2. Stripe Checkout Session (authenticated user)
  app.post(
    '/api/stripe/create-checkout-session',
    express.json({ limit: '64kb' }),
    async (req, res) => {
      const authCheck = await verifyUserBearer(req.headers.authorization);
      if ('error' in authCheck) {
        res.status(authCheck.status).json({ error: authCheck.error });
        return;
      }

      const stripe = getStripeClient();
      if (!stripe) {
        res.status(503).json({
          error:
            'Stripe billing is not configured yet. Add STRIPE_SECRET_KEY in server secrets to enable live card checkout.',
        });
        return;
      }

      const body = (req.body ?? {}) as { planId?: unknown };
      if (!isValidMembershipPlanId(body.planId)) {
        res.status(400).json({ error: 'Invalid membership plan selected.' });
        return;
      }
      const planSpec = STRIPE_PLAN_SPECS[body.planId];
      const { user } = authCheck;

      try {
        let customer = await findStripeCustomerForUser(stripe, user);
        if (!customer) {
          customer = await stripe.customers.create({
            email: user.email || undefined,
            metadata: { firebaseUid: user.uid },
          });
        } else if (customer.metadata?.firebaseUid !== user.uid) {
          customer = await stripe.customers.update(customer.id, {
            metadata: { ...customer.metadata, firebaseUid: user.uid },
          });
        }

        const configuredPriceId = process.env[planSpec.priceEnvKey]?.trim();
        const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = configuredPriceId
          ? { price: configuredPriceId, quantity: 1 }
          : {
              quantity: 1,
              price_data: {
                currency: planSpec.currency,
                unit_amount: planSpec.unitAmountPence,
                product_data: {
                  name: planSpec.productName,
                  description: planSpec.description,
                },
                ...(planSpec.mode === 'subscription' && planSpec.interval
                  ? { recurring: { interval: planSpec.interval } }
                  : {}),
              },
            };

        const successUrl = buildReturnUrlFromReq(req, {
          billing: 'success',
          membership: '1',
          session_id: '{CHECKOUT_SESSION_ID}',
        });
        const cancelUrl = buildReturnUrlFromReq(req, {
          billing: 'cancelled',
          membership: '1',
        });

        const sessionParams: Stripe.Checkout.SessionCreateParams = {
          mode: planSpec.mode,
          customer: customer.id,
          client_reference_id: user.uid,
          line_items: [lineItem],
          allow_promotion_codes: true,
          metadata: {
            firebaseUid: user.uid,
            planId: planSpec.id,
          },
          success_url: successUrl,
          cancel_url: cancelUrl,
          ...(planSpec.mode === 'subscription'
            ? {
                subscription_data: {
                  metadata: {
                    firebaseUid: user.uid,
                    planId: planSpec.id,
                  },
                },
              }
            : {
                payment_intent_data: {
                  metadata: {
                    firebaseUid: user.uid,
                    planId: planSpec.id,
                  },
                },
              }),
        };

        const session = await stripe.checkout.sessions.create(sessionParams);
        if (!session.url) {
          res.status(502).json({ error: 'Stripe did not return a checkout URL.' });
          return;
        }
        res.json({ url: session.url, sessionId: session.id });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to start Stripe Checkout right now.';
        res.status(502).json({ error: message });
      }
    }
  );

  // 3. Stripe Customer Portal (authenticated user)
  app.post(
    '/api/stripe/create-portal-session',
    express.json({ limit: '16kb' }),
    async (req, res) => {
      const authCheck = await verifyUserBearer(req.headers.authorization);
      if ('error' in authCheck) {
        res.status(authCheck.status).json({ error: authCheck.error });
        return;
      }

      const stripe = getStripeClient();
      if (!stripe) {
        res.status(503).json({
          error:
            'Stripe billing is not configured yet. Add STRIPE_SECRET_KEY in server secrets to manage billing.',
        });
        return;
      }

      try {
        const customer = await findStripeCustomerForUser(stripe, authCheck.user);
        if (!customer) {
          res.status(404).json({
            error: 'No Stripe billing profile was found for this account yet. Subscribe to a plan first.',
          });
          return;
        }

        const returnUrl = buildReturnUrlFromReq(req, { membership: '1' });
        const portalSession = await stripe.billingPortal.sessions.create({
          customer: customer.id,
          return_url: returnUrl,
        });
        res.json({ url: portalSession.url });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to open the Stripe billing portal right now.';
        res.status(502).json({ error: message });
      }
    }
  );

  // 4. Authoritative live Stripe billing status lookup (authenticated user, no IAM required)
  app.get('/api/stripe/billing-status', async (req, res) => {
    const authCheck = await verifyUserBearer(req.headers.authorization);
    if ('error' in authCheck) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const stripe = getStripeClient();
    if (!stripe) {
      res.json({ configured: false, membership: null, hasBillingPortal: false });
      return;
    }

    const { user } = authCheck;
    try {
      const customer = await findStripeCustomerForUser(stripe, user);
      if (!customer) {
        res.json({ configured: true, membership: null, hasBillingPortal: false });
        return;
      }

      // Check subscriptions first
      const subs = await stripe.subscriptions.list({
        customer: customer.id,
        status: 'all',
        limit: 10,
      });

      const activeSub =
        subs.data.find((s) => s.status === 'active' || s.status === 'trialing') ??
        subs.data.find((s) => s.status === 'past_due' || s.status === 'unpaid' || s.status === 'incomplete') ??
        null;

      if (activeSub) {
        const planId = extractPlanFromSubscription(activeSub);
        const planDef = getPlanById(planId);
        const record: MembershipRecord = {
          userId: user.uid,
          email: user.email,
          plan: planId,
          priceGbp: planDef.priceGbp,
          status: mapStripeSubscriptionStatus(activeSub.status),
          includesUpdates: true,
          expiresAtMs: computeSubscriptionExpiryMs(
            planId,
            extractSubscriptionPeriodEnd(activeSub)
          ),
          authMethod: 'google',
          twoFactorEnabled: false,
        };
        res.json({ configured: true, membership: record, hasBillingPortal: true });
        return;
      }

      // Check completed one-time lifetime Checkout sessions
      const sessions = await stripe.checkout.sessions.list({
        customer: customer.id,
        limit: 10,
      });
      const paidLifetime = sessions.data.find(
        (s) =>
          s.mode === 'payment' &&
          s.payment_status === 'paid' &&
          (s.metadata?.planId === 'lifetime' || (s.amount_total ?? 0) >= 1500)
      );

      if (paidLifetime) {
        const planDef = getPlanById('lifetime');
        const record: MembershipRecord = {
          userId: user.uid,
          email: user.email,
          plan: 'lifetime',
          priceGbp: planDef.priceGbp,
          status: 'active',
          includesUpdates: true,
          expiresAtMs: null,
          authMethod: 'google',
          twoFactorEnabled: false,
        };
        res.json({ configured: true, membership: record, hasBillingPortal: true });
        return;
      }

      // Fall back to most recently cancelled/expired subscription if present
      const latestEnded = subs.data[0];
      if (latestEnded) {
        const planId = extractPlanFromSubscription(latestEnded);
        const planDef = getPlanById(planId);
        const record: MembershipRecord = {
          userId: user.uid,
          email: user.email,
          plan: planId,
          priceGbp: planDef.priceGbp,
          status: mapStripeSubscriptionStatus(latestEnded.status),
          includesUpdates: true,
          expiresAtMs: computeSubscriptionExpiryMs(
            planId,
            extractSubscriptionPeriodEnd(latestEnded)
          ),
          authMethod: 'google',
          twoFactorEnabled: false,
        };
        res.json({ configured: true, membership: record, hasBillingPortal: true });
        return;
      }

      res.json({ configured: true, membership: null, hasBillingPortal: true });
    } catch {
      res.status(502).json({ error: 'Unable to check Stripe subscription status right now.' });
    }
  });

  // 5. Admin-only read-only Stripe connectivity check (never exposes secret values)
  app.get('/api/stripe/verify-connection', async (req, res) => {
    const authCheck = await verifyAdminBearer(req.headers.authorization);
    if ('error' in authCheck) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const secretKey = process.env.STRIPE_SECRET_KEY?.trim() ?? '';
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? '';
    const keyMode: 'live' | 'test' | 'restricted' | 'missing' = !secretKey
      ? 'missing'
      : secretKey.startsWith('sk_live_')
      ? 'live'
      : secretKey.startsWith('sk_test_')
      ? 'test'
      : 'restricted';

    const result: {
      secretKeyConfigured: boolean;
      keyMode: 'live' | 'test' | 'restricted' | 'missing';
      webhookSecretConfigured: boolean;
      webhookSecretFormatOk: boolean;
      apiConnected: boolean;
      webhookEndpointsCount: number | null;
      webhookMatchesApp: boolean;
      billingPortalActive: boolean | null;
      error?: string;
    } = {
      secretKeyConfigured: Boolean(secretKey),
      keyMode,
      webhookSecretConfigured: Boolean(webhookSecret),
      webhookSecretFormatOk: webhookSecret.startsWith('whsec_'),
      apiConnected: false,
      webhookEndpointsCount: null,
      webhookMatchesApp: false,
      billingPortalActive: null,
    };

    const stripe = getStripeClient();
    if (!stripe) {
      result.error = 'STRIPE_SECRET_KEY is not set in server secrets.';
      res.json(result);
      return;
    }

    try {
      await stripe.balance.retrieve();
      result.apiConnected = true;
    } catch (err) {
      result.error = err instanceof Error ? err.message : 'Could not authenticate with Stripe API.';
      res.json(result);
      return;
    }

    try {
      const hooks = await stripe.webhookEndpoints.list({ limit: 25 });
      result.webhookEndpointsCount = hooks.data.length;
      result.webhookMatchesApp = hooks.data.some(
        (h) => h.status === 'enabled' && h.url.includes('/api/stripe-webhook')
      );
    } catch {
      // Restricted keys may omit webhook listing permission
      result.webhookEndpointsCount = null;
    }

    try {
      const portals = await stripe.billingPortal.configurations.list({ limit: 10 });
      result.billingPortalActive = portals.data.some((c) => c.active);
    } catch {
      result.billingPortalActive = null;
    }

    res.json(result);
  });

  // Serve locally uploaded affiliate product images live in both dev and production
  app.use(
    '/affiliate-images',
    express.static(IMAGES_DIR, {
      fallthrough: true,
      index: false,
      dotfiles: 'ignore',
      maxAge: '1d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // List images currently stored in public/affiliate-images/
  app.get('/api/affiliate-images', (_req, res) => {
    try {
      const images = listImagesOnDisk();
      res.json({ folder: 'public/affiliate-images', images });
    } catch {
      res.status(500).json({ error: 'Failed to read affiliate image folder.' });
    }
  });

  // Upload a new affiliate product image (verified Admin only, magic-byte checked, max 5MB)
  app.post(
    '/api/affiliate-images/upload',
    express.json({ limit: '8mb' }),
    async (req, res) => {
      const authCheck = await verifyAdminBearer(req.headers.authorization);
      if ('error' in authCheck) {
        res.status(authCheck.status).json({ error: authCheck.error });
        return;
      }

      const body = (req.body ?? {}) as { filename?: unknown; dataBase64?: unknown };
      const rawName = typeof body.filename === 'string' ? body.filename.trim() : '';
      const rawB64 = typeof body.dataBase64 === 'string' ? body.dataBase64.trim() : '';
      if (!rawB64) {
        res.status(400).json({ error: 'No image data received.' });
        return;
      }

      const cleanedB64 = rawB64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      if (!/^[A-Za-z0-9+/=\s]+$/.test(cleanedB64)) {
        res.status(400).json({ error: 'Invalid base64 image payload.' });
        return;
      }

      const buffer = Buffer.from(cleanedB64, 'base64');
      if (buffer.length === 0) {
        res.status(400).json({ error: 'Uploaded file is empty.' });
        return;
      }
      if (buffer.length > MAX_IMAGE_UPLOAD_BYTES) {
        res.status(413).json({ error: 'Image must be 5 MB or smaller.' });
        return;
      }

      const detected = detectImageFormat(new Uint8Array(buffer));
      if (!detected) {
        res.status(415).json({
          error: 'Unsupported file type. Upload a valid PNG, JPEG, WebP, or GIF image.',
        });
        return;
      }

      const safeFilename = buildSafeImageFilename(rawName || 'product-image', detected.ext);
      const targetPath = resolveSafeImagePath(safeFilename);
      if (!targetPath) {
        res.status(400).json({ error: 'Could not construct a safe filename.' });
        return;
      }

      try {
        fs.mkdirSync(IMAGES_DIR, { recursive: true });
        fs.writeFileSync(targetPath, buffer);
        const stat = fs.statSync(targetPath);
        const item: LocalAffiliateImage = {
          filename: safeFilename,
          url: `${AFFILIATE_IMAGES_URL_PREFIX}${safeFilename}`,
          sizeBytes: stat.size,
          updatedAtMs: Math.round(stat.mtimeMs),
        };
        res.status(201).json({ image: item });
      } catch {
        res.status(500).json({ error: 'Failed to save image into the local folder.' });
      }
    }
  );

  // Delete an image from public/affiliate-images/ (verified Admin only)
  app.delete('/api/affiliate-images/:filename', async (req, res) => {
    const authCheck = await verifyAdminBearer(req.headers.authorization);
    if ('error' in authCheck) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const filename = String(req.params.filename ?? '');
    const targetPath = resolveSafeImagePath(filename);
    if (!targetPath) {
      res.status(400).json({ error: 'Invalid image filename.' });
      return;
    }

    try {
      if (!fs.existsSync(targetPath)) {
        res.status(404).json({ error: 'Image file not found.' });
        return;
      }
      fs.unlinkSync(targetPath);
      res.json({ deleted: filename });
    } catch {
      res.status(500).json({ error: 'Could not delete image file.' });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RootShell server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
