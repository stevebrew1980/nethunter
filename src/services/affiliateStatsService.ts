import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  AffiliateProduct,
  AffiliateStatRecord,
  isValidProductId,
} from '../engine/affiliateTypes';
import type { AffiliateStatsMap } from '../engine/affiliateRotation';
import { auth, db } from '../firebase';

const STATS_COLLECTION = 'affiliateStats';
const LOCAL_STATS_KEY = 'rootshell_affiliate_stats_local_v1';

function readLocalStats(): Record<string, AffiliateStatRecord> {
  try {
    const raw = localStorage.getItem(LOCAL_STATS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, AffiliateStatRecord>;
  } catch {
    return {};
  }
}

function writeLocalStats(map: Record<string, AffiliateStatRecord>): void {
  try {
    localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

function bumpLocalStat(
  product: Pick<AffiliateProduct, 'id' | 'title'>,
  kind: 'impression' | 'click'
): void {
  const map = readLocalStats();
  const existing = map[product.id] ?? {
    productId: product.id,
    title: product.title,
    impressions: 0,
    clicks: 0,
    lastShownAtMs: null,
    lastClickedAtMs: null,
  };
  const now = Date.now();
  map[product.id] = {
    ...existing,
    title: product.title.slice(0, 80),
    impressions: existing.impressions + (kind === 'impression' ? 1 : 0),
    clicks: existing.clicks + (kind === 'click' ? 1 : 0),
    lastShownAtMs: kind === 'impression' ? now : existing.lastShownAtMs,
    lastClickedAtMs: kind === 'click' ? now : existing.lastClickedAtMs,
  };
  writeLocalStats(map);
}

async function incrementRemoteStat(
  product: Pick<AffiliateProduct, 'id' | 'title'>,
  kind: 'impression' | 'click'
): Promise<void> {
  if (!isValidProductId(product.id)) return;
  const safeTitle = (product.title || product.id).trim().slice(0, 80);
  const nowMs = Date.now();
  const ref = doc(db, STATS_COLLECTION, product.id);
  try {
    if (kind === 'impression') {
      await updateDoc(ref, {
        title: safeTitle,
        impressions: increment(1),
        lastShownAtMs: nowMs,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        title: safeTitle,
        clicks: increment(1),
        lastClickedAtMs: nowMs,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code ?? '')
        : '';
    if (code === 'not-found') {
      try {
        await setDoc(ref, {
          productId: product.id,
          title: safeTitle,
          impressions: kind === 'impression' ? 1 : 0,
          clicks: kind === 'click' ? 1 : 0,
          lastShownAtMs: kind === 'impression' ? nowMs : null,
          lastClickedAtMs: kind === 'click' ? nowMs : null,
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Ignore gracefully if offline or rules reject
      }
    }
  }
}

export async function recordAffiliateImpression(
  product: Pick<AffiliateProduct, 'id' | 'title'>
): Promise<void> {
  bumpLocalStat(product, 'impression');
  await incrementRemoteStat(product, 'impression');
}

export async function recordAffiliateClick(
  product: Pick<AffiliateProduct, 'id' | 'title'>
): Promise<void> {
  bumpLocalStat(product, 'click');
  await incrementRemoteStat(product, 'click');
}

export function readLocalStatsMap(): AffiliateStatsMap {
  return readLocalStats();
}

export async function fetchAllAffiliateStats(): Promise<{
  stats: AffiliateStatRecord[];
  source: 'cloud' | 'local';
}> {
  const localMap = readLocalStats();
  try {
    const q = query(collection(db, STATS_COLLECTION), limit(100));
    const snap = await getDocs(q);
    const merged: Record<string, AffiliateStatRecord> = {};
    for (const d of snap.docs) {
      const data = d.data();
      merged[d.id] = {
        productId: String(data.productId ?? d.id),
        title: String(data.title ?? d.id),
        impressions: typeof data.impressions === 'number' ? data.impressions : 0,
        clicks: typeof data.clicks === 'number' ? data.clicks : 0,
        lastShownAtMs: typeof data.lastShownAtMs === 'number' ? data.lastShownAtMs : null,
        lastClickedAtMs: typeof data.lastClickedAtMs === 'number' ? data.lastClickedAtMs : null,
      };
    }
    // Include any local impressions/clicks not yet synced (keeping max counts)
    for (const [id, loc] of Object.entries(localMap)) {
      const remote = merged[id];
      if (!remote) {
        merged[id] = loc;
      } else {
        merged[id] = {
          ...remote,
          impressions: Math.max(remote.impressions, loc.impressions),
          clicks: Math.max(remote.clicks, loc.clicks),
          lastShownAtMs: Math.max(remote.lastShownAtMs ?? 0, loc.lastShownAtMs ?? 0) || null,
          lastClickedAtMs: Math.max(remote.lastClickedAtMs ?? 0, loc.lastClickedAtMs ?? 0) || null,
        };
      }
    }
    return { stats: Object.values(merged), source: 'cloud' };
  } catch {
    return { stats: Object.values(localMap), source: 'local' };
  }
}

export async function fetchAffiliateStatsMap(): Promise<AffiliateStatsMap> {
  const { stats } = await fetchAllAffiliateStats();
  const map: AffiliateStatsMap = {};
  for (const s of stats) {
    map[s.productId] = { impressions: s.impressions, clicks: s.clicks };
  }
  return map;
}
