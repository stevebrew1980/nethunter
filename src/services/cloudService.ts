import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { AcademyProgress, createEmptyAcademyProgress } from '../engine/academyTypes';
import { getLevelFromXp, getRankTitle, SEED_LEADERBOARD } from '../engine/data';
import { RemoteProgressDoc, serializeExtendedSync } from '../engine/progressSync';
import { LeaderboardEntry, MissionDef, PlayerProgress } from '../engine/types';

function safeInt(value: unknown, min: number, max: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function safeCodename(raw: string | null | undefined, fallback = 'Operator'): string {
  const cleaned = (raw || fallback).trim().slice(0, 32);
  return cleaned.length >= 2 ? cleaned : cleaned.padEnd(2, '_');
}

export function computeAverageAccuracy(progress: PlayerProgress): number {
  const scores = Object.values(progress.bestMissionScores ?? {});
  if (scores.length === 0) return 100;
  const sum = scores.reduce((acc, s) => acc + (Number.isFinite(s.accuracyPct) ? s.accuracyPct : 100), 0);
  return safeInt(sum / scores.length, 0, 100);
}

export async function fetchGlobalLeaderboard(): Promise<{
  entries: LeaderboardEntry[];
  source: 'cloud' | 'preview';
}> {
  const path = 'leaderboard';
  try {
    const q = query(
      collection(db, path),
      where('visibility', '==', 'public'),
      orderBy('points', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { entries: SEED_LEADERBOARD, source: 'preview' };
    }
    const entries: LeaderboardEntry[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        codename: String(data.codename ?? 'Operator'),
        points: Number(data.points ?? 0),
        accuracyPct: Number(data.accuracyPct ?? 100),
        xp: Number(data.xp ?? 0),
        level: Number(data.level ?? 1),
        missionsCompleted: Number(data.missionsCompleted ?? 0),
        badgesCount: Number(data.badgesCount ?? 0),
        rankTitle: String(data.rankTitle ?? 'Termux Novice'),
      };
    });
    return { entries, source: 'cloud' };
  } catch (err) {
    console.warn('Leaderboard fetch fell back to preview:', err);
    return { entries: SEED_LEADERBOARD, source: 'preview' };
  }
}

export async function publishLeaderboardScore(progress: PlayerProgress): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const docPath = `leaderboard/${user.uid}`;
  const ref = doc(db, 'leaderboard', user.uid);
  const codename = safeCodename(progress.codename || user.displayName);
  const xp = safeInt(progress.xp, 0, 200000);
  const level = safeInt(getLevelFromXp(xp), 1, 200);
  const points = safeInt(progress.totalPoints, 0, 500000);
  const accuracyPct = safeInt(computeAverageAccuracy(progress), 0, 100);
  const missionsCompleted = safeInt(progress.completedMissionIds?.length ?? 0, 0, 200);
  const badgesCount = safeInt(progress.unlockedAchievements?.length ?? 0, 0, 100);
  const rankTitle = (getRankTitle(level) || 'Termux Novice').slice(0, 48);

  let exists = false;
  try {
    const existing = await getDoc(ref);
    exists = existing.exists();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, docPath);
  }

  if (exists) {
    try {
      await updateDoc(ref, {
        codename,
        points,
        accuracyPct,
        xp,
        level,
        missionsCompleted,
        badgesCount,
        rankTitle,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  } else {
    try {
      await setDoc(ref, {
        ownerId: user.uid,
        codename,
        points,
        accuracyPct,
        xp,
        level,
        missionsCompleted,
        badgesCount,
        rankTitle,
        visibility: 'public',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, docPath);
    }
  }
}

export async function savePrivateProgress(
  progress: PlayerProgress,
  academy: AcademyProgress = createEmptyAcademyProgress(),
  clientUpdatedAtMs: number = Date.now()
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const docPath = `users/${user.uid}/private/progress`;
  const ref = doc(db, 'users', user.uid, 'private', 'progress');
  const extendedJson = serializeExtendedSync({
    progress,
    academy,
    clientUpdatedAtMs,
  });
  try {
    await setDoc(ref, {
      ownerId: user.uid,
      codename: safeCodename(progress.codename),
      xp: safeInt(progress.xp, 0, 200000),
      totalPoints: safeInt(progress.totalPoints, 0, 500000),
      completedMissionIds: (progress.completedMissionIds ?? []).slice(0, 100),
      unlockedAchievements: (progress.unlockedAchievements ?? []).slice(0, 100),
      installedPackages: (progress.installedPackages ?? []).slice(0, 64),
      scriptsExecutedTotal: safeInt(progress.scriptsExecutedTotal, 0, 100000),
      commandsRunTotal: safeInt(progress.commandsRunTotal, 0, 1000000),
      rootModeActivations: safeInt(progress.rootModeActivations, 0, 100000),
      sandboxUsed: Boolean(progress.sandboxUsed),
      extendedJson,
      clientUpdatedAtMs: safeInt(clientUpdatedAtMs, 0, Number.MAX_SAFE_INTEGER),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, docPath);
  }
}

export async function fetchPrivateProgress(): Promise<RemoteProgressDoc | null> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return null;

  const docPath = `users/${user.uid}/private/progress`;
  const ref = doc(db, 'users', user.uid, 'private', 'progress');
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return snap.data() as RemoteProgressDoc;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, docPath);
  }
}

export function subscribePrivateProgress(
  userId: string,
  onRemote: (docData: RemoteProgressDoc) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const ref = doc(db, 'users', userId, 'private', 'progress');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists() || snap.metadata.hasPendingWrites) return;
      onRemote(snap.data() as RemoteProgressDoc);
    },
    (err) => {
      onError?.(err);
    }
  );
}

export async function fetchLiveScenarios(): Promise<Partial<MissionDef>[]> {
  const path = 'scenarios';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        order: Number(data.order ?? 99),
        title: String(data.title ?? 'Live Drop'),
        subtitle: String(data.subtitle ?? ''),
        difficulty: data.difficulty === 'Beginner' || data.difficulty === 'Intermediate' || data.difficulty === 'Expert' ? data.difficulty : 'Intermediate',
        category: String(data.category ?? 'Live Update'),
        xpReward: Number(data.xpReward ?? 300),
        estimatedMinutes: Number(data.estimatedMinutes ?? 5),
        briefing: String(data.briefing ?? ''),
        flag: String(data.flag ?? ''),
        releaseTag: String(data.releaseTag ?? 'Live'),
        isLiveUpdate: true,
      };
    });
  } catch {
    return [];
  }
}
