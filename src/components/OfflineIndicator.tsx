import React, { useState } from 'react';
import { Crown, Download, RefreshCw, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface OfflineIndicatorProps {
  isOfflineAllowed: boolean;
}

/**
 * Subtle non-intrusive indicator displayed when a verified Lifetime member
 * runs RootShell offline from cached data.
 */
export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ isOfflineAllowed }) => {
  const isOnline = useOnlineStatus();
  if (isOnline || !isOfflineAllowed) return null;

  return (
    <div
      role="status"
      className="fixed bottom-3 left-3 z-[55] flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#211a0c]/95 border border-[#73561f] text-[11px] font-medium text-[#f2b84b] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Offline Mode — Local progress saved</span>
    </div>
  );
};

interface PWAInstallButtonProps {
  isLifetime: boolean;
}

/**
 * Compact header/title install button shown only to Lifetime Access members
 * when the browser offers installation (hidden automatically in standalone mode).
 */
export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ isLifetime }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOS, setShowIOS] = useState(false);

  if (!isLifetime || isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-[#295c73] bg-[#0e2029] text-[#4cd8ff] hover:border-[#4cd8ff] transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOS(true)}
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-[#295c73] bg-[#0e2029] text-[#4cd8ff] hover:border-[#4cd8ff] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Install iOS</span>
        </button>
        {showIOS && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
            <div className="max-w-xs w-full bg-[#0b1216] border border-[#295c73] rounded-lg p-5 space-y-3 text-center">
              <h3 className="font-display font-bold text-base text-[#e6f5ef]">Install on iPhone / iPad</h3>
              <p className="text-xs text-[#9eb6b0] leading-relaxed">
                1. Tap the <strong>Share</strong> button in Safari.<br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.<br />
                3. Open RootShell from your home screen.
              </p>
              <button
                type="button"
                onClick={() => setShowIOS(false)}
                className="w-full py-2 rounded bg-[#34f5a8] text-[#070b0e] font-bold text-xs cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

interface OfflineGateOverlayProps {
  onRetry: () => void;
}

/**
 * Shown when a non-Lifetime user loses internet connection, explaining that
 * Offline Use is included exclusively with the Lifetime Access package.
 */
export const OfflineGateOverlay: React.FC<OfflineGateOverlayProps> = ({ onRetry }) => (
  <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#070b0e] p-4" role="alertdialog" aria-modal="true" aria-labelledby="offline-gate-title">
    <div className="max-w-md w-full bg-[#0b1116] border border-[#5c451b] rounded-xl p-6 space-y-4 text-center shadow-2xl">
      <div className="mx-auto w-12 h-12 rounded-full bg-[#211a0c] border border-[#73561f] flex items-center justify-center">
        <WifiOff className="w-6 h-6 text-[#f2b84b]" aria-hidden="true" />
      </div>
      <div className="space-y-1.5">
        <h2 id="offline-gate-title" className="font-display text-xl font-bold text-[#edf7f4]">
          No Internet Connection
        </h2>
        <p className="text-xs text-[#9eb6b0] leading-relaxed">
          Offline Use is included exclusively with the <strong className="text-[#f2b84b]">Lifetime Access package (£15 one-time)</strong>. Reconnect to the internet to continue, or upgrade to Lifetime Access once online to download and run all 188 labs &amp; 27 lessons offline.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#34f5a8] text-[#070b0e] font-display font-bold text-xs hover:bg-[#5cf7ba] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Retry Connection</span>
        </button>
        <div className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-[#5c451b] bg-[#1a140a] text-[11px] font-semibold text-[#f2b84b]">
          <Crown className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Lifetime Access Required</span>
        </div>
      </div>
    </div>
  </div>
);
