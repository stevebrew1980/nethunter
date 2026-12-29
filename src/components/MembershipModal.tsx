import React, { useEffect, useRef, useState } from 'react';
import { sendEmailVerification, User, type MultiFactorResolver, type RecaptchaVerifier } from 'firebase/auth';
import {
  CheckCircle2,
  CreditCard,
  Crown,
  ExternalLink,
  Home,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import {
  formatGbp,
  getPlanById,
  isMembershipActive,
  isUserAdmin,
  MEMBERSHIP_PLANS,
  MembershipPlanId,
  MembershipRecord,
} from '../engine/affiliateTypes';
import { isLifetimeMember } from '../engine/offlineAccess';
import { OfflinePanel } from './OfflinePanel';
import {
  confirmSms2faEnrollment,
  formatAuthError,
  getAuthMethod,
  hasEnrolled2FA,
  requestMembershipPlan,
  resolveSms2faSignIn,
  sendSms2faEnrollmentCode,
  sendSms2faSignInCode,
  signInWithEmailPassword,
  signUpWithEmailPassword,
} from '../services/membershipService';
import {
  fetchStripeBillingStatus,
  openStripeCustomerPortal,
  startStripeCheckout,
} from '../services/stripeService';

interface MembershipModalProps {
  user: User | null;
  membership: MembershipRecord | null;
  billingReturn?: 'success' | 'cancelled' | null;
  onClearBillingReturn?: () => void;
  onGoogleSignIn: () => Promise<void> | void;
  onSignOut: () => Promise<void> | void;
  onMembershipUpdated: (record: MembershipRecord | null) => void;
  onAuthRefresh: () => void;
  onMainMenu?: () => void;
  onClose: () => void;
}

type AuthTab = 'google' | 'email';
type EmailMode = 'signin' | 'signup';

function formatExpiry(ms: number | null): string {
  if (ms === null) return 'Lifetime (never expires)';
  try {
    return new Date(ms).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Active';
  }
}

export const MembershipModal: React.FC<MembershipModalProps> = ({
  user,
  membership,
  billingReturn = null,
  onClearBillingReturn,
  onGoogleSignIn,
  onSignOut,
  onMembershipUpdated,
  onAuthRefresh,
  onMainMenu,
  onClose,
}) => {
  const isAdmin = isUserAdmin(user);
  const isActive = isMembershipActive(membership);
  const isLifetime = isLifetimeMember(membership);
  const authMethod = getAuthMethod(user);
  const enrolled2FA = hasEnrolled2FA(user);

  const [selectedPlan, setSelectedPlan] = useState<MembershipPlanId>(
    membership?.plan ?? 'yearly'
  );
  const [authTab, setAuthTab] = useState<AuthTab>('google');
  const [emailMode, setEmailMode] = useState<EmailMode>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err' | 'info'; text: string } | null>(
    null
  );
  const [stripeConfigured, setStripeConfigured] = useState<boolean | null>(null);
  const [hasBillingPortal, setHasBillingPortal] = useState(false);
  const [externalRedirect, setExternalRedirect] = useState<{ label: string; url: string } | null>(
    null
  );

  // SMS 2FA sign-in challenge state
  const [mfaResolver, setMfaResolver] = useState<MultiFactorResolver | null>(null);
  const [mfaPhoneHint, setMfaPhoneHint] = useState<string>('');
  const [mfaVerificationId, setMfaVerificationId] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const signInVerifierRef = useRef<RecaptchaVerifier | null>(null);

  // SMS 2FA enrollment state (for signed-in email/password users)
  const [showEnroll2FA, setShowEnroll2FA] = useState(false);
  const [enrollPhone, setEnrollPhone] = useState('');
  const [enrollVerificationId, setEnrollVerificationId] = useState<string | null>(null);
  const [enrollCode, setEnrollCode] = useState('');
  const enrollVerifierRef = useRef<RecaptchaVerifier | null>(null);

  const onMembershipUpdatedRef = useRef(onMembershipUpdated);
  onMembershipUpdatedRef.current = onMembershipUpdated;
  const onClearBillingReturnRef = useRef(onClearBillingReturn);
  onClearBillingReturnRef.current = onClearBillingReturn;

  // Sync authoritative Stripe billing state once per signed-in user
  const userId = user?.uid ?? null;
  useEffect(() => {
    let active = true;
    if (!userId) {
      setHasBillingPortal(false);
      return;
    }
    fetchStripeBillingStatus()
      .then((res) => {
        if (!active) return;
        setStripeConfigured(res.configured);
        setHasBillingPortal(res.hasBillingPortal);
        if (res.membership) {
          onMembershipUpdatedRef.current(res.membership);
        }
      })
      .catch(() => {
        if (!active) return;
        setStripeConfigured(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  // Surface checkout return result once when returning from Stripe Checkout
  useEffect(() => {
    if (billingReturn === 'success') {
      setFeedback({
        kind: 'ok',
        text: 'Payment completed. Verifying your subscription with Stripe—ad-free access activates automatically.',
      });
      onClearBillingReturnRef.current?.();
    } else if (billingReturn === 'cancelled') {
      setFeedback({
        kind: 'info',
        text: 'Checkout cancelled. No charge was made—you can subscribe whenever you are ready.',
      });
      onClearBillingReturnRef.current?.();
    }
  }, [billingReturn]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      try {
        signInVerifierRef.current?.clear();
      } catch {
        // Ignore cleanup errors
      }
      try {
        enrollVerifierRef.current?.clear();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [onClose]);

  const clearSignInVerifier = () => {
    try {
      signInVerifierRef.current?.clear();
    } catch {
      // Ignore
    }
    signInVerifierRef.current = null;
  };

  const clearEnrollVerifier = () => {
    try {
      enrollVerifierRef.current?.clear();
    } catch {
      // Ignore
    }
    enrollVerifierRef.current = null;
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!email.trim() || !password) {
      setFeedback({ kind: 'err', text: 'Enter both your email address and password.' });
      return;
    }
    setBusy(true);
    try {
      if (emailMode === 'signup') {
        await signUpWithEmailPassword(email, password);
        onAuthRefresh();
        setShowEnroll2FA(true);
        setFeedback({
          kind: 'ok',
          text: 'Account created. We sent a verification link to your email—verify it first, then add your phone number for SMS 2FA below.',
        });
      } else {
        const res = await signInWithEmailPassword(email, password);
        if (res.mfaResolver) {
          setMfaResolver(res.mfaResolver);
          setMfaPhoneHint(res.phoneHint ?? 'your enrolled phone');
          clearSignInVerifier();
          const sent = await sendSms2faSignInCode(
            res.mfaResolver,
            'recaptcha-signin-container'
          );
          signInVerifierRef.current = sent.verifier;
          setMfaVerificationId(sent.verificationId);
          setFeedback({
            kind: 'info',
            text: `2FA required. Enter the 6-digit SMS code sent to ${res.phoneHint ?? 'your phone'}.`,
          });
        } else {
          onAuthRefresh();
          setFeedback({ kind: 'ok', text: 'Signed in successfully.' });
        }
      }
    } catch (err) {
      setFeedback({ kind: 'err', text: formatAuthError(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyMfaSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaResolver || !mfaVerificationId) return;
    setFeedback(null);
    setBusy(true);
    try {
      await resolveSms2faSignIn(mfaResolver, mfaVerificationId, mfaCode);
      setMfaResolver(null);
      setMfaVerificationId(null);
      setMfaCode('');
      clearSignInVerifier();
      onAuthRefresh();
      setFeedback({ kind: 'ok', text: '2FA verified. You are signed in.' });
    } catch (err) {
      setFeedback({ kind: 'err', text: formatAuthError(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleResendEmailVerification = async () => {
    if (!user) return;
    setFeedback(null);
    setBusy(true);
    try {
      await sendEmailVerification(user);
      setFeedback({
        kind: 'ok',
        text: `Verification link re-sent to ${user.email}. Click the link in your inbox, then refresh status.`,
      });
    } catch (err) {
      setFeedback({ kind: 'err', text: formatAuthError(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshEmailStatus = async () => {
    if (!user) return;
    setBusy(true);
    try {
      await user.reload();
      onAuthRefresh();
      setFeedback({
        kind: user.emailVerified ? 'ok' : 'info',
        text: user.emailVerified
          ? 'Email verified! You can now enroll your phone number for SMS 2FA.'
          : 'Email is not verified yet. Please click the verification link sent to your inbox.',
      });
    } catch (err) {
      setFeedback({ kind: 'err', text: formatAuthError(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleSendEnrollCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!user.emailVerified) {
      setFeedback({
        kind: 'err',
        text: 'Please verify your email address first before enabling SMS 2FA.',
      });
      return;
    }
    setFeedback(null);
    setBusy(true);
    try {
      clearEnrollVerifier();
      const sent = await sendSms2faEnrollmentCode(
        user,
        enrollPhone,
        'recaptcha-enroll-container'
      );
      enrollVerifierRef.current = sent.verifier;
      setEnrollVerificationId(sent.verificationId);
      setFeedback({
        kind: 'info',
        text: `6-digit SMS code sent to ${enrollPhone.trim()}. Enter it below to finish enabling 2FA.`,
      });
    } catch (err) {
      setFeedback({ kind: 'err', text: formatAuthError(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmEnroll2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !enrollVerificationId) return;
    setFeedback(null);
    setBusy(true);
    try {
      await confirmSms2faEnrollment(user, enrollVerificationId, enrollCode);
      setEnrollVerificationId(null);
      setEnrollCode('');
      setEnrollPhone('');
      setShowEnroll2FA(false);
      clearEnrollVerifier();
      onAuthRefresh();
      setFeedback({ kind: 'ok', text: 'SMS 2FA is now enabled on your account.' });
    } catch (err) {
      setFeedback({ kind: 'err', text: formatAuthError(err) });
    } finally {
      setBusy(false);
    }
  };

  const navigateToStripeUrl = (label: string, url: string) => {
    setExternalRedirect({ label, url });
    try {
      window.location.assign(url);
    } catch {
      // If the preview iframe blocks top-frame cross-origin navigation, user can click the fallback link
    }
  };

  const handleSelectPlan = async (planId: MembershipPlanId) => {
    setFeedback(null);
    setExternalRedirect(null);
    setSelectedPlan(planId);
    if (!user) {
      setFeedback({
        kind: 'info',
        text: 'Sign in with Google or email & password below before starting Stripe Checkout.',
      });
      return;
    }
    setBusy(true);
    try {
      const { url } = await startStripeCheckout(planId);
      setFeedback({
        kind: 'info',
        text: 'Redirecting you to secure Stripe Checkout… If your browser blocks the redirect, use the button below.',
      });
      navigateToStripeUrl('Open Stripe Checkout', url);
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not start Stripe Checkout.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleAdminActivate = async () => {
    if (!user || !isAdmin) return;
    setFeedback(null);
    setBusy(true);
    try {
      const plan = getPlanById(selectedPlan);
      const rec = await requestMembershipPlan(selectedPlan, true);
      onMembershipUpdated(rec);
      setFeedback({
        kind: 'ok',
        text: `Admin test activation enabled: ${plan.label} (${formatGbp(plan.priceGbp)}). Affiliate splash screens are hidden.`,
      });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not activate admin test membership.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleManageBilling = async () => {
    setFeedback(null);
    setExternalRedirect(null);
    if (!user) {
      setFeedback({
        kind: 'info',
        text: 'Sign in to access your Stripe billing portal.',
      });
      return;
    }
    setBusy(true);
    try {
      const { url } = await openStripeCustomerPortal();
      setFeedback({
        kind: 'info',
        text: 'Opening Stripe Customer Portal so you can cancel, upgrade, or update your card…',
      });
      navigateToStripeUrl('Open Manage Billing Portal', url);
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not open the Stripe billing portal.',
      });
    } finally {
      setBusy(false);
    }
  };

  const activePlan = getPlanById(selectedPlan);

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/85 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Remove Ads Membership"
      data-testid="membership-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[92vh] bg-[#0a1015] border border-[#2a424d] rounded-xl flex flex-col overflow-hidden shadow-2xl">
        {/* Hidden reCAPTCHA anchors required by Firebase Phone SMS MFA */}
        <div id="recaptcha-signin-container" />
        <div id="recaptcha-enroll-container" />

        {/* Header */}
        <header className="shrink-0 px-5 py-3.5 bg-[#070c10] border-b border-[#1c2e38] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-md bg-[#211a0c] border border-[#5c451b] flex items-center justify-center shrink-0">
              <Crown className="w-4 h-4 text-[#f2b84b]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base text-[#edf7f4] leading-tight">
                Remove Ads &amp; Go Ad-Free
              </h2>
              <p className="text-[11px] text-[#8ea6a0] truncate">
                Every membership removes affiliate splash screens and includes app updates
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onMainMenu && (
              <button
                type="button"
                onClick={onMainMenu}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#243d46] bg-[#0e171d] text-xs font-medium text-[#d8e7e2] hover:text-[#34f5a8] hover:border-[#34f5a8] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Main Menu</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Remove Ads dialog"
              className="p-1.5 rounded text-[#8ea6a0] hover:text-[#e6f5ef] hover:bg-[#142028] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Active Subscription Banner */}
          {isActive && membership && (
            <div className="p-3.5 rounded-lg bg-[#0e221b] border border-[#29684e] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="w-5 h-5 text-[#34f5a8] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#34f5a8]">
                    Ad-Free Active — {getPlanById(membership.plan).label}
                  </div>
                  <p className="text-[11px] text-[#b8cfc9] truncate">
                    {formatExpiry(membership.expiresAtMs)} · Includes all app updates
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-mono-term text-[#34f5a8]">
                  {formatGbp(membership.priceGbp)}
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleManageBilling}
                  data-testid="manage-billing-btn"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#143328] hover:bg-[#1b4436] border border-[#2f7d5d] text-[11px] font-semibold text-[#e6f5ef] cursor-pointer disabled:opacity-60"
                >
                  <CreditCard className="w-3.5 h-3.5 text-[#34f5a8]" aria-hidden="true" />
                  <span>Manage Billing</span>
                </button>
              </div>
            </div>
          )}

          {/* Pending Payment Banner */}
          {!isActive && membership?.status === 'pending_payment' && (
            <div className="p-3.5 rounded-lg bg-[#211a0c] border border-[#5c451b] text-xs text-[#f2b84b] space-y-1">
              <div className="font-semibold">
                Pending payment: {getPlanById(membership.plan).label} ({formatGbp(membership.priceGbp)})
              </div>
              <p className="text-[11px] text-[#d9c192] leading-relaxed">
                Complete checkout below via Stripe to activate your ad-free access immediately.
              </p>
            </div>
          )}

          {/* Status Feedback */}
          {feedback && (
            <div
              role="status"
              className={`px-3.5 py-2.5 rounded-md border text-xs leading-relaxed flex flex-wrap items-center justify-between gap-2 ${
                feedback.kind === 'ok'
                  ? 'bg-[#0f241c] border-[#29684e] text-[#34f5a8]'
                  : feedback.kind === 'err'
                  ? 'bg-[#261214] border-[#662c31] text-[#ff878f]'
                  : 'bg-[#0e1f29] border-[#274d5f] text-[#8cdfff]'
              }`}
            >
              <span>{feedback.text}</span>
              {externalRedirect && (
                <a
                  href={externalRedirect.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#f2b84b] hover:bg-[#f7c86b] text-[#070b0e] font-bold text-[11px] whitespace-nowrap"
                >
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  <span>{externalRedirect.label}</span>
                </a>
              )}
            </div>
          )}

          {/* 3-Tier GBP Membership Plans */}
          <section className="space-y-3" aria-label="Membership plans">
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
              {MEMBERSHIP_PLANS.map((plan) => {
                const isSelected = selectedPlan === plan.id;
                const isCurrentActive = isActive && membership?.plan === plan.id;
                return (
                  <article
                    key={plan.id}
                    className={`rounded-lg border p-4 flex flex-col justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'bg-[#101c24] border-[#f2b84b]'
                        : 'bg-[#0c141a] border-[#1f323d] hover:border-[#345160]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-display font-bold text-sm text-[#edf7f4]">
                          {plan.label}
                        </span>
                        {plan.badge && (
                          <span className="px-1.5 py-0.5 rounded bg-[#241b0c] border border-[#5c451b] text-[10px] font-semibold text-[#f2b84b] whitespace-nowrap">
                            {plan.badge}
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display font-bold text-2xl text-[#34f5a8] tabular-nums">
                          {formatGbp(plan.priceGbp)}
                        </span>
                        <span className="text-[11px] font-mono-term text-[#8ea6a0]">
                          {plan.id === 'monthly'
                            ? '/ month'
                            : plan.id === 'yearly'
                            ? '/ year'
                            : 'one-time'}
                        </span>
                      </div>

                      {plan.savingsNote && (
                        <p className="text-[11px] font-medium text-[#f2b84b]">{plan.savingsNote}</p>
                      )}

                      <ul className="space-y-1.5 pt-1">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-1.5 text-[11px] text-[#b4c8c2] leading-snug">
                            <Sparkles className="w-3 h-3 text-[#34f5a8] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={busy || isCurrentActive}
                      onClick={() => handleSelectPlan(plan.id)}
                      data-testid={`subscribe-btn-${plan.id}`}
                      className={`w-full py-2 px-3 rounded-md text-xs font-bold font-display tracking-wide transition-colors cursor-pointer disabled:opacity-60 ${
                        isCurrentActive
                          ? 'bg-[#122b22] text-[#34f5a8] border border-[#29684e]'
                          : isSelected
                          ? 'bg-[#f2b84b] hover:bg-[#f7c86b] text-[#070b0e]'
                          : 'bg-[#13222b] hover:bg-[#1a2e3a] text-[#e6f5ef] border border-[#284454]'
                      }`}
                    >
                      {isCurrentActive
                        ? 'Current Plan'
                        : plan.id === 'lifetime'
                        ? `Buy Lifetime — ${formatGbp(plan.priceGbp)}`
                        : `Subscribe — ${plan.billingLabel}`}
                    </button>
                  </article>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7d9891] leading-relaxed">
              <span>
                Selected: <span className="text-[#e6f5ef] font-semibold">{activePlan.label}</span> ({activePlan.billingLabel}). Secure card checkout powered by Stripe.
                {stripeConfigured === false && (
                  <span className="text-[#f2b84b]"> (Stripe server keys not set yet.)</span>
                )}
              </span>
              {isAdmin && user && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleAdminActivate}
                  className="text-[11px] font-medium text-[#34f5a8] hover:underline cursor-pointer disabled:opacity-60"
                >
                  Admin: activate {activePlan.label} without charge
                </button>
              )}
            </div>
          </section>

          {/* Account & 2FA Section */}
          <section className="rounded-lg bg-[#0c1319] border border-[#1f323d] p-4 space-y-4">
            {user ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-semibold text-[#e6f5ef] truncate">
                      Signed in as {user.email}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#8ea6a0]">
                      <span>{authMethod === 'password' ? 'Email & Password' : 'Google Account'}</span>
                      <span aria-hidden="true">·</span>
                      <span className={user.emailVerified ? 'text-[#34f5a8]' : 'text-[#f2b84b]'}>
                        {user.emailVerified ? 'Email verified' : 'Email not verified'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={enrolled2FA || authMethod === 'google' ? 'text-[#34f5a8]' : 'text-[#f2b84b]'}>
                        {authMethod === 'google'
                          ? 'Protected by Google 2FA'
                          : enrolled2FA
                          ? 'SMS 2FA enabled'
                          : 'SMS 2FA not set up'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {(hasBillingPortal || isActive) && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleManageBilling}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#274d5f] bg-[#0e1f29] text-[11px] font-medium text-[#8cdfff] hover:border-[#4cd8ff] cursor-pointer disabled:opacity-60"
                      >
                        <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Manage Billing</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onSignOut()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#3a2626] bg-[#1e1212] text-[11px] font-medium text-[#ff878f] hover:border-[#ff6f7b] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>

                {/* Email verification + SMS 2FA setup controls for password accounts */}
                {authMethod === 'password' && (
                  <div className="pt-2 border-t border-[#192831] space-y-3">
                    {!user.emailVerified && (
                      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded bg-[#1a140a] border border-[#5c451b] text-[11px] text-[#f2b84b]">
                        <span>Verify your email link first to unlock SMS 2FA enrollment.</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={handleResendEmailVerification}
                            className="px-2.5 py-1 rounded border border-[#5c451b] hover:border-[#f2b84b] text-[#f2b84b] cursor-pointer"
                          >
                            Resend Email
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={handleRefreshEmailStatus}
                            className="px-2.5 py-1 rounded bg-[#f2b84b] text-[#070b0e] font-semibold cursor-pointer"
                          >
                            I Verified It
                          </button>
                        </div>
                      </div>
                    )}

                    {!enrolled2FA && (
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs text-[#e6f5ef] font-medium">
                            <Smartphone className="w-4 h-4 text-[#4cd8ff]" aria-hidden="true" />
                            <span>Two-Factor Authentication (SMS Code)</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowEnroll2FA((v) => !v)}
                            className="text-[11px] text-[#4cd8ff] hover:underline cursor-pointer"
                          >
                            {showEnroll2FA ? 'Hide setup' : 'Enable SMS 2FA'}
                          </button>
                        </div>

                        {showEnroll2FA && (
                          <div className="p-3 rounded-md bg-[#080e13] border border-[#1f3440] space-y-2.5">
                            {!enrollVerificationId ? (
                              <form onSubmit={handleSendEnrollCode} className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="tel"
                                  required
                                  value={enrollPhone}
                                  onChange={(e) => setEnrollPhone(e.target.value)}
                                  placeholder="+447700900123"
                                  className="flex-1 px-3 py-2 rounded bg-[#0c141a] border border-[#243c47] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#4cd8ff]"
                                />
                                <button
                                  type="submit"
                                  disabled={busy || !user.emailVerified}
                                  className="px-4 py-2 rounded bg-[#4cd8ff] hover:bg-[#70e1ff] disabled:opacity-50 text-[#070b0e] text-xs font-bold cursor-pointer whitespace-nowrap"
                                >
                                  Send SMS Code
                                </button>
                              </form>
                            ) : (
                              <form onSubmit={handleConfirmEnroll2FA} className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  pattern="[0-9]{6}"
                                  maxLength={6}
                                  required
                                  value={enrollCode}
                                  onChange={(e) => setEnrollCode(e.target.value.replace(/\D/g, ''))}
                                  placeholder="6-digit SMS code"
                                  className="flex-1 px-3 py-2 rounded bg-[#0c141a] border border-[#243c47] text-xs font-mono-term tracking-widest text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8]"
                                />
                                <button
                                  type="submit"
                                  disabled={busy || enrollCode.length < 6}
                                  className="px-4 py-2 rounded bg-[#34f5a8] hover:bg-[#5df7ba] disabled:opacity-50 text-[#070b0e] text-xs font-bold cursor-pointer whitespace-nowrap"
                                >
                                  Verify &amp; Enable
                                </button>
                              </form>
                            )}
                            <p className="text-[10px] text-[#7d9891]">
                              Uses Firebase SMS Multi-Factor Authentication. Enter your phone number with country code (e.g. +44 for UK).
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1b2c35] pb-2">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#34f5a8]" aria-hidden="true" />
                    <span className="text-xs font-semibold text-[#e6f5ef]">
                      Sign in or create an account to save your membership
                    </span>
                  </div>
                  <div className="flex items-center gap-1" role="tablist" aria-label="Sign in method">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authTab === 'google'}
                      onClick={() => {
                        setAuthTab('google');
                        setFeedback(null);
                      }}
                      className={`px-3 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                        authTab === 'google'
                          ? 'bg-[#122b22] text-[#34f5a8] border border-[#29684e]'
                          : 'text-[#8ea6a0] hover:text-[#e6f5ef]'
                      }`}
                    >
                      Google
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authTab === 'email'}
                      onClick={() => {
                        setAuthTab('email');
                        setFeedback(null);
                      }}
                      className={`px-3 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                        authTab === 'email'
                          ? 'bg-[#0e2029] text-[#4cd8ff] border border-[#274d5f]'
                          : 'text-[#8ea6a0] hover:text-[#e6f5ef]'
                      }`}
                    >
                      Email &amp; 2FA
                    </button>
                  </div>
                </div>

                {authTab === 'google' ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-[#91aaa3] leading-relaxed">
                      Fastest option — links your {activePlan.label} subscription to your Google account across devices.
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        setFeedback(null);
                        try {
                          await onGoogleSignIn();
                        } catch (err) {
                          setFeedback({ kind: 'err', text: formatAuthError(err) });
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#34f5a8] hover:bg-[#5df7ba] disabled:opacity-60 text-[#070b0e] text-xs font-bold font-display tracking-wide cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Continue with Google</span>
                    </button>
                  </div>
                ) : mfaResolver ? (
                  /* 2FA Sign-In Challenge */
                  <form onSubmit={handleVerifyMfaSignIn} className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-[#4cd8ff] font-medium">
                      <KeyRound className="w-4 h-4" aria-hidden="true" />
                      <span>Enter 6-digit SMS code sent to {mfaPhoneHint}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{6}"
                        maxLength={6}
                        required
                        value={mfaCode}
                        onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="000000"
                        className="flex-1 px-3 py-2 rounded bg-[#080e12] border border-[#243c47] text-sm font-mono-term tracking-[0.25em] text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8]"
                      />
                      <button
                        type="submit"
                        disabled={busy || mfaCode.length < 6}
                        className="px-5 py-2 rounded bg-[#34f5a8] hover:bg-[#5df7ba] disabled:opacity-50 text-[#070b0e] text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        Verify Code
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMfaResolver(null);
                          setMfaVerificationId(null);
                          setMfaCode('');
                          clearSignInVerifier();
                        }}
                        className="px-3 py-2 rounded border border-[#243c47] text-xs text-[#8ea6a0] hover:text-[#e6f5ef] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleEmailAuth} className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-[#8ea6a0] flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#4cd8ff]" aria-hidden="true" />
                        <span>
                          {emailMode === 'signup'
                            ? 'Create account (email verification + optional SMS 2FA)'
                            : 'Sign in with email & password (supports SMS 2FA)'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEmailMode((m) => (m === 'signup' ? 'signin' : 'signup'))
                        }
                        className="text-[#4cd8ff] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        {emailMode === 'signup' ? 'Have an account? Sign In' : 'Create account'}
                      </button>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3 py-2 rounded bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#4cd8ff]"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        autoComplete={emailMode === 'signup' ? 'new-password' : 'current-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={emailMode === 'signup' ? 'Password (min 6 chars)' : 'Password'}
                        className="w-full px-3 py-2 rounded bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#4cd8ff]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[10px] text-[#7d9891]">
                        New accounts receive an email verification link; SMS 2FA can be enabled right after verifying.
                      </p>
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-4 py-2 rounded-md bg-[#4cd8ff] hover:bg-[#70e1ff] disabled:opacity-60 text-[#070b0e] text-xs font-bold font-display cursor-pointer whitespace-nowrap"
                      >
                        {busy
                          ? 'Please wait…'
                          : emailMode === 'signup'
                          ? 'Create Account'
                          : 'Sign In'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </section>

          {/* Lifetime Offline Use & App Install Instructions */}
          <OfflinePanel
            isLifetime={isLifetime}
            onSelectLifetime={() => setSelectedPlan('lifetime')}
          />
        </div>
      </div>
    </div>
  );
};
