import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Lock,
  Monitor,
  RefreshCw,
  Smartphone,
  Trash2,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  disableAndClearOfflineCache,
  enableLifetimeOfflineCache,
  getOfflineCacheStatus,
  type OfflineCacheStatus,
} from '../services/offlineCacheService';

interface OfflinePanelProps {
  isLifetime: boolean;
  onSelectLifetime?: () => void;
}

export const OfflinePanel: React.FC<OfflinePanelProps> = ({
  isLifetime,
  onSelectLifetime,
}) => {
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [cacheStatus, setCacheStatus] = useState<OfflineCacheStatus>({
    supported: true,
    swRegistered: false,
    cacheReady: false,
    cachedEntries: 0,
  });
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const refreshStatus = async () => {
    const s = await getOfflineCacheStatus();
    setCacheStatus(s);
  };

  useEffect(() => {
    refreshStatus();
  }, [isLifetime]);

  const handleEnableOffline = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await enableLifetimeOfflineCache();
    setFeedback({ kind: res.ok ? 'ok' : 'err', text: res.message });
    await refreshStatus();
    setBusy(false);
  };

  const handleClearOffline = async () => {
    setBusy(true);
    setFeedback(null);
    await disableAndClearOfflineCache();
    await refreshStatus();
    setFeedback({ kind: 'ok', text: 'Offline cache cleared from this device.' });
    setBusy(false);
  };

  const handleInstall = async () => {
    const accepted = await install();
    if (accepted) {
      setFeedback({ kind: 'ok', text: 'RootShell installed! You can now launch it from your home screen or desktop.' });
    }
  };

  return (
    <section
      aria-label="Offline Use and App Installation"
      className={`rounded-lg border p-4 space-y-4 ${
        isLifetime
          ? 'bg-[#0b1614] border-[#255945]'
          : 'bg-[#0d1217] border-[#243944]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-8 h-8 rounded-md flex items-center justify-center border shrink-0 ${
              isLifetime
                ? 'bg-[#0f241c] border-[#2d6b52] text-[#34f5a8]'
                : 'bg-[#1a150b] border-[#5c451b] text-[#f2b84b]'
            }`}
          >
            {isLifetime ? (
              <WifiOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Lock className="w-4 h-4" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-sm text-[#e8f7f2]">
              Offline Use &amp; App Install
            </h3>
            <p className="text-[11px] text-[#8ea6a0]">
              {isLifetime
                ? 'Included with your Lifetime Access — all 188 labs, 27 lessons & tool guides work offline.'
                : 'Exclusive to the Lifetime Access package (£15 one-time) — install & run offline anytime.'}
            </p>
          </div>
        </div>

        <span
          className={`px-2 py-0.5 rounded text-[10px] font-semibold border whitespace-nowrap ${
            isLifetime
              ? 'bg-[#0f241c] border-[#29684e] text-[#34f5a8]'
              : 'bg-[#211a0c] border-[#5c451b] text-[#f2b84b]'
          }`}
        >
          {isLifetime ? 'Lifetime Unlocked' : 'Lifetime Only'}
        </span>
      </div>

      {/* Controls */}
      {isLifetime ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-term text-[#b4c8c2]">
            <span
              className={`inline-flex items-center gap-1 ${
                isOnline ? 'text-[#34f5a8]' : 'text-[#f2b84b]'
              }`}
            >
              {isOnline ? 'Online' : 'Offline Mode'}
            </span>
            <span className="text-[#3b525c]">·</span>
            <span className={cacheStatus.cacheReady ? 'text-[#34f5a8]' : 'text-[#8ea6a0]'}>
              {cacheStatus.cacheReady
                ? `Offline Ready (${cacheStatus.cachedEntries} cached)`
                : 'Not downloaded yet'}
            </span>
            {isInstalled && (
              <>
                <span className="text-[#3b525c]">·</span>
                <span className="inline-flex items-center gap-1 text-[#4cd8ff]">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  Installed App
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy || !isOnline}
              onClick={handleEnableOffline}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#34f5a8] hover:bg-[#5cf7ba] text-[#070b0e] text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
            >
              {cacheStatus.cacheReady ? (
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {busy
                  ? 'Caching...'
                  : cacheStatus.cacheReady
                  ? 'Update Offline Cache'
                  : 'Enable Offline Use'}
              </span>
            </button>

            {!isInstalled && isInstallable && (
              <button
                type="button"
                onClick={handleInstall}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#0e2029] hover:bg-[#14303d] border border-[#295c73] text-[#4cd8ff] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Install App</span>
              </button>
            )}

            {!isInstalled && !isInstallable && isIOS && (
              <button
                type="button"
                onClick={() => setShowIOSGuide((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#0e2029] hover:bg-[#14303d] border border-[#295c73] text-[#4cd8ff] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Install on iOS</span>
              </button>
            )}

            {cacheStatus.cacheReady && (
              <button
                type="button"
                disabled={busy}
                onClick={handleClearOffline}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded border border-[#2f454f] text-[#8ea6a0] hover:text-[#ff878f] hover:border-[#662c31] text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear Cache</span>
              </button>
            )}
          </div>

          {feedback && (
            <div
              role="status"
              className={`px-3 py-2 rounded border text-[11px] leading-relaxed ${
                feedback.kind === 'ok'
                  ? 'bg-[#0f241c] border-[#29684e] text-[#34f5a8]'
                  : 'bg-[#261214] border-[#662c31] text-[#ff878f]'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {showIOSGuide && (
            <div className="p-3 rounded bg-[#0a141a] border border-[#264b5c] text-[11px] text-[#cfe4de] space-y-1">
              <div className="font-semibold text-[#4cd8ff]">Install on iPhone / iPad (Safari)</div>
              <p>1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.</p>
              <p>2. Scroll down and tap <strong>Add to Home Screen</strong>.</p>
              <p>3. Tap <strong>Add</strong>, then open RootShell from your home screen while online once to finish caching.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded bg-[#090e12] border border-[#1d2d35]">
          <p className="text-[11px] text-[#9eb6b0] leading-relaxed max-w-md">
            Upgrade to <strong>Lifetime Access (£15 one-time)</strong> to unlock permanent ad-free training plus full <strong>Offline Use</strong> and home-screen app installation.
          </p>
          {onSelectLifetime && (
            <button
              type="button"
              onClick={onSelectLifetime}
              className="px-3 py-1.5 rounded bg-[#f2b84b] hover:bg-[#f7c86b] text-[#070b0e] text-[11px] font-bold cursor-pointer whitespace-nowrap"
            >
              Select Lifetime
            </button>
          )}
        </div>
      )}

      {/* Platform-by-Platform Installation Instructions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-[11px] text-[#9eb6b0]">
        <div className="p-2.5 rounded bg-[#090e12] border border-[#1a2930] space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-[#e6f5ef]">
            <Smartphone className="w-3.5 h-3.5 text-[#34f5a8]" aria-hidden="true" />
            <span>Android (Chrome)</span>
          </div>
          <ol className="list-decimal list-inside space-y-0.5 leading-snug text-[#8ea6a0]">
            <li>Sign in with Lifetime Access.</li>
            <li>Tap <strong>Enable Offline Use</strong>.</li>
            <li>Tap <strong>Install App</strong> or Chrome <strong>⋮ → Install app</strong>.</li>
          </ol>
        </div>

        <div className="p-2.5 rounded bg-[#090e12] border border-[#1a2930] space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-[#e6f5ef]">
            <Smartphone className="w-3.5 h-3.5 text-[#4cd8ff]" aria-hidden="true" />
            <span>iOS (Safari)</span>
          </div>
          <ol className="list-decimal list-inside space-y-0.5 leading-snug text-[#8ea6a0]">
            <li>Open in Safari &amp; enable offline cache.</li>
            <li>Tap <strong>Share → Add to Home Screen</strong>.</li>
            <li>Launch from Home Screen once while online.</li>
          </ol>
        </div>

        <div className="p-2.5 rounded bg-[#090e12] border border-[#1a2930] space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-[#e6f5ef]">
            <Monitor className="w-3.5 h-3.5 text-[#f2b84b]" aria-hidden="true" />
            <span>Desktop (Chrome/Edge)</span>
          </div>
          <ol className="list-decimal list-inside space-y-0.5 leading-snug text-[#8ea6a0]">
            <li>Enable offline cache while signed in.</li>
            <li>Click <strong>Install App</strong> or address bar install icon.</li>
            <li>Run from Applications / Start Menu offline.</li>
          </ol>
        </div>
      </div>

      <p className="text-[10px] text-[#6d8780] leading-snug">
        Note: Offline mode caches all 188 terminal labs, 27 lessons, tool manuals, scripts, and local progress. Cloud sync, Stripe billing, Google Sign-In, and global leaderboards automatically resume once back online.
      </p>
    </section>
  );
};
