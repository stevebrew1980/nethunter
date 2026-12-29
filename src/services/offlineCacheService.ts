import { registerSW } from 'virtual:pwa-register';

export interface OfflineCacheStatus {
  supported: boolean;
  swRegistered: boolean;
  cacheReady: boolean;
  cachedEntries: number;
}

const OFFLINE_FLAG_KEY = 'rootshell_offline_cache_ready_v1';

export function isOfflineCacheSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'caches' in window
  );
}

let swRegisteredOnce = false;
let updateSWFn: ((reloadPage?: boolean) => Promise<void>) | null = null;

/**
 * Registers the PWA service worker exclusively for verified Lifetime Access members.
 */
export async function enableLifetimeOfflineCache(): Promise<{
  ok: boolean;
  cachedEntries: number;
  message: string;
}> {
  if (!isOfflineCacheSupported()) {
    return {
      ok: false,
      cachedEntries: 0,
      message: 'This browser does not support offline caching (Service Workers / Cache API).',
    };
  }

  try {
    if (!swRegisteredOnce) {
      updateSWFn = registerSW({
        immediate: true,
        onOfflineReady() {
          try {
            localStorage.setItem(OFFLINE_FLAG_KEY, String(Date.now()));
          } catch {
            // Optional
          }
        },
      });
      swRegisteredOnce = true;
    } else if (updateSWFn) {
      await updateSWFn(false).catch(() => {});
    }

    // Warm essential shell assets into Cache API so even first-visit dev/preview works offline
    const warmCache = await caches.open('rootshell-lifetime-shell-v1');
    const urlsToWarm = [
      '/',
      '/icon.svg',
      '/pwa-192x192.png',
      '/pwa-512x512.png',
      '/apple-touch-icon.png',
    ];
    await Promise.allSettled(
      urlsToWarm.map(async (url) => {
        const res = await fetch(url, { cache: 'reload' });
        if (res.ok) await warmCache.put(url, res);
      })
    );

    const status = await getOfflineCacheStatus();
    try {
      localStorage.setItem(OFFLINE_FLAG_KEY, String(Date.now()));
    } catch {
      // Optional
    }

    return {
      ok: true,
      cachedEntries: status.cachedEntries,
      message: `Offline bundle ready (${status.cachedEntries} cached assets). You can now install and use the app without an internet connection.`,
    };
  } catch (err) {
    return {
      ok: false,
      cachedEntries: 0,
      message:
        err instanceof Error
          ? err.message
          : 'Could not enable offline cache in this browser.',
    };
  }
}

/**
 * Unregisters the offline service worker and deletes cached assets when a user
 * signs out or no longer holds Lifetime Access.
 */
export async function disableAndClearOfflineCache(): Promise<void> {
  try {
    localStorage.removeItem(OFFLINE_FLAG_KEY);
  } catch {
    // Optional
  }
  if (!isOfflineCacheSupported()) return;
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.allSettled(regs.map((r) => r.unregister()));
    swRegisteredOnce = false;
    updateSWFn = null;
  } catch {
    // Ignore
  }
  try {
    const keys = await caches.keys();
    await Promise.allSettled(keys.map((k) => caches.delete(k)));
  } catch {
    // Ignore
  }
}

export async function getOfflineCacheStatus(): Promise<OfflineCacheStatus> {
  if (!isOfflineCacheSupported()) {
    return { supported: false, swRegistered: false, cacheReady: false, cachedEntries: 0 };
  }
  let swRegistered = false;
  let cachedEntries = 0;
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    swRegistered = regs.length > 0;
  } catch {
    swRegistered = false;
  }
  try {
    const keys = await caches.keys();
    for (const k of keys) {
      const c = await caches.open(k);
      const list = await c.keys();
      cachedEntries += list.length;
    }
  } catch {
    cachedEntries = 0;
  }
  let flagSet = false;
  try {
    flagSet = Boolean(localStorage.getItem(OFFLINE_FLAG_KEY));
  } catch {
    flagSet = false;
  }
  return {
    supported: true,
    swRegistered,
    cacheReady: swRegistered || (flagSet && cachedEntries > 0),
    cachedEntries,
  };
}
