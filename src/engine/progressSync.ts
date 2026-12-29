import { AcademyProgress, createEmptyAcademyProgress } from './academyTypes';
import { DEFAULT_CLI_ASSIST_MODE, isCliAssistMode } from './cliAssist';
import { CityIntelItem, MissionBestRecord, PlayerProgress } from './types';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'unverified' | 'error';

export const MAX_EXTENDED_SYNC_BYTES = 180_000;

export interface SyncSnapshot {
  progress: PlayerProgress;
  academy: AcademyProgress;
  clientUpdatedAtMs: number;
}

export interface ExtendedSyncPayload {
  auditedCityDeviceIds: string[];
  savedScripts: Record<string, { content: string; executable: boolean }>;
  bestMissionTimes: Record<string, number>;
  bestMissionScores: Record<string, MissionBestRecord>;
  soundEnabled: boolean;
  hintsUsedTotal: number;
  cash: number;
  totalCashEarned: number;
  currentDistrictId: string;
  tickets: { bus: number; train: number };
  ownedVehicles: string[];
  ownedHardware: string[];
  ownedDisguises: string[];
  equippedDisguiseId: string;
  intelInventory: CityIntelItem[];
  soldIntelIds: string[];
  cliAssistMode: 'beginner' | 'novice' | 'expert';
  academy: AcademyProgress;
}

export interface RemoteProgressDoc {
  codename?: unknown;
  xp?: unknown;
  totalPoints?: unknown;
  completedMissionIds?: unknown;
  unlockedAchievements?: unknown;
  installedPackages?: unknown;
  scriptsExecutedTotal?: unknown;
  commandsRunTotal?: unknown;
  rootModeActivations?: unknown;
  sandboxUsed?: unknown;
  extendedJson?: unknown;
  clientUpdatedAtMs?: unknown;
}

function safeNonNegInt(value: unknown, fallback = 0, max = 10_000_000): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.min(max, Math.round(num));
}

function safePositiveNumber(value: unknown): number | null {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num;
}

function safeStringArray(value: unknown, maxLen = 500): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
    if (out.length >= maxLen) break;
  }
  return out;
}

function unionStrings(a: readonly string[], b: readonly string[], maxLen = 500): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const list of [a, b]) {
    for (const item of list) {
      if (typeof item !== 'string') continue;
      const trimmed = item.trim();
      if (!trimmed || seen.has(trimmed)) continue;
      seen.add(trimmed);
      out.push(trimmed);
      if (out.length >= maxLen) return out;
    }
  }
  return out;
}

function sanitizeScripts(
  raw: unknown,
  maxCount = 40,
  maxContentLen = 4000
): Record<string, { content: string; executable: boolean }> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const entries = Object.entries(raw as Record<string, unknown>).slice(0, maxCount);
  const out: Record<string, { content: string; executable: boolean }> = {};
  for (const [key, val] of entries) {
    if (!key || key.length > 64 || !val || typeof val !== 'object' || Array.isArray(val)) continue;
    const rec = val as Record<string, unknown>;
    if (typeof rec.content !== 'string') continue;
    out[key] = {
      content: rec.content.slice(0, maxContentLen),
      executable: Boolean(rec.executable),
    };
  }
  return out;
}

function sanitizeBestScores(raw: unknown): Record<string, MissionBestRecord> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, MissionBestRecord> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>).slice(0, 150)) {
    if (!key || !val || typeof val !== 'object' || Array.isArray(val)) continue;
    const rec = val as Record<string, unknown>;
    const grade =
      rec.grade === 'S' || rec.grade === 'A' || rec.grade === 'B' || rec.grade === 'C'
        ? rec.grade
        : 'C';
    out[key] = {
      points: safeNonNegInt(rec.points, 0, 500_000),
      accuracyPct: safeNonNegInt(rec.accuracyPct, 0, 100),
      elapsedSec: safeNonNegInt(rec.elapsedSec, 0, 86_400),
      grade,
    };
  }
  return out;
}

function sanitizeBestTimes(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>).slice(0, 150)) {
    const pos = safePositiveNumber(val);
    if (key && pos !== null) out[key] = Math.round(pos * 10) / 10;
  }
  return out;
}

function sanitizeQuizScores(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>).slice(0, 200)) {
    if (!key) continue;
    out[key] = safeNonNegInt(val, 0, 100);
  }
  return out;
}

function sanitizeIntelInventory(raw: unknown, maxLen = 80): CityIntelItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: CityIntelItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Partial<CityIntelItem>;
    if (typeof rec.id !== 'string' || !rec.id || seen.has(rec.id)) continue;
    if (typeof rec.deviceId !== 'string' || typeof rec.deviceName !== 'string') continue;
    seen.add(rec.id);
    out.push({
      id: rec.id,
      deviceId: rec.deviceId,
      deviceName: rec.deviceName,
      districtId: typeof rec.districtId === 'string' ? rec.districtId : 'downtown-core',
      signal: (rec.signal as CityIntelItem['signal']) ?? 'wifi-open',
      deviceType: (rec.deviceType as CityIntelItem['deviceType']) ?? 'phone',
      category: typeof rec.category === 'string' ? rec.category : 'Telemetry',
      rarity:
        rec.rarity === 'Common' ||
        rec.rarity === 'Uncommon' ||
        rec.rarity === 'Rare' ||
        rec.rarity === 'Classified'
          ? rec.rarity
          : 'Common',
      baseValue: safeNonNegInt(rec.baseValue, 10, 50_000),
      collectedAt: typeof rec.collectedAt === 'string' ? rec.collectedAt : '',
    });
    if (out.length >= maxLen) break;
  }
  return out;
}

function sanitizeAcademy(raw: unknown): AcademyProgress {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createEmptyAcademyProgress();
  }
  const rec = raw as Record<string, unknown>;
  return {
    completedLessonIds: safeStringArray(rec.completedLessonIds, 200),
    bookmarkedLessonIds: safeStringArray(rec.bookmarkedLessonIds, 200),
    bookmarkedToolIds: safeStringArray(rec.bookmarkedToolIds, 200),
    quizScores: sanitizeQuizScores(rec.quizScores),
  };
}

function buildExtendedPayload(snapshot: SyncSnapshot): ExtendedSyncPayload {
  const { progress, academy } = snapshot;
  return {
    auditedCityDeviceIds: safeStringArray(progress.auditedCityDeviceIds, 500),
    savedScripts: sanitizeScripts(progress.savedScripts),
    bestMissionTimes: sanitizeBestTimes(progress.bestMissionTimes),
    bestMissionScores: sanitizeBestScores(progress.bestMissionScores),
    soundEnabled: Boolean(progress.soundEnabled),
    hintsUsedTotal: safeNonNegInt(progress.hintsUsedTotal, 0, 100_000),
    cash: safeNonNegInt(progress.cash, 0, 10_000_000),
    totalCashEarned: safeNonNegInt(progress.totalCashEarned, 0, 10_000_000),
    currentDistrictId:
      typeof progress.currentDistrictId === 'string' && progress.currentDistrictId
        ? progress.currentDistrictId
        : 'downtown-core',
    tickets: {
      bus: safeNonNegInt(progress.tickets?.bus, 0, 9999),
      train: safeNonNegInt(progress.tickets?.train, 0, 9999),
    },
    ownedVehicles: safeStringArray(progress.ownedVehicles, 64),
    ownedHardware: safeStringArray(progress.ownedHardware, 64),
    ownedDisguises: safeStringArray(progress.ownedDisguises, 64),
    equippedDisguiseId:
      typeof progress.equippedDisguiseId === 'string' && progress.equippedDisguiseId
        ? progress.equippedDisguiseId
        : 'outfit-street',
    intelInventory: sanitizeIntelInventory(progress.intelInventory, 80),
    soldIntelIds: safeStringArray(progress.soldIntelIds, 500),
    cliAssistMode: isCliAssistMode(progress.cliAssistMode)
      ? progress.cliAssistMode
      : DEFAULT_CLI_ASSIST_MODE,
    academy: sanitizeAcademy(academy),
  };
}

export function serializeExtendedSync(snapshot: SyncSnapshot): string {
  const payload = buildExtendedPayload(snapshot);
  let json = JSON.stringify(payload);
  if (json.length <= MAX_EXTENDED_SYNC_BYTES) return json;

  // Progressively trim optional large caches if user ever accumulates huge scripts/intel
  const trimmed: ExtendedSyncPayload = {
    ...payload,
    intelInventory: payload.intelInventory.slice(0, 30),
    savedScripts: sanitizeScripts(payload.savedScripts, 25, 2000),
  };
  json = JSON.stringify(trimmed);
  if (json.length <= MAX_EXTENDED_SYNC_BYTES) return json;

  return JSON.stringify({
    ...trimmed,
    savedScripts: sanitizeScripts(trimmed.savedScripts, 10, 1000),
  });
}

export function parseExtendedSync(raw: unknown): Partial<ExtendedSyncPayload> | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const rec = parsed as Record<string, unknown>;
    const out: Partial<ExtendedSyncPayload> = {};
    if (Array.isArray(rec.auditedCityDeviceIds)) {
      out.auditedCityDeviceIds = safeStringArray(rec.auditedCityDeviceIds, 500);
    }
    if (rec.savedScripts && typeof rec.savedScripts === 'object') {
      out.savedScripts = sanitizeScripts(rec.savedScripts);
    }
    if (rec.bestMissionTimes && typeof rec.bestMissionTimes === 'object') {
      out.bestMissionTimes = sanitizeBestTimes(rec.bestMissionTimes);
    }
    if (rec.bestMissionScores && typeof rec.bestMissionScores === 'object') {
      out.bestMissionScores = sanitizeBestScores(rec.bestMissionScores);
    }
    if (typeof rec.soundEnabled === 'boolean') out.soundEnabled = rec.soundEnabled;
    if (rec.hintsUsedTotal !== undefined) {
      out.hintsUsedTotal = safeNonNegInt(rec.hintsUsedTotal, 0, 100_000);
    }
    if (rec.cash !== undefined) out.cash = safeNonNegInt(rec.cash, 0, 10_000_000);
    if (rec.totalCashEarned !== undefined) {
      out.totalCashEarned = safeNonNegInt(rec.totalCashEarned, 0, 10_000_000);
    }
    if (typeof rec.currentDistrictId === 'string' && rec.currentDistrictId) {
      out.currentDistrictId = rec.currentDistrictId;
    }
    if (rec.tickets && typeof rec.tickets === 'object' && !Array.isArray(rec.tickets)) {
      const t = rec.tickets as Record<string, unknown>;
      out.tickets = {
        bus: safeNonNegInt(t.bus, 0, 9999),
        train: safeNonNegInt(t.train, 0, 9999),
      };
    }
    if (Array.isArray(rec.ownedVehicles)) {
      out.ownedVehicles = safeStringArray(rec.ownedVehicles, 64);
    }
    if (Array.isArray(rec.ownedHardware)) {
      out.ownedHardware = safeStringArray(rec.ownedHardware, 64);
    }
    if (Array.isArray(rec.ownedDisguises)) {
      out.ownedDisguises = safeStringArray(rec.ownedDisguises, 64);
    }
    if (typeof rec.equippedDisguiseId === 'string' && rec.equippedDisguiseId) {
      out.equippedDisguiseId = rec.equippedDisguiseId;
    }
    if (Array.isArray(rec.intelInventory)) {
      out.intelInventory = sanitizeIntelInventory(rec.intelInventory, 80);
    }
    if (Array.isArray(rec.soldIntelIds)) {
      out.soldIntelIds = safeStringArray(rec.soldIntelIds, 500);
    }
    if (isCliAssistMode(rec.cliAssistMode)) {
      out.cliAssistMode = rec.cliAssistMode;
    }
    if (rec.academy && typeof rec.academy === 'object') {
      out.academy = sanitizeAcademy(rec.academy);
    }
    return out;
  } catch {
    return null;
  }
}

export function hasMeaningfulProgress(snapshot: SyncSnapshot): boolean {
  const { progress, academy } = snapshot;
  return (
    progress.xp > 0 ||
    progress.totalPoints > 0 ||
    progress.completedMissionIds.length > 0 ||
    progress.auditedCityDeviceIds.length > 0 ||
    progress.unlockedAchievements.length > 0 ||
    progress.commandsRunTotal > 0 ||
    progress.scriptsExecutedTotal > 0 ||
    Object.keys(progress.savedScripts).length > 0 ||
    progress.ownedVehicles.length > 0 ||
    progress.ownedHardware.length > 0 ||
    progress.ownedDisguises.length > 1 ||
    progress.intelInventory.length > 0 ||
    progress.soldIntelIds.length > 0 ||
    progress.codename.trim() !== '' && progress.codename !== 'Operator' ||
    academy.completedLessonIds.length > 0 ||
    academy.bookmarkedLessonIds.length > 0 ||
    academy.bookmarkedToolIds.length > 0 ||
    Object.keys(academy.quizScores).length > 0
  );
}

function isBetterMissionScore(a: MissionBestRecord, b: MissionBestRecord): boolean {
  if (a.points !== b.points) return a.points > b.points;
  if (a.accuracyPct !== b.accuracyPct) return a.accuracyPct > b.accuracyPct;
  return a.elapsedSec < b.elapsedSec;
}

function sortKeys<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(obj).sort()) {
    out[key] = obj[key];
  }
  return out;
}

export function computeSyncHash(snapshot: SyncSnapshot): string {
  const { progress, academy } = snapshot;
  const canonical = {
    codename: progress.codename,
    xp: progress.xp,
    totalPoints: progress.totalPoints,
    completedMissionIds: [...progress.completedMissionIds].sort(),
    auditedCityDeviceIds: [...progress.auditedCityDeviceIds].sort(),
    unlockedAchievements: [...progress.unlockedAchievements].sort(),
    installedPackages: [...progress.installedPackages].sort(),
    savedScripts: sortKeys(progress.savedScripts),
    bestMissionTimes: sortKeys(progress.bestMissionTimes),
    bestMissionScores: sortKeys(progress.bestMissionScores),
    scriptsExecutedTotal: progress.scriptsExecutedTotal,
    commandsRunTotal: progress.commandsRunTotal,
    rootModeActivations: progress.rootModeActivations,
    sandboxUsed: Boolean(progress.sandboxUsed),
    soundEnabled: Boolean(progress.soundEnabled),
    hintsUsedTotal: progress.hintsUsedTotal,
    cash: progress.cash,
    totalCashEarned: progress.totalCashEarned,
    currentDistrictId: progress.currentDistrictId,
    tickets: { bus: progress.tickets?.bus ?? 0, train: progress.tickets?.train ?? 0 },
    ownedVehicles: [...progress.ownedVehicles].sort(),
    ownedHardware: [...progress.ownedHardware].sort(),
    ownedDisguises: [...progress.ownedDisguises].sort(),
    equippedDisguiseId: progress.equippedDisguiseId,
    intelInventory: [...progress.intelInventory].map((i) => i.id).sort(),
    soldIntelIds: [...progress.soldIntelIds].sort(),
    cliAssistMode: isCliAssistMode(progress.cliAssistMode)
      ? progress.cliAssistMode
      : DEFAULT_CLI_ASSIST_MODE,
    academy: {
      completedLessonIds: [...academy.completedLessonIds].sort(),
      bookmarkedLessonIds: [...academy.bookmarkedLessonIds].sort(),
      bookmarkedToolIds: [...academy.bookmarkedToolIds].sort(),
      quizScores: sortKeys(academy.quizScores),
    },
  };
  return JSON.stringify(canonical);
}

export function mergeProgressSnapshots(local: SyncSnapshot, remote: SyncSnapshot): SyncSnapshot {
  const lp = local.progress;
  const rp = remote.progress;
  const la = local.academy;
  const ra = remote.academy;

  const preferRemote =
    remote.clientUpdatedAtMs > local.clientUpdatedAtMs ||
    (remote.clientUpdatedAtMs === local.clientUpdatedAtMs &&
      hasMeaningfulProgress(remote) &&
      !hasMeaningfulProgress(local));
  const primaryP = preferRemote ? rp : lp;
  const secondaryP = preferRemote ? lp : rp;

  const localDefaultName = !lp.codename.trim() || lp.codename.trim() === 'Operator';
  const remoteDefaultName = !rp.codename.trim() || rp.codename.trim() === 'Operator';
  let codename = primaryP.codename.trim() || secondaryP.codename.trim() || 'Operator';
  if (localDefaultName && !remoteDefaultName) codename = rp.codename.trim();
  else if (!localDefaultName && remoteDefaultName) codename = lp.codename.trim();

  // Best mission scores
  const bestMissionScores: Record<string, MissionBestRecord> = { ...lp.bestMissionScores };
  for (const [id, rScore] of Object.entries(rp.bestMissionScores ?? {})) {
    const lScore = bestMissionScores[id];
    if (!lScore || isBetterMissionScore(rScore, lScore)) {
      bestMissionScores[id] = rScore;
    }
  }

  // Fastest mission times
  const bestMissionTimes: Record<string, number> = {};
  const timeKeys = new Set([
    ...Object.keys(lp.bestMissionTimes ?? {}),
    ...Object.keys(rp.bestMissionTimes ?? {}),
  ]);
  for (const id of timeKeys) {
    const lt = safePositiveNumber(lp.bestMissionTimes?.[id]);
    const rt = safePositiveNumber(rp.bestMissionTimes?.[id]);
    if (lt !== null && rt !== null) bestMissionTimes[id] = Math.min(lt, rt);
    else if (lt !== null) bestMissionTimes[id] = lt;
    else if (rt !== null) bestMissionTimes[id] = rt;
  }

  // Saved scripts (union names; prefer newer side on conflict)
  const savedScripts: Record<string, { content: string; executable: boolean }> = {};
  const scriptNames = new Set([
    ...Object.keys(lp.savedScripts ?? {}),
    ...Object.keys(rp.savedScripts ?? {}),
  ]);
  for (const name of scriptNames) {
    const prim = primaryP.savedScripts?.[name];
    const sec = secondaryP.savedScripts?.[name];
    if (prim && prim.content.length > 0) savedScripts[name] = { ...prim };
    else if (sec) savedScripts[name] = { ...sec };
    else if (prim) savedScripts[name] = { ...prim };
  }

  // Sold intel ids & deduped inventory
  const soldIntelIds = unionStrings(lp.soldIntelIds ?? [], rp.soldIntelIds ?? [], 500);
  const soldSet = new Set(soldIntelIds);
  const intelSeen = new Set<string>();
  const intelInventory: CityIntelItem[] = [];
  for (const list of [primaryP.intelInventory ?? [], secondaryP.intelInventory ?? []]) {
    for (const item of list) {
      if (!item?.id || soldSet.has(item.id) || intelSeen.has(item.id)) continue;
      intelSeen.add(item.id);
      intelInventory.push(item);
      if (intelInventory.length >= 80) break;
    }
  }

  const ownedDisguises = unionStrings(
    lp.ownedDisguises ?? ['outfit-street'],
    rp.ownedDisguises ?? ['outfit-street'],
    64
  );
  if (!ownedDisguises.includes('outfit-street')) ownedDisguises.unshift('outfit-street');
  const candidateDisguise = primaryP.equippedDisguiseId || secondaryP.equippedDisguiseId || 'outfit-street';
  const equippedDisguiseId = ownedDisguises.includes(candidateDisguise)
    ? candidateDisguise
    : 'outfit-street';

  // Academy quiz high scores
  const quizScores: Record<string, number> = {};
  const quizKeys = new Set([
    ...Object.keys(la.quizScores ?? {}),
    ...Object.keys(ra.quizScores ?? {}),
  ]);
  for (const id of quizKeys) {
    quizScores[id] = Math.max(
      safeNonNegInt(la.quizScores?.[id], 0, 100),
      safeNonNegInt(ra.quizScores?.[id], 0, 100)
    );
  }

  const mergedProgress: PlayerProgress = {
    codename: codename.slice(0, 32),
    xp: Math.max(safeNonNegInt(lp.xp), safeNonNegInt(rp.xp)),
    totalPoints: Math.max(safeNonNegInt(lp.totalPoints), safeNonNegInt(rp.totalPoints)),
    completedMissionIds: unionStrings(
      lp.completedMissionIds ?? [],
      rp.completedMissionIds ?? [],
      100
    ),
    auditedCityDeviceIds: unionStrings(
      lp.auditedCityDeviceIds ?? [],
      rp.auditedCityDeviceIds ?? [],
      500
    ),
    unlockedAchievements: unionStrings(
      lp.unlockedAchievements ?? [],
      rp.unlockedAchievements ?? [],
      100
    ),
    installedPackages: unionStrings(
      lp.installedPackages ?? [],
      rp.installedPackages ?? [],
      64
    ),
    savedScripts,
    bestMissionTimes,
    bestMissionScores,
    scriptsExecutedTotal: Math.max(
      safeNonNegInt(lp.scriptsExecutedTotal),
      safeNonNegInt(rp.scriptsExecutedTotal)
    ),
    commandsRunTotal: Math.max(
      safeNonNegInt(lp.commandsRunTotal),
      safeNonNegInt(rp.commandsRunTotal)
    ),
    rootModeActivations: Math.max(
      safeNonNegInt(lp.rootModeActivations),
      safeNonNegInt(rp.rootModeActivations)
    ),
    sandboxUsed: Boolean(lp.sandboxUsed || rp.sandboxUsed),
    soundEnabled:
      typeof primaryP.soundEnabled === 'boolean' ? primaryP.soundEnabled : Boolean(secondaryP.soundEnabled),
    hintsUsedTotal: Math.max(safeNonNegInt(lp.hintsUsedTotal), safeNonNegInt(rp.hintsUsedTotal)),
    cash: safeNonNegInt(primaryP.cash, safeNonNegInt(secondaryP.cash)),
    totalCashEarned: Math.max(
      safeNonNegInt(lp.totalCashEarned),
      safeNonNegInt(rp.totalCashEarned)
    ),
    currentDistrictId:
      primaryP.currentDistrictId || secondaryP.currentDistrictId || 'downtown-core',
    tickets: {
      bus: safeNonNegInt(primaryP.tickets?.bus, safeNonNegInt(secondaryP.tickets?.bus)),
      train: safeNonNegInt(primaryP.tickets?.train, safeNonNegInt(secondaryP.tickets?.train)),
    },
    ownedVehicles: unionStrings(lp.ownedVehicles ?? [], rp.ownedVehicles ?? [], 64),
    ownedHardware: unionStrings(lp.ownedHardware ?? [], rp.ownedHardware ?? [], 64),
    ownedDisguises,
    equippedDisguiseId,
    intelInventory,
    soldIntelIds,
    cliAssistMode: isCliAssistMode(primaryP.cliAssistMode)
      ? primaryP.cliAssistMode
      : isCliAssistMode(secondaryP.cliAssistMode)
      ? secondaryP.cliAssistMode
      : DEFAULT_CLI_ASSIST_MODE,
  };

  const mergedAcademy: AcademyProgress = {
    completedLessonIds: unionStrings(
      la.completedLessonIds ?? [],
      ra.completedLessonIds ?? [],
      200
    ),
    bookmarkedLessonIds: unionStrings(
      la.bookmarkedLessonIds ?? [],
      ra.bookmarkedLessonIds ?? [],
      200
    ),
    bookmarkedToolIds: unionStrings(
      la.bookmarkedToolIds ?? [],
      ra.bookmarkedToolIds ?? [],
      200
    ),
    quizScores,
  };

  return {
    progress: mergedProgress,
    academy: mergedAcademy,
    clientUpdatedAtMs: Math.max(
      safeNonNegInt(local.clientUpdatedAtMs, 0, Number.MAX_SAFE_INTEGER),
      safeNonNegInt(remote.clientUpdatedAtMs, 0, Number.MAX_SAFE_INTEGER)
    ),
  };
}

export function mergeRemoteDocIntoSnapshot(
  local: SyncSnapshot,
  remoteDoc: RemoteProgressDoc
): SyncSnapshot {
  const ext = parseExtendedSync(remoteDoc.extendedJson);
  const lp = local.progress;
  const remoteClientMs = safeNonNegInt(remoteDoc.clientUpdatedAtMs, 0, Number.MAX_SAFE_INTEGER);

  const remoteProgress: PlayerProgress = {
    codename:
      typeof remoteDoc.codename === 'string' && remoteDoc.codename.trim()
        ? remoteDoc.codename.trim().slice(0, 32)
        : lp.codename,
    xp: safeNonNegInt(remoteDoc.xp, 0, 200_000),
    totalPoints: safeNonNegInt(remoteDoc.totalPoints, 0, 500_000),
    completedMissionIds: safeStringArray(remoteDoc.completedMissionIds, 100),
    auditedCityDeviceIds: ext?.auditedCityDeviceIds ?? lp.auditedCityDeviceIds,
    unlockedAchievements: safeStringArray(remoteDoc.unlockedAchievements, 100),
    installedPackages: safeStringArray(remoteDoc.installedPackages, 64),
    savedScripts: ext?.savedScripts ?? lp.savedScripts,
    bestMissionTimes: ext?.bestMissionTimes ?? lp.bestMissionTimes,
    bestMissionScores: ext?.bestMissionScores ?? lp.bestMissionScores,
    scriptsExecutedTotal: safeNonNegInt(remoteDoc.scriptsExecutedTotal, 0, 100_000),
    commandsRunTotal: safeNonNegInt(remoteDoc.commandsRunTotal, 0, 1_000_000),
    rootModeActivations: safeNonNegInt(remoteDoc.rootModeActivations, 0, 100_000),
    sandboxUsed: Boolean(remoteDoc.sandboxUsed),
    soundEnabled: ext?.soundEnabled ?? lp.soundEnabled,
    hintsUsedTotal: ext?.hintsUsedTotal ?? lp.hintsUsedTotal,
    cash: ext?.cash ?? lp.cash,
    totalCashEarned: ext?.totalCashEarned ?? lp.totalCashEarned,
    currentDistrictId: ext?.currentDistrictId ?? lp.currentDistrictId,
    tickets: ext?.tickets ?? lp.tickets,
    ownedVehicles: ext?.ownedVehicles ?? lp.ownedVehicles,
    ownedHardware: ext?.ownedHardware ?? lp.ownedHardware,
    ownedDisguises: ext?.ownedDisguises ?? lp.ownedDisguises,
    equippedDisguiseId: ext?.equippedDisguiseId ?? lp.equippedDisguiseId,
    intelInventory: ext?.intelInventory ?? lp.intelInventory,
    soldIntelIds: ext?.soldIntelIds ?? lp.soldIntelIds,
    cliAssistMode: ext?.cliAssistMode ?? lp.cliAssistMode,
  };

  const remoteSnapshot: SyncSnapshot = {
    progress: remoteProgress,
    academy: ext?.academy ?? local.academy,
    clientUpdatedAtMs: remoteClientMs,
  };

  return mergeProgressSnapshots(local, remoteSnapshot);
}
