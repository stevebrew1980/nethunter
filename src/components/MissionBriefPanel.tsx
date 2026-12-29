import React from 'react';
import { CheckCircle2, Circle, Lightbulb, Play, RotateCcw } from 'lucide-react';
import { applyCliAssistMode, CliAssistMode } from '../engine/cliAssist';
import { formatDuration, getLiveAccuracyPct } from '../engine/scoring';
import { MissionDef, NetworkHost, SessionState } from '../engine/types';
import { NetworkTopologySvg } from './NetworkTopologySvg';

interface MissionBriefPanelProps {
  mission: MissionDef;
  session: SessionState;
  hosts: NetworkHost[];
  elapsedSec: number;
  cliAssistMode?: CliAssistMode;
  onRevealHint: () => void;
  onRunCommand: (cmd: string) => void;
  onResetSandbox: () => void;
  onExitSandbox: () => void;
}

export const MissionBriefPanel: React.FC<MissionBriefPanelProps> = ({
  mission,
  session,
  hosts,
  elapsedSec,
  cliAssistMode = 'beginner',
  onRevealHint,
  onRunCommand,
  onResetSandbox,
  onExitSandbox,
}) => {
  const accuracyPct = getLiveAccuracyPct(session);
  const targetSec = mission.estimatedMinutes * 60;
  const doneCount = session.completedObjectives.length;
  const totalCount = mission.objectives.length;

  return (
    <div className="space-y-4">
      {/* Header block */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7d9891]">
          <span className={session.sandboxMode ? 'text-[#4cd8ff]' : 'text-[#34f5a8]'}>
            {session.sandboxMode ? 'Sandbox Mode' : `Level ${mission.order} · ${mission.difficulty}`}
          </span>
          <span aria-hidden="true">·</span>
          <span>{session.sandboxMode ? 'Open experimentation' : mission.category}</span>
          {mission.requiresRootlessMode && !session.sandboxMode && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#f2b84b]">NetHunter rootless required</span>
            </>
          )}
        </div>
        <h2 className="font-display text-xl font-semibold text-[#e6f5ef] leading-tight">
          {session.sandboxMode ? 'Safe Practice Range' : mission.title}
        </h2>
        <p className="text-xs text-[#9eb6b0] leading-relaxed">
          {session.sandboxMode
            ? 'Experiment safely with custom scripts, real-time package installs, and rootless Kali NetHunter commands. No scoring penalties apply here.'
            : mission.briefing}
        </p>
      </div>

      {/* Live Accuracy-First Scoring Readout (mission mode) */}
      {!session.sandboxMode ? (
        <div className="bg-[#0a1115] border border-[#1d2d35] rounded-md p-3 space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <div className="text-[11px] text-[#7d9891]">Live Accuracy Score</div>
              <div className="font-display text-2xl font-bold text-[#34f5a8] tabular-nums leading-none mt-0.5">
                {accuracyPct}%
              </div>
            </div>
            <div className="text-right text-[11px] text-[#8ea6a0] tabular-nums space-y-0.5">
              <div>
                Time: <span className="text-[#d8e7e2]">{formatDuration(elapsedSec)}</span>
                <span className="text-[#5d746e]"> / {formatDuration(targetSec)}</span>
              </div>
              <div>
                Errors: <span className={session.errorCount > 0 ? 'text-[#ff6f7b]' : 'text-[#34f5a8]'}>{session.errorCount}</span>
                <span className="mx-1.5 text-[#344950]">·</span>
                Hints: <span className={session.hintsRevealed > 0 ? 'text-[#f2b84b]' : 'text-[#34f5a8]'}>{session.hintsRevealed}</span>
              </div>
            </div>
          </div>
          <div className="h-1.5 w-full bg-[#152229] rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-200 rounded-full"
              style={{
                width: `${accuracyPct}%`,
                backgroundColor: accuracyPct >= 90 ? '#34f5a8' : accuracyPct >= 70 ? '#f2b84b' : '#ff5c6a',
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#7d9891] tabular-nums">
            <span>Max accuracy: <span className="text-[#34f5a8]">+{Math.round(mission.xpReward * 2.5) + 150} pts</span></span>
            <span>Max speed: <span className="text-[#b4c8c2]">+{Math.round(mission.xpReward * 0.45)} pts</span></span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetSandbox}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#111b22] text-[#d8e7e2] border border-[#243942] rounded hover:border-[#4cd8ff] hover:text-[#4cd8ff] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Lab
          </button>
          <button
            type="button"
            onClick={onExitSandbox}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#34f5a8] text-[#070b0e] font-medium rounded hover:bg-[#5df7ba] transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            Return to Missions
          </button>
        </div>
      )}

      {/* Live Network Topology SVG */}
      <NetworkTopologySvg
        hosts={hosts}
        discoveredHosts={session.discoveredHosts}
        mode={session.mode}
        sandboxMode={session.sandboxMode}
      />

      {/* Objectives */}
      {!session.sandboxMode && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <h3 className="font-display font-semibold text-[#d8e7e2]">Objectives</h3>
            <span className="text-[#7d9891] tabular-nums">
              {doneCount}/{totalCount} complete
            </span>
          </div>
          <ul className="space-y-1.5">
            {mission.objectives.map((obj) => {
              const done = session.completedObjectives.includes(obj.id);
              return (
                <li
                  key={obj.id}
                  className={`flex items-start gap-2 px-2.5 py-2 rounded border text-xs ${
                    done
                      ? 'bg-[#0e1f19] border-[#1f4d3b] text-[#34f5a8]'
                      : 'bg-[#0b1216] border-[#1a2930] text-[#b4c8c2]'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#34f5a8]" aria-hidden="true" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#4e676f]" aria-hidden="true" />
                  )}
                  <span className={done ? 'line-through opacity-90' : ''}>{obj.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Tutorial Walkthrough */}
      {!session.sandboxMode && (
        <div className="space-y-2 pt-1 border-t border-[#18262c]">
          <h3 className="font-display text-xs font-semibold text-[#d8e7e2]">Tutorial Guide</h3>
          <ol className="space-y-1.5 list-decimal list-inside text-xs text-[#9eb6b0] leading-relaxed">
            {mission.tutorialSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      )}

      {/* Hints (accuracy cost transparent) */}
      {!session.sandboxMode && (
        <div className="space-y-2 pt-1 border-t border-[#18262c]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xs font-semibold text-[#d8e7e2]">Hints</h3>
            {session.hintsRevealed < mission.hints.length && (
              <button
                type="button"
                onClick={onRevealHint}
                className="flex items-center gap-1 px-2.5 py-1 text-[11px] bg-[#1b1710] text-[#f2b84b] border border-[#4a3a19] rounded hover:bg-[#2a2214] transition-colors cursor-pointer"
              >
                <Lightbulb className="w-3 h-3" aria-hidden="true" />
                Reveal Hint ({session.hintsRevealed}/{mission.hints.length})
              </button>
            )}
          </div>
          {session.hintsRevealed === 0 ? (
            <p className="text-[11px] text-[#6c857e]">
              Each hint reduces mission accuracy by 8% — solve cleanly for max points.
            </p>
          ) : (
            <div className="space-y-1.5">
              {mission.hints.slice(0, session.hintsRevealed).map((h, i) => (
                <p
                  key={i}
                  className="text-xs text-[#f2cf84] bg-[#16130c] border border-[#3d3017] rounded px-2.5 py-2 leading-relaxed"
                >
                  {i + 1}. {h}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sandbox suggested experiments */}
      {session.sandboxMode && (
        <div className="space-y-2 pt-1 border-t border-[#18262c]">
          <h3 className="font-display text-xs font-semibold text-[#d8e7e2]">Try in Sandbox</h3>
          {cliAssistMode === 'expert' ? (
            <p className="text-[11px] text-[#d9959b]">
              Expert mode active — selectable command shortcuts are hidden. Type commands directly in the terminal.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {applyCliAssistMode(
                [
                  'nmap -sV 10.99.0.10',
                  'gobuster dir -u http://10.99.0.10',
                  'sqlmap -u http://10.99.0.10/items --dump',
                  'nh',
                  'tcpdump -i wlan0 -n',
                  'iwconfig',
                ],
                cliAssistMode,
                { seedKey: 'sandbox-brief', targetIps: ['10.99.0.10'], spuriousCount: 4 }
              ).map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => onRunCommand(cmd)}
                  className="px-2 py-1 text-[11px] bg-[#0e171d] text-[#a7c2ba] border border-[#22353d] rounded hover:border-[#4cd8ff] hover:text-[#4cd8ff] transition-colors cursor-pointer"
                >
                  {cmd}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
