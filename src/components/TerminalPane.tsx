import React, { useEffect, useRef, useState } from 'react';
import { CornerDownLeft, Trash2 } from 'lucide-react';
import { CLI_ASSIST_MODES, CliAssistMode } from '../engine/cliAssist';
import { formatPrompt, getTabCompletions } from '../engine/shell';
import { LineTone, SessionState, TerminalLine } from '../engine/types';

interface TerminalPaneProps {
  lines: TerminalLine[];
  session: SessionState;
  onExecute: (cmd: string) => void;
  onClear: () => void;
  onKeyTick: () => void;
  quickCommands?: string[];
  cliAssistMode?: CliAssistMode;
  onChangeCliAssistMode?: (mode: CliAssistMode) => void;
}

const TONE_CLASS: Record<LineTone, string> = {
  default: 'text-[#cde0da]',
  prompt: 'text-[#e8f7f2] font-medium',
  phosphor: 'text-[#34f5a8]',
  cyan: 'text-[#4cd8ff]',
  amber: 'text-[#f2b84b]',
  crimson: 'text-[#ff6f7b]',
  muted: 'text-[#6c857e]',
  header: 'text-[#d8e7e2] font-semibold',
  success: 'text-[#34f5a8] font-semibold',
};

export const TerminalPane: React.FC<TerminalPaneProps> = ({
  lines,
  session,
  onExecute,
  onClear,
  onKeyTick,
  quickCommands = [],
  cliAssistMode = 'beginner',
  onChangeCliAssistMode,
}) => {
  const isExpert = cliAssistMode === 'expert';
  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [ctrlArmed, setCtrlArmed] = useState(false);
  const [completions, setCompletions] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [session.missionId, session.sandboxMode]);

  useEffect(() => {
    if (isExpert && completions.length > 0) {
      setCompletions([]);
    }
  }, [isExpert, completions.length]);

  const submitCommand = (raw?: string) => {
    const value = (raw ?? input).trim();
    setCompletions([]);
    setHistoryIndex(-1);
    setCtrlArmed(false);
    if (!value) return;
    onExecute(value);
    setInput('');
  };

  const applyTab = () => {
    if (isExpert) {
      inputRef.current?.focus();
      return;
    }
    const matches = getTabCompletions(input, session);
    if (matches.length === 1) {
      setInput(matches[0] + ' ');
      setCompletions([]);
    } else if (matches.length > 1) {
      setCompletions(matches.slice(0, 8));
    }
    inputRef.current?.focus();
  };

  const historyUp = () => {
    if (session.history.length === 0) return;
    const nextIdx = historyIndex === -1 ? session.history.length - 1 : Math.max(0, historyIndex - 1);
    setHistoryIndex(nextIdx);
    setInput(session.history[nextIdx] ?? '');
    inputRef.current?.focus();
  };

  const historyDown = () => {
    if (historyIndex === -1) return;
    const nextIdx = historyIndex + 1;
    if (nextIdx >= session.history.length) {
      setHistoryIndex(-1);
      setInput('');
    } else {
      setHistoryIndex(nextIdx);
      setInput(session.history[nextIdx] ?? '');
    }
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      onClear();
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      setInput('');
      setCompletions([]);
      return;
    }
    if (ctrlArmed) {
      if (e.key.toLowerCase() === 'l') {
        e.preventDefault();
        onClear();
        setCtrlArmed(false);
        return;
      }
      if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setInput('');
        setCtrlArmed(false);
        return;
      }
      setCtrlArmed(false);
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      applyTab();
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      historyUp();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      historyDown();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      submitCommand();
      return;
    }
    if (e.key.length === 1) {
      onKeyTick();
    }
  };

  const insertToken = (tok: string) => {
    setInput((prev) => prev + tok);
    inputRef.current?.focus();
  };

  const promptLabel = formatPrompt(session);

  return (
    <div
      className="relative flex flex-col h-full min-h-[420px] bg-[#080d11] border border-[#1d2d35] rounded-lg overflow-hidden"
      onClick={() => inputRef.current?.focus()}
    >
      {/* Subtle CRT scanlines & vignette */}
      <div className="absolute inset-0 crt-scanlines opacity-25 z-10" />
      <div className="absolute inset-0 crt-vignette z-10" />

      {/* Terminal top strip */}
      <div className="relative z-20 flex items-center justify-between gap-2 px-3 py-2 bg-[#0c1318] border-b border-[#1d2d35] text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`font-medium whitespace-nowrap ${
              session.mode === 'nethunter' ? 'text-[#f2b84b]' : 'text-[#34f5a8]'
            }`}
          >
            {session.mode === 'nethunter' ? 'NetHunter PRoot (#)' : 'Termux Shell ($)'}
          </span>
          <span className="text-[#4a6269]" aria-hidden="true">·</span>
          <span className="text-[#8ea6a0] truncate">{session.cwd}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {onChangeCliAssistMode && (
            <select
              aria-label="CLI assistance level"
              data-testid="terminal-cli-mode"
              value={cliAssistMode}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onChangeCliAssistMode(e.target.value as CliAssistMode)}
              className={`px-1.5 py-0.5 text-[11px] font-medium rounded border bg-[#090f13] focus:outline-none cursor-pointer ${
                cliAssistMode === 'expert'
                  ? 'border-[#663138] text-[#ff7b86]'
                  : cliAssistMode === 'novice'
                  ? 'border-[#5c451b] text-[#f2b84b]'
                  : 'border-[#1f4f3c] text-[#34f5a8]'
              }`}
            >
              {CLI_ASSIST_MODES.map((m) => (
                <option key={m.id} value={m.id} className="bg-[#090f13] text-[#e6f5ef]">
                  {m.label}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            aria-label="Clear terminal output"
            className="flex items-center gap-1 px-2 py-1 text-[11px] text-[#8ea6a0] hover:text-[#d8e7e2] rounded hover:bg-[#152028] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Scrollable Output Buffer */}
      <div
        ref={scrollRef}
        className="relative z-20 flex-1 overflow-y-auto px-3.5 py-3 space-y-1 text-[13px] sm:text-[13.5px] leading-[1.55] font-mono-term select-text"
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
      >
        {lines.map((line) => (
          <div key={line.id} className={`whitespace-pre-wrap break-words ${TONE_CLASS[line.tone]}`}>
            {line.text || '\u00A0'}
          </div>
        ))}
      </div>

      {/* Autocomplete suggestions strip (disabled in Expert mode) */}
      {!isExpert && completions.length > 0 && (
        <div className="relative z-20 flex flex-wrap gap-1.5 px-3 py-1.5 bg-[#0b1216] border-t border-[#1d2d35]">
          {completions.map((c) => (
            <button
              key={c}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setInput(c + ' ');
                setCompletions([]);
                inputRef.current?.focus();
              }}
              className="px-2 py-0.5 text-[11px] bg-[#132026] text-[#4cd8ff] border border-[#243d46] rounded hover:border-[#34f5a8] hover:text-[#34f5a8] transition-colors cursor-pointer"
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {/* Multi-line Command Options Tray (hidden completely in Expert mode) */}
      {isExpert ? (
        <div
          data-testid="expert-cli-notice"
          className="relative z-20 px-3 py-1.5 bg-[#120b0d] border-t border-[#3b1e23] text-[10px] text-[#d9959b]"
        >
          Expert mode · selectable CLI options disabled — type every command accurately.
        </div>
      ) : quickCommands.length > 0 ? (
        <div
          data-testid="cli-options-tray"
          className="relative z-20 px-3 py-2 bg-[#0a1014] border-t border-[#1a2930] space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2 text-[10px] text-[#6c857e]">
            <span className="truncate">
              {cliAssistMode === 'novice' ? (
                <>
                  <span className="sm:hidden text-[#f2b84b]">Novice · includes spurious options</span>
                  <span className="hidden sm:inline text-[#f2b84b]">Available commands · Novice (includes spurious distractor options):</span>
                </>
              ) : (
                <>
                  <span className="sm:hidden">Commands · not all required</span>
                  <span className="hidden sm:inline">Available commands (2–3 lines · not all required):</span>
                </>
              )}
            </span>
            <span className="tabular-nums text-[#526c73] whitespace-nowrap shrink-0">{quickCommands.length} options</span>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-[96px] overflow-y-auto pr-0.5">
            {quickCommands.map((qc) => (
              <button
                key={qc}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setInput(qc);
                  inputRef.current?.focus();
                }}
                className="px-2 py-1 text-[11px] font-mono-term bg-[#111b22] text-[#a7c2ba] border border-[#22353d] rounded hover:border-[#34f5a8] hover:text-[#34f5a8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {qc}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Command Input Row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitCommand();
        }}
        className="relative z-20 flex items-center gap-2 px-3 py-2.5 bg-[#0c1318] border-t border-[#1d2d35] focus-within:border-[#34f5a8]/60 transition-colors"
      >
        <label
          htmlFor="terminal-command-input"
          className={`text-[13px] font-medium whitespace-nowrap shrink-0 ${
            session.mode === 'nethunter' ? 'text-[#f2b84b]' : 'text-[#34f5a8]'
          }`}
        >
          {promptLabel}
        </label>
        <input
          ref={inputRef}
          id="terminal-command-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder={
            isExpert
              ? 'Expert CLI: type command manually...'
              : 'Type command (help, pkg install nmap, nh)...'
          }
          aria-label="Terminal command input"
          className="flex-1 min-w-0 bg-transparent text-[#e8f7f2] placeholder-[#4a6269] text-[13.5px] font-mono-term focus:outline-none focus-visible:outline-none"
        />
        <button
          type="submit"
          aria-label="Run command"
          className="flex items-center justify-center p-1.5 rounded bg-[#152329] text-[#34f5a8] hover:bg-[#1e343c] transition-colors shrink-0 cursor-pointer"
        >
          <CornerDownLeft className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>

      {/* Android Termux Extra Keys Touch Bar */}
      <div
        className="relative z-20 grid grid-cols-9 sm:flex sm:flex-wrap items-center gap-1 px-2 py-1.5 bg-[#090e12] border-t border-[#1a2930]"
        role="toolbar"
        aria-label="Termux extra keys"
      >
        {[
          { label: 'TAB', action: applyTab, disabled: isExpert },
          { label: 'CTRL', action: () => setCtrlArmed((v) => !v), active: ctrlArmed, disabled: false },
          { label: '↑', action: historyUp, aria: 'Previous command', disabled: false },
          { label: '↓', action: historyDown, aria: 'Next command', disabled: false },
          { label: '|', action: () => insertToken(' | '), disabled: false },
          { label: '/', action: () => insertToken('/'), disabled: false },
          { label: '~', action: () => insertToken('~/'), disabled: false },
          { label: '-', action: () => insertToken('-'), disabled: false },
          { label: 'nh', action: () => submitCommand(session.mode === 'nethunter' ? 'exit' : 'nh'), disabled: false },
        ].map((k) => (
          <button
            key={k.label}
            type="button"
            disabled={k.disabled}
            aria-label={k.aria ?? `Insert ${k.label}`}
            onClick={(e) => {
              e.stopPropagation();
              k.action();
            }}
            className={`sm:flex-1 min-w-0 min-h-[32px] px-0.5 sm:px-1.5 py-1 text-[10px] sm:text-[11px] font-mono-term rounded border transition-colors whitespace-nowrap text-center ${
              k.disabled
                ? 'bg-[#0b1014] text-[#405259] border-[#162127] opacity-55 cursor-not-allowed'
                : k.active
                ? 'bg-[#34f5a8] text-[#070b0e] border-[#34f5a8] font-semibold cursor-pointer'
                : 'bg-[#10181f] text-[#9eb6b0] border-[#1f3038] hover:border-[#34f5a8] hover:text-[#e8f7f2] cursor-pointer'
            }`}
          >
            {k.label}
          </button>
        ))}
      </div>
    </div>
  );
};
