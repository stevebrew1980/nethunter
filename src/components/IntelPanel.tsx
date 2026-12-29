import React, { useEffect, useState } from 'react';
import { Award, Cloud, CloudOff, LogIn, LogOut, RefreshCw, Trophy } from 'lucide-react';
import { User } from 'firebase/auth';
import { ACHIEVEMENTS, getLevelFromXp, getRankTitle } from '../engine/data';
import { computeAverageAccuracy } from '../services/cloudService';
import type { SyncStatus } from '../engine/progressSync';
import { LeaderboardEntry, PlayerProgress } from '../engine/types';

interface IntelPanelProps {
  user: User | null;
  progress: PlayerProgress;
  leaderboard: LeaderboardEntry[];
  leaderboardSource: 'cloud' | 'preview';
  loadingLeaderboard: boolean;
  onUpdateCodename: (name: string) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onSyncScore: () => void;
  syncNotice: string | null;
  syncStatus?: SyncStatus;
  lastSyncedAtMs?: number | null;
  onOpenAccount?: () => void;
}

export const IntelPanel: React.FC<IntelPanelProps> = ({
  user,
  progress,
  leaderboard,
  leaderboardSource,
  loadingLeaderboard,
  onUpdateCodename,
  onSignIn,
  onSignOut,
  onSyncScore,
  syncNotice,
  syncStatus = 'idle',
  lastSyncedAtMs = null,
  onOpenAccount,
}) => {
  const [subTab, setSubTab] = useState<'leaderboard' | 'achievements' | 'profile'>('leaderboard');
  const [draftName, setDraftName] = useState(progress.codename);

  useEffect(() => {
    setDraftName(progress.codename);
  }, [progress.codename]);

  const avgAccuracy = computeAverageAccuracy(progress);
  const level = getLevelFromXp(progress.xp);
  const rank = getRankTitle(level);

  const formattedSyncTime = lastSyncedAtMs
    ? new Date(lastSyncedAtMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  const syncStatusLabel = (() => {
    if (!user) return 'Local only — sign in to sync across devices';
    switch (syncStatus) {
      case 'syncing':
        return 'Syncing progress…';
      case 'synced':
        return formattedSyncTime ? `Synced across devices · ${formattedSyncTime}` : 'Synced across devices';
      case 'offline':
        return 'Offline — saved locally, will retry';
      case 'unverified':
        return 'Verify your email to enable cloud sync';
      case 'error':
        return 'Sync delayed — tap Sync Now to retry';
      default:
        return 'Cloud sync ready';
    }
  })();

  const syncStatusColor =
    syncStatus === 'synced'
      ? 'text-[#34f5a8]'
      : syncStatus === 'syncing'
      ? 'text-[#4cd8ff]'
      : syncStatus === 'offline' || syncStatus === 'unverified'
      ? 'text-[#f2b84b]'
      : syncStatus === 'error'
      ? 'text-[#ff7b86]'
      : 'text-[#8ea6a0]';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#e6f5ef]">Intel &amp; Rankings</h2>
          <p className="text-[11px] text-[#7d9891]">Global leaderboard ranked by accuracy-weighted points</p>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#0a1014] border border-[#1a2930] rounded-md">
        {[
          { id: 'leaderboard', label: 'Leaderboard' },
          { id: 'achievements', label: `Badges (${progress.unlockedAchievements.length}/${ACHIEVEMENTS.length})` },
          { id: 'profile', label: 'Profile' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id as typeof subTab)}
            className={`flex-1 py-1.5 text-[11px] rounded transition-colors whitespace-nowrap cursor-pointer ${
              subTab === tab.id
                ? 'bg-[#17262e] text-[#34f5a8] font-medium'
                : 'text-[#8ea6a0] hover:text-[#d8e7e2]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leaderboard Tab */}
      {subTab === 'leaderboard' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px] text-[#7d9891]">
            <span>
              {leaderboardSource === 'cloud'
                ? 'Live global standings'
                : 'Preview standings — sign in to post globally'}
            </span>
            <button
              type="button"
              disabled={user !== null && syncStatus === 'syncing'}
              onClick={user ? onSyncScore : onSignIn}
              className="flex items-center gap-1 text-[#34f5a8] hover:underline disabled:opacity-60 cursor-pointer"
            >
              {syncStatus === 'syncing' ? (
                <RefreshCw className="w-3 h-3 animate-spin" aria-hidden="true" />
              ) : (
                <Cloud className="w-3 h-3" aria-hidden="true" />
              )}
              {user ? (syncStatus === 'syncing' ? 'Syncing…' : 'Sync Now') : 'Sign in'}
            </button>
          </div>

          {syncNotice && (
            <p className="text-[11px] text-[#4cd8ff] bg-[#0c161d] border border-[#1f3b4a] rounded px-2.5 py-1.5">
              {syncNotice}
            </p>
          )}

          {/* Your current summary */}
          <div className="p-2.5 rounded-md bg-[#0f1f1a] border border-[#22503e] flex items-center justify-between gap-2 text-xs tabular-nums">
            <div>
              <div className="font-semibold text-[#e6f5ef]">{progress.codename} (You)</div>
              <div className="text-[11px] text-[#8ea6a0]">
                {rank} · Lv.{level} · {progress.completedMissionIds.length} cleared
              </div>
            </div>
            <div className="text-right">
              <div className="font-display font-bold text-[#34f5a8]">{progress.totalPoints.toLocaleString()} pts</div>
              <div className="text-[11px] text-[#f2b84b]">{avgAccuracy}% avg acc</div>
            </div>
          </div>

          {/* Table */}
          {loadingLeaderboard ? (
            <p className="text-xs text-[#6c857e] py-4 text-center">Loading global standings...</p>
          ) : (
            <div className="border border-[#1d2d35] rounded-md overflow-hidden">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="bg-[#0c1318] text-[11px] text-[#7d9891] border-b border-[#1d2d35]">
                  <tr>
                    <th className="py-2 px-2.5 font-medium">#</th>
                    <th className="py-2 px-2 font-medium">Operator</th>
                    <th className="py-2 px-2 font-medium text-right">Acc</th>
                    <th className="py-2 px-2.5 font-medium text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#16232a]">
                  {leaderboard.map((row, idx) => (
                    <tr key={row.id} className="bg-[#090f13] hover:bg-[#0e171d] transition-colors">
                      <td className="py-2 px-2.5 text-[#7d9891]">
                        {idx === 0 ? <Trophy className="w-3.5 h-3.5 text-[#f2b84b]" aria-label="Rank 1" /> : idx + 1}
                      </td>
                      <td className="py-2 px-2">
                        <div className="font-medium text-[#d8e7e2] truncate max-w-[120px]">{row.codename}</div>
                        <div className="text-[10px] text-[#6c857e]">Lv.{row.level} · {row.missionsCompleted} labs</div>
                      </td>
                      <td className="py-2 px-2 text-right text-[#f2b84b]">{row.accuracyPct}%</td>
                      <td className="py-2 px-2.5 text-right font-semibold text-[#34f5a8]">
                        {row.points.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Achievements Tab */}
      {subTab === 'achievements' && (
        <div className="space-y-2">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = progress.unlockedAchievements.includes(a.id);
            return (
              <div
                key={a.id}
                className={`p-2.5 rounded-md border flex items-start gap-2.5 ${
                  unlocked
                    ? 'bg-[#0e1f19] border-[#245944]'
                    : 'bg-[#090f13] border-[#1a2930] opacity-75'
                }`}
              >
                <Award
                  className={`w-4 h-4 shrink-0 mt-0.5 ${unlocked ? 'text-[#f2b84b]' : 'text-[#4c6268]'}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-semibold ${unlocked ? 'text-[#e6f5ef]' : 'text-[#8ea6a0]'}`}>
                      {a.title}
                    </span>
                    <span className="text-[11px] text-[#7d9891] tabular-nums">+{a.xpBonus} XP</span>
                  </div>
                  <p className="text-[11px] text-[#8ea6a0] mt-0.5">{a.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Profile Tab */}
      {subTab === 'profile' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="codename-input" className="text-xs font-medium text-[#d8e7e2] block">
              Operator Codename
            </label>
            <div className="flex items-center gap-2">
              <input
                id="codename-input"
                type="text"
                maxLength={24}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#080d11] text-[#e6f5ef] border border-[#22353d] rounded focus:border-[#34f5a8] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onUpdateCodename(draftName.trim() || 'Operator')}
                className="px-3 py-1.5 text-xs bg-[#34f5a8] text-[#070b0e] font-semibold rounded hover:bg-[#5df7ba] cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>

          <div className="p-3 rounded-md bg-[#0a1115] border border-[#1d2d35] space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#8ea6a0]">Commands Run</span>
              <span className="text-[#d8e7e2] tabular-nums">{progress.commandsRunTotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8ea6a0]">Scripts Executed</span>
              <span className="text-[#d8e7e2] tabular-nums">{progress.scriptsExecutedTotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8ea6a0]">NetHunter Activations</span>
              <span className="text-[#f2b84b] tabular-nums">{progress.rootModeActivations}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8ea6a0]">Average Accuracy</span>
              <span className="text-[#34f5a8] tabular-nums">{avgAccuracy}%</span>
            </div>
          </div>

          {user ? (
            <div className="p-3 rounded-md bg-[#0c161b] border border-[#203842] space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[#e6f5ef] font-medium truncate">
                    {user.displayName ?? user.email ?? 'Signed-in Operator'}
                  </div>
                  <div className={`text-[11px] flex items-center gap-1.5 mt-0.5 ${syncStatusColor}`}>
                    {syncStatus === 'offline' || syncStatus === 'unverified' ? (
                      <CloudOff className="w-3 h-3 shrink-0" aria-hidden="true" />
                    ) : syncStatus === 'syncing' ? (
                      <RefreshCw className="w-3 h-3 shrink-0 animate-spin" aria-hidden="true" />
                    ) : (
                      <Cloud className="w-3 h-3 shrink-0" aria-hidden="true" />
                    )}
                    <span>{syncStatusLabel}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] text-[#8ea6a0] border border-[#283c44] rounded hover:text-[#ff6f7b] shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign out
                </button>
              </div>
              <p className="text-[11px] text-[#7d9891] leading-relaxed">
                Missions, XP, scores, badges, packages, scripts, Open-World City progress, Academy
                lessons, and CLI difficulty sync automatically on every device you sign in from.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={syncStatus === 'syncing'}
                  onClick={onSyncScore}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold bg-[#132924] text-[#34f5a8] border border-[#265c47] rounded hover:bg-[#19362f] disabled:opacity-60 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  {syncStatus === 'syncing' ? 'Syncing…' : 'Sync Now'}
                </button>
                {syncStatus === 'unverified' && onOpenAccount && (
                  <button
                    type="button"
                    onClick={onOpenAccount}
                    className="px-3 py-1.5 text-[11px] font-semibold bg-[#241c0d] text-[#f2b84b] border border-[#614a1e] rounded hover:bg-[#2e2412] cursor-pointer"
                  >
                    Verify Email
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="p-2.5 rounded-md bg-[#0a1216] border border-[#1d2d35] text-[11px] text-[#8ea6a0] leading-relaxed">
                Sign in to save and access your missions, scores, city progress, scripts, packages,
                Academy lessons, and CLI settings on any device.
              </div>
              <button
                type="button"
                onClick={onSignIn}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#132229] text-[#e6f5ef] border border-[#2a4552] rounded hover:border-[#34f5a8] hover:text-[#34f5a8] transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                Sign in with Google for Cross-Device Sync
              </button>
              {onOpenAccount && (
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="w-full py-2 text-[11px] text-[#4cd8ff] border border-[#1f3b4a] bg-[#0b151b] rounded hover:border-[#4cd8ff] transition-colors cursor-pointer"
                >
                  Use Email &amp; Password (with 2FA)
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
