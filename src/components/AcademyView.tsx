import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Cpu,
  GraduationCap,
  Home,
  Play,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { CommandBreakdownCard } from './CommandBreakdownCard';
import { ACADEMY_LESSONS } from '../engine/academyLessons';
import { TOOL_CATEGORIES, TOOL_GUIDES } from '../engine/academyTools';
import {
  type AcademyLevel,
  type AcademyProgress,
  type AcademySection,
  type CodeExample,
  computeTrackCompletion,
  filterLessons,
  filterTools,
  type ToolCategory,
  type ToolGuide,
} from '../engine/academyTypes';
import { TOKEN_ROLE_META, tokenizeCommand } from '../engine/commandHighlight';

interface AcademyViewProps {
  progress: AcademyProgress;
  onUpdateProgress: (next: AcademyProgress) => void;
  onBack: () => void;
  onMainMenu?: () => void;
  onOpenLab: (missionId?: string) => void;
  onOpenSandbox: () => void;
  backLabel: string;
}

const LEVEL_ACCENT: Record<AcademyLevel, { text: string; border: string; bg: string }> = {
  Beginner: { text: 'text-[#34f5a8]', border: 'border-[#1f4f3c]', bg: 'bg-[#0e1f19]' },
  Intermediate: { text: 'text-[#4cd8ff]', border: 'border-[#214c60]', bg: 'bg-[#0d1c24]' },
  Advanced: { text: 'text-[#f2b84b]', border: 'border-[#5c451d]', bg: 'bg-[#1c160b]' },
};

const NAV_ITEMS: { id: AcademySection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Roadmap', icon: GraduationCap },
  { id: 'Beginner', label: 'Beginner', icon: BookOpen },
  { id: 'Intermediate', label: 'Intermediate', icon: Sparkles },
  { id: 'Advanced', label: 'Advanced', icon: Shield },
  { id: 'tools', label: 'Tool Manual', icon: Wrench },
];

export const AcademyView: React.FC<AcademyViewProps> = ({
  progress,
  onUpdateProgress,
  onBack,
  onMainMenu,
  onOpenLab,
  onOpenSandbox,
  backLabel,
}) => {
  const [section, setSection] = useState<AcademySection>('overview');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(ACADEMY_LESSONS[0].id);
  const [selectedToolId, setSelectedToolId] = useState<string>(TOOL_GUIDES[0].id);
  const [search, setSearch] = useState('');
  const [toolCategory, setToolCategory] = useState<ToolCategory | 'All'>('All');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [mobileShowReader, setMobileShowReader] = useState(false);

  const overall = useMemo(
    () => computeTrackCompletion(ACADEMY_LESSONS, progress.completedLessonIds),
    [progress.completedLessonIds]
  );

  const trackStats = useMemo(
    () => ({
      Beginner: computeTrackCompletion(ACADEMY_LESSONS, progress.completedLessonIds, 'Beginner'),
      Intermediate: computeTrackCompletion(ACADEMY_LESSONS, progress.completedLessonIds, 'Intermediate'),
      Advanced: computeTrackCompletion(ACADEMY_LESSONS, progress.completedLessonIds, 'Advanced'),
    }),
    [progress.completedLessonIds]
  );

  const activeLevel: AcademyLevel | undefined =
    section === 'Beginner' || section === 'Intermediate' || section === 'Advanced'
      ? section
      : undefined;

  const visibleLessons = useMemo(
    () => filterLessons(ACADEMY_LESSONS, search, activeLevel),
    [search, activeLevel]
  );

  const visibleTools = useMemo(
    () => filterTools(TOOL_GUIDES, search, toolCategory),
    [search, toolCategory]
  );

  const activeLesson = useMemo(
    () => ACADEMY_LESSONS.find((l) => l.id === selectedLessonId) ?? ACADEMY_LESSONS[0],
    [selectedLessonId]
  );

  const activeTool = useMemo(
    () => TOOL_GUIDES.find((t) => t.id === selectedToolId) ?? TOOL_GUIDES[0],
    [selectedToolId]
  );

  const handleCopy = (cmd: string) => {
    try {
      if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cmd).catch(() => {});
      }
    } catch {
      // Clipboard optional in restricted WebViews
    }
    setCopiedCmd(cmd);
    window.setTimeout(() => setCopiedCmd((prev) => (prev === cmd ? null : prev)), 1400);
  };

  const toggleLessonComplete = (lessonId: string) => {
    const exists = progress.completedLessonIds.includes(lessonId);
    const completedLessonIds = exists
      ? progress.completedLessonIds.filter((id) => id !== lessonId)
      : [...progress.completedLessonIds, lessonId];
    onUpdateProgress({ ...progress, completedLessonIds });
  };

  const toggleLessonBookmark = (lessonId: string) => {
    const exists = progress.bookmarkedLessonIds.includes(lessonId);
    const bookmarkedLessonIds = exists
      ? progress.bookmarkedLessonIds.filter((id) => id !== lessonId)
      : [...progress.bookmarkedLessonIds, lessonId];
    onUpdateProgress({ ...progress, bookmarkedLessonIds });
  };

  const toggleToolBookmark = (toolId: string) => {
    const exists = progress.bookmarkedToolIds.includes(toolId);
    const bookmarkedToolIds = exists
      ? progress.bookmarkedToolIds.filter((id) => id !== toolId)
      : [...progress.bookmarkedToolIds, toolId];
    onUpdateProgress({ ...progress, bookmarkedToolIds });
  };

  const jumpToLesson = (lessonId: string, level: AcademyLevel) => {
    setSection(level);
    setSelectedLessonId(lessonId);
    setMobileShowReader(true);
  };

  const jumpToTool = (toolId: string) => {
    const found = TOOL_GUIDES.find((t) => t.id === toolId || t.command === toolId);
    if (!found) return;
    setSection('tools');
    setToolCategory('All');
    setSelectedToolId(found.id);
    setMobileShowReader(true);
  };

  const selectSection = (next: AcademySection) => {
    setSection(next);
    setSearch('');
    setMobileShowReader(false);
    if (next === 'Beginner' || next === 'Intermediate' || next === 'Advanced') {
      const first = ACADEMY_LESSONS.find((l) => l.level === next);
      if (first) setSelectedLessonId(first.id);
    }
  };

  const isLessonDone = progress.completedLessonIds.includes(activeLesson.id);
  const isLessonSaved = progress.bookmarkedLessonIds.includes(activeLesson.id);
  const isToolSaved = progress.bookmarkedToolIds.includes(activeTool.id);

  const renderCommandCard = (ex: CodeExample) => (
    <CommandBreakdownCard
      key={`${ex.title}-${ex.command}`}
      title={ex.title}
      command={ex.command}
      explanation={ex.explanation}
      useCase={ex.useCase}
      variables={ex.variables}
      sampleOutput={ex.sampleOutput}
      runnable={ex.runnableInLab}
      copied={copiedCmd === ex.command}
      onCopy={handleCopy}
      onOpenSandbox={onOpenSandbox}
    />
  );

  const renderToolDetail = (tool: ToolGuide) => {
    const accent = LEVEL_ACCENT[tool.difficulty];
    return (
      <article className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6 animate-fade-in-fast">
        {/* Back button on compact screens */}
        <button
          type="button"
          onClick={() => setMobileShowReader(false)}
          className="lg:hidden inline-flex items-center gap-1.5 text-xs text-[#4cd8ff] hover:text-[#34f5a8] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Tool List
        </button>

        {/* Header */}
        <header className="space-y-3 border-b border-[#1b2b33] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2 py-0.5 text-[11px] rounded border ${accent.bg} ${accent.text} ${accent.border}`}>
                {tool.difficulty}
              </span>
              <span className="text-xs text-[#7c9891]">{tool.category}</span>
            </div>
            <button
              type="button"
              onClick={() => toggleToolBookmark(tool.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border transition-colors cursor-pointer ${
                isToolSaved
                  ? 'border-[#5c451d] bg-[#1c160b] text-[#f2b84b]'
                  : 'border-[#23363f] text-[#8ea6a0] hover:text-[#e6f5ef]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              {isToolSaved ? 'Saved' : 'Save'}
            </button>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#e8f7f2] tracking-wide">
            {tool.name}
          </h2>
          <p className="text-sm text-[#a6bfb8] leading-relaxed">{tool.summary}</p>
        </header>

        {/* Platforms & Installation */}
        <section className="grid sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-lg bg-[#0c1419] border border-[#1d2d35] space-y-1.5">
            <div className="text-[11px] uppercase tracking-wider text-[#34f5a8] font-medium">
              Termux / Android Install
            </div>
            <code className="block text-xs font-mono-term text-[#d8e7e2] break-words">
              {tool.installTermux}
            </code>
          </div>
          <div className="p-3.5 rounded-lg bg-[#0c1419] border border-[#1d2d35] space-y-1.5">
            <div className="text-[11px] uppercase tracking-wider text-[#4cd8ff] font-medium">
              Kali / Debian / Ubuntu
            </div>
            <code className="block text-xs font-mono-term text-[#d8e7e2] break-words">
              {tool.installKali}
            </code>
          </div>
        </section>

        {/* When to Use & Core Syntax */}
        <section className="space-y-2.5">
          <h3 className="font-display font-semibold text-base text-[#e6f5ef]">When to Use &amp; Syntax</h3>
          <p className="text-sm text-[#9eb6b0] leading-relaxed">{tool.whenToUse}</p>
          <div className="flex flex-wrap gap-1.5 text-[11px] text-[#7c9891]">
            <span>Supported on:</span>
            {tool.platforms.map((p) => (
              <span key={p} className="px-2 py-0.5 rounded bg-[#10181f] border border-[#1d2d35] text-[#c2d8d2]">
                {p}
              </span>
            ))}
          </div>
          <pre className="p-3 rounded-lg bg-[#05090c] border border-[#1f343d] text-xs font-mono-term whitespace-pre-wrap break-all">
            <code>
              {tokenizeCommand(tool.syntax).map((tok, i) =>
                tok.role === 'whitespace' ? (
                  <span key={i}>{tok.text}</span>
                ) : (
                  <span key={i} className={`${TOKEN_ROLE_META[tok.role].colorClass} font-medium`}>
                    {tok.text}
                  </span>
                )
              )}
            </code>
          </pre>
        </section>

        {/* Flags Reference */}
        <section className="space-y-2.5">
          <h3 className="font-display font-semibold text-base text-[#e6f5ef]">Essential Flags &amp; Commands</h3>
          <div className="rounded-lg border border-[#1d2d35] overflow-hidden divide-y divide-[#18262e]">
            {tool.flags.map((f) => (
              <div
                key={f.flag}
                className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 px-3.5 py-2.5 bg-[#0b1217]"
              >
                <code className="text-xs font-mono-term text-[#4cd8ff] sm:w-44 shrink-0 break-all">
                  {f.flag}
                </code>
                <span className="text-xs text-[#a7bfb8] leading-relaxed">{f.meaning}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Practical Safe Examples */}
        <section className="space-y-3">
          <h3 className="font-display font-semibold text-base text-[#e6f5ef]">
            Step-by-Step Lab Examples
          </h3>
          <div className="space-y-3">
            {tool.examples.map((ex) => renderCommandCard(ex))}
          </div>
        </section>

        {/* Common Mistakes */}
        <section className="space-y-2">
          <h3 className="font-display font-semibold text-base text-[#e6f5ef]">Common Mistakes to Avoid</h3>
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#9eb6b0] list-disc pl-5">
            {tool.commonMistakes.map((m) => (
              <li key={m} className="leading-relaxed">
                {m}
              </li>
            ))}
          </ul>
        </section>

        {/* Safety & Defensive Mitigation */}
        <section className="grid sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-lg bg-[#1a130b] border border-[#59441b] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f2b84b]">
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              Authorization &amp; Safety
            </div>
            <p className="text-xs text-[#d6c299] leading-relaxed">{tool.safetyNote}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#0d1c18] border border-[#1f4f3c] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#34f5a8]">
              <Shield className="w-4 h-4" aria-hidden="true" />
              How Defenders Stop Abuse
            </div>
            <p className="text-xs text-[#a9d4c2] leading-relaxed">{tool.defensiveMitigation}</p>
          </div>
        </section>

        {/* Practice Action */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#1b2b33]">
          {tool.relatedMissionId && (
            <button
              type="button"
              onClick={() => onOpenLab(tool.relatedMissionId)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#34f5a8] text-[#070b0e] font-display font-bold text-sm hover:bg-[#5df7ba] cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Practice in Matching Lab
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSandbox}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#101c22] border border-[#2a4f5e] text-[#4cd8ff] text-sm font-medium hover:border-[#4cd8ff] cursor-pointer"
          >
            <Terminal className="w-4 h-4" aria-hidden="true" />
            Open Isolated Sandbox
          </button>
        </div>
      </article>
    );
  };

  const renderLessonDetail = () => {
    const accent = LEVEL_ACCENT[activeLesson.level];
    const currentIdx = ACADEMY_LESSONS.findIndex((l) => l.id === activeLesson.id);
    const nextLesson = currentIdx >= 0 && currentIdx + 1 < ACADEMY_LESSONS.length ? ACADEMY_LESSONS[currentIdx + 1] : null;

    return (
      <article className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6 animate-fade-in-fast">
        <button
          type="button"
          onClick={() => setMobileShowReader(false)}
          className="lg:hidden inline-flex items-center gap-1.5 text-xs text-[#4cd8ff] hover:text-[#34f5a8] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Lessons
        </button>

        <header className="space-y-3 border-b border-[#1b2b33] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2 py-0.5 text-[11px] rounded border ${accent.bg} ${accent.text} ${accent.border}`}>
                {activeLesson.level} · Lesson {activeLesson.order}
              </span>
              <span className="text-xs text-[#7c9891]">{activeLesson.category}</span>
              <span className="text-xs text-[#5d746e]">· {activeLesson.readMinutes} min read</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleLessonBookmark(activeLesson.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border cursor-pointer ${
                  isLessonSaved
                    ? 'border-[#5c451d] bg-[#1c160b] text-[#f2b84b]'
                    : 'border-[#23363f] text-[#8ea6a0] hover:text-[#e6f5ef]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                {isLessonSaved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => toggleLessonComplete(activeLesson.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded border cursor-pointer ${
                  isLessonDone
                    ? 'border-[#1f4f3c] bg-[#0e1f19] text-[#34f5a8]'
                    : 'border-[#2a4f5e] bg-[#101c22] text-[#e6f5ef] hover:border-[#34f5a8]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {isLessonDone ? 'Completed' : 'Mark Complete'}
              </button>
            </div>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#e8f7f2] tracking-wide">
            {activeLesson.title}
          </h2>
          <p className="text-sm text-[#a6bfb8] leading-relaxed">{activeLesson.subtitle}</p>
        </header>

        {/* Learning Outcomes */}
        <section className="p-4 rounded-lg bg-[#0b1318] border border-[#1d2d35] space-y-2">
          <div className="text-[11px] uppercase tracking-wider text-[#34f5a8] font-medium">
            What You Will Learn
          </div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#b9d0c9] list-disc pl-5">
            {activeLesson.outcomes.map((o) => (
              <li key={o} className="leading-relaxed">
                {o}
              </li>
            ))}
          </ul>
          {activeLesson.toolsCovered.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#6e8780]">Jump to Tool Guide:</span>
              {activeLesson.toolsCovered.map((tid) => {
                const toolObj = TOOL_GUIDES.find((t) => t.id === tid);
                if (!toolObj) return null;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => jumpToTool(tid)}
                    className="px-2 py-0.5 text-[11px] font-mono-term rounded bg-[#111b22] border border-[#243942] text-[#4cd8ff] hover:border-[#34f5a8] hover:text-[#34f5a8] cursor-pointer"
                  >
                    {toolObj.command}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Lesson Blocks */}
        <div className="space-y-6">
          {activeLesson.blocks.map((block) => (
            <section key={block.heading} className="space-y-3">
              <h3 className="font-display font-semibold text-lg text-[#e6f5ef]">{block.heading}</h3>
              {(block.paragraphs ?? []).map((p, idx) => (
                <p key={idx} className="text-sm text-[#aec4bd] leading-relaxed">
                  {p}
                </p>
              ))}
              {block.bullets && (
                <ul className="space-y-1.5 text-sm text-[#a6bfb8] list-disc pl-5">
                  {block.bullets.map((b) => (
                    <li key={b} className="leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>
              )}
              {block.callout && (
                <div
                  className={`p-3.5 rounded-lg border space-y-1 ${
                    block.callout.tone === 'warning'
                      ? 'bg-[#1a130b] border-[#59441b] text-[#d6c299]'
                      : block.callout.tone === 'hardware'
                      ? 'bg-[#0e1720] border-[#25455a] text-[#b4d2e4]'
                      : 'bg-[#0d1c18] border-[#1f4f3c] text-[#a9d4c2]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    {block.callout.tone === 'hardware' ? (
                      <Cpu className="w-4 h-4 text-[#4cd8ff]" aria-hidden="true" />
                    ) : block.callout.tone === 'warning' ? (
                      <ShieldAlert className="w-4 h-4 text-[#f2b84b]" aria-hidden="true" />
                    ) : (
                      <Shield className="w-4 h-4 text-[#34f5a8]" aria-hidden="true" />
                    )}
                    <span>{block.callout.title}</span>
                  </div>
                  <p className="text-xs leading-relaxed">{block.callout.body}</p>
                </div>
              )}
              {block.examples && (
                <div className="space-y-3 pt-1">
                  {block.examples.map((ex) => renderCommandCard(ex))}
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Defensive Takeaway */}
        <section className="p-4 rounded-lg bg-[#0d1c18] border border-[#1f4f3c] space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#34f5a8]">
            <Shield className="w-4 h-4" aria-hidden="true" />
            Defensive &amp; Career Takeaway
          </div>
          <p className="text-xs sm:text-sm text-[#a9d4c2] leading-relaxed">
            {activeLesson.defenseTakeaway}
          </p>
        </section>

        {/* Interactive Knowledge Check */}
        <section className="p-4 rounded-lg bg-[#0b1217] border border-[#1f3038] space-y-4">
          <div className="text-xs uppercase tracking-wider text-[#f2b84b] font-semibold">
            Quick Knowledge Check
          </div>
          {activeLesson.quiz.map((q) => {
            const picked = quizAnswers[q.id];
            const answered = picked !== undefined;
            const correct = picked === q.correctIndex;
            return (
              <div key={q.id} className="space-y-2">
                <p className="text-sm text-[#e6f5ef] font-medium">{q.question}</p>
                <div className="grid gap-1.5">
                  {q.options.map((opt, idx) => {
                    const isPicked = picked === idx;
                    const isRight = idx === q.correctIndex;
                    let cls =
                      'border-[#22353d] bg-[#10181f] text-[#b4c8c2] hover:border-[#4cd8ff]';
                    if (answered && isRight) {
                      cls = 'border-[#34f5a8] bg-[#0e211a] text-[#34f5a8]';
                    } else if (answered && isPicked && !isRight) {
                      cls = 'border-[#ff5c6a] bg-[#211013] text-[#ff8f99]';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                        className={`text-left px-3 py-2 text-xs rounded border transition-colors cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <p className={`text-xs leading-relaxed ${correct ? 'text-[#34f5a8]' : 'text-[#f2b84b]'}`}>
                    {correct ? 'Correct — ' : 'Review — '}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </section>

        {/* Lesson Footer Navigation */}
        <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1b2b33]">
          <div className="flex flex-wrap items-center gap-2">
            {activeLesson.relatedMissionId && (
              <button
                type="button"
                onClick={() => onOpenLab(activeLesson.relatedMissionId)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#34f5a8] text-[#070b0e] font-display font-bold text-sm hover:bg-[#5df7ba] cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                Practice Lab
              </button>
            )}
            <button
              type="button"
              onClick={onOpenSandbox}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#101c22] border border-[#2a4f5e] text-[#4cd8ff] text-xs sm:text-sm font-medium hover:border-[#4cd8ff] cursor-pointer"
            >
              <Terminal className="w-4 h-4" aria-hidden="true" />
              Try in Sandbox
            </button>
          </div>
          {nextLesson && (
            <button
              type="button"
              onClick={() => {
                if (!isLessonDone) toggleLessonComplete(activeLesson.id);
                jumpToLesson(nextLesson.id, nextLesson.level);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#132028] border border-[#263f4a] text-[#e6f5ef] text-xs sm:text-sm hover:border-[#34f5a8] hover:text-[#34f5a8] cursor-pointer"
            >
              Next: {nextLesson.title.split(':')[0]}
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </footer>
      </article>
    );
  };

  return (
    <div className="app-shell-height flex flex-col bg-[#070b0e] text-[#d8e7e2] overflow-hidden">
      {/* Academy Header */}
      <header className="shrink-0 px-3 sm:px-5 py-2.5 bg-[#0a1014] border-b border-[#1d2d35] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#22353d] text-xs text-[#b4c8c2] hover:text-[#34f5a8] hover:border-[#34f5a8] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
          {onMainMenu && (
            <button
              type="button"
              onClick={onMainMenu}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#22353d] bg-[#0e171d] text-xs font-medium text-[#d8e7e2] hover:text-[#34f5a8] hover:border-[#34f5a8] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Main Menu</span>
            </button>
          )}
          <div className="min-w-0">
            <h1 className="font-display font-bold text-sm sm:text-base tracking-wider text-[#e8f7f2] truncate">
              LEARN ETHICAL HACKING
            </h1>
            <p className="hidden sm:block text-[11px] text-[#7c9891] truncate">
              {ACADEMY_LESSONS.length} structured lessons · {TOOL_GUIDES.length} full tool field manuals
            </p>
          </div>
        </div>

        {/* Overall Progress + Quick Search */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="hidden md:flex items-center gap-2 text-xs font-mono-term text-[#8ea6a0] whitespace-nowrap">
            <span>
              {overall.completed}/{overall.total}
            </span>
            <div className="w-24 h-1.5 rounded-full bg-[#16232b] overflow-hidden">
              <div
                className="h-full bg-[#34f5a8] transition-all"
                style={{ width: `${overall.pct}%` }}
              />
            </div>
            <span className="text-[#34f5a8]">{overall.pct}%</span>
          </div>
          <label className="relative flex-1 sm:w-60">
            <Search
              className="w-3.5 h-3.5 text-[#5d746e] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (section === 'overview' && e.target.value.trim().length > 0) {
                  setSection('tools');
                }
              }}
              placeholder="Search lessons or tools..."
              aria-label="Search course lessons and tools"
              className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded bg-[#0e161b] border border-[#22353d] text-[#e6f5ef] placeholder-[#5d746e] focus:outline-none focus:border-[#34f5a8]"
            />
          </label>
        </div>
      </header>

      {/* Dedicated Academy Menu Strip */}
      <nav
        className="shrink-0 flex items-center gap-1 px-2 sm:px-4 py-1.5 bg-[#090e12] border-b border-[#1a2930] overflow-x-auto"
        aria-label="Learn Ethical Hacking menu"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          const badge =
            item.id === 'Beginner' || item.id === 'Intermediate' || item.id === 'Advanced'
              ? `${trackStats[item.id].completed}/${trackStats[item.id].total}`
              : item.id === 'tools'
              ? String(TOOL_GUIDES.length)
              : `${overall.pct}%`;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectSection(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#13242b] text-[#34f5a8] border border-[#1f4f3c]'
                  : 'text-[#8ea6a0] border border-transparent hover:text-[#e6f5ef] hover:bg-[#111b22]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{item.label}</span>
              <span className="text-[10px] font-mono-term text-[#6c867f]">{badge}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Content Area */}
      {section === 'overview' ? (
        <main className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 py-6">
          <div className="max-w-5xl mx-auto space-y-8 animate-fade-in-fast">
            {/* Hero Summary */}
            <section className="space-y-3 border-b border-[#1a2a32] pb-6">
              <div className="text-xs font-mono-term uppercase tracking-widest text-[#34f5a8]">
                Zero to Job-Ready Ethical Hacking Curriculum
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#e8f7f2] tracking-wide">
                Your Complete Learning Path &amp; Tool Field Manual
              </h2>
              <p className="text-sm sm:text-base text-[#9eb6b0] max-w-[68ch] leading-relaxed">
                Start with zero prior experience: learn authorization and ethics, choose affordable hardware and software, master Linux and networking, practice real-world workflows across web, wireless, IoT, Active Directory, cloud, and mobile — then solidify every skill with our full {TOOL_GUIDES.length}-tool reference manual and interactive labs.
              </p>
            </section>

            {/* 3 Career Tracks */}
            <section className="grid md:grid-cols-3 gap-4">
              {(['Beginner', 'Intermediate', 'Advanced'] as AcademyLevel[]).map((level) => {
                const stats = trackStats[level];
                const accent = LEVEL_ACCENT[level];
                const firstLesson = ACADEMY_LESSONS.find((l) => l.level === level)!;
                const blurb =
                  level === 'Beginner'
                    ? 'Where to start, ethics & law, hardware/software lab setup, Linux CLI, networking, passive/active recon, and web basics.'
                    : level === 'Intermediate'
                    ? 'Service enumeration, CVEs/CVSS, web auditing (SQLi/XSS/IDOR), wireless & smart-home IoT, password auditing, shells & privilege escalation.'
                    : 'Active Directory & BloodHound, pivoting, binary reverse engineering, cloud/DevSecOps, Android APK security, DFIR/purple team, and career reporting.';
                return (
                  <div
                    key={level}
                    className={`rounded-lg p-5 bg-[#0c1318] border ${accent.border} flex flex-col justify-between gap-4`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className={`font-display font-bold text-lg ${accent.text}`}>
                          {level}
                        </span>
                        <span className="text-xs font-mono-term text-[#7c9891]">
                          {stats.completed}/{stats.total} done
                        </span>
                      </div>
                      <p className="text-xs text-[#9eb6b0] leading-relaxed">{blurb}</p>
                      <div className="w-full h-1.5 rounded-full bg-[#16232b] overflow-hidden">
                        <div
                          className="h-full bg-[#34f5a8] transition-all"
                          style={{ width: `${stats.pct}%` }}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => jumpToLesson(firstLesson.id, level)}
                      className={`inline-flex items-center justify-between px-3 py-2 rounded text-xs font-medium border ${accent.border} ${accent.bg} ${accent.text} hover:brightness-125 cursor-pointer`}
                    >
                      <span>Start {level} Track</span>
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </section>

            {/* Dedicated Tool Field Manual Spotlight */}
            <section className="rounded-lg p-5 bg-[#0c1318] border border-[#1d2d35] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-lg text-[#e8f7f2] flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-[#4cd8ff]" aria-hidden="true" />
                    Full Tool Field Manual ({TOOL_GUIDES.length} Guides)
                  </h3>
                  <p className="text-xs text-[#9eb6b0]">
                    Complete install commands, flag cheat sheets, safe lab examples, common mistakes, and defensive mitigations.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => selectSection('tools')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#102028] border border-[#2a4f5e] text-xs font-medium text-[#4cd8ff] hover:border-[#4cd8ff] cursor-pointer"
                >
                  Open All Tools
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {TOOL_GUIDES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => jumpToTool(t.id)}
                    className="px-2.5 py-1 text-xs font-mono-term rounded bg-[#10181f] border border-[#22353d] text-[#b4c8c2] hover:border-[#34f5a8] hover:text-[#34f5a8] cursor-pointer"
                  >
                    {t.command}
                  </button>
                ))}
              </div>
            </section>
          </div>
        </main>
      ) : section === 'tools' ? (
        <main className="flex-1 min-h-0 flex overflow-hidden">
          {/* Left Tool Sidebar Menu */}
          <aside
            className={`${
              mobileShowReader ? 'hidden' : 'flex'
            } lg:flex flex-col w-full lg:w-80 shrink-0 border-r border-[#1d2d35] bg-[#090e12] min-h-0`}
          >
            <div className="p-2.5 border-b border-[#192830] flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setToolCategory('All')}
                className={`px-2 py-1 text-[10px] rounded border cursor-pointer ${
                  toolCategory === 'All'
                    ? 'bg-[#13242b] border-[#1f4f3c] text-[#34f5a8]'
                    : 'border-[#1e2f38] text-[#8ea6a0]'
                }`}
              >
                All ({TOOL_GUIDES.length})
              </button>
              {TOOL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setToolCategory(cat)}
                  className={`px-2 py-1 text-[10px] rounded border cursor-pointer ${
                    toolCategory === cat
                      ? 'bg-[#13242b] border-[#2a4f5e] text-[#4cd8ff]'
                      : 'border-[#1e2f38] text-[#8ea6a0] hover:text-[#d8e7e2]'
                  }`}
                >
                  {cat.split(' ')[0]}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#152229]">
              {visibleTools.length === 0 ? (
                <p className="p-4 text-xs text-[#6e8780]">No tools matched "{search}".</p>
              ) : (
                visibleTools.map((tool) => {
                  const active = tool.id === activeTool.id;
                  const saved = progress.bookmarkedToolIds.includes(tool.id);
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => {
                        setSelectedToolId(tool.id);
                        setMobileShowReader(true);
                      }}
                      className={`w-full text-left px-3.5 py-3 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#111e25] border-l-2 border-l-[#34f5a8]'
                          : 'hover:bg-[#0d161b] border-l-2 border-l-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-term text-xs font-semibold text-[#e6f5ef] truncate">
                          {tool.name}
                        </span>
                        {saved && <Bookmark className="w-3 h-3 text-[#f2b84b] shrink-0" />}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-[#7c9891]">
                        <span className="font-mono-term text-[#4cd8ff]">{tool.command}</span>
                        <span>·</span>
                        <span className="truncate">{tool.difficulty}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right Tool Field Manual Reader */}
          <section
            className={`${
              mobileShowReader ? 'block' : 'hidden'
            } lg:block flex-1 min-w-0 overflow-y-auto bg-[#070b0e]`}
          >
            {renderToolDetail(activeTool)}
          </section>
        </main>
      ) : (
        <main className="flex-1 min-h-0 flex overflow-hidden">
          {/* Left Track Lesson List */}
          <aside
            className={`${
              mobileShowReader ? 'hidden' : 'flex'
            } lg:flex flex-col w-full lg:w-80 shrink-0 border-r border-[#1d2d35] bg-[#090e12] min-h-0`}
          >
            <div className="px-3.5 py-2.5 border-b border-[#192830] flex items-center justify-between text-xs">
              <span className={`font-display font-bold ${LEVEL_ACCENT[section].text}`}>
                {section} Curriculum
              </span>
              <span className="font-mono-term text-[11px] text-[#7c9891]">
                {trackStats[section].completed}/{trackStats[section].total}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#152229]">
              {visibleLessons.length === 0 ? (
                <p className="p-4 text-xs text-[#6e8780]">No lessons matched "{search}".</p>
              ) : (
                visibleLessons.map((lesson) => {
                  const active = lesson.id === activeLesson.id;
                  const done = progress.completedLessonIds.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => {
                        setSelectedLessonId(lesson.id);
                        setMobileShowReader(true);
                      }}
                      className={`w-full text-left px-3.5 py-3 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#111e25] border-l-2 border-l-[#34f5a8]'
                          : 'hover:bg-[#0d161b] border-l-2 border-l-transparent'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            done ? 'text-[#34f5a8]' : 'text-[#364d54]'
                          }`}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono-term text-[#6e8780]">
                            Lesson {lesson.order} · {lesson.category}
                          </div>
                          <div className="text-xs font-medium text-[#e6f5ef] leading-snug mt-0.5">
                            {lesson.title}
                          </div>
                          <div className="text-[10px] text-[#6e8780] mt-1">
                            {lesson.readMinutes} min read
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right Lesson Reader */}
          <section
            className={`${
              mobileShowReader ? 'block' : 'hidden'
            } lg:block flex-1 min-w-0 overflow-y-auto bg-[#070b0e]`}
          >
            {renderLessonDetail()}
          </section>
        </main>
      )}
    </div>
  );
};
