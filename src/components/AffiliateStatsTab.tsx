import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, MousePointerClick, RefreshCw, TrendingUp } from 'lucide-react';
import { AffiliateProduct, AffiliateStatRecord } from '../engine/affiliateTypes';
import {
  computeCtrPct,
  computeDisplayShareMap,
  type AffiliateStatsMap,
} from '../engine/affiliateRotation';
import { fetchAllAffiliateStats } from '../services/affiliateStatsService';

interface AffiliateStatsTabProps {
  products: AffiliateProduct[];
}

interface MergedStatRow {
  productId: string;
  title: string;
  category: string;
  active: boolean;
  impressions: number;
  clicks: number;
  ctrPct: number;
  displaySharePct: number | null;
  lastShownAtMs: number | null;
  lastClickedAtMs: number | null;
}

function formatDateTime(ms: number | null): string {
  if (!ms) return '—';
  try {
    return new Date(ms).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export const AffiliateStatsTab: React.FC<AffiliateStatsTabProps> = ({ products }) => {
  const [stats, setStats] = useState<AffiliateStatRecord[]>([]);
  const [source, setSource] = useState<'cloud' | 'local'>('cloud');
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAllAffiliateStats();
      setStats(res.stats);
      setSource(res.source);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const rows = useMemo<MergedStatRow[]>(() => {
    const byId = new Map<string, AffiliateStatRecord>();
    const statsMap: AffiliateStatsMap = {};
    for (const s of stats) {
      byId.set(s.productId, s);
      statsMap[s.productId] = { impressions: s.impressions, clicks: s.clicks };
    }
    const shareMap = computeDisplayShareMap(products, statsMap);

    const result: MergedStatRow[] = [];
    const seen = new Set<string>();

    for (const p of products) {
      seen.add(p.id);
      const s = byId.get(p.id);
      const impressions = s?.impressions ?? 0;
      const clicks = s?.clicks ?? 0;
      result.push({
        productId: p.id,
        title: p.title,
        category: p.category,
        active: p.active,
        impressions,
        clicks,
        ctrPct: computeCtrPct(clicks, impressions),
        displaySharePct: shareMap[p.id] ?? null,
        lastShownAtMs: s?.lastShownAtMs ?? null,
        lastClickedAtMs: s?.lastClickedAtMs ?? null,
      });
    }

    // Preserve historical stats for removed products too
    for (const s of stats) {
      if (seen.has(s.productId)) continue;
      result.push({
        productId: s.productId,
        title: `${s.title} (Removed)`,
        category: 'Archived',
        active: false,
        impressions: s.impressions,
        clicks: s.clicks,
        ctrPct: computeCtrPct(s.clicks, s.impressions),
        displaySharePct: null,
        lastShownAtMs: s.lastShownAtMs,
        lastClickedAtMs: s.lastClickedAtMs,
      });
    }

    return result.sort((a, b) => {
      if (b.clicks !== a.clicks) return b.clicks - a.clicks;
      if (b.impressions !== a.impressions) return b.impressions - a.impressions;
      return a.title.localeCompare(b.title);
    });
  }, [products, stats]);

  const totals = useMemo(() => {
    const impressions = rows.reduce((sum, r) => sum + r.impressions, 0);
    const clicks = rows.reduce((sum, r) => sum + r.clicks, 0);
    const top = rows.find((r) => r.clicks > 0) ?? null;
    return {
      impressions,
      clicks,
      ctrPct: computeCtrPct(clicks, impressions),
      topTitle: top ? top.title : 'No clicks yet',
      topClicks: top ? top.clicks : 0,
    };
  }, [rows]);

  const maxClicks = Math.max(1, ...rows.map((r) => r.clicks));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold text-[#e6f5ef]">
            Affiliate Click-Through Performance
          </h3>
          <p className="text-[11px] text-[#7d9891]">
            Tracks every post-level impression and outbound product click-through ({source === 'cloud' ? 'cloud synced' : 'local device'}).
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadStats()}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#274d5f] bg-[#0e1f29] text-[11px] font-semibold text-[#4cd8ff] hover:border-[#4cd8ff] disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh Stats</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <div className="p-3 rounded-lg bg-[#0c141a] border border-[#1f3440]">
          <div className="text-[10px] uppercase tracking-wider font-mono-term text-[#7d9891]">
            Impressions
          </div>
          <div className="mt-1 font-display font-bold text-xl text-[#e6f5ef] tabular-nums">
            {totals.impressions.toLocaleString()}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-[#0c141a] border border-[#1f3440]">
          <div className="text-[10px] uppercase tracking-wider font-mono-term text-[#7d9891] flex items-center gap-1">
            <MousePointerClick className="w-3 h-3 text-[#34f5a8]" aria-hidden="true" />
            <span>Click-Throughs</span>
          </div>
          <div className="mt-1 font-display font-bold text-xl text-[#34f5a8] tabular-nums">
            {totals.clicks.toLocaleString()}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-[#0c141a] border border-[#1f3440]">
          <div className="text-[10px] uppercase tracking-wider font-mono-term text-[#7d9891] flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-[#4cd8ff]" aria-hidden="true" />
            <span>Overall CTR</span>
          </div>
          <div className="mt-1 font-display font-bold text-xl text-[#4cd8ff] tabular-nums">
            {totals.ctrPct.toFixed(1)}%
          </div>
        </div>
        <div className="p-3 rounded-lg bg-[#0c141a] border border-[#1f3440]">
          <div className="text-[10px] uppercase tracking-wider font-mono-term text-[#7d9891] flex items-center gap-1">
            <BarChart3 className="w-3 h-3 text-[#f2b84b]" aria-hidden="true" />
            <span>Top Page</span>
          </div>
          <div className="mt-1 text-xs font-semibold text-[#f2b84b] truncate" title={totals.topTitle}>
            {totals.topTitle}
          </div>
          {totals.topClicks > 0 && (
            <div className="text-[10px] font-mono-term text-[#8ea6a0]">
              {totals.topClicks} clicks
            </div>
          )}
        </div>
      </div>

      {/* Per-Product Breakdown */}
      {loading && rows.length === 0 ? (
        <div className="p-6 rounded-lg bg-[#0c1318] border border-[#1f313b] text-center text-xs text-[#8ea6a0]">
          Loading affiliate statistics…
        </div>
      ) : rows.length === 0 ? (
        <div className="p-6 rounded-lg bg-[#0c1318] border border-dashed border-[#243a45] text-center space-y-1.5">
          <p className="text-xs font-medium text-[#b8cfc9]">No affiliate stats recorded yet</p>
          <p className="text-[11px] text-[#7d9891]">
            Add affiliate products and complete a level to start tracking impressions and click-throughs.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((row) => (
            <div
              key={row.productId}
              className="p-3 rounded-lg bg-[#0c1318] border border-[#1f3440] space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="text-xs font-semibold text-[#e6f5ef] truncate">
                    {row.title}
                  </span>
                  <span className="text-[10px] font-mono-term text-[#7d9891]">
                    {row.category}
                  </span>
                  <span
                    className={`text-[10px] font-medium ${
                      row.active ? 'text-[#34f5a8]' : 'text-[#8ea6a0]'
                    }`}
                  >
                    {row.active ? 'Active' : 'Paused'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-term tabular-nums">
                  <span className="text-[#9eb6b0]">{row.impressions} views</span>
                  <span className="text-[#34f5a8] font-semibold">{row.clicks} clicks</span>
                  <span className="text-[#4cd8ff]">{row.ctrPct.toFixed(1)}% CTR</span>
                  {row.displaySharePct !== null && (
                    <span className="text-[#f2b84b]">{row.displaySharePct.toFixed(1)}% share</span>
                  )}
                </div>
              </div>

              <div className="h-1.5 rounded-full bg-[#132029] overflow-hidden">
                <div
                  className="h-full bg-[#34f5a8] transition-all"
                  style={{ width: `${row.clicks > 0 ? Math.max(4, (row.clicks / maxClicks) * 100) : 0}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-term text-[#7d9891]">
                <span>Last shown: {formatDateTime(row.lastShownAtMs)}</span>
                <span>Last click-through: {formatDateTime(row.lastClickedAtMs)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
