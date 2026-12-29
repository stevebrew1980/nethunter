import { MissionDef, SessionState } from './types';

export interface ScoreBreakdown {
  basePoints: number;
  accuracyPct: number;
  accuracyPoints: number;
  precisionBonus: number;
  speedPoints: number;
  totalPoints: number;
  grade: 'S' | 'A' | 'B' | 'C';
  elapsedSec: number;
  targetSec: number;
  errorCount: number;
  wrongFlagAttempts: number;
  hintsUsed: number;
}

export function computeAccuracyPct(
  errorCount: number,
  wrongFlagAttempts: number,
  hintsUsed: number
): number {
  const penalty = Math.max(0, errorCount) * 7 + Math.max(0, wrongFlagAttempts) * 18 + Math.max(0, hintsUsed) * 8;
  return Math.max(0, Math.min(100, Math.round(100 - penalty)));
}

export function computeGrade(accuracyPct: number): 'S' | 'A' | 'B' | 'C' {
  if (accuracyPct >= 95) return 'S';
  if (accuracyPct >= 82) return 'A';
  if (accuracyPct >= 65) return 'B';
  return 'C';
}

/**
 * Accuracy-weighted mission scoring.
 * Accuracy always outweighs speed by a wide margin:
 *  - Base points:      xpReward * 4
 *  - Accuracy bonus:   up to xpReward * 2.5 (+150 clean-run bonus at 100%)
 *  - Speed bonus:      at most xpReward * 0.45 (~5.5x smaller than accuracy pool)
 */
export function calculateMissionScore(
  mission: MissionDef,
  stats: {
    errorCount: number;
    wrongFlagAttempts: number;
    hintsUsed: number;
    elapsedSec: number;
  }
): ScoreBreakdown {
  const safeElapsed = Math.max(1, Math.round(stats.elapsedSec));
  const targetSec = Math.max(60, mission.estimatedMinutes * 60);

  const basePoints = mission.xpReward * 4;
  const accuracyPct = computeAccuracyPct(
    stats.errorCount,
    stats.wrongFlagAttempts,
    stats.hintsUsed
  );
  const accuracyPoints = Math.round(mission.xpReward * 2.5 * (accuracyPct / 100));
  const precisionBonus = accuracyPct === 100 ? 150 : 0;

  let speedPoints = 0;
  if (safeElapsed <= targetSec) {
    const speedRatio = Math.max(0, Math.min(1, (targetSec - safeElapsed) / targetSec));
    speedPoints = Math.round(mission.xpReward * 0.45 * (0.25 + 0.75 * speedRatio));
  } else if (safeElapsed <= targetSec * 1.5) {
    speedPoints = Math.round(mission.xpReward * 0.08);
  }

  const totalPoints = basePoints + accuracyPoints + precisionBonus + speedPoints;
  const grade = computeGrade(accuracyPct);

  return {
    basePoints,
    accuracyPct,
    accuracyPoints,
    precisionBonus,
    speedPoints,
    totalPoints,
    grade,
    elapsedSec: safeElapsed,
    targetSec,
    errorCount: Math.max(0, stats.errorCount),
    wrongFlagAttempts: Math.max(0, stats.wrongFlagAttempts),
    hintsUsed: Math.max(0, stats.hintsUsed),
  };
}

export function getLiveAccuracyPct(state: SessionState): number {
  return computeAccuracyPct(
    state.errorCount,
    state.wrongFlagAttempts,
    state.hintsRevealed
  );
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
