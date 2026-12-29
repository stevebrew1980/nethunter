import type { CommandTokenRole } from './commandHighlight';

export type AcademyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type AcademySection = 'overview' | 'Beginner' | 'Intermediate' | 'Advanced' | 'tools';

export interface CommandVariable {
  token: string;
  role: Exclude<CommandTokenRole, 'whitespace'>;
  meaning: string;
}

export interface CodeExample {
  title: string;
  command: string;
  explanation: string;
  useCase?: string;
  variables?: CommandVariable[];
  sampleOutput?: string;
  runnableInLab?: boolean;
}

export interface LessonBlock {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  callout?: {
    tone: 'tip' | 'warning' | 'defense' | 'hardware';
    title: string;
    body: string;
  };
  examples?: CodeExample[];
}

export interface LessonQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AcademyLesson {
  id: string;
  order: number;
  level: AcademyLevel;
  category: string;
  title: string;
  subtitle: string;
  readMinutes: number;
  toolsCovered: string[];
  outcomes: string[];
  blocks: LessonBlock[];
  defenseTakeaway: string;
  quiz: LessonQuizQuestion[];
  relatedMissionId?: string;
}

export type ToolCategory =
  | 'Recon & Scanning'
  | 'Exploitation'
  | 'Wireless & IoT'
  | 'Web Auditing'
  | 'Password & Crypto'
  | 'Sniffing & Forensics'
  | 'Post-Exploitation'
  | 'Pivoting & Utility'
  | 'Reverse Engineering & Mobile';

export interface ToolFlag {
  flag: string;
  meaning: string;
}

export interface ToolGuide {
  id: string;
  name: string;
  command: string;
  category: ToolCategory;
  difficulty: AcademyLevel;
  summary: string;
  whenToUse: string;
  platforms: string[];
  installTermux: string;
  installKali: string;
  syntax: string;
  flags: ToolFlag[];
  examples: CodeExample[];
  commonMistakes: string[];
  safetyNote: string;
  defensiveMitigation: string;
  relatedMissionId?: string;
}

export interface AcademyProgress {
  completedLessonIds: string[];
  bookmarkedLessonIds: string[];
  bookmarkedToolIds: string[];
  quizScores: Record<string, number>;
}

export const ACADEMY_STORAGE_KEY = 'rootshell_academy_progress_v1';

export function createEmptyAcademyProgress(): AcademyProgress {
  return {
    completedLessonIds: [],
    bookmarkedLessonIds: [],
    bookmarkedToolIds: [],
    quizScores: {},
  };
}

export function loadAcademyProgress(): AcademyProgress {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createEmptyAcademyProgress();
  }
  try {
    const raw = window.localStorage.getItem(ACADEMY_STORAGE_KEY);
    if (!raw) return createEmptyAcademyProgress();
    const parsed = JSON.parse(raw) as Partial<AcademyProgress>;
    return {
      completedLessonIds: Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [],
      bookmarkedLessonIds: Array.isArray(parsed.bookmarkedLessonIds) ? parsed.bookmarkedLessonIds : [],
      bookmarkedToolIds: Array.isArray(parsed.bookmarkedToolIds) ? parsed.bookmarkedToolIds : [],
      quizScores: parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {},
    };
  } catch {
    return createEmptyAcademyProgress();
  }
}

export function saveAcademyProgress(progress: AcademyProgress): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(ACADEMY_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / privacy mode restrictions cleanly
  }
}

export function computeTrackCompletion(
  lessons: AcademyLesson[],
  completedIds: string[],
  level?: AcademyLevel
): { completed: number; total: number; pct: number } {
  const pool = level ? lessons.filter((l) => l.level === level) : lessons;
  if (pool.length === 0) return { completed: 0, total: 0, pct: 0 };
  const doneSet = new Set(completedIds);
  const completed = pool.filter((l) => doneSet.has(l.id)).length;
  return {
    completed,
    total: pool.length,
    pct: Math.round((completed / pool.length) * 100),
  };
}

export function filterLessons(
  lessons: AcademyLesson[],
  query: string,
  level?: AcademyLevel
): AcademyLesson[] {
  const base = level ? lessons.filter((l) => l.level === level) : lessons;
  const q = query.trim().toLowerCase();
  if (!q) return base;
  return base.filter((lesson) => {
    const hay = [
      lesson.title,
      lesson.subtitle,
      lesson.category,
      lesson.level,
      lesson.toolsCovered.join(' '),
      lesson.outcomes.join(' '),
      lesson.blocks
        .map((b) => `${b.heading} ${(b.paragraphs ?? []).join(' ')} ${(b.bullets ?? []).join(' ')}`)
        .join(' '),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

export function filterTools(
  tools: ToolGuide[],
  query: string,
  category?: ToolCategory | 'All'
): ToolGuide[] {
  const base = !category || category === 'All' ? tools : tools.filter((t) => t.category === category);
  const q = query.trim().toLowerCase();
  if (!q) return base;
  return base.filter((tool) => {
    const hay = [
      tool.name,
      tool.command,
      tool.category,
      tool.summary,
      tool.whenToUse,
      tool.flags.map((f) => `${f.flag} ${f.meaning}`).join(' '),
      tool.examples.map((e) => `${e.title} ${e.command} ${e.explanation}`).join(' '),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}
