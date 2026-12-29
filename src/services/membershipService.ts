import {
  createUserWithEmailAndPassword,
  getMultiFactorResolver,
  multiFactor,
  PhoneAuthProvider,
  PhoneMultiFactorGenerator,
  RecaptchaVerifier,
  sendEmailVerification,
  signInWithEmailAndPassword,
  User,
  type MultiFactorError,
  type MultiFactorResolver,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  getPlanById,
  getPlanExpiryMs,
  isMembershipActive,
  isUserAdmin,
  MembershipPlanId,
  MembershipRecord,
  MembershipStatus,
} from '../engine/affiliateTypes';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

const MEMBERSHIPS_COLLECTION = 'memberships';
const MEMBERSHIP_CACHE_KEY = 'rootshell_membership_cache_v1';

export function loadCachedMembership(userId?: string | null): MembershipRecord | null {
  try {
    const raw = localStorage.getItem(MEMBERSHIP_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MembershipRecord;
    if (userId && parsed.userId !== userId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCachedMembership(record: MembershipRecord | null): void {
  try {
    if (!record) {
      localStorage.removeItem(MEMBERSHIP_CACHE_KEY);
    } else {
      localStorage.setItem(MEMBERSHIP_CACHE_KEY, JSON.stringify(record));
    }
  } catch {
    // Ignore quota errors
  }
}

function mapDocToMembership(userId: string, data: Record<string, unknown>): MembershipRecord {
  const plan: MembershipPlanId =
    data.plan === 'yearly' || data.plan === 'lifetime' ? data.plan : 'monthly';
  const status: MembershipStatus =
    data.status === 'active' ||
    data.status === 'pending_payment' ||
    data.status === 'expired' ||
    data.status === 'cancelled'
      ? data.status
      : 'pending_payment';
  return {
    userId: String(data.userId ?? userId),
    email: String(data.email ?? ''),
    plan,
    priceGbp: getPlanById(plan).priceGbp,
    status,
    includesUpdates: data.includesUpdates !== false,
    expiresAtMs: typeof data.expiresAtMs === 'number' ? data.expiresAtMs : null,
    authMethod: data.authMethod === 'password' ? 'password' : 'google',
    twoFactorEnabled: Boolean(data.twoFactorEnabled),
  };
}

export async function fetchUserMembership(userId: string): Promise<MembershipRecord | null> {
  try {
    const snap = await getDoc(doc(db, MEMBERSHIPS_COLLECTION, userId));
    if (!snap.exists()) {
      saveCachedMembership(null);
      return null;
    }
    const rec = mapDocToMembership(userId, snap.data());
    saveCachedMembership(rec);
    return rec;
  } catch {
    return loadCachedMembership(userId);
  }
}

export async function fetchAllMemberships(): Promise<MembershipRecord[]> {
  const user = auth.currentUser;
  if (!isUserAdmin(user)) return [];
  try {
    const q = query(collection(db, MEMBERSHIPS_COLLECTION), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToMembership(d.id, d.data()));
  } catch {
    return [];
  }
}

export function getAuthMethod(user: User | null): 'google' | 'password' {
  if (!user) return 'google';
  const hasPassword = user.providerData?.some((p) => p.providerId === 'password');
  return hasPassword ? 'password' : 'google';
}

export function hasEnrolled2FA(user: User | null): boolean {
  if (!user) return false;
  try {
    return multiFactor(user).enrolledFactors.length > 0;
  } catch {
    return false;
  }
}

/**
 * Submits a membership plan request for the signed-in user.
 * Non-admin accounts create a 'pending_payment' record awaiting payment gateway confirmation or admin approval.
 * The app administrator can activate any plan immediately for testing or fulfillment.
 */
export async function requestMembershipPlan(
  planId: MembershipPlanId,
  activateImmediately = false
): Promise<MembershipRecord> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first to select a membership plan.');
  }
  const plan = getPlanById(planId);
  const canActivate = activateImmediately && isUserAdmin(user);
  const status: MembershipStatus = canActivate ? 'active' : 'pending_payment';
  const expiresAtMs = getPlanExpiryMs(planId);
  const authMethod = getAuthMethod(user);
  const twoFactorEnabled = hasEnrolled2FA(user);

  const record: MembershipRecord = {
    userId: user.uid,
    email: (user.email ?? '').slice(0, 160),
    plan: planId,
    priceGbp: plan.priceGbp,
    status,
    includesUpdates: true,
    expiresAtMs,
    authMethod,
    twoFactorEnabled,
  };

  const docPath = `${MEMBERSHIPS_COLLECTION}/${user.uid}`;
  const ref = doc(db, MEMBERSHIPS_COLLECTION, user.uid);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        plan: record.plan,
        priceGbp: record.priceGbp,
        status: record.status,
        expiresAtMs: record.expiresAtMs,
        authMethod: record.authMethod,
        twoFactorEnabled: record.twoFactorEnabled,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...record,
        updatedAt: serverTimestamp(),
      });
    }
    saveCachedMembership(record);
    return record;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, docPath);
  }
}

export async function adminSetMembershipStatus(
  targetUserId: string,
  planId: MembershipPlanId,
  status: MembershipStatus,
  email: string
): Promise<MembershipRecord> {
  const admin = auth.currentUser;
  if (!isUserAdmin(admin)) {
    throw new Error('Administrator privileges are required to update membership status.');
  }
  const plan = getPlanById(planId);
  const expiresAtMs = status === 'active' ? getPlanExpiryMs(planId) : Date.now();
  const docPath = `${MEMBERSHIPS_COLLECTION}/${targetUserId}`;
  const ref = doc(db, MEMBERSHIPS_COLLECTION, targetUserId);

  try {
    const existing = await getDoc(ref);
    const prev = existing.exists() ? mapDocToMembership(targetUserId, existing.data()) : null;
    const record: MembershipRecord = {
      userId: targetUserId,
      email: (email || prev?.email || '').slice(0, 160),
      plan: planId,
      priceGbp: plan.priceGbp,
      status,
      includesUpdates: true,
      expiresAtMs,
      authMethod: prev?.authMethod ?? 'google',
      twoFactorEnabled: prev?.twoFactorEnabled ?? false,
    };
    if (existing.exists()) {
      await updateDoc(ref, {
        plan: record.plan,
        priceGbp: record.priceGbp,
        status: record.status,
        expiresAtMs: record.expiresAtMs,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...record,
        updatedAt: serverTimestamp(),
      });
    }
    if (admin?.uid === targetUserId) {
      saveCachedMembership(isMembershipActive(record) ? record : null);
    }
    return record;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, docPath);
  }
}

// ---------- Email/Password Authentication & Real Firebase SMS 2FA ----------

export async function signUpWithEmailPassword(
  email: string,
  password: string
): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await sendEmailVerification(cred.user);
  return cred.user;
}

export interface EmailSignInResult {
  user?: User;
  mfaResolver?: MultiFactorResolver;
  phoneHint?: string;
}

export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<EmailSignInResult> {
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return { user: cred.user };
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code ?? '')
        : '';
    if (code === 'auth/multi-factor-auth-required') {
      const resolver = getMultiFactorResolver(auth, err as MultiFactorError);
      const hint = resolver.hints[0];
      const phoneHint =
        hint && 'phoneNumber' in hint ? String(hint.phoneNumber ?? '') : undefined;
      return { mfaResolver: resolver, phoneHint };
    }
    throw err;
  }
}

export function createRecaptchaVerifier(containerId: string): RecaptchaVerifier {
  return new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
  });
}

export async function sendSms2faEnrollmentCode(
  user: User,
  phoneNumber: string,
  recaptchaContainerId: string
): Promise<{ verificationId: string; verifier: RecaptchaVerifier }> {
  const session = await multiFactor(user).getSession();
  const verifier = createRecaptchaVerifier(recaptchaContainerId);
  const phoneAuthProvider = new PhoneAuthProvider(auth);
  const verificationId = await phoneAuthProvider.verifyPhoneNumber(
    { phoneNumber: phoneNumber.trim(), session },
    verifier
  );
  return { verificationId, verifier };
}

export async function confirmSms2faEnrollment(
  user: User,
  verificationId: string,
  code: string,
  label = 'Primary Phone'
): Promise<void> {
  const cred = PhoneAuthProvider.credential(verificationId, code.trim());
  const assertion = PhoneMultiFactorGenerator.assertion(cred);
  await multiFactor(user).enroll(assertion, label);
}

export async function sendSms2faSignInCode(
  resolver: MultiFactorResolver,
  recaptchaContainerId: string
): Promise<{ verificationId: string; verifier: RecaptchaVerifier }> {
  const verifier = createRecaptchaVerifier(recaptchaContainerId);
  const phoneInfoOptions = {
    multiFactorHint: resolver.hints[0],
    session: resolver.session,
  };
  const phoneAuthProvider = new PhoneAuthProvider(auth);
  const verificationId = await phoneAuthProvider.verifyPhoneNumber(phoneInfoOptions, verifier);
  return { verificationId, verifier };
}

export async function resolveSms2faSignIn(
  resolver: MultiFactorResolver,
  verificationId: string,
  code: string
): Promise<User> {
  const cred = PhoneAuthProvider.credential(verificationId, code.trim());
  const assertion = PhoneMultiFactorGenerator.assertion(cred);
  const userCred = await resolver.resolveSignIn(assertion);
  return userCred.user;
}

export function formatAuthError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password).';
    case 'auth/unsupported-first-factor':
    case 'auth/missing-multi-factor-session':
      return 'SMS 2FA requires Identity Platform / Phone MFA enabled in Firebase Console (Authentication → Settings → Multi-factor authentication).';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email. Switch to Sign In instead.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Incorrect email or password.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/invalid-phone-number':
      return 'Enter your phone number in international format (e.g. +447700900123).';
    case 'auth/invalid-verification-code':
      return 'That 6-digit verification code is incorrect. Please check and try again.';
    case 'auth/unverified-email':
      return 'Please verify your email address first using the link sent to your inbox.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}
