import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyAcademyProgress } from './academyTypes';
import {
  computeSyncHash,
  hasMeaningfulProgress,
  MAX_EXTENDED_SYNC_BYTES,
  mergeProgressSnapshots,
  mergeRemoteDocIntoSnapshot,
  parseExtendedSync,
  serializeExtendedSync,
  SyncSnapshot,
} from './progressSync';
import { PlayerProgress } from './types';

function makeProgress(overrides: Partial<PlayerProgress> = {}): PlayerProgress {
  return {
    codename: 'Operator',
    xp: 0,
    totalPoints: 0,
    completedMissionIds: [],
    auditedCityDeviceIds: [],
    unlockedAchievements: [],
    installedPackages: ['curl'],
    savedScripts: {},
    bestMissionTimes: {},
    bestMissionScores: {},
    scriptsExecutedTotal: 0,
    commandsRunTotal: 0,
    rootModeActivations: 0,
    sandboxUsed: false,
    soundEnabled: true,
    hintsUsedTotal: 0,
    cash: 250,
    totalCashEarned: 250,
    currentDistrictId: 'downtown-core',
    tickets: { bus: 2, train: 1 },
    ownedVehicles: [],
    ownedHardware: [],
    ownedDisguises: ['outfit-street'],
    equippedDisguiseId: 'outfit-street',
    intelInventory: [],
    soldIntelIds: [],
    cliAssistMode: 'beginner',
    ...overrides,
  };
}

function makeSnapshot(
  progressOverrides: Partial<PlayerProgress> = {},
  academyOverrides: Partial<SyncSnapshot['academy']> = {},
  clientUpdatedAtMs = 0
): SyncSnapshot {
  return {
    progress: makeProgress(progressOverrides),
    academy: {
      ...createEmptyAcademyProgress(),
      ...academyOverrides,
    },
    clientUpdatedAtMs,
  };
}

test('mergeProgressSnapshots unions progress sets and keeps highest stats/scores/fastest times', () => {
  const local = makeSnapshot(
    {
      codename: 'Operator',
      xp: 800,
      totalPoints: 1200,
      completedMissionIds: ['m1-termux-recon', 'm2-hidden-dotfiles'],
      auditedCityDeviceIds: ['dev-1'],
      unlockedAchievements: ['badge-a'],
      installedPackages: ['curl', 'nmap'],
      bestMissionTimes: { 'm1-termux-recon': 95, 'm2-hidden-dotfiles': 120 },
      bestMissionScores: {
        'm1-termux-recon': { points: 500, accuracyPct: 90, elapsedSec: 95, grade: 'A' },
        'm2-hidden-dotfiles': { points: 700, accuracyPct: 98, elapsedSec: 120, grade: 'S' },
      },
      commandsRunTotal: 42,
      scriptsExecutedTotal: 3,
      rootModeActivations: 1,
      sandboxUsed: true,
      ownedVehicles: ['bike'],
      ownedHardware: ['alfa-usb'],
      ownedDisguises: ['outfit-street', 'outfit-courier'],
      totalCashEarned: 500,
    },
    {
      completedLessonIds: ['b-01'],
      bookmarkedLessonIds: ['b-02'],
      bookmarkedToolIds: ['nmap'],
      quizScores: { 'b-01': 80, 'b-02': 90 },
    },
    1000
  );

  const remote = makeSnapshot(
    {
      codename: 'PhantomX',
      xp: 1200,
      totalPoints: 1100,
      completedMissionIds: ['m2-hidden-dotfiles', 'm3-nethunter-rootless'],
      auditedCityDeviceIds: ['dev-1', 'dev-2'],
      unlockedAchievements: ['badge-b'],
      installedPackages: ['curl', 'vi', 'sqlmap'],
      bestMissionTimes: { 'm1-termux-recon': 70, 'm3-nethunter-rootless': 140 },
      bestMissionScores: {
        'm1-termux-recon': { points: 620, accuracyPct: 100, elapsedSec: 70, grade: 'S' },
        'm2-hidden-dotfiles': { points: 700, accuracyPct: 92, elapsedSec: 90, grade: 'A' },
        'm3-nethunter-rootless': { points: 600, accuracyPct: 95, elapsedSec: 140, grade: 'A' },
      },
      commandsRunTotal: 60,
      scriptsExecutedTotal: 2,
      rootModeActivations: 4,
      sandboxUsed: false,
      ownedVehicles: ['scooter'],
      ownedHardware: ['proxmark'],
      ownedDisguises: ['outfit-street', 'outfit-tech'],
      totalCashEarned: 900,
    },
    {
      completedLessonIds: ['b-01', 'i-01'],
      bookmarkedLessonIds: ['i-02'],
      bookmarkedToolIds: ['metasploit'],
      quizScores: { 'b-01': 100, 'i-01': 75 },
    },
    2000
  );

  const merged = mergeProgressSnapshots(local, remote);

  assert.equal(merged.progress.codename, 'PhantomX');
  assert.equal(merged.progress.xp, 1200);
  assert.equal(merged.progress.totalPoints, 1200);
  assert.deepEqual(merged.progress.completedMissionIds, [
    'm1-termux-recon',
    'm2-hidden-dotfiles',
    'm3-nethunter-rootless',
  ]);
  assert.deepEqual(merged.progress.auditedCityDeviceIds, ['dev-1', 'dev-2']);
  assert.deepEqual(merged.progress.unlockedAchievements, ['badge-a', 'badge-b']);
  assert.deepEqual(merged.progress.installedPackages, ['curl', 'nmap', 'vi', 'sqlmap']);
  assert.equal(merged.progress.bestMissionTimes['m1-termux-recon'], 70);
  assert.equal(merged.progress.bestMissionScores['m1-termux-recon'].points, 620);
  // Same points tie-break favors higher accuracy (98% over 92%)
  assert.equal(merged.progress.bestMissionScores['m2-hidden-dotfiles'].accuracyPct, 98);
  assert.equal(merged.progress.commandsRunTotal, 60);
  assert.equal(merged.progress.scriptsExecutedTotal, 3);
  assert.equal(merged.progress.rootModeActivations, 4);
  assert.equal(merged.progress.sandboxUsed, true);
  assert.deepEqual(merged.progress.ownedVehicles, ['bike', 'scooter']);
  assert.deepEqual(merged.progress.ownedHardware, ['alfa-usb', 'proxmark']);
  assert.equal(merged.progress.totalCashEarned, 900);

  assert.deepEqual(merged.academy.completedLessonIds, ['b-01', 'i-01']);
  assert.deepEqual(merged.academy.bookmarkedLessonIds, ['b-02', 'i-02']);
  assert.deepEqual(merged.academy.bookmarkedToolIds, ['nmap', 'metasploit']);
  assert.deepEqual(merged.academy.quizScores, { 'b-01': 100, 'b-02': 90, 'i-01': 75 });
  assert.equal(merged.clientUpdatedAtMs, 2000);
});

test('mergeProgressSnapshots lets newer timestamp win mutable preferences and keeps sold intel sold', () => {
  const local = makeSnapshot(
    {
      cliAssistMode: 'beginner',
      soundEnabled: true,
      currentDistrictId: 'downtown-core',
      cash: 400,
      tickets: { bus: 5, train: 3 },
      equippedDisguiseId: 'outfit-street',
      savedScripts: {
        'scan.sh': { content: 'echo local', executable: true },
        'local-only.sh': { content: 'echo keep-me', executable: false },
      },
      intelInventory: [
        {
          id: 'intel-1',
          deviceId: 'd1',
          deviceName: 'Router 1',
          districtId: 'downtown-core',
          signal: 'wifi-wpa',
          deviceType: 'router',
          category: 'Key',
          rarity: 'Rare',
          baseValue: 120,
          collectedAt: '2026-12-01',
        },
        {
          id: 'intel-2',
          deviceId: 'd2',
          deviceName: 'POS 2',
          districtId: 'market',
          signal: 'wifi-open',
          deviceType: 'pos',
          category: 'Dump',
          rarity: 'Common',
          baseValue: 40,
          collectedAt: '2026-12-01',
        },
      ],
      soldIntelIds: ['intel-1'],
    },
    {},
    1500
  );

  const remote = makeSnapshot(
    {
      cliAssistMode: 'expert',
      soundEnabled: false,
      currentDistrictId: 'harbor-docks',
      cash: 850,
      tickets: { bus: 1, train: 0 },
      ownedDisguises: ['outfit-street', 'outfit-ghost'],
      equippedDisguiseId: 'outfit-ghost',
      savedScripts: {
        'scan.sh': { content: 'echo remote-newer', executable: true },
        'remote-only.py': { content: 'print(1)', executable: true },
      },
      intelInventory: [
        {
          id: 'intel-1',
          deviceId: 'd1',
          deviceName: 'Router 1',
          districtId: 'downtown-core',
          signal: 'wifi-wpa',
          deviceType: 'router',
          category: 'Key',
          rarity: 'Rare',
          baseValue: 120,
          collectedAt: '2026-12-01',
        },
      ],
      soldIntelIds: [],
    },
    {},
    5000
  );

  const merged = mergeProgressSnapshots(local, remote);
  assert.equal(merged.progress.cliAssistMode, 'expert');
  assert.equal(merged.progress.soundEnabled, false);
  assert.equal(merged.progress.currentDistrictId, 'harbor-docks');
  assert.equal(merged.progress.cash, 850);
  assert.deepEqual(merged.progress.tickets, { bus: 1, train: 0 });
  assert.equal(merged.progress.equippedDisguiseId, 'outfit-ghost');
  assert.equal(merged.progress.savedScripts['scan.sh'].content, 'echo remote-newer');
  assert.equal(merged.progress.savedScripts['local-only.sh'].content, 'echo keep-me');
  assert.equal(merged.progress.savedScripts['remote-only.py'].content, 'print(1)');
  assert.deepEqual(merged.progress.soldIntelIds, ['intel-1']);
  assert.deepEqual(
    merged.progress.intelInventory.map((i) => i.id),
    ['intel-2']
  );
});

test('serializeExtendedSync and parseExtendedSync round-trip cleanly and reject corrupt JSON', () => {
  const snap = makeSnapshot(
    {
      auditedCityDeviceIds: ['dev-99'],
      cliAssistMode: 'novice',
      savedScripts: { 'hello.sh': { content: 'echo hi', executable: true } },
      bestMissionScores: {
        'm1-termux-recon': { points: 555, accuracyPct: 97, elapsedSec: 42, grade: 'S' },
      },
      bestMissionTimes: { 'm1-termux-recon': 42 },
      cash: 610,
      ownedVehicles: ['bike'],
    },
    {
      completedLessonIds: ['b-01', 'b-02'],
      bookmarkedToolIds: ['vi'],
      quizScores: { 'b-01': 100 },
    },
    9999
  );

  const json = serializeExtendedSync(snap);
  assert.ok(json.length <= MAX_EXTENDED_SYNC_BYTES);
  const parsed = parseExtendedSync(json);
  assert.ok(parsed);
  assert.equal(parsed.cliAssistMode, 'novice');
  assert.deepEqual(parsed.auditedCityDeviceIds, ['dev-99']);
  assert.equal(parsed.cash, 610);
  assert.equal(parsed.savedScripts?.['hello.sh'].content, 'echo hi');
  assert.deepEqual(parsed.academy?.completedLessonIds, ['b-01', 'b-02']);

  assert.equal(parseExtendedSync('{bad json'), null);
  assert.equal(parseExtendedSync('[]'), null);
  assert.equal(parseExtendedSync(null), null);
});

test('mergeRemoteDocIntoSnapshot supports legacy 12-field docs without wiping local extended data', () => {
  const local = makeSnapshot(
    {
      auditedCityDeviceIds: ['local-dev'],
      cliAssistMode: 'novice',
      cash: 320,
      savedScripts: { 'my.sh': { content: 'echo local', executable: true } },
    },
    { completedLessonIds: ['b-03'] },
    100
  );

  const merged = mergeRemoteDocIntoSnapshot(local, {
    codename: 'OldDevice',
    xp: 2000,
    totalPoints: 3400,
    completedMissionIds: ['m1-termux-recon', 'm4-script-automation'],
    unlockedAchievements: ['first-blood'],
    installedPackages: ['curl', 'vi'],
    scriptsExecutedTotal: 8,
    commandsRunTotal: 99,
    rootModeActivations: 3,
    sandboxUsed: true,
  });

  assert.equal(merged.progress.codename, 'OldDevice');
  assert.equal(merged.progress.xp, 2000);
  assert.equal(merged.progress.totalPoints, 3400);
  assert.deepEqual(merged.progress.completedMissionIds, [
    'm1-termux-recon',
    'm4-script-automation',
  ]);
  assert.deepEqual(merged.progress.installedPackages, ['curl', 'vi']);
  assert.deepEqual(merged.progress.auditedCityDeviceIds, ['local-dev']);
  assert.equal(merged.progress.cliAssistMode, 'novice');
  assert.equal(merged.progress.savedScripts['my.sh'].content, 'echo local');
  assert.deepEqual(merged.academy.completedLessonIds, ['b-03']);
});

test('computeSyncHash ignores clientUpdatedAtMs and hasMeaningfulProgress detects defaults', () => {
  const empty = makeSnapshot();
  assert.equal(hasMeaningfulProgress(empty), false);

  const a = makeSnapshot({ xp: 100 }, {}, 1000);
  const b = makeSnapshot({ xp: 100 }, {}, 99999);
  assert.equal(hasMeaningfulProgress(a), true);
  assert.equal(computeSyncHash(a), computeSyncHash(b));
});
