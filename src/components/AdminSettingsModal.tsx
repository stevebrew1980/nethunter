import React, { useCallback, useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  CheckCircle2,
  CreditCard,
  Crown,
  ExternalLink,
  Eye,
  EyeOff,
  FolderOpen,
  Home,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AFFILIATE_CATEGORIES,
  AffiliateCategory,
  AffiliateProduct,
  formatGbp,
  getPlanById,
  isMembershipActive,
  isUserAdmin,
  isValidHttpsUrl,
  MembershipPlanId,
  MembershipRecord,
  PRODUCT_LIMITS,
  sanitizeSplashConfig,
  SPLASH_ACCENTS,
  SPLASH_LIMITS,
  SplashAccent,
  SplashConfig,
  validateAndSanitizeProduct,
} from '../engine/affiliateTypes';
import {
  deleteAffiliateProduct,
  saveSplashConfig,
  upsertAffiliateProduct,
} from '../services/affiliateService';
import {
  verifyStripeConnection,
  type StripeConnectionCheck,
} from '../services/stripeService';
import {
  adminSetMembershipStatus,
  fetchAllMemberships,
} from '../services/membershipService';
import {
  isValidImageSource,
  type LocalAffiliateImage,
} from '../engine/affiliateImages';
import {
  listLocalAffiliateImages,
  uploadAffiliateImage,
} from '../services/affiliateImageService';
import { AffiliateImagesTab } from './AffiliateImagesTab';
import { AffiliateStatsTab } from './AffiliateStatsTab';

interface AdminSettingsModalProps {
  user: User | null;
  splashConfig: SplashConfig;
  products: AffiliateProduct[];
  membership?: MembershipRecord | null;
  onMembershipChanged?: (next: MembershipRecord | null) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onSplashConfigSaved: (next: SplashConfig) => void;
  onProductsChanged: (next: AffiliateProduct[]) => void;
  onPreviewSplash: (draftConfig: SplashConfig) => void;
  onRefreshFromCloud: () => Promise<void>;
  onMainMenu?: () => void;
  onClose: () => void;
}

type AdminTab = 'splash' | 'products' | 'images' | 'stats' | 'memberships';

const EMPTY_FORM: {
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
} = {
  id: '',
  title: '',
  description: '',
  category: 'Hardware',
  affiliateUrl: '',
  imageUrl: '',
  priceLabel: '',
  badge: '',
  sortOrder: 10,
  active: true,
  featured: false,
};

export const AdminSettingsModal: React.FC<AdminSettingsModalProps> = ({
  user,
  splashConfig,
  products,
  membership = null,
  onMembershipChanged,
  onSignIn,
  onSignOut,
  onSplashConfigSaved,
  onProductsChanged,
  onPreviewSplash,
  onRefreshFromCloud,
  onMainMenu,
  onClose,
}) => {
  const isAdmin = isUserAdmin(user);
  const [tab, setTab] = useState<AdminTab>('splash');
  const [draft, setDraft] = useState<SplashConfig>(splashConfig);
  const [savingSplash, setSavingSplash] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [memberships, setMemberships] = useState<MembershipRecord[]>([]);
  const [loadingMemberships, setLoadingMemberships] = useState(false);
  const [imageFolder, setImageFolder] = useState('public/affiliate-images');
  const [localImages, setLocalImages] = useState<LocalAffiliateImage[]>([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [uploadingFormImage, setUploadingFormImage] = useState(false);
  const [showFolderPicker, setShowFolderPicker] = useState(false);
  const [checkingStripe, setCheckingStripe] = useState(false);
  const [stripeCheck, setStripeCheck] = useState<StripeConnectionCheck | null>(null);
  const productFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleVerifyStripe = async () => {
    setCheckingStripe(true);
    setStatusMsg(null);
    try {
      const res = await verifyStripeConnection();
      setStripeCheck(res);
      if (res.apiConnected) {
        setStatusMsg({
          kind: 'ok',
          text: `Stripe API connected (${res.keyMode} mode).`,
        });
      } else {
        setStatusMsg({
          kind: 'err',
          text: res.error || 'Stripe API connection failed.',
        });
      }
    } catch (err) {
      setStatusMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not verify Stripe connection.',
      });
    } finally {
      setCheckingStripe(false);
    }
  };

  const loadLocalImages = useCallback(async () => {
    setLoadingImages(true);
    try {
      const res = await listLocalAffiliateImages();
      setImageFolder(res.folder);
      setLocalImages(res.images);
    } catch {
      // Keep current list silently if endpoint temporarily unavailable
    } finally {
      setLoadingImages(false);
    }
  }, []);

  const loadMemberships = async () => {
    setLoadingMemberships(true);
    try {
      const list = await fetchAllMemberships();
      setMemberships(list);
    } finally {
      setLoadingMemberships(false);
    }
  };

  useEffect(() => {
    if (isAdmin && tab === 'memberships') {
      loadMemberships();
    }
    if (isAdmin && (tab === 'images' || tab === 'products')) {
      loadLocalImages();
    }
  }, [isAdmin, tab, loadLocalImages]);

  const handleUploadFormImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStatusMsg(null);
    setUploadingFormImage(true);
    try {
      const saved = await uploadAffiliateImage(file);
      setLocalImages((prev) => [saved, ...prev.filter((i) => i.filename !== saved.filename)]);
      setForm((f) => ({ ...f, imageUrl: saved.url }));
      setShowFolderPicker(false);
      setStatusMsg({ kind: 'ok', text: `Uploaded "${saved.filename}" to ${imageFolder}/.` });
    } catch (err) {
      setStatusMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not upload image.',
      });
    } finally {
      setUploadingFormImage(false);
    }
  };

  useEffect(() => {
    setDraft(splashConfig);
  }, [splashConfig]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSaveSplash = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setSavingSplash(true);
    try {
      const clean = sanitizeSplashConfig(draft);
      const saved = await saveSplashConfig(clean);
      onSplashConfigSaved(saved);
      setDraft(saved);
      setStatusMsg({ kind: 'ok', text: 'Splash screen settings saved to cloud.' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save splash settings.';
      setStatusMsg({ kind: 'err', text: msg });
    } finally {
      setSavingSplash(false);
    }
  };

  const openNewProductForm = () => {
    setStatusMsg(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: (products.length + 1) * 10,
    });
    setFormOpen(true);
  };

  const openEditProductForm = (product: AffiliateProduct) => {
    setStatusMsg(null);
    setForm({
      id: product.id,
      title: product.title,
      description: product.description,
      category: product.category,
      affiliateUrl: product.affiliateUrl,
      imageUrl: product.imageUrl,
      priceLabel: product.priceLabel,
      badge: product.badge,
      sortOrder: product.sortOrder,
      active: product.active,
      featured: product.featured,
    });
    setFormOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const check = validateAndSanitizeProduct(form);
    if (!check.valid || !check.product) {
      setStatusMsg({ kind: 'err', text: check.error ?? 'Please check your product details.' });
      return;
    }

    setSavingProduct(true);
    try {
      const saved = await upsertAffiliateProduct(check.product);
      const exists = products.some((p) => p.id === saved.id);
      const updated = exists
        ? products.map((p) => (p.id === saved.id ? saved : p))
        : [...products, saved];
      onProductsChanged(updated);
      setFormOpen(false);
      setForm(EMPTY_FORM);
      setStatusMsg({
        kind: 'ok',
        text: exists ? `Updated "${saved.title}".` : `Added "${saved.title}" to splash screen.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save product.';
      setStatusMsg({ kind: 'err', text: msg });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleActive = async (product: AffiliateProduct) => {
    setStatusMsg(null);
    try {
      const saved = await upsertAffiliateProduct({ ...product, active: !product.active });
      onProductsChanged(products.map((p) => (p.id === saved.id ? saved : p)));
      setStatusMsg({
        kind: 'ok',
        text: saved.active ? `Enabled "${saved.title}".` : `Paused "${saved.title}".`,
      });
    } catch (err) {
      setStatusMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not update product visibility.',
      });
    }
  };

  const handleToggleFeatured = async (product: AffiliateProduct) => {
    setStatusMsg(null);
    try {
      const saved = await upsertAffiliateProduct({ ...product, featured: !product.featured });
      onProductsChanged(products.map((p) => (p.id === saved.id ? saved : p)));
    } catch (err) {
      setStatusMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not update featured state.',
      });
    }
  };

  const handleDeleteProduct = async (product: AffiliateProduct) => {
    setStatusMsg(null);
    try {
      await deleteAffiliateProduct(product.id);
      onProductsChanged(products.filter((p) => p.id !== product.id));
      setStatusMsg({ kind: 'ok', text: `Removed "${product.title}".` });
    } catch (err) {
      setStatusMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not delete product.',
      });
    }
  };

  const handleAdminMembershipChange = async (
    targetUserId: string,
    plan: MembershipPlanId,
    status: 'active' | 'cancelled',
    email: string
  ) => {
    setStatusMsg(null);
    try {
      const updated = await adminSetMembershipStatus(targetUserId, plan, status, email);
      setMemberships((prev) => {
        const exists = prev.some((m) => m.userId === targetUserId);
        return exists
          ? prev.map((m) => (m.userId === targetUserId ? updated : m))
          : [updated, ...prev];
      });
      if (user?.uid === targetUserId) {
        onMembershipChanged?.(status === 'active' ? updated : null);
      }
      setStatusMsg({
        kind: 'ok',
        text:
          status === 'active'
            ? `Activated ${getPlanById(plan).label} for ${email || targetUserId}.`
            : `Revoked ad-free status for ${email || targetUserId}.`,
      });
    } catch (err) {
      setStatusMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not update membership.',
      });
    }
  };

  const activeCount = products.filter((p) => p.active).length;
  const adminHasActivePass = isMembershipActive(membership);

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/80 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="App Admin Settings"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[90vh] bg-[#0b1116] border border-[#243b47] rounded-xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <header className="shrink-0 px-5 py-3.5 bg-[#080e12] border-b border-[#1d303a] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-md bg-[#11261f] border border-[#255945] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#34f5a8]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base text-[#edf7f4] leading-tight">
                Admin Settings
              </h2>
              <p className="text-[11px] text-[#7d9891] truncate">
                {isAdmin && user?.email
                  ? `Administrator: ${user.email}`
                  : 'Splash screen & affiliate product manager'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onMainMenu && (
              <button
                type="button"
                onClick={onMainMenu}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#243d46] bg-[#0e171d] text-[11px] font-medium text-[#d8e7e2] hover:text-[#34f5a8] hover:border-[#34f5a8] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Main Menu</span>
              </button>
            )}
            {isAdmin && (
              <button
                type="button"
                onClick={() => onPreviewSplash(sanitizeSplashConfig(draft))}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#274d5f] bg-[#0e1f29] text-[11px] font-semibold text-[#4cd8ff] hover:border-[#4cd8ff] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Preview Splash</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin settings"
              className="p-1.5 rounded text-[#8ea6a0] hover:text-[#e6f5ef] hover:bg-[#142028] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Auth Gate if not signed in as verified administrator */}
        {!isAdmin ? (
          <div className="p-8 flex flex-col items-center text-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#132029] border border-[#253f4d] flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#f2b84b]" aria-hidden="true" />
            </div>
            <div className="space-y-1.5 max-w-md">
              <h3 className="font-display font-semibold text-lg text-[#e6f5ef]">
                {user ? 'Administrator Access Required' : 'Sign In as App Administrator'}
              </h3>
              <p className="text-xs text-[#91aaa3] leading-relaxed">
                {user
                  ? `Signed in as ${user.email ?? 'unknown account'}. Only the verified app administrator account can modify the splash screen and affiliate products.`
                  : 'Sign in with your administrator Google account to customize the launch splash screen and manage affiliate linked products.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {user ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#3a2626] bg-[#1e1212] text-xs font-medium text-[#ff878f] hover:border-[#ff6f7b] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#34f5a8] hover:bg-[#5df7ba] text-[#070b0e] text-xs font-bold font-display tracking-wide cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Sign In with Google</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-md border border-[#22353d] text-xs text-[#8ea6a0] hover:text-[#e6f5ef] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <nav
              className="shrink-0 flex items-center justify-between gap-2 px-5 bg-[#090f14] border-b border-[#1b2c35]"
              aria-label="Admin sections"
            >
              <div className="flex items-center gap-1 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => {
                    setTab('splash');
                    setStatusMsg(null);
                  }}
                  className={`px-3 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    tab === 'splash'
                      ? 'border-[#34f5a8] text-[#34f5a8]'
                      : 'border-transparent text-[#8ea6a0] hover:text-[#e6f5ef]'
                  }`}
                >
                  Splash Screen
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('products');
                    setStatusMsg(null);
                  }}
                  className={`px-3 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    tab === 'products'
                      ? 'border-[#34f5a8] text-[#34f5a8]'
                      : 'border-transparent text-[#8ea6a0] hover:text-[#e6f5ef]'
                  }`}
                >
                  Products ({activeCount}/{products.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('images');
                    setStatusMsg(null);
                  }}
                  className={`px-3 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    tab === 'images'
                      ? 'border-[#34f5a8] text-[#34f5a8]'
                      : 'border-transparent text-[#8ea6a0] hover:text-[#e6f5ef]'
                  }`}
                >
                  Image Folder ({localImages.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('stats');
                    setStatusMsg(null);
                  }}
                  className={`px-3 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    tab === 'stats'
                      ? 'border-[#34f5a8] text-[#34f5a8]'
                      : 'border-transparent text-[#8ea6a0] hover:text-[#e6f5ef]'
                  }`}
                >
                  Stats
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('memberships');
                    setStatusMsg(null);
                  }}
                  className={`px-3 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    tab === 'memberships'
                      ? 'border-[#34f5a8] text-[#34f5a8]'
                      : 'border-transparent text-[#8ea6a0] hover:text-[#e6f5ef]'
                  }`}
                >
                  Memberships
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onRefreshFromCloud().catch(() => {});
                  setStatusMsg({ kind: 'ok', text: 'Synced latest settings from cloud.' });
                }}
                className="text-[11px] text-[#7d9891] hover:text-[#4cd8ff] transition-colors cursor-pointer"
              >
                Refresh
              </button>
            </nav>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {statusMsg && (
                <div
                  role="status"
                  className={`px-3.5 py-2 rounded-md border text-xs flex items-center gap-2 ${
                    statusMsg.kind === 'ok'
                      ? 'bg-[#0f241c] border-[#29684e] text-[#34f5a8]'
                      : 'bg-[#261214] border-[#662c31] text-[#ff878f]'
                  }`}
                >
                  {statusMsg.kind === 'ok' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              {/* SPLASH SCREEN TAB */}
              {tab === 'splash' && (
                <form onSubmit={handleSaveSplash} className="space-y-4">
                  <div className="p-3.5 rounded-lg bg-[#0d161d] border border-[#1f323d] flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold text-[#e6f5ef]">
                        Show 5s Affiliate Splash After Every Level
                      </div>
                      <p className="text-[11px] text-[#8ea6a0]">
                        Shows 1 random product at a time and gives higher display weight to products with more click-throughs. Press-and-hold pauses timer; hidden for ad-free subscribers.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={draft.enabled}
                        onChange={(e) => setDraft((d) => ({ ...d, enabled: e.target.checked }))}
                        className="sr-only peer"
                      />
                      <span className="w-10 h-5 bg-[#1b2b34] rounded-full peer-checked:bg-[#34f5a8] transition-colors block" />
                      <span className="absolute left-0.5 top-0.5 w-4 h-4 bg-[#070b0e] rounded-full transition-transform peer-checked:translate-x-5" />
                    </label>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <label className="block space-y-1 sm:col-span-2">
                      <span className="text-[11px] font-medium text-[#b8cfc9]">
                        Headline ({draft.headline.length}/{SPLASH_LIMITS.headlineMax})
                      </span>
                      <input
                        type="text"
                        required
                        minLength={SPLASH_LIMITS.headlineMin}
                        maxLength={SPLASH_LIMITS.headlineMax}
                        value={draft.headline}
                        onChange={(e) => setDraft((d) => ({ ...d, headline: e.target.value }))}
                        placeholder="Recommended Hacking Gear & Labs"
                        className="w-full px-3 py-2 rounded-md bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8]"
                      />
                    </label>

                    <label className="block space-y-1 sm:col-span-2">
                      <span className="text-[11px] font-medium text-[#b8cfc9]">
                        Subheadline ({draft.subheadline.length}/{SPLASH_LIMITS.subheadlineMax})
                      </span>
                      <textarea
                        rows={2}
                        maxLength={SPLASH_LIMITS.subheadlineMax}
                        value={draft.subheadline}
                        onChange={(e) => setDraft((d) => ({ ...d, subheadline: e.target.value }))}
                        placeholder="Curated tools, books, and wireless adapters..."
                        className="w-full px-3 py-2 rounded-md bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8] resize-none"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[11px] font-medium text-[#b8cfc9]">
                        Continue Button Label
                      </span>
                      <input
                        type="text"
                        required
                        minLength={SPLASH_LIMITS.ctaLabelMin}
                        maxLength={SPLASH_LIMITS.ctaLabelMax}
                        value={draft.ctaLabel}
                        onChange={(e) => setDraft((d) => ({ ...d, ctaLabel: e.target.value }))}
                        placeholder="Continue to RootShell"
                        className="w-full px-3 py-2 rounded-md bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8]"
                      />
                    </label>

                    <div className="space-y-1">
                      <span className="text-[11px] font-medium text-[#b8cfc9] block">
                        Accent Color
                      </span>
                      <div className="flex items-center gap-1.5">
                        {SPLASH_ACCENTS.map((acc) => {
                          const selected = draft.themeAccent === acc.id;
                          return (
                            <button
                              key={acc.id}
                              type="button"
                              onClick={() =>
                                setDraft((d) => ({ ...d, themeAccent: acc.id as SplashAccent }))
                              }
                              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                                selected
                                  ? 'bg-[#122029] text-[#e6f5ef] border-[#4cd8ff]'
                                  : 'bg-[#080e12] text-[#8ea6a0] border-[#1f313b] hover:text-[#e6f5ef]'
                              }`}
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: acc.hex }}
                                aria-hidden="true"
                              />
                              <span>{acc.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <label className="block space-y-1 sm:col-span-2">
                      <span className="text-[11px] font-medium text-[#b8cfc9]">
                        Affiliate Disclosure Footer ({draft.disclosureText.length}/{SPLASH_LIMITS.disclosureMax})
                      </span>
                      <input
                        type="text"
                        maxLength={SPLASH_LIMITS.disclosureMax}
                        value={draft.disclosureText}
                        onChange={(e) => setDraft((d) => ({ ...d, disclosureText: e.target.value }))}
                        placeholder="Contains affiliate links. Purchases may support RootShell..."
                        className="w-full px-3 py-2 rounded-md bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8]"
                      />
                    </label>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onPreviewSplash(sanitizeSplashConfig(draft))}
                      className="px-3.5 py-2 rounded-md border border-[#264654] text-xs font-medium text-[#4cd8ff] hover:border-[#4cd8ff] cursor-pointer"
                    >
                      Preview Draft
                    </button>
                    <button
                      type="submit"
                      disabled={savingSplash}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#34f5a8] hover:bg-[#5df7ba] disabled:opacity-60 text-[#070b0e] text-xs font-bold font-display cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{savingSplash ? 'Saving…' : 'Save Splash Settings'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* AFFILIATE PRODUCTS TAB */}
              {tab === 'products' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-[#8ea6a0]">
                      Add https:// affiliate links for hardware, books, courses, or accessories.
                    </p>
                    <button
                      type="button"
                      onClick={openNewProductForm}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#34f5a8] hover:bg-[#5df7ba] text-[#070b0e] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Product</span>
                    </button>
                  </div>

                  {/* Product Create/Edit Form */}
                  {formOpen && (
                    <form
                      onSubmit={handleSaveProduct}
                      className="p-4 rounded-lg bg-[#0d161d] border border-[#2a4a59] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-semibold text-[#e6f5ef]">
                          {form.id ? 'Edit Affiliate Product' : 'New Affiliate Product'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setFormOpen(false)}
                          className="text-[11px] text-[#8ea6a0] hover:text-[#e6f5ef] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[11px] text-[#b8cfc9]">Title *</span>
                          <input
                            type="text"
                            required
                            minLength={PRODUCT_LIMITS.titleMin}
                            maxLength={PRODUCT_LIMITS.titleMax}
                            value={form.title}
                            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                            placeholder="ALFA AWUS036ACH Wi-Fi Adapter"
                            className="w-full px-2.5 py-1.5 rounded bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8]"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-[11px] text-[#b8cfc9]">Category</span>
                          <select
                            value={form.category}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                category: e.target.value as AffiliateCategory,
                              }))
                            }
                            className="w-full px-2.5 py-1.5 rounded bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8]"
                          >
                            {AFFILIATE_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="block space-y-1 sm:col-span-2">
                          <span className="text-[11px] text-[#b8cfc9]">Affiliate Link (https://) *</span>
                          <input
                            type="url"
                            required
                            maxLength={PRODUCT_LIMITS.urlMax}
                            value={form.affiliateUrl}
                            onChange={(e) => setForm((f) => ({ ...f, affiliateUrl: e.target.value }))}
                            placeholder="https://example.com/product?tag=your-affiliate-id"
                            className="w-full px-2.5 py-1.5 rounded bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8]"
                          />
                        </label>

                        <div className="space-y-2 sm:col-span-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label htmlFor="product-image-input" className="text-[11px] text-[#b8cfc9]">
                              Product Image (upload to local folder or enter https:// URL)
                            </label>
                            <div className="flex items-center gap-1.5">
                              <input
                                ref={productFileInputRef}
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/gif"
                                onChange={handleUploadFormImage}
                                className="hidden"
                                aria-label="Upload product image file"
                              />
                              <button
                                type="button"
                                disabled={uploadingFormImage}
                                onClick={() => productFileInputRef.current?.click()}
                                className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#132924] border border-[#265c47] text-[11px] font-semibold text-[#34f5a8] hover:bg-[#19362f] disabled:opacity-60 cursor-pointer"
                              >
                                <Upload className="w-3 h-3" aria-hidden="true" />
                                <span>{uploadingFormImage ? 'Uploading…' : 'Upload Image'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!showFolderPicker) loadLocalImages();
                                  setShowFolderPicker((v) => !v);
                                }}
                                className="flex items-center gap-1 px-2.5 py-1 rounded border border-[#26404d] bg-[#0a1217] text-[11px] text-[#4cd8ff] hover:border-[#4cd8ff] cursor-pointer"
                              >
                                <FolderOpen className="w-3 h-3" aria-hidden="true" />
                                <span>Folder ({localImages.length})</span>
                              </button>
                              {form.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() => setForm((f) => ({ ...f, imageUrl: '' }))}
                                  className="px-2 py-1 rounded border border-[#3a2626] text-[11px] text-[#ff878f] hover:border-[#ff6f7b] cursor-pointer"
                                >
                                  Clear
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5">
                            {form.imageUrl && isValidImageSource(form.imageUrl) && (
                              <img
                                src={form.imageUrl}
                                alt="Selected product preview"
                                className="w-12 h-12 rounded object-contain p-0.5 border border-[#2a4a59] bg-[#05080b] shrink-0"
                              />
                            )}
                            <input
                              id="product-image-input"
                              type="text"
                              maxLength={PRODUCT_LIMITS.urlMax}
                              value={form.imageUrl}
                              onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                              placeholder="/affiliate-images/adapter.png or https://..."
                              className="flex-1 min-w-0 px-2.5 py-1.5 rounded bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8]"
                            />
                          </div>

                          {showFolderPicker && (
                            <div className="p-2.5 rounded-md bg-[#080e12] border border-[#223642] space-y-2">
                              <div className="text-[10px] font-mono-term text-[#7d9891]">
                                Select from {imageFolder}/
                              </div>
                              {localImages.length === 0 ? (
                                <p className="text-[11px] text-[#8ea6a0]">
                                  No images in folder yet — click &ldquo;Upload Image&rdquo; above to browse your computer.
                                </p>
                              ) : (
                                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-40 overflow-y-auto">
                                  {localImages.map((img) => {
                                    const active = form.imageUrl === img.url;
                                    return (
                                      <button
                                        key={img.filename}
                                        type="button"
                                        onClick={() => {
                                          setForm((f) => ({ ...f, imageUrl: img.url }));
                                          setShowFolderPicker(false);
                                        }}
                                        title={img.filename}
                                        className={`group rounded overflow-hidden border text-left cursor-pointer ${
                                          active
                                            ? 'border-[#34f5a8] ring-1 ring-[#34f5a8]'
                                            : 'border-[#20343f] hover:border-[#4cd8ff]'
                                        }`}
                                      >
                                        <img
                                          src={img.url}
                                          alt={img.filename}
                                          className="w-full h-16 object-contain p-1 bg-[#05080a]"
                                        />
                                        <div className="px-1 py-0.5 text-[9px] text-[#b8cfc9] truncate">
                                          {img.filename}
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <label className="block space-y-1 sm:col-span-2">
                          <span className="text-[11px] text-[#b8cfc9]">Short Description</span>
                          <textarea
                            rows={2}
                            maxLength={PRODUCT_LIMITS.descriptionMax}
                            value={form.description}
                            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                            placeholder="Why this tool or book helps learners..."
                            className="w-full px-2.5 py-1.5 rounded bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8] resize-none"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-[11px] text-[#b8cfc9]">Price Label</span>
                          <input
                            type="text"
                            maxLength={PRODUCT_LIMITS.priceMax}
                            value={form.priceLabel}
                            onChange={(e) => setForm((f) => ({ ...f, priceLabel: e.target.value }))}
                            placeholder="$39.99"
                            className="w-full px-2.5 py-1.5 rounded bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8]"
                          />
                        </label>

                        <div className="grid grid-cols-2 gap-2">
                          <label className="block space-y-1">
                            <span className="text-[11px] text-[#b8cfc9]">Badge</span>
                            <input
                              type="text"
                              maxLength={PRODUCT_LIMITS.badgeMax}
                              value={form.badge}
                              onChange={(e) => setForm((f) => ({ ...f, badge: e.target.value }))}
                              placeholder="Top Pick"
                              className="w-full px-2.5 py-1.5 rounded bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8]"
                            />
                          </label>
                          <label className="block space-y-1">
                            <span className="text-[11px] text-[#b8cfc9]">Order</span>
                            <input
                              type="number"
                              min={PRODUCT_LIMITS.sortOrderMin}
                              max={PRODUCT_LIMITS.sortOrderMax}
                              value={form.sortOrder}
                              onChange={(e) =>
                                setForm((f) => ({ ...f, sortOrder: Number(e.target.value) || 0 }))
                              }
                              className="w-full px-2.5 py-1.5 rounded bg-[#080e12] border border-[#223642] text-xs text-[#e6f5ef] focus:outline-none focus:border-[#34f5a8]"
                            />
                          </label>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-4 text-xs text-[#b8cfc9]">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={form.active}
                              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                              className="accent-[#34f5a8]"
                            />
                            <span>Active</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={form.featured}
                              onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                              className="accent-[#f2b84b]"
                            />
                            <span>Featured first</span>
                          </label>
                        </div>

                        <button
                          type="submit"
                          disabled={savingProduct}
                          className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#34f5a8] hover:bg-[#5df7ba] disabled:opacity-60 text-[#070b0e] text-xs font-bold cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{savingProduct ? 'Saving…' : 'Save Product'}</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Products List */}
                  {products.length === 0 ? (
                    <div className="p-6 rounded-lg bg-[#0c1318] border border-dashed border-[#243a45] text-center space-y-2">
                      <p className="text-xs text-[#b8cfc9] font-medium">
                        No affiliate products added yet
                      </p>
                      <p className="text-[11px] text-[#7d9891]">
                        Click &ldquo;Add Product&rdquo; above to feature gear, books, or courses on your launch splash screen.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {[...products]
                        .sort((a, b) => a.sortOrder - b.sortOrder)
                        .map((product) => (
                          <div
                            key={product.id}
                            className={`p-3 rounded-lg bg-[#0c1318] border flex flex-wrap items-center justify-between gap-3 ${
                              product.active ? 'border-[#1f3440]' : 'border-[#21262b] opacity-65'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              {product.imageUrl && isValidImageSource(product.imageUrl) && (
                                <img
                                  src={product.imageUrl}
                                  alt={product.title}
                                  className="w-11 h-11 rounded object-contain p-0.5 border border-[#223642] bg-[#05080b] shrink-0"
                                />
                              )}
                              <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-[#e6f5ef] truncate">
                                  {product.title}
                                </span>
                                <span className="text-[10px] font-mono-term text-[#7d9891]">
                                  {product.category}
                                </span>
                                {product.priceLabel && (
                                  <span className="text-[10px] font-mono-term text-[#34f5a8]">
                                    {product.priceLabel}
                                  </span>
                                )}
                                {product.featured && (
                                  <span className="text-[10px] font-semibold text-[#f2b84b]">
                                    Featured
                                  </span>
                                )}
                                {!product.active && (
                                  <span className="text-[10px] text-[#8ea6a0]">Paused</span>
                                )}
                              </div>
                              {isValidHttpsUrl(product.affiliateUrl) && (
                                <a
                                  href={product.affiliateUrl}
                                  target="_blank"
                                  rel="noopener noreferrer sponsored"
                                  referrerPolicy="no-referrer"
                                  title="Opens in your default browser"
                                  className="inline-flex items-center gap-1 text-[10px] text-[#4cd8ff] hover:underline max-w-full truncate"
                                >
                                  <span className="truncate">{product.affiliateUrl}</span>
                                  <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                                </a>
                              )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleToggleFeatured(product)}
                                title={product.featured ? 'Unfeature' : 'Feature first'}
                                aria-label={product.featured ? `Unfeature ${product.title}` : `Feature ${product.title}`}
                                className={`p-1.5 rounded border border-transparent hover:bg-[#16222a] cursor-pointer ${
                                  product.featured ? 'text-[#f2b84b]' : 'text-[#6c8580]'
                                }`}
                              >
                                <Star className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleActive(product)}
                                title={product.active ? 'Pause' : 'Activate'}
                                aria-label={product.active ? `Pause ${product.title}` : `Activate ${product.title}`}
                                className="p-1.5 rounded text-[#8ea6a0] hover:text-[#34f5a8] hover:bg-[#16222a] cursor-pointer"
                              >
                                {product.active ? (
                                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                ) : (
                                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditProductForm(product)}
                                title="Edit product"
                                aria-label={`Edit ${product.title}`}
                                className="p-1.5 rounded text-[#8ea6a0] hover:text-[#4cd8ff] hover:bg-[#16222a] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(product)}
                                title="Delete product"
                                aria-label={`Delete ${product.title}`}
                                className="p-1.5 rounded text-[#8ea6a0] hover:text-[#ff6f7b] hover:bg-[#241214] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {/* LOCAL IMAGE FOLDER TAB */}
              {tab === 'images' && (
                <AffiliateImagesTab
                  folder={imageFolder}
                  images={localImages}
                  loading={loadingImages}
                  onRefresh={loadLocalImages}
                  onImagesChanged={setLocalImages}
                  onUseInProduct={(imageUrl) => {
                    setStatusMsg(null);
                    setForm({
                      ...EMPTY_FORM,
                      imageUrl,
                      sortOrder: (products.length + 1) * 10,
                    });
                    setFormOpen(true);
                    setShowFolderPicker(false);
                    setTab('products');
                  }}
                  onStatus={setStatusMsg}
                />
              )}

              {/* AFFILIATE STATS TAB */}
              {tab === 'stats' && <AffiliateStatsTab products={products} />}

              {/* MEMBERSHIPS TAB */}
              {tab === 'memberships' && (
                <div className="space-y-4">
                  {/* Admin Test Pass Toggle */}
                  {user && (
                    <div className="p-3.5 rounded-lg bg-[#0d161d] border border-[#294c5b] flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#e6f5ef]">
                          <Crown className="w-3.5 h-3.5 text-[#f2b84b]" aria-hidden="true" />
                          <span>Admin Ad-Free Test Pass</span>
                        </div>
                        <p className="text-[11px] text-[#8ea6a0]">
                          {adminHasActivePass
                            ? 'Ad-free is ON for your account — post-level affiliate splash screens are hidden.'
                            : 'Ad-free is OFF — you will see the 5s affiliate splash after completed levels.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleAdminMembershipChange(
                            user.uid,
                            'lifetime',
                            adminHasActivePass ? 'cancelled' : 'active',
                            user.email ?? ''
                          )
                        }
                        className={`px-3 py-1.5 rounded text-xs font-bold cursor-pointer whitespace-nowrap ${
                          adminHasActivePass
                            ? 'border border-[#5c3034] bg-[#241214] text-[#ff878f] hover:border-[#ff6f7b]'
                            : 'bg-[#34f5a8] hover:bg-[#5df7ba] text-[#070b0e]'
                        }`}
                      >
                        {adminHasActivePass ? 'Disable Ad-Free Test' : 'Activate Admin Test Pass'}
                      </button>
                    </div>
                  )}

                  {/* On-demand Stripe Connection Verification */}
                  <div className="p-3.5 rounded-lg bg-[#0c1318] border border-[#1f3440] space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#e6f5ef]">
                        <CreditCard className="w-4 h-4 text-[#4cd8ff]" aria-hidden="true" />
                        <span>Stripe Billing Connection</span>
                      </div>
                      <button
                        type="button"
                        disabled={checkingStripe}
                        onClick={handleVerifyStripe}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#274d5f] bg-[#0e1f29] text-[11px] font-semibold text-[#4cd8ff] hover:border-[#4cd8ff] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${checkingStripe ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>{checkingStripe ? 'Checking…' : 'Verify Stripe'}</span>
                      </button>
                    </div>
                    {stripeCheck && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono-term">
                        <div className="p-2 rounded bg-[#070b0e] border border-[#1a2931]">
                          <div className="text-[10px] text-[#7d9891]">API</div>
                          <div className={stripeCheck.apiConnected ? 'text-[#34f5a8]' : 'text-[#ff878f]'}>
                            {stripeCheck.apiConnected ? `OK (${stripeCheck.keyMode})` : 'Error'}
                          </div>
                        </div>
                        <div className="p-2 rounded bg-[#070b0e] border border-[#1a2931]">
                          <div className="text-[10px] text-[#7d9891]">Webhook Secret</div>
                          <div className={stripeCheck.webhookSecretFormatOk ? 'text-[#34f5a8]' : 'text-[#f2b84b]'}>
                            {stripeCheck.webhookSecretConfigured
                              ? stripeCheck.webhookSecretFormatOk
                                ? 'Set (whsec_)'
                                : 'Check format'
                              : 'Missing'}
                          </div>
                        </div>
                        <div className="p-2 rounded bg-[#070b0e] border border-[#1a2931]">
                          <div className="text-[10px] text-[#7d9891]">Webhook Route</div>
                          <div className={stripeCheck.webhookMatchesApp ? 'text-[#34f5a8]' : 'text-[#f2b84b]'}>
                            {stripeCheck.webhookEndpointsCount === null
                              ? 'Unreadable'
                              : stripeCheck.webhookMatchesApp
                              ? 'Registered'
                              : `${stripeCheck.webhookEndpointsCount} found`}
                          </div>
                        </div>
                        <div className="p-2 rounded bg-[#070b0e] border border-[#1a2931]">
                          <div className="text-[10px] text-[#7d9891]">Customer Portal</div>
                          <div className={stripeCheck.billingPortalActive ? 'text-[#34f5a8]' : 'text-[#f2b84b]'}>
                            {stripeCheck.billingPortalActive === null
                              ? 'Unreadable'
                              : stripeCheck.billingPortalActive
                              ? 'Active'
                              : 'Not enabled'}
                          </div>
                        </div>
                      </div>
                    )}
                    {stripeCheck?.error && (
                      <p className="text-[11px] text-[#ff878f]">{stripeCheck.error}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-[#8ea6a0]">
                      Manage £1/month, £8/year, and £15 lifetime membership records.
                    </p>
                    <button
                      type="button"
                      disabled={loadingMemberships}
                      onClick={() => loadMemberships()}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#274d5f] bg-[#0e1f29] text-[11px] font-semibold text-[#4cd8ff] hover:border-[#4cd8ff] disabled:opacity-60 cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${loadingMemberships ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {loadingMemberships && memberships.length === 0 ? (
                    <div className="p-6 rounded-lg bg-[#0c1318] border border-[#1f313b] text-center text-xs text-[#8ea6a0]">
                      Loading memberships…
                    </div>
                  ) : memberships.length === 0 ? (
                    <div className="p-6 rounded-lg bg-[#0c1318] border border-dashed border-[#243a45] text-center space-y-1">
                      <p className="text-xs font-medium text-[#b8cfc9]">No member records yet</p>
                      <p className="text-[11px] text-[#7d9891]">
                        Users who select a £1/month, £8/year, or £15 lifetime plan will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {memberships.map((m) => {
                        const active = isMembershipActive(m);
                        return (
                          <div
                            key={m.userId}
                            className="p-3 rounded-lg bg-[#0c1318] border border-[#1f3440] flex flex-wrap items-center justify-between gap-3"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-[#e6f5ef] truncate">
                                  {m.email || m.userId}
                                </span>
                                <span className="text-[10px] font-mono-term text-[#f2b84b]">
                                  {getPlanById(m.plan).label} ({formatGbp(m.priceGbp)})
                                </span>
                                <span
                                  className={`text-[10px] font-semibold ${
                                    active
                                      ? 'text-[#34f5a8]'
                                      : m.status === 'pending_payment'
                                      ? 'text-[#f2b84b]'
                                      : 'text-[#8ea6a0]'
                                  }`}
                                >
                                  {active ? 'Active' : m.status}
                                </span>
                              </div>
                              <div className="text-[10px] font-mono-term text-[#7d9891]">
                                Auth: {m.authMethod} · 2FA: {m.twoFactorEnabled ? 'On' : 'Off'} · Updates included
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdminMembershipChange(m.userId, 'monthly', 'active', m.email)
                                }
                                className="px-2 py-1 rounded border border-[#244438] bg-[#0f221b] text-[10px] font-medium text-[#34f5a8] hover:border-[#34f5a8] cursor-pointer"
                              >
                                1M £1
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdminMembershipChange(m.userId, 'yearly', 'active', m.email)
                                }
                                className="px-2 py-1 rounded border border-[#244438] bg-[#0f221b] text-[10px] font-medium text-[#34f5a8] hover:border-[#34f5a8] cursor-pointer"
                              >
                                1Y £8
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdminMembershipChange(m.userId, 'lifetime', 'active', m.email)
                                }
                                className="px-2 py-1 rounded border border-[#5c451b] bg-[#211a0c] text-[10px] font-medium text-[#f2b84b] hover:border-[#f2b84b] cursor-pointer"
                              >
                                Life £15
                              </button>
                              {active && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleAdminMembershipChange(m.userId, m.plan, 'cancelled', m.email)
                                  }
                                  className="px-2 py-1 rounded border border-[#5c3034] bg-[#241214] text-[10px] font-medium text-[#ff878f] hover:border-[#ff6f7b] cursor-pointer"
                                >
                                  Revoke
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <footer className="shrink-0 px-5 py-2.5 bg-[#080e12] border-t border-[#1b2c35] flex items-center justify-between text-[11px] text-[#7d9891]">
              <span>All changes sync live for every visitor.</span>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1 rounded text-[#b8cfc9] hover:text-[#e6f5ef] hover:bg-[#142028] cursor-pointer"
              >
                Done
              </button>
            </footer>
          </>
        )}
      </div>
    </div>
  );
};
