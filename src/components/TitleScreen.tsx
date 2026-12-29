import React from 'react';
import { ACADEMY_LESSONS } from '../engine/academyLessons';
import { CLI_ASSIST_MODES, CliAssistMode, getCliAssistMeta } from '../engine/cliAssist';

interface TitleScreenProps {
  onStart: () => void;
  onStartCity: () => void;
  onOpenMissionSelect: () => void;
  onOpenAcademy: () => void;
  onOpenLeaderboard: () => void;
  onOpenRemoveAds?: () => void;
  isAdFreeMember?: boolean;
  onOpenAdmin: () => void;
  cliAssistMode?: CliAssistMode;
  onChangeCliAssistMode?: (mode: CliAssistMode) => void;
  bestPoints: number;
  missionsCompleted: number;
  totalMissions: number;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStart,
  onStartCity,
  onOpenMissionSelect,
  onOpenAcademy,
  onOpenLeaderboard,
  onOpenRemoveAds,
  isAdFreeMember = false,
  onOpenAdmin,
  cliAssistMode = 'beginner',
  onChangeCliAssistMode,
  bestPoints,
  missionsCompleted,
  totalMissions,
}) => {
  const modeMeta = getCliAssistMeta(cliAssistMode);
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#070b0e] text-[#d8e7e2] flex flex-col justify-between">
      {/* Illustrated Key-Art Backdrop */}
      <div className="absolute inset-0">
        <img
          src="/src/assets/images/title_bg_1798015221187.jpg"
          alt="Rugged Android smartphone with coiled USB cable and dual-band wireless antenna on a dark anodized desk"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-90"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(7,11,14,0.96) 0%, rgba(7,11,14,0.88) 42%, rgba(7,11,14,0.34) 76%, rgba(7,11,14,0.65) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,11,14,0.45) 0%, rgba(7,11,14,0) 30%, rgba(7,11,14,0.85) 100%)',
          }}
        />
        <div className="absolute inset-0 crt-scanlines opacity-35" />
      </div>

      {/* Main Content anchored in left calm negative space */}
      <section className="relative z-10 flex-1 flex items-center px-6 sm:px-12 lg:px-20 py-14">
        <div className="max-w-3xl w-full space-y-8 animate-fade-in-fast">
          {/* Custom inline SVG Title Emblem */}
          <div className="space-y-4">
            <svg
              viewBox="0 0 460 112"
              className="w-full max-w-[440px] h-auto"
              role="img"
              aria-label="RootShell: NetHunter (Beta)"
            >
              {/* Emblem icon mark */}
              <g transform="translate(2, 16)">
                <rect x="0" y="0" width="66" height="66" rx="10" fill="#0c1217" stroke="#34f5a8" strokeWidth="2.5" />
                <path d="M16 22 L31 33 L16 44" fill="none" stroke="#34f5a8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="36" y1="45" x2="50" y2="45" stroke="#f2b84b" strokeWidth="4" strokeLinecap="round" />
                <line x1="12" y1="10" x2="54" y2="10" stroke="#1d2d35" strokeWidth="1.5" />
              </g>
              {/* Crisp display wordmark */}
              <text
                x="84"
                y="54"
                fill="#e6f5ef"
                fontFamily="Chakra Petch, sans-serif"
                fontWeight="700"
                fontSize="50"
                letterSpacing="3"
              >
                ROOTSHELL
              </text>
              <line x1="84" y1="67" x2="438" y2="67" stroke="#1f3a38" strokeWidth="1.5" />
              <text
                x="85"
                y="88"
                fill="#34f5a8"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="500"
                fontSize="14"
                letterSpacing="2.8"
              >
                NETHUNTER LAB (BETA)
              </text>
            </svg>

            <p className="text-[15px] sm:text-base text-[#b4c8c2] leading-relaxed max-w-[52ch]">
              Practice ethical hacking in a simulated Android Termux and rootless Kali NetHunter
              terminal. Write custom scripts, manage live packages, and chase precision-weighted
              scores where accuracy beats speed.
            </p>
          </div>

          {/* Primary Actions (<= 3 total) */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="px-6 py-3 bg-[#34f5a8] text-[#070b0e] font-display font-bold text-base tracking-wide rounded-md hover:bg-[#5df7ba] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Mission
            </button>
            <button
              type="button"
              onClick={onOpenMissionSelect}
              className="px-4 py-3 bg-[#0f191f]/90 text-[#e6f5ef] border border-[#2a4f5e] font-medium text-sm rounded-md hover:border-[#34f5a8] hover:text-[#34f5a8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mission Select
            </button>
            <button
              type="button"
              onClick={onStartCity}
              className="px-4 py-3 bg-[#0f191f]/90 text-[#4cd8ff] border border-[#2a4f5e] font-medium text-sm rounded-md hover:border-[#4cd8ff] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open-World City
            </button>
            <button
              type="button"
              onClick={onOpenAcademy}
              className="px-4 py-3 bg-[#15120c]/90 text-[#f2b84b] border border-[#59441b] font-medium text-sm rounded-md hover:border-[#f2b84b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Learn Course
            </button>
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="px-3 py-3 text-[#8ea6a0] hover:text-[#f2b84b] font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Rankings
            </button>
          </div>

          {/* Quiet unboxed progress summary */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#7d9891] font-mono-term pt-2">
            <span>{totalMissions} challenges (Beg / Int / Exp)</span>
            <span aria-hidden="true">·</span>
            <span>{ACADEMY_LESSONS.length}-lesson course &amp; tool manual</span>
            <span aria-hidden="true">·</span>
            <span>440-device city grid</span>
            {missionsCompleted > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#34f5a8]">
                  {missionsCompleted}/{totalMissions} cleared
                </span>
              </>
            )}
            {bestPoints > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#f2b84b]">{bestPoints.toLocaleString()} pts</span>
              </>
            )}
          </div>

          {/* CLI Difficulty Setting (Beginner / Novice / Expert) */}
          {onChangeCliAssistMode && (
            <div className="space-y-2 pt-1 max-w-xl" aria-label="CLI assistance setting">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono-term text-[#7d9891] uppercase tracking-wider mr-1">
                  CLI Level:
                </span>
                <div className="inline-flex items-center p-0.5 rounded-md bg-[#0c1318]/90 border border-[#1f323d]">
                  {CLI_ASSIST_MODES.map((mode) => {
                    const active = cliAssistMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        data-testid={`title-cli-mode-${mode.id}`}
                        aria-pressed={active}
                        onClick={() => onChangeCliAssistMode(mode.id)}
                        className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? `${mode.bgActive} ${mode.accent} border ${mode.borderActive}`
                            : 'border border-transparent text-[#8ea6a0] hover:text-[#e6f5ef]'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="text-[11px] text-[#8ea6a0] font-mono-term">{modeMeta.shortDesc}</p>
            </div>
          )}
        </div>
      </section>

      {/* Flat borderless bottom control hint */}
      <footer className="relative z-10 px-6 sm:px-12 lg:px-20 pb-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6f8781] font-mono-term">
        <p>Enter Start · Tab Complete · ↑/↓ History · Esc Pause</p>
        <div className="flex items-center gap-4">
          <p>Simulated training environment · No pre-rooted device required</p>
          {onOpenRemoveAds && (
            <button
              type="button"
              onClick={onOpenRemoveAds}
              className={`transition-colors cursor-pointer whitespace-nowrap ${
                isAdFreeMember
                  ? 'text-[#34f5a8] hover:text-[#5df7ba]'
                  : 'text-[#f2b84b] hover:text-[#ffd27a]'
              }`}
            >
              {isAdFreeMember ? 'Ad-Free' : 'Remove Ads'}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-[#7d9891] hover:text-[#34f5a8] transition-colors cursor-pointer whitespace-nowrap"
          >
            Admin
          </button>
        </div>
      </footer>
    </main>
  );
};
