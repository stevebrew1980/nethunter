import React, { useMemo, useState } from 'react';
import { CheckCircle2, Maximize2, RefreshCw, RotateCcw, Search } from 'lucide-react';
import { getMissionCounts } from '../engine/challenges';
import { formatDuration } from '../engine/scoring';
import { Difficulty, MissionDef, PlayerProgress } from '../engine/types';

interface MissionsDrawerProps {
  missions: MissionDef[];
  activeMissionId: string;
  sandboxMode: boolean;
  progress: PlayerProgress;
  syncingUpdates: boolean;
  updateStatusMsg: string | null;
  onSelectMission: (id: string) => void;
  onOpenMissionSelect: () => void;
  onEnterSandbox: () => void;
  onEnterCity: () => void;
  onCheckUpdates: () => void;
}

export const MissionsDrawer: React.FC<MissionsDrawerProps> = ({
  missions,
  activeMissionId,
  sandboxMode,
  progress,
  syncingUpdates,
  updateStatusMsg,
  onSelectMission,
  onOpenMissionSelect,
  onEnterSandbox,
  onEnterCity,
  onCheckUpdates,
}) => {
  const [filter, setFilter] = useState<'All' | Difficulty>('Beginner');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'improve'>('all');
  const [search, setSearch] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(18);

  const counts = useMemo(() => getMissionCounts(missions), [missions]);
  const completedCount = progress.completedMissionIds.length;
  const improveCount = useMemo(
    () =>
      progress.completedMissionIds.filter(
        (id) => progress.bestMissionScores?.[id]?.grade !== 'S'
      ).length,
    [progress.completedMissionIds, progress.bestMissionScores]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return missions.filter((m) => {
      const isDone = progress.completedMissionIds.includes(m.id);
      const best = progress.bestMissionScores?.[m.id];
      if (statusFilter === 'completed' && !isDone) return false;
      if (statusFilter === 'improve' && (!isDone || best?.grade === 'S')) return false;
      if (filter !== 'All' && m.difficulty !== filter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q)
      );
    });
  }, [missions, filter, statusFilter, search, progress.completedMissionIds, progress.bestMissionScores]);

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#e6f5ef]">Challenge Catalog</h2>
          <p className="text-[11px] text-[#7d9891] tabular-nums">
            {progress.completedMissionIds.length}/{missions.length} cleared · {counts.Beginner} Beg · {counts.Intermediate} Int · {counts.Expert} Exp
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMissionSelect}
            className="flex items-center gap-1 px-2 py-1.5 text-[11px] bg-[#10261e] text-[#34f5a8] border border-[#245944] rounded hover:bg-[#16362a] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" aria-hidden="true" />
            <span>Full Menu</span>
          </button>
          <button
            type="button"
            onClick={onCheckUpdates}
            disabled={syncingUpdates}
            aria-label="Check for mission updates"
            className="flex items-center gap-1 px-2 py-1.5 text-[11px] bg-[#10181f] text-[#a7c2ba] border border-[#22353d] rounded hover:border-[#34f5a8] hover:text-[#34f5a8] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingUpdates ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {updateStatusMsg && (
        <p className="text-[11px] text-[#4cd8ff] bg-[#0c161d] border border-[#1f3b4a] rounded px-2.5 py-1.5">
          {updateStatusMsg}
        </p>
      )}

      {/* Quick Open-World & Sandbox Launchers */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onEnterCity}
          className="text-left p-2.5 rounded-md border border-[#2b4d5a] bg-[#0c1820] hover:border-[#4cd8ff] transition-colors cursor-pointer"
        >
          <div className="font-display text-xs font-semibold text-[#4cd8ff]">Open-World City</div>
          <div className="text-[10px] text-[#8ea6a0] mt-0.5">440 devices · Wi-Fi / 4G / 5G / BLE / IoT</div>
        </button>
        <button
          type="button"
          onClick={onEnterSandbox}
          className={`text-left p-2.5 rounded-md border transition-colors cursor-pointer ${
            sandboxMode
              ? 'bg-[#0e1e26] border-[#4cd8ff]'
              : 'bg-[#0a1115] border-[#1d2d35] hover:border-[#34f5a8]'
          }`}
        >
          <div className="font-display text-xs font-semibold text-[#34f5a8]">Sandbox Range</div>
          <div className="text-[10px] text-[#8ea6a0] mt-0.5">Safe free play · No penalties</div>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-[#5d746e] absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <label htmlFor="challenge-search" className="sr-only">Search challenges</label>
        <input
          id="challenge-search"
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setVisibleLimit(18);
          }}
          placeholder={`Search ${missions.length} challenges (FTP, MySQL, SQL, BLE, SUID)...`}
          className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#080d11] text-[#e6f5ef] border border-[#22353d] rounded focus:border-[#34f5a8] focus:outline-none"
        />
      </div>

      {/* Completed / Replay status filter */}
      <div className="flex flex-wrap gap-1">
        {[
          { id: 'all', label: 'All' },
          { id: 'completed', label: `Completed / Replay (${completedCount})` },
          { id: 'improve', label: `Improve < S (${improveCount})` },
        ].map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => {
              setStatusFilter(st.id as 'all' | 'completed' | 'improve');
              if (st.id !== 'all') setFilter('All');
              setVisibleLimit(18);
            }}
            className={`px-2 py-1 text-[10px] rounded border transition-colors cursor-pointer tabular-nums ${
              statusFilter === st.id
                ? 'bg-[#122620] text-[#34f5a8] border-[#2a6b52] font-medium'
                : 'bg-[#090f13] text-[#8ea6a0] border-[#1d2d35] hover:text-[#e6f5ef]'
            }`}
          >
            {st.label}
          </button>
        ))}
      </div>

      {/* Difficulty filter segmented buttons */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-[#0a1014] border border-[#1a2930] rounded-md">
        {(['Beginner', 'Intermediate', 'Expert', 'All'] as const).map((tier) => (
          <button
            key={tier}
            type="button"
            onClick={() => {
              setFilter(tier);
              setVisibleLimit(18);
            }}
            className={`px-1.5 py-1 text-[11px] rounded transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              filter === tier
                ? 'bg-[#17262e] text-[#34f5a8] font-medium'
                : 'text-[#8ea6a0] hover:text-[#d8e7e2]'
            }`}
          >
            {tier === 'Intermediate' ? `Int (${counts[tier]})` : `${tier === 'Beginner' ? 'Beg' : tier} (${counts[tier]})`}
          </button>
        ))}
      </div>

      {/* Curriculum list (paginated for speed) */}
      <div className="space-y-2">
        {filtered.slice(0, visibleLimit).map((m) => {
          const isActive = !sandboxMode && m.id === activeMissionId;
          const isDone = progress.completedMissionIds.includes(m.id);
          const best = progress.bestMissionScores?.[m.id];

          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectMission(m.id)}
              className={`w-full text-left p-2.5 rounded-md border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#0f201b] border-[#34f5a8]'
                  : 'bg-[#0a1115] border-[#1d2d35] hover:border-[#2e4b52]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#7d9891] mb-0.5">
                <span className="truncate">
                  {String(m.order).padStart(3, '0')}. {m.difficulty} · {m.category}
                </span>
                {isDone && (
                  <span className="flex items-center gap-1 text-[#34f5a8] shrink-0">
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    Replay
                  </span>
                )}
              </div>
              <div className="font-display text-sm font-semibold text-[#e6f5ef] leading-snug">
                {m.title}
              </div>
              <p className="text-[11px] text-[#8ea6a0] mt-0.5 line-clamp-1">{m.subtitle}</p>
              <div className="flex items-center justify-between gap-2 mt-1.5 text-[11px] tabular-nums">
                <span className="text-[#7d9891]">
                  {best ? `Best ${formatDuration(best.elapsedSec)}` : `Base ${(m.xpReward * 4).toLocaleString()} pts · ~${m.estimatedMinutes}m`}
                </span>
                {best ? (
                  <span className={`font-medium flex items-center gap-1 ${best.grade === 'S' ? 'text-[#34f5a8]' : 'text-[#f2b84b]'}`}>
                    <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                    {best.points.toLocaleString()} · {best.accuracyPct}% ({best.grade})
                  </span>
                ) : (
                  <span className="text-[#5d746e]">Unplayed</span>
                )}
              </div>
            </button>
          );
        })}

        {filtered.length > visibleLimit && (
          <button
            type="button"
            onClick={() => setVisibleLimit((n) => n + 20)}
            className="w-full py-2 text-xs text-[#34f5a8] bg-[#0d1816] border border-[#1f4236] rounded hover:bg-[#132620] transition-colors cursor-pointer"
          >
            Show 20 more ({filtered.length - visibleLimit} remaining)
          </button>
        )}

        {filtered.length === 0 && (
          <p className="text-xs text-[#6c857e] py-4 text-center">No matching challenges found.</p>
        )}
      </div>
    </div>
  );
};
