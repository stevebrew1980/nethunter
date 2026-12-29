import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cpu,
  Crown,
  ExternalLink,
  GraduationCap,
  Home,
  Pause,
  Settings,
  ShieldCheck,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import {
  AffiliateCategory,
  AffiliateProduct,
  getVisibleProducts,
  isValidHttpsUrl,
  SplashAccent,
  SplashConfig,
} from '../engine/affiliateTypes';

interface AffiliateSplashScreenProps {
  config: SplashConfig;
  /** Full list of products (used in preview grid or fallback) */
  products: AffiliateProduct[];
  /** When set, shows this single rotated affiliate page as the featured interstitial */
  featuredProduct?: AffiliateProduct | null;
  /** Countdown duration in seconds (default 5s after every completed level) */
  durationSec?: number;
  /** Subtitle context (e.g., "Mission Complete — Next up in 5s") */
  contextLabel?: string;
  isAdmin: boolean;
  isPreview?: boolean;
  onContinue: () => void;
  onProductClick?: (product: AffiliateProduct) => void;
  onOpenRemoveAds: () => void;
  onOpenAdmin: () => void;
  onMainMenu?: () => void;
}

const ACCENT_STYLES: Record<
  SplashAccent,
  {
    primary: string;
    primaryText: string;
    barBg: string;
    softBg: string;
    border: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  emerald: {
    primary: 'bg-[#34f5a8] hover:bg-[#5cf7ba]',
    primaryText: 'text-[#34f5a8]',
    barBg: 'bg-[#34f5a8]',
    softBg: 'bg-[#0e221b]',
    border: 'border-[#255945]',
    badgeBg: 'bg-[#122b22]',
    badgeText: 'text-[#34f5a8]',
  },
  amber: {
    primary: 'bg-[#f2b84b] hover:bg-[#f7c86b]',
    primaryText: 'text-[#f2b84b]',
    barBg: 'bg-[#f2b84b]',
    softBg: 'bg-[#211a0c]',
    border: 'border-[#5c451b]',
    badgeBg: 'bg-[#261d0d]',
    badgeText: 'text-[#f2b84b]',
  },
  cyan: {
    primary: 'bg-[#4cd8ff] hover:bg-[#70e1ff]',
    primaryText: 'text-[#4cd8ff]',
    barBg: 'bg-[#4cd8ff]',
    softBg: 'bg-[#0d1f29]',
    border: 'border-[#22526b]',
    badgeBg: 'bg-[#102633]',
    badgeText: 'text-[#4cd8ff]',
  },
};

function getCategoryIcon(category: AffiliateCategory) {
  switch (category) {
    case 'Hardware':
      return Cpu;
    case 'Books':
      return BookOpen;
    case 'Courses':
      return GraduationCap;
    case 'Software':
      return Terminal;
    case 'Accessories':
    default:
      return Wrench;
  }
}

export const AffiliateSplashScreen: React.FC<AffiliateSplashScreenProps> = ({
  config,
  products,
  featuredProduct = null,
  durationSec = 5,
  contextLabel,
  isAdmin,
  isPreview = false,
  onContinue,
  onProductClick,
  onOpenRemoveAds,
  onOpenAdmin,
  onMainMenu,
}) => {
  const totalMs = Math.max(1000, durationSec * 1000);
  const [remainingMs, setRemainingMs] = useState(totalMs);
  const [isHolding, setIsHolding] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const holdingRef = useRef(false);
  const completedRef = useRef(false);
  const onContinueRef = useRef(onContinue);
  onContinueRef.current = onContinue;

  const accent = ACCENT_STYLES[config.themeAccent] ?? ACCENT_STYLES.emerald;
  const activeProduct = featuredProduct ?? getVisibleProducts(products)[0] ?? null;

  // Smooth 5-second auto-advance countdown that pauses whenever the user holds the screen
  // or switches away to view an affiliate link in their default browser.
  useEffect(() => {
    completedRef.current = false;
    setRemainingMs(totalMs);
    let lastTick = performance.now();
    let rafId = 0;

    const handleVisibility = () => {
      lastTick = performance.now();
      if (document.hidden) {
        holdingRef.current = true;
        setIsHolding(true);
      } else if (holdingRef.current) {
        holdingRef.current = false;
        setIsHolding(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(100, now - lastTick));
      lastTick = now;

      if (!holdingRef.current && !completedRef.current && !document.hidden) {
        setRemainingMs((prev) => {
          const next = Math.max(0, prev - dt);
          if (next === 0 && !completedRef.current) {
            completedRef.current = true;
            // Defer callback cleanly out of state setter
            window.setTimeout(() => onContinueRef.current(), 0);
          }
          return next;
        });
      }

      if (!completedRef.current) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      cancelAnimationFrame(rafId);
    };
  }, [totalMs, featuredProduct?.id]);

  const startHold = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    // Do not intercept clicks/taps on interactive links or buttons
    if (target?.closest('a, button, input, label')) return;
    holdingRef.current = true;
    setIsHolding(true);
  };

  const endHold = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setIsHolding(false);
  };

  const progressPct = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
  const secondsLeft = Math.ceil(remainingMs / 1000);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={config.headline}
      data-testid="affiliate-splash"
      data-paused={isHolding ? 'true' : 'false'}
      onPointerDown={startHold}
      onPointerUp={endHold}
      onPointerCancel={endHold}
      onPointerLeave={endHold}
      onContextMenu={(e) => {
        if (isHolding) e.preventDefault();
      }}
      className="fixed inset-0 z-[80] h-[100dvh] w-full bg-[#06090c] text-[#d8e7e2] flex flex-col overflow-hidden select-none"
      style={{ touchAction: 'manipulation' }}
    >
      {/* Top 5-Second Countdown Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1.5 bg-[#121d24] z-30">
        <div
          className={`h-full ${isHolding ? 'bg-[#f2b84b]' : accent.barBg}`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Subtle tactical backdrop */}
      <div
        className="pointer-events-none fixed inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(circle at 20% 0%, rgba(52,245,168,0.08), transparent 45%), radial-gradient(circle at 80% 100%, rgba(76,216,255,0.07), transparent 45%)',
        }}
        aria-hidden="true"
      />
      <div className="pointer-events-none fixed inset-0 crt-scanlines opacity-20" aria-hidden="true" />

      <div className="relative z-10 flex-1 min-h-0 w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 pb-3 sm:pt-5 sm:pb-4 flex flex-col justify-between gap-2.5 sm:gap-3.5">
        {/* Top Bar */}
        <header className="shrink-0 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-md border ${accent.border} ${accent.softBg} flex items-center justify-center shrink-0`}>
              <Terminal className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${accent.primaryText}`} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="font-display font-bold tracking-wider text-xs sm:text-sm text-[#e6f5ef] block leading-none">
                ROOTSHELL <span className="text-[#f2b84b] text-[10px] sm:text-[11px] font-mono-term font-semibold">(Beta)</span>
              </span>
              <span className="text-[10px] font-mono-term text-[#7d9891] block truncate">
                {contextLabel ?? (isPreview ? 'Splash Screen Preview' : 'Featured Partner Gear')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Live countdown / Paused status */}
            <div
              className={`flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded border text-[11px] font-mono-term font-semibold tabular-nums ${
                isHolding
                  ? 'border-[#73561f] bg-[#211a0c] text-[#f2b84b]'
                  : 'border-[#243c47] bg-[#0c1419] text-[#cfe4de]'
              }`}
            >
              {isHolding ? (
                <>
                  <Pause className="w-3 h-3" aria-hidden="true" />
                  <span>Paused</span>
                </>
              ) : (
                <span>{secondsLeft}s</span>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenRemoveAds}
              aria-label="Remove Ads"
              className="flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded border border-[#5c451b] bg-[#1a140a] text-[11px] font-semibold text-[#f2b84b] hover:border-[#f2b84b] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Crown className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Remove Ads</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                aria-label="Open Admin Settings"
                className="flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded border border-[#2b424d] bg-[#0c1419] text-[11px] font-medium text-[#b8cfc9] hover:border-[#34f5a8] hover:text-[#34f5a8] transition-colors cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            {onMainMenu && (
              <button
                type="button"
                onClick={onMainMenu}
                aria-label="Return to Main Menu"
                className="flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded border border-[#243d46] bg-[#0e171d] text-[11px] font-medium text-[#d8e7e2] hover:text-[#34f5a8] hover:border-[#34f5a8] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Main Menu</span>
              </button>
            )}

            <button
              type="button"
              onClick={onContinue}
              aria-label="Skip splash screen"
              className="flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded border border-[#233740] bg-[#0b1116] text-[11px] font-medium text-[#8ea6a0] hover:text-[#e6f5ef] hover:border-[#3f5d6b] transition-colors cursor-pointer"
            >
              <span>Skip</span>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Main Viewport-Fitting Spotlight Stage */}
        <section className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2 sm:gap-3">
          <div className="shrink-0 text-center space-y-0.5 sm:space-y-1 max-w-2xl px-2">
            <h1 className="font-display font-bold text-[clamp(1.05rem,2.4vw,1.9rem)] text-[#edf7f4] tracking-tight leading-tight">
              {config.headline}
            </h1>
            {config.subheadline && (
              <p className="text-[clamp(0.72rem,1.25vw,0.9rem)] text-[#9fb8b1] leading-snug line-clamp-1 sm:line-clamp-2">
                {config.subheadline}
              </p>
            )}
          </div>

          {activeProduct ? (
            /* Single spotlight affiliate product scaled to fit display with full uncropped image */
            (() => {
              const product = activeProduct;
              const Icon = getCategoryIcon(product.category);
              const showImage = Boolean(product.imageUrl) && !failedImages[product.id];
              return (
                <article
                  data-testid="affiliate-splash-product"
                  className={`w-full max-w-4xl flex-1 min-h-0 rounded-xl bg-[#0c1318] border ${accent.border} overflow-hidden flex flex-col md:flex-row`}
                >
                  {showImage ? (
                    <div className="relative flex-1 min-h-0 min-w-0 bg-[#05080b] border-b md:border-b-0 md:border-r border-[#1a2931] flex items-center justify-center p-2 sm:p-3 overflow-hidden">
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                        }
                        data-testid="affiliate-splash-image"
                        className="max-w-full max-h-full w-auto h-auto object-contain rounded"
                      />
                      {product.badge && (
                        <span
                          className={`absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-semibold ${accent.badgeBg} ${accent.badgeText} border ${accent.border}`}
                        >
                          {product.badge}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex-1 min-h-[100px] p-5 bg-[#091015] border-b md:border-b-0 md:border-r border-[#1a2931] flex flex-col items-center justify-center gap-2 text-center">
                      <div className={`w-14 h-14 rounded-xl ${accent.softBg} border ${accent.border} flex items-center justify-center`}>
                        <Icon className={`w-7 h-7 ${accent.primaryText}`} aria-hidden="true" />
                      </div>
                      <span className="text-[11px] uppercase tracking-wider font-mono-term text-[#8ea6a0]">
                        {product.category}
                      </span>
                      {product.badge && (
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${accent.badgeBg} ${accent.badgeText} border ${accent.border}`}
                        >
                          {product.badge}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="shrink-0 md:w-[clamp(270px,42%,380px)] p-3 sm:p-4 lg:p-6 flex flex-col justify-between gap-2.5 sm:gap-3.5 max-h-[42%] md:max-h-full min-h-0">
                    <div className="min-h-0 flex-1 overflow-y-auto space-y-1 sm:space-y-2 pr-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-display font-bold text-[clamp(0.92rem,1.8vw,1.3rem)] text-[#eaf5f1] leading-snug">
                          {product.title}
                        </h2>
                        {product.priceLabel && (
                          <span className={`text-xs sm:text-sm font-bold font-mono-term shrink-0 ${accent.primaryText}`}>
                            {product.priceLabel}
                          </span>
                        )}
                      </div>
                      <span className="inline-block text-[10px] uppercase tracking-wider font-mono-term text-[#7d9891]">
                        {product.category}
                      </span>
                      {product.description && (
                        <p className="text-[clamp(0.72rem,1.15vw,0.875rem)] text-[#9eb6b0] leading-snug sm:leading-relaxed">
                          {product.description}
                        </p>
                      )}
                    </div>

                    {isValidHttpsUrl(product.affiliateUrl) && (
                      <a
                        href={product.affiliateUrl}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        referrerPolicy="no-referrer"
                        title="Opens in your default browser"
                        aria-label={`Open ${product.title} in your default browser`}
                        onClick={() => onProductClick?.(product)}
                        className={`shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 sm:py-2.5 rounded-md ${accent.primary} text-[#070b0e] font-display font-bold text-xs sm:text-sm transition-colors`}
                      >
                        <span>Open in Browser</span>
                        <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })()
          ) : (
            <div className="p-5 sm:p-6 rounded-lg bg-[#0c1318] border border-[#1f313b] max-w-xl space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#e6f5ef]">
                <ShieldCheck className={`w-4 h-4 ${accent.primaryText}`} aria-hidden="true" />
                <span>No active affiliate products yet</span>
              </div>
              <p className="text-xs text-[#8ea6a0] leading-relaxed">
                {isAdmin
                  ? 'Open Admin Settings to add affiliate linked hardware, books, or courses to feature after completed levels.'
                  : 'Featured gear will appear here once configured by the app administrator.'}
              </p>
            </div>
          )}
        </section>

        {/* Bottom Actions & Press-to-Pause Hint */}
        <footer className="shrink-0 space-y-1.5 pt-2 border-t border-[#16232b]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] sm:text-[11px] font-mono-term text-[#8ea6a0]">
              {isHolding
                ? 'Timer paused — release screen to continue'
                : 'Press and hold anywhere to pause timer'}
            </p>

            <button
              type="button"
              onClick={onContinue}
              className={`w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-md ${accent.primary} text-[#070b0e] font-display font-bold text-xs sm:text-sm tracking-wide transition-colors cursor-pointer whitespace-nowrap`}
            >
              <span>{config.ctaLabel || 'Continue to Results'} ({secondsLeft}s)</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            </button>
          </div>

          {config.disclosureText && (
            <p className="text-[10px] sm:text-[11px] text-[#6d8780] font-mono-term leading-snug line-clamp-1 sm:line-clamp-2">
              {config.disclosureText}
            </p>
          )}
        </footer>
      </div>
    </div>
  );
};
