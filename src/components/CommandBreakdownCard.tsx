import React from 'react';
import { Briefcase, Check, Copy, Layers, Terminal } from 'lucide-react';
import {
  getActiveRoles,
  TOKEN_ROLE_META,
  tokenizeCommand,
} from '../engine/commandHighlight';
import { getEnrichedExample } from '../engine/academyExampleDetails';
import type { CommandVariable } from '../engine/academyTypes';

interface CommandBreakdownCardProps {
  title: string;
  command: string;
  explanation: string;
  useCase?: string;
  variables?: CommandVariable[];
  sampleOutput?: string;
  runnable?: boolean;
  copied: boolean;
  onCopy: (cmd: string) => void;
  onOpenSandbox: () => void;
}

export const CommandBreakdownCard: React.FC<CommandBreakdownCardProps> = ({
  title,
  command,
  explanation,
  useCase,
  variables,
  sampleOutput,
  runnable,
  copied,
  onCopy,
  onOpenSandbox,
}) => {
  const tokens = tokenizeCommand(command);
  const activeRoles = getActiveRoles(tokens);
  const enriched = getEnrichedExample(command);
  const finalUseCase = useCase ?? enriched?.useCase;
  const finalVariables =
    variables && variables.length > 0 ? variables : enriched?.variables ?? [];

  return (
    <div className="rounded-lg bg-[#090f13] border border-[#1d2d35] overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#0d151b] border-b border-[#192830]">
        <span className="text-[11.5px] font-medium text-[#cbe0da] min-w-0">{title}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          {runnable && (
            <button
              type="button"
              onClick={onOpenSandbox}
              className="flex items-center gap-1 px-2 py-0.5 text-[10px] rounded border border-[#1f4f3c] bg-[#0e1f19] text-[#34f5a8] hover:border-[#34f5a8] cursor-pointer"
            >
              <Terminal className="w-3 h-3" aria-hidden="true" />
              Sandbox
            </button>
          )}
          <button
            type="button"
            onClick={() => onCopy(command)}
            className="flex items-center gap-1 px-2 py-0.5 text-[10px] rounded border border-[#243942] bg-[#111b22] text-[#9eb6b0] hover:text-[#e6f5ef] hover:border-[#34f5a8] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-[#34f5a8]" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      {/* Color-Coded Command Line */}
      <div className="p-3 space-y-3">
        <div className="rounded-md bg-[#05090c] border border-[#182730] px-3 py-2.5">
          <pre className="text-[12.5px] sm:text-[13px] font-mono-term whitespace-pre-wrap break-all leading-relaxed">
            <code>
              {tokens.map((tok, i) => {
                if (tok.role === 'whitespace') {
                  return <span key={i}>{tok.text}</span>;
                }
                const meta = TOKEN_ROLE_META[tok.role];
                return (
                  <span
                    key={i}
                    title={`${meta.label}: ${tok.text}`}
                    className={`${meta.colorClass} font-medium`}
                  >
                    {tok.text}
                  </span>
                );
              })}
            </code>
          </pre>

          {/* Compact Color Legend */}
          {activeRoles.length > 0 && (
            <div
              className="mt-2 pt-2 border-t border-[#14222a] flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-mono-term"
              aria-label="Command syntax color legend"
            >
              {activeRoles.map((role) => {
                const meta = TOKEN_ROLE_META[role];
                return (
                  <span key={role} className="inline-flex items-center gap-1.5 text-[#8aa59e]">
                    <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} aria-hidden="true" />
                    <span className={meta.colorClass}>{meta.label}</span>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Plain-English Summary */}
        <p className="text-xs text-[#a3bbb4] leading-relaxed">{explanation}</p>

        {/* Real-World Usage Case */}
        {finalUseCase && (
          <div className="rounded-md bg-[#0d171d] border border-[#1d3340] px-3 py-2 space-y-0.5">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#4cd8ff]">
              <Briefcase className="w-3 h-3" aria-hidden="true" />
              Real-World Usage Case
            </div>
            <p className="text-xs text-[#b5cfdc] leading-relaxed">{finalUseCase}</p>
          </div>
        )}

        {/* Full Variable & Section Breakdown */}
        {finalVariables.length > 0 && (
          <div className="rounded-md bg-[#070d11] border border-[#182730] overflow-hidden">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0b1319] border-b border-[#16242c] text-[10.5px] font-semibold uppercase tracking-wider text-[#8ea6a0]">
              <Layers className="w-3 h-3 text-[#c792ea]" aria-hidden="true" />
              Command Breakdown &amp; Variables
            </div>
            <div className="divide-y divide-[#132028]">
              {finalVariables.map((v) => {
                const meta = TOKEN_ROLE_META[v.role];
                return (
                  <div
                    key={`${v.token}-${v.role}`}
                    className="flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-3 px-3 py-2"
                  >
                    <div className="flex items-center gap-2 sm:w-52 shrink-0 min-w-0">
                      <code
                        className={`px-1.5 py-0.5 text-[11px] font-mono-term rounded border break-all ${meta.bgClass} ${meta.borderClass} ${meta.colorClass}`}
                      >
                        {v.token}
                      </code>
                      <span className="text-[9.5px] uppercase tracking-wider text-[#6e8780] whitespace-nowrap shrink-0">
                        {meta.label}
                      </span>
                    </div>
                    <span className="text-xs text-[#9cb5ae] leading-relaxed">{v.meaning}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Sample Terminal Output */}
        {sampleOutput && (
          <pre className="p-2.5 rounded bg-[#05090b] border border-[#162329] text-[11.5px] font-mono-term text-[#8fb4ab] whitespace-pre-wrap break-words leading-relaxed">
            {sampleOutput}
          </pre>
        )}
      </div>
    </div>
  );
};
