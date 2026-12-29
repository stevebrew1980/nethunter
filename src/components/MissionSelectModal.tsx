import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, Home, Play, RotateCcw, Search, Target, X } from 'lucide-react';
import { getMissionCashReward } from '../engine/cityEconomy';
import { formatDuration } from '../engine/scoring';
import { Difficulty, MissionDef, PlayerProgress } from '../engine/types';

interface MissionSelectModalProps {
  missions: MissionDef[];
  activeMissionId: string;
  progress: PlayerProgress;
  onSelectMission: (missionId: string) => void;
  onMainMenu?: () => void;
  onClose: () => void;
}

type StatusFilter = 'all' | 'completed' | 'improve' | 'unplayed';
type SortOption = 'order' | 'grade-asc' | 'points-desc' | 'time-asc';

const GRADE_RANK: Record<string, number> = { S: 4, A: 3, B: 2, C: 1 };

export const MissionSelectModal: React.FC<MissionSelectModalProps> = ({
  missions,
  activeMissionId,
  progress,
  onSelectMission,
  onMainMenu,
  onClose,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [tierFilter, setTierFilter] = useState<'All' | Difficulty>('All');
  const [sortBy, setSortBy] = useState<SortOption>('order');
  const [search, setSearch] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(24);

  const completedSet = useMemo(
    () => new Set(progress.completedMissionIds),
    [progress.completedMissionIds]
  );

  const summary = useMemo(() => {
    let sRanks = 0;
    let improvable = 0;
    for (const id of completedSet) {
      const best = progress.bestMissionScores?.[id];
      if (best?.grade === 'S') {
        sRanks += 1;
      } else {
        improvable += 1;
      }
    }
    return {
      completed: completedSet.size,
      sRanks,
      improvable,
      unplayed: Math.max(0, missions.length - completedSet.size),
    };
  }, [completedSet, progress.bestMissionScores, missions.length]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = missions.filter((m) => {
      const isDone = completedSet.has(m.id);
      const best = progress.bestMissionScores?.[m.id];
      if (statusFilter === 'completed' && !isDone) return false;
      if (statusFilter === 'improve' && (!isDone || best?.grade === 'S')) return false;
      if (statusFilter === 'unplayed' && isDone) return false;
      if (tierFilter !== 'All' && m.difficulty !== tierFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        String(m.order).includes(q)
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      const ba = progress.bestMissionScores?.[a.id];
      const bb = progress.bestMissionScores?.[b.id];
      if (sortBy === 'grade-asc') {
        const ra = ba ? GRADE_RANK[ba.grade] ?? 0 : 99;
        const rb = bb ? GRADE_RANK[bb.grade] ?? 0 : 99;
        if (ra !== rb) return ra - rb;
      } else if (sortBy === 'points-desc') {
        return (bb?.points ?? -1) - (ba?.points ?? -1);
      } else if (sortBy === 'time-asc') {
        return (ba?.elapsedSec ?? 999999) - (bb?.elapsedSec ?? 999999);
      }
      return a.order - b.order;
    });
    return sorted;
  }, [missions, completedSet, progress.bestMissionScores, statusFilter, tierFilter, search, sortBy]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-select-title"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-[#0a1014] border border-[#243d46] rounded-lg overflow-hidden shadow-2xl animate-fade-in-fast">
        {/* Header */}
        <div className="shrink-0 px-4 sm:px-6 py-4 bg-[#0d161b] border-b border-[#1d2e36] flex items-start justify-between gap-3">
          <div>
            <h2
              id="mission-select-title"
              className="font-display text-xl sm:text-2xl font-bold text-[#e6f5ef]"
            >
              Mission Select &amp; Replay
            </h2>
            <p className="text-xs text-[#8ea6a0] mt-0.5 tabular-nums">
              {summary.completed}/{missions.length} cleared ·{' '}
              <span className="text-[#f2b84b]">{summary.sRanks} S-Rank</span> ·{' '}
              <span className="text-[#4cd8ff]">{summary.improvable} ready to improve</span>
            </p>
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
              aria-label="Close mission select"
              className="p-1.5 rounded text-[#8ea6a0] hover:text-[#e6f5ef] hover:bg-[#16232b] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filters & Controls */}
        <div className="shrink-0 px-4 sm:px-6 py-3 bg-[#090e12] border-b border-[#1a2930] space-y-2.5">
          {/* Status tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: `All (${missions.length})` },
              { id: 'completed', label: `Completed / Replay (${summary.completed})` },
              { id: 'improve', label: `Improve < S (${summary.improvable})` },
              { id: 'unplayed', label: `Unplayed (${summary.unplayed})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.id as StatusFilter);
                  setVisibleLimit(24);
                }}
                className={`px-3 py-1.5 text-xs rounded border transition-colors cursor-pointer tabular-nums ${
                  statusFilter === tab.id
                    ? 'bg-[#122620] text-[#34f5a8] border-[#2d7055] font-medium'
                    : 'bg-[#0b1116] text-[#8ea6a0] border-[#1d2d35] hover:text-[#e6f5ef]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search + Difficulty + Sort */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[#5d746e] absolute left-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <label htmlFor="mission-modal-search" className="sr-only">
                Search missions
              </label>
              <input
                id="mission-modal-search"
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleLimit(24);
                }}
                placeholder="Search title, category, or #..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#070b0e] text-[#e6f5ef] border border-[#22353d] rounded focus:border-[#34f5a8] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by difficulty"
              value={tierFilter}
              onChange={(e) => {
                setTierFilter(e.target.value as 'All' | Difficulty);
                setVisibleLimit(24);
              }}
              className="px-2.5 py-1.5 text-xs bg-[#070b0e] text-[#d8e7e2] border border-[#22353d] rounded focus:border-[#34f5a8] focus:outline-none"
            >
              <option value="All">All difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Expert">Expert</option>
            </select>

            <select
              aria-label="Sort missions"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-2.5 py-1.5 text-xs bg-[#070b0e] text-[#d8e7e2] border border-[#22353d] rounded focus:border-[#34f5a8] focus:outline-none"
            >
              <option value="order">Sort: Campaign Order</option>
              <option value="grade-asc">Sort: Needs Improvement</option>
              <option value="points-desc">Sort: Highest Best Score</option>
              <option value="time-asc">Sort: Fastest Best Time</option>
            </select>
          </div>
        </div>

        {/* Scrollable Mission Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {filtered.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Award className="w-8 h-8 text-[#5d746e] mx-auto" aria-hidden="true" />
              <p className="text-sm text-[#a4bbb4]">
                {statusFilter === 'completed'
                  ? 'No completed missions yet. Clear any lab to unlock replay stats!'
                  : statusFilter === 'improve'
                  ? 'Every completed mission already has an S-Rank!'
                  : 'No missions match your current filters.'}
              </p>
              {statusFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className="px-3 py-1.5 text-xs bg-[#122026] text-[#4cd8ff] border border-[#295c73] rounded hover:bg-[#1a2f38] cursor-pointer"
                >
                  Show all missions
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filtered.slice(0, visibleLimit).map((m) => {
                  const isDone = completedSet.has(m.id);
                  const isActive = m.id === activeMissionId;
                  const best = progress.bestMissionScores?.[m.id];
                  const bestTime = progress.bestMissionTimes?.[m.id] ?? best?.elapsedSec;
                  const cashReward = getMissionCashReward(m.difficulty);
                  const canImprove = isDone && best && best.grade !== 'S';

                  return (
                    <div
                      key={m.id}
                      className={`p-3.5 rounded-md border flex flex-col justify-between gap-3 transition-colors ${
                        isActive
                          ? 'bg-[#0f1f1b] border-[#34f5a8]'
                          : isDone
                          ? 'bg-[#0b1316] border-[#26463b]'
                          : 'bg-[#0b1014] border-[#1c2b33] hover:border-[#2f4954]'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-[#7d9891] truncate">
                            #{String(m.order).padStart(3, '0')} ·{' '}
                            <span
                              className={
                                m.difficulty === 'Expert'
                                  ? 'text-[#c48bff]'
                                  : m.difficulty === 'Intermediate'
                                  ? 'text-[#f2b84b]'
                                  : 'text-[#34f5a8]'
                              }
                            >
                              {m.difficulty}
                            </span>{' '}
                            · {m.category}
                          </span>

                          {best ? (
                            <span
                              className={`font-display font-bold text-sm leading-none px-1.5 py-0.5 rounded border ${
                                best.grade === 'S'
                                  ? 'text-[#34f5a8] border-[#2a6b52] bg-[#0e221b]'
                                  : 'text-[#f2b84b] border-[#59441b] bg-[#1c160b]'
                              }`}
                            >
                              {best.grade}
                            </span>
                          ) : isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-[#34f5a8] shrink-0" aria-hidden="true" />
                          ) : null}
                        </div>

                        <h3 className="font-display text-sm font-semibold text-[#e6f5ef] leading-snug">
                          {m.title}
                        </h3>
                        <p className="text-[11px] text-[#8ea6a0] line-clamp-2 leading-relaxed">
                          {m.subtitle}
                        </p>
                      </div>

                      {/* Personal Best Strip or Unplayed Metadata */}
                      {isDone && best ? (
                        <div className="px-2.5 py-1.5 rounded bg-[#080e11] border border-[#1a2b33] flex flex-wrap items-center justify-between gap-2 text-[10px] tabular-nums">
                          <span className="text-[#34f5a8] font-semibold">
                            Best {best.points.toLocaleString()} pts
                          </span>
                          <span className="text-[#d8e7e2] flex items-center gap-1">
                            <Target className="w-3 h-3 text-[#4cd8ff]" aria-hidden="true" />
                            {best.accuracyPct}% acc
                          </span>
                          {bestTime !== undefined && (
                            <span className="text-[#8ea6a0] flex items-center gap-1">
                              <Clock className="w-3 h-3" aria-hidden="true" />
                              {formatDuration(bestTime)}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center justify-between text-[10px] text-[#7d9891] tabular-nums">
                          <span>Base {(m.xpReward * 4).toLocaleString()} pts · ~{m.estimatedMinutes}m</span>
                          <span className="text-[#f2b84b]">+${cashReward} cash</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-[#6d857f]">
                          {canImprove
                            ? `Replay to reach S-Rank`
                            : best?.grade === 'S'
                            ? 'Perfected · Beat your time'
                            : isActive
                            ? 'Currently active'
                            : 'Ready to launch'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectMission(m.id)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                            isDone
                              ? 'bg-[#122620] text-[#34f5a8] border border-[#2d7055] hover:bg-[#19362d]'
                              : 'bg-[#34f5a8] text-[#070b0e] hover:bg-[#5df7ba]'
                          }`}
                        >
                          {isDone ? (
                            <>
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              Replay
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" aria-hidden="true" />
                              Launch
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filtered.length > visibleLimit && (
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((n) => n + 24)}
                    className="px-5 py-2 text-xs text-[#34f5a8] bg-[#0d1816] border border-[#1f4236] rounded hover:bg-[#132620] transition-colors cursor-pointer"
                  >
                    Show 24 more ({filtered.length - visibleLimit} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
