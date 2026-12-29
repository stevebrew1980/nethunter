import React, { useState } from 'react';
import { Home } from 'lucide-react';
import { CLI_ASSIST_MODES, CliAssistMode, getCliAssistMeta } from '../engine/cliAssist';
import { formatDuration, ScoreBreakdown } from '../engine/scoring';
import { MissionDef } from '../engine/types';

interface PauseModalProps {
  cliAssistMode?: CliAssistMode;
  onChangeCliAssistMode?: (mode: CliAssistMode) => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenMissionSelect: () => void;
  onReturnTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  cliAssistMode = 'beginner',
  onChangeCliAssistMode,
  onResume,
  onRestart,
  onOpenMissionSelect,
  onReturnTitle,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true" aria-labelledby="pause-title">
    <div className="max-w-sm w-full bg-[#0c1217] border border-[#2a4048] rounded-lg p-6 space-y-5 animate-fade-in-fast">
      <div className="space-y-1">
        <h2 id="pause-title" className="font-display text-2xl font-bold text-[#e6f5ef]">
          Session Paused
        </h2>
        <p className="text-xs text-[#8ea6a0]">Timer halted. Your terminal state is preserved.</p>
      </div>
      {onChangeCliAssistMode && (
        <div className="space-y-2 p-3 rounded-md bg-[#090f13] border border-[#1d2e36]">
          <div className="text-[11px] font-semibold text-[#cde0da]">CLI Level</div>
          <div className="grid grid-cols-3 gap-1.5">
            {CLI_ASSIST_MODES.map((m) => {
              const active = cliAssistMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeCliAssistMode(m.id)}
                  className={`py-1.5 text-[11px] font-semibold rounded border transition-colors cursor-pointer ${
                    active
                      ? `${m.bgActive} ${m.accent} ${m.borderActive}`
                      : 'bg-[#0e161c] border-[#20333c] text-[#8ea6a0] hover:text-[#e6f5ef]'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-[#7d9891] leading-snug">
            {getCliAssistMeta(cliAssistMode).shortDesc}
          </p>
        </div>
      )}
      <div className="space-y-2">
        <button
          type="button"
          onClick={onResume}
          className="w-full py-2.5 bg-[#34f5a8] text-[#070b0e] font-display font-bold text-sm rounded-md hover:bg-[#5df7ba] transition-colors cursor-pointer"
        >
          Resume Lab
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="w-full py-2.5 bg-[#121c23] text-[#d8e7e2] border border-[#243942] font-medium text-sm rounded-md hover:border-[#34f5a8] transition-colors cursor-pointer"
        >
          Restart Mission
        </button>
        <button
          type="button"
          onClick={onOpenMissionSelect}
          className="w-full py-2.5 bg-[#121c23] text-[#4cd8ff] border border-[#243942] font-medium text-sm rounded-md hover:border-[#4cd8ff] transition-colors cursor-pointer"
        >
          Mission Select / Replay
        </button>
        <button
          type="button"
          onClick={onReturnTitle}
          className="w-full py-2 flex items-center justify-center gap-1.5 text-xs font-medium text-[#b4c8c2] hover:text-[#34f5a8] border border-[#1e3139] rounded-md transition-colors cursor-pointer"
        >
          <Home className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Main Menu</span>
        </button>
      </div>
    </div>
  </div>
);

interface VictoryModalProps {
  mission: MissionDef;
  score: ScoreBreakdown;
  hasNextMission: boolean;
  isNewBest: boolean;
  onNextMission: () => void;
  onReplay: () => void;
  onOpenMissionSelect: () => void;
  onOpenLeaderboard: () => void;
  onMainMenu?: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  mission,
  score,
  hasNextMission,
  isNewBest,
  onNextMission,
  onReplay,
  onOpenMissionSelect,
  onOpenLeaderboard,
  onMainMenu,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-labelledby="victory-title">
    <div className="max-w-md w-full bg-[#0b1216] border border-[#2d6650] rounded-lg overflow-hidden animate-fade-in-fast">
      {/* Subtle banner graphic */}
      <div className="relative h-24 overflow-hidden bg-[#070b0e]">
        <img
          src="/src/assets/images/cyber_lab_banner_1798015222597.jpg"
          alt="Cyber network node topology illuminated in phosphor emerald and amber"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1216] via-[#0b1216]/50 to-transparent" />
        <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between">
          <div>
            <p className="text-[11px] text-[#34f5a8]">Mission Cleared{isNewBest ? ' · New Best' : ''}</p>
            <h2 id="victory-title" className="font-display text-xl font-bold text-[#e6f5ef] leading-tight">
              {mission.title}
            </h2>
          </div>
          <div className="font-display text-3xl font-bold text-[#f2b84b] leading-none" aria-label={`Grade ${score.grade}`}>
            {score.grade}
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Accuracy-first itemized points breakdown */}
        <div className="space-y-2 text-xs tabular-nums">
          <div className="flex justify-between text-[#b4c8c2]">
            <span>Base Mission Points</span>
            <span>+{score.basePoints.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-[#34f5a8] font-medium">
            <span>Accuracy Bonus ({score.accuracyPct}% · {score.errorCount} err · {score.hintsUsed} hints)</span>
            <span>+{score.accuracyPoints.toLocaleString()}</span>
          </div>
          {score.precisionBonus > 0 && (
            <div className="flex justify-between text-[#f2b84b] font-medium">
              <span>Clean Execution Bonus (100%)</span>
              <span>+{score.precisionBonus}</span>
            </div>
          )}
          <div className="flex justify-between text-[#8ea6a0]">
            <span>Speed Bonus ({formatDuration(score.elapsedSec)} / {formatDuration(score.targetSec)})</span>
            <span>+{score.speedPoints.toLocaleString()}</span>
          </div>
          <div className="pt-2 border-t border-[#1e3139] flex justify-between items-baseline">
            <span className="font-display text-sm font-semibold text-[#e6f5ef]">Total Score</span>
            <span className="font-display text-2xl font-bold text-[#34f5a8]">
              {score.totalPoints.toLocaleString()} pts
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {hasNextMission && (
            <button
              type="button"
              data-start="true"
              onClick={onNextMission}
              className="flex-1 py-2.5 px-4 bg-[#34f5a8] text-[#070b0e] font-display font-bold text-sm rounded-md hover:bg-[#5df7ba] transition-colors cursor-pointer whitespace-nowrap"
            >
              Next Mission
            </button>
          )}
          <button
            type="button"
            onClick={onReplay}
            className="px-4 py-2.5 bg-[#121c23] text-[#d8e7e2] border border-[#243942] text-sm rounded-md hover:border-[#34f5a8] transition-colors cursor-pointer whitespace-nowrap"
          >
            Replay
          </button>
          <button
            type="button"
            onClick={onOpenMissionSelect}
            className="px-3 py-2.5 bg-[#121c23] text-[#4cd8ff] border border-[#243942] text-xs rounded-md hover:border-[#4cd8ff] transition-colors cursor-pointer whitespace-nowrap"
          >
            Missions
          </button>
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="px-2.5 py-2.5 text-xs text-[#f2b84b] hover:underline cursor-pointer whitespace-nowrap"
          >
            Rankings
          </button>
          {onMainMenu && (
            <button
              type="button"
              onClick={onMainMenu}
              className="px-3 py-2.5 inline-flex items-center gap-1.5 bg-[#121c23] text-[#d8e7e2] border border-[#243942] text-xs font-medium rounded-md hover:border-[#34f5a8] hover:text-[#34f5a8] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Main Menu</span>
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
);

interface NanoEditorModalProps {
  path: string;
  initialContent: string;
  onSave: (path: string, content: string) => void;
  onClose: () => void;
}

export const NanoEditorModal: React.FC<NanoEditorModalProps> = ({
  path,
  initialContent,
  onSave,
  onClose,
}) => {
  const [content, setContent] = useState(initialContent);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-labelledby="nano-title">
      <div className="max-w-2xl w-full bg-[#090f13] border border-[#2b424b] rounded-lg overflow-hidden animate-fade-in-fast">
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#0f181f] border-b border-[#1d2d35]">
          <h2 id="nano-title" className="text-xs font-mono-term text-[#34f5a8] truncate">
            nano — {path}
          </h2>
          <span className="text-[11px] text-[#7d9891]">Termux Editor</span>
        </div>
        <div className="p-3">
          <textarea
            rows={12}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            spellCheck={false}
            aria-label={`Edit file ${path}`}
            className="w-full p-3 text-xs leading-relaxed font-mono-term bg-[#070b0e] text-[#e6f5ef] border border-[#1f3038] rounded focus:border-[#34f5a8] focus:outline-none"
          />
        </div>
        <div className="flex items-center justify-end gap-2 px-4 py-2.5 bg-[#0c1318] border-t border-[#1d2d35]">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs text-[#8ea6a0] hover:text-[#e6f5ef] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(path, content)}
            className="px-4 py-1.5 text-xs bg-[#34f5a8] text-[#070b0e] font-semibold rounded hover:bg-[#5df7ba] cursor-pointer"
          >
            Save &amp; Exit
          </button>
        </div>
      </div>
    </div>
  );
};

interface ViEditorModalProps {
  path: string;
  initialContent: string;
  onSave: (path: string, content: string, closeAfter: boolean) => void;
  onClose: () => void;
}

type ViMode = 'normal' | 'insert' | 'command';

export const ViEditorModal: React.FC<ViEditorModalProps> = ({
  path,
  initialContent,
  onSave,
  onClose,
}) => {
  const [content, setContent] = useState(initialContent);
  const [savedContent, setSavedContent] = useState(initialContent);
  const [mode, setMode] = useState<ViMode>('normal');
  const [exCmd, setExCmd] = useState('');
  const [statusText, setStatusText] = useState<string>('');
  const textRef = React.useRef<HTMLTextAreaElement>(null);
  const exRef = React.useRef<HTMLInputElement>(null);
  const lineCount = content.split('\n').length;
  const dirty = content !== savedContent;

  const enterInsert = () => {
    setMode('insert');
    setStatusText('-- INSERT --');
    window.setTimeout(() => textRef.current?.focus(), 0);
  };

  const enterNormal = () => {
    setMode('normal');
    setExCmd('');
    setStatusText('');
  };

  const openExBar = () => {
    setMode('command');
    setExCmd('');
    window.setTimeout(() => exRef.current?.focus(), 0);
  };

  const runExCommand = (raw: string) => {
    const cmd = raw.trim().replace(/^:+/, '');
    if (cmd === 'w') {
      onSave(path, content, false);
      setSavedContent(content);
      setMode('normal');
      setExCmd('');
      setStatusText(`"${path}" ${lineCount}L, ${content.length}B written`);
      return;
    }
    if (cmd === 'wq' || cmd === 'x' || cmd === 'wq!') {
      onSave(path, content, true);
      return;
    }
    if (cmd === 'q!') {
      onClose();
      return;
    }
    if (cmd === 'q') {
      if (dirty) {
        setMode('normal');
        setExCmd('');
        setStatusText('E37: No write since last change (add ! to override, or :wq)');
      } else {
        onClose();
      }
      return;
    }
    setMode('normal');
    setExCmd('');
    setStatusText(`E492: Not a vi command: :${cmd || '(empty)'}`);
  };

  const handleContainerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (mode === 'insert') {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        enterNormal();
      }
      return;
    }
    if (mode === 'command') {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        enterNormal();
      }
      return;
    }
    // Normal mode shortcuts
    if (e.key === 'i' || e.key === 'a' || e.key === 'o') {
      e.preventDefault();
      enterInsert();
    } else if (e.key === ':') {
      e.preventDefault();
      openExBar();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setStatusText('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vi-title"
      data-testid="vi-editor-modal"
      data-mode={mode}
      onKeyDown={handleContainerKeyDown}
      tabIndex={-1}
    >
      <div className="max-w-2xl w-full bg-[#070c10] border border-[#2e5245] rounded-lg overflow-hidden animate-fade-in-fast flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 px-4 py-2 bg-[#0d171c] border-b border-[#1c3038]">
          <h2 id="vi-title" className="text-xs font-mono-term text-[#f2b84b] truncate">
            vi — {path}{dirty ? ' [+]' : ''}
          </h2>
          <span className="text-[10px] font-mono-term text-[#8ea6a0] whitespace-nowrap">
            {mode === 'insert' ? 'INSERT' : mode === 'command' ? 'COMMAND' : 'NORMAL'} · {lineCount}L
          </span>
        </div>

        {/* Editor body with classic vi ~ margin */}
        <div className="relative flex bg-[#05090c]">
          <div
            aria-hidden="true"
            className="select-none py-3 px-2 text-right text-[11px] leading-relaxed font-mono-term text-[#3c6e80] border-r border-[#122026] bg-[#060b0f] min-w-[2.25rem]"
          >
            {Array.from({ length: Math.max(12, lineCount) }).map((_, i) => (
              <div key={i}>{i < lineCount ? i + 1 : '~'}</div>
            ))}
          </div>
          <textarea
            ref={textRef}
            rows={12}
            value={content}
            readOnly={mode !== 'insert'}
            onChange={(e) => setContent(e.target.value)}
            onClick={() => {
              if (mode === 'normal') setStatusText('Press i to edit · :wq to save & exit · :q! to quit');
            }}
            spellCheck={false}
            aria-label={`vi buffer ${path}`}
            className={`flex-1 min-w-0 p-3 text-xs leading-relaxed font-mono-term bg-transparent text-[#e6f5ef] focus:outline-none resize-none ${
              mode === 'insert' ? 'cursor-text' : 'cursor-default'
            }`}
          />
        </div>

        {/* Classic vi status / ex command bar */}
        <div className="px-3 py-1.5 bg-[#0a1217] border-t border-[#1c3038] text-[11px] font-mono-term min-h-[28px] flex items-center">
          {mode === 'command' ? (
            <form
              className="flex items-center gap-1 w-full"
              onSubmit={(e) => {
                e.preventDefault();
                runExCommand(exCmd);
              }}
            >
              <span className="text-[#f2b84b]">:</span>
              <input
                ref={exRef}
                type="text"
                value={exCmd}
                onChange={(e) => setExCmd(e.target.value)}
                aria-label="vi ex command"
                placeholder="w, q, q!, or wq"
                className="flex-1 bg-transparent text-[#e6f5ef] focus:outline-none text-[11px] font-mono-term"
              />
              <button
                type="submit"
                className="px-2 py-0.5 rounded bg-[#1c3038] text-[#34f5a8] text-[10px] cursor-pointer"
              >
                Enter
              </button>
            </form>
          ) : (
            <span
              data-testid="vi-status-line"
              className={
                statusText.startsWith('E')
                  ? 'text-[#ff7b86]'
                  : mode === 'insert'
                  ? 'text-[#34f5a8]'
                  : 'text-[#b8cfc9]'
              }
            >
              {statusText || `"${path}" ${lineCount}L, ${content.length}B${dirty ? ' [modified]' : ''}`}
            </span>
          )}
        </div>

        {/* Touch-friendly vi shortcut toolbar for Android & desktop convenience */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#0c1419] border-t border-[#18272e]">
          <div className="flex flex-wrap items-center gap-1.5">
            {mode === 'insert' ? (
              <button
                type="button"
                onClick={enterNormal}
                className="px-2.5 py-1 text-[11px] font-mono-term rounded border border-[#2d5748] bg-[#0f241c] text-[#34f5a8] cursor-pointer"
              >
                Esc (Normal)
              </button>
            ) : (
              <button
                type="button"
                onClick={enterInsert}
                className="px-2.5 py-1 text-[11px] font-mono-term rounded border border-[#5c451b] bg-[#211a0c] text-[#f2b84b] hover:border-[#f2b84b] cursor-pointer"
              >
                i Insert
              </button>
            )}
            <button
              type="button"
              onClick={openExBar}
              className="px-2.5 py-1 text-[11px] font-mono-term rounded border border-[#243942] bg-[#111b22] text-[#cde0da] hover:border-[#4cd8ff] cursor-pointer"
            >
              : Cmd
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => runExCommand('w')}
              className="px-2.5 py-1 text-[11px] font-mono-term rounded border border-[#243942] bg-[#111b22] text-[#4cd8ff] hover:border-[#4cd8ff] cursor-pointer"
            >
              :w
            </button>
            <button
              type="button"
              onClick={() => runExCommand('q!')}
              className="px-2.5 py-1 text-[11px] font-mono-term rounded border border-[#3f2528] bg-[#1d1113] text-[#ff878f] hover:border-[#ff6f7b] cursor-pointer"
            >
              :q!
            </button>
            <button
              type="button"
              onClick={() => runExCommand('wq')}
              className="px-3 py-1 text-[11px] font-mono-term font-semibold rounded bg-[#34f5a8] text-[#070b0e] hover:bg-[#5df7ba] cursor-pointer"
            >
              :wq
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

