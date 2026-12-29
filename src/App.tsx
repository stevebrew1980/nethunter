import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Crown, Home, Pause, Shield, ShieldCheck, Terminal, Volume2, VolumeX, ListChecks, BookOpen } from 'lucide-react';
import { AcademyView } from './components/AcademyView';
import { AdminSettingsModal } from './components/AdminSettingsModal';
import { AffiliateSplashScreen } from './components/AffiliateSplashScreen';
import { CityMapPanel } from './components/CityMapPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { IntelPanel } from './components/IntelPanel';
import { MembershipModal } from './components/MembershipModal';
import { MissionBriefPanel } from './components/MissionBriefPanel';
import { MissionsDrawer } from './components/MissionsDrawer';
import { MissionSelectModal } from './components/MissionSelectModal';
import { OfflineGateOverlay, OfflineIndicator, PWAInstallButton } from './components/OfflineIndicator';
import { PackageManagerPanel } from './components/PackageManagerPanel';
import { ScriptsStudio } from './components/ScriptsStudio';
import { NanoEditorModal, PauseModal, VictoryModal, ViEditorModal } from './components/StatusModals';
import { TerminalPane } from './components/TerminalPane';
import { TitleScreen } from './components/TitleScreen';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  buildOfflineEntitlement,
  canRunInCurrentState,
  clearOfflineEntitlement,
  isLifetimeMember,
  loadOfflineEntitlement,
  saveOfflineEntitlement,
} from './engine/offlineAccess';
import { disableAndClearOfflineCache, enableLifetimeOfflineCache } from './services/offlineCacheService';
import {
  type AcademyProgress,
  loadAcademyProgress,
  saveAcademyProgress,
} from './engine/academyTypes';
import {
  type AffiliateStatsMap,
  loadRotationState,
  markAffiliateProductShown,
  type RotationState,
  saveRotationState,
  selectNextAffiliateProduct,
} from './engine/affiliateRotation';
import {
  type AffiliateProduct,
  isMembershipActive,
  isUserAdmin,
  type MembershipRecord,
  type SplashConfig,
} from './engine/affiliateTypes';
import { playSound } from './engine/audio';
import {
  applyCliAssistMode,
  type CliAssistMode,
  DEFAULT_CLI_ASSIST_MODE,
  getCliAssistMeta,
  isCliAssistMode,
} from './engine/cliAssist';
import { ALL_MISSIONS } from './engine/challenges';
import {
  calculateIntelPayout,
  createIntelFromDevice,
  DISGUISES,
  getMissionCashReward,
  getTravelQuote,
  HARDWARE_UPGRADES,
  STARTING_CASH,
  STARTING_DISTRICT_ID,
  TICKET_SHOP,
  TRAVEL_MODE_META,
  VEHICLE_SHOP,
} from './engine/cityEconomy';
import { CITY_DISTRICTS } from './engine/cityWorld';
import {
  ACHIEVEMENTS,
  getLevelFromXp,
  PACKAGES,
  SANDBOX_HOSTS,
  SEED_LEADERBOARD,
} from './engine/data';
import { calculateMissionScore, getLiveAccuracyPct, ScoreBreakdown } from './engine/scoring';
import { createInitialSession, evaluateNewAchievements, executeCommand, mkLine } from './engine/shell';
import {
  CityDevice,
  LeaderboardEntry,
  MissionDef,
  PlayerProgress,
  SessionState,
  TerminalLine,
  TravelMode,
} from './engine/types';
import { getNode, TERMUX_HOME, writeFile } from './engine/vfs';
import { auth, signInWithGoogle, signOutUser, testConnection } from './firebase';
import {
  fetchAffiliateProducts,
  fetchSplashConfig,
  loadCachedAffiliateProducts,
  loadCachedSplashConfig,
  saveCachedAffiliateProducts,
  saveCachedSplashConfig,
} from './services/affiliateService';
import {
  fetchAffiliateStatsMap,
  readLocalStatsMap,
  recordAffiliateClick,
  recordAffiliateImpression,
} from './services/affiliateStatsService';
import {
  fetchUserMembership,
  loadCachedMembership,
  saveCachedMembership,
} from './services/membershipService';
import { fetchStripeBillingStatus } from './services/stripeService';
import {
  fetchGlobalLeaderboard,
  fetchLiveScenarios,
  fetchPrivateProgress,
  publishLeaderboardScore,
  savePrivateProgress,
  subscribePrivateProgress,
} from './services/cloudService';
import {
  computeSyncHash,
  hasMeaningfulProgress,
  mergeRemoteDocIntoSnapshot,
  type RemoteProgressDoc,
  type SyncSnapshot,
  type SyncStatus,
} from './engine/progressSync';

const STORAGE_KEY = 'rootshell_nethunter_progress_v1';
const SYNC_TS_KEY = 'rootshell_nethunter_sync_ts_v1';

function loadLocalSyncTs(): number {
  try {
    const raw = localStorage.getItem(SYNC_TS_KEY);
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? Math.round(num) : 0;
  } catch {
    return 0;
  }
}

function saveLocalSyncTs(ts: number): void {
  try {
    localStorage.setItem(SYNC_TS_KEY, String(Math.round(ts)));
  } catch {
    // Ignore quota errors
  }
}

type GameState = 'title' | 'playing' | 'paused' | 'gameover';
type DeckTab = 'brief' | 'city' | 'missions' | 'scripts' | 'packages' | 'intel';

function loadProgress(): PlayerProgress {
  const defaultPkgs = PACKAGES.filter((p) => p.installedByDefault).map((p) => p.id);
  const fallback: PlayerProgress = {
    codename: 'Operator',
    xp: 0,
    totalPoints: 0,
    completedMissionIds: [],
    auditedCityDeviceIds: [],
    unlockedAchievements: [],
    installedPackages: defaultPkgs,
    savedScripts: {},
    bestMissionTimes: {},
    bestMissionScores: {},
    scriptsExecutedTotal: 0,
    commandsRunTotal: 0,
    rootModeActivations: 0,
    sandboxUsed: false,
    soundEnabled: true,
    hintsUsedTotal: 0,
    cash: STARTING_CASH,
    totalCashEarned: STARTING_CASH,
    currentDistrictId: STARTING_DISTRICT_ID,
    tickets: { bus: 2, train: 1 },
    ownedVehicles: [],
    ownedHardware: [],
    ownedDisguises: ['outfit-street'],
    equippedDisguiseId: 'outfit-street',
    intelInventory: [],
    soldIntelIds: [],
    cliAssistMode: DEFAULT_CLI_ASSIST_MODE,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...fallback,
      ...parsed,
      auditedCityDeviceIds: Array.isArray(parsed.auditedCityDeviceIds) ? parsed.auditedCityDeviceIds : [],
      installedPackages: Array.isArray(parsed.installedPackages) && parsed.installedPackages.length > 0
        ? parsed.installedPackages
        : defaultPkgs,
      bestMissionScores: parsed.bestMissionScores ?? {},
      savedScripts: parsed.savedScripts ?? {},
      cash: typeof parsed.cash === 'number' ? parsed.cash : STARTING_CASH,
      totalCashEarned: typeof parsed.totalCashEarned === 'number' ? parsed.totalCashEarned : STARTING_CASH,
      currentDistrictId: typeof parsed.currentDistrictId === 'string' ? parsed.currentDistrictId : STARTING_DISTRICT_ID,
      tickets: parsed.tickets && typeof parsed.tickets.bus === 'number' && typeof parsed.tickets.train === 'number'
        ? parsed.tickets
        : { bus: 2, train: 1 },
      ownedVehicles: Array.isArray(parsed.ownedVehicles) ? parsed.ownedVehicles : [],
      ownedHardware: Array.isArray(parsed.ownedHardware) ? parsed.ownedHardware : [],
      ownedDisguises: Array.isArray(parsed.ownedDisguises) && parsed.ownedDisguises.length > 0
        ? parsed.ownedDisguises
        : ['outfit-street'],
      equippedDisguiseId: typeof parsed.equippedDisguiseId === 'string' ? parsed.equippedDisguiseId : 'outfit-street',
      intelInventory: Array.isArray(parsed.intelInventory) ? parsed.intelInventory : [],
      soldIntelIds: Array.isArray(parsed.soldIntelIds) ? parsed.soldIntelIds : [],
      cliAssistMode: isCliAssistMode(parsed.cliAssistMode)
        ? parsed.cliAssistMode
        : DEFAULT_CLI_ASSIST_MODE,
    };
  } catch {
    return fallback;
  }
}

function getBootLines(mission: MissionDef, sandboxMode: boolean): TerminalLine[] {
  if (sandboxMode) {
    return [
      mkLine('RootShell: NetHunter (Beta) — Isolated Sandbox Mode', 'header'),
      mkLine('Safe virtual subnet active (10.99.0.1, 10.99.0.10, 10.99.0.20).', 'cyan'),
      mkLine('Run `nh` to enter rootless Kali NetHunter (uid=0) without rooting your phone.', 'phosphor'),
      mkLine('Type `help` for available commands or try the Quick actions below.', 'muted'),
    ];
  }
  return [
    mkLine(`Termux (Android user-space) · Lab ${mission.order}: ${mission.title}`, 'header'),
    mkLine(mission.subtitle, 'cyan'),
    mkLine('Accuracy scores higher than speed — avoid failed commands and extra hints for S-rank.', 'amber'),
    mkLine('Type `help` for commands, `nh` for rootless NetHunter mode, or `hint` if stuck.', 'muted'),
  ];
}

function getQuickCommands(mission: MissionDef, sandboxMode: boolean): string[] {
  if (sandboxMode) {
    return [
      'help',
      'ls -la',
      'pwd',
      'nh',
      'nmap -sV 10.99.0.10',
      'cat /etc/hostname',
      'iwconfig',
      'tcpdump -i wlan0 -n',
    ];
  }
  if (mission.quickCommands && mission.quickCommands.length > 0) {
    return mission.quickCommands;
  }
  switch (mission.id) {
    case 'm1-termux-recon':
      return [
        'pwd',
        'pkg update',
        'ls ~/recon_notes',
        'cat ~/recon_notes/old_targets.txt',
        'pkg install nmap',
        'whoami',
        'nmap -sV 10.10.14.2',
        'ping -c 1 10.10.14.2',
        'curl http://10.10.14.2/status',
        'cat /etc/hostname',
      ];
    case 'm2-hidden-dotfiles':
      return [
        'cd ~/lab_backup',
        'ls',
        'ls -la',
        'cat notes.log',
        'cat config.bak',
        'cat .env.staging',
        'pwd',
        'cat archive/old.env',
        'echo UlN7RE9URklMRV9MT09UXzAyfQ== | base64 -d',
        'whoami',
      ];
    case 'm3-nethunter-rootless':
      return [
        'uname -a',
        'nh',
        'id',
        'ls -la',
        'pkg install gobuster',
        'ping -c 1 10.10.22.8',
        'gobuster dir -u http://10.10.22.8',
        'curl http://10.10.22.8/robots.txt',
        'curl http://10.10.22.8/vault-9',
        'cat /etc/os-release',
      ];
    case 'm4-script-automation':
      return ['ls ~/scripts', 'chmod +x ~/scripts/sweep.sh', 'cat ~/scripts/hello.sh', './scripts/sweep.sh', 'curl http://10.10.30.12/banner', 'pwd'];
    case 'm5-sqli-audit':
      return ['curl -i http://10.10.44.15/login', 'pkg install sqlmap john', 'sqlmap -u http://10.10.44.15/login --dump', 'cat /etc/hostname', 'ping -c 1 10.10.44.15'];
    case 'm6-packet-sniff':
      return ['nh', 'id', 'pkg install tcpdump', 'ls -la', 'tcpdump -i wlan0 -n', 'uname -a'];
    case 'm7-wpa2-handshake':
      return ['nh', 'pkg install aircrack-ng', 'iwconfig', 'airodump-ng wlan0mon', 'ls ~/scripts', 'pwd'];
    case 'm8-privesc-root':
      return ['whoami', 'find / -perm -4000', 'cat /etc/crontab', 'nh', 'cat /root/proof.txt', 'cat /etc/os-release'];
    default:
      return ['ls -la', 'pwd', 'help', 'objectives', 'nh', 'whoami'];
  }
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [missions, setMissions] = useState<MissionDef[]>(ALL_MISSIONS);
  const [activeMissionId, setActiveMissionId] = useState<string>(ALL_MISSIONS[0].id);
  const [gameState, setGameState] = useState<GameState>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'playing' : 'title';
  });
  const [deckTab, setDeckTab] = useState<DeckTab>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('city3d') === '1' ? 'city' : 'brief';
  });
  const [mobileView, setMobileView] = useState<'terminal' | 'deck'>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('city3d') === '1' ? 'deck' : 'terminal';
  });

  const activeMission = useMemo(
    () => missions.find((m) => m.id === activeMissionId) ?? missions[0],
    [missions, activeMissionId]
  );

  const [session, setSession] = useState<SessionState>(() =>
    createInitialSession(ALL_MISSIONS[0], {
      installedPackages: progress.installedPackages,
      savedScripts: progress.savedScripts,
    })
  );
  const [lines, setLines] = useState<TerminalLine[]>(() => getBootLines(ALL_MISSIONS[0], false));
  const [elapsedSec, setElapsedSec] = useState(0);
  const [victoryScore, setVictoryScore] = useState<{ score: ScoreBreakdown; isNewBest: boolean } | null>(null);
  const [editorState, setEditorState] = useState<{
    path: string;
    content: string;
    kind: 'nano' | 'vi';
  } | null>(null);
  const [missionSelectOpen, setMissionSelectOpen] = useState(false);
  const [academyOpen, setAcademyOpen] = useState(false);
  const [academyProgress, setAcademyProgress] = useState<AcademyProgress>(() => loadAcademyProgress());
  const [toast, setToast] = useState<string | null>(null);

  // Firebase Auth & Cloud Leaderboard state
  const [user, setUser] = useState<User | null>(null);
  const [authTick, setAuthTick] = useState(0);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(SEED_LEADERBOARD);
  const [leaderboardSource, setLeaderboardSource] = useState<'cloud' | 'preview'>('preview');
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAtMs, setLastSyncedAtMs] = useState<number | null>(null);
  const [syncingUpdates, setSyncingUpdates] = useState(false);
  const [updateStatusMsg, setUpdateStatusMsg] = useState<string | null>(null);

  // Admin Settings, Rotating 5s Affiliate Splash Screen & Membership state
  const [adminOpen, setAdminOpen] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('admin') === '1';
  });
  const [billingReturn, setBillingReturn] = useState<'success' | 'cancelled' | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const val = params.get('billing');
    return val === 'success' || val === 'cancelled' ? val : null;
  });
  const [membershipOpen, setMembershipOpen] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('membership') === '1' || params.get('billing') === 'success' || params.get('billing') === 'cancelled';
  });
  const [membership, setMembership] = useState<MembershipRecord | null>(() =>
    loadCachedMembership()
  );
  const [splashConfig, setSplashConfig] = useState<SplashConfig>(() => loadCachedSplashConfig());
  const [affiliateProducts, setAffiliateProducts] = useState<AffiliateProduct[]>(() =>
    loadCachedAffiliateProducts()
  );
  const [rotationState, setRotationState] = useState<RotationState>(() => loadRotationState());
  const [affiliateStatsMap, setAffiliateStatsMap] = useState<AffiliateStatsMap>(() =>
    readLocalStatsMap()
  );
  const [postLevelSplashProduct, setPostLevelSplashProduct] = useState<AffiliateProduct | null>(
    null
  );
  const [previewSplashProduct, setPreviewSplashProduct] = useState<AffiliateProduct | null>(null);
  const [forceSplashPreview, setForceSplashPreview] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('splash') === '1';
  });
  const [previewSplashConfig, setPreviewSplashConfig] = useState<SplashConfig | null>(null);

  const isOnline = useOnlineStatus();
  const isAdmin = isUserAdmin(user);
  const isAdFree = isMembershipActive(membership);
  const isLifetime = isLifetimeMember(membership);
  const [cachedOfflineEntitlement, setCachedOfflineEntitlement] = useState(() =>
    loadOfflineEntitlement()
  );
  const offlineAllowed = canRunInCurrentState({
    isOnline,
    membership,
    cachedEntitlement: cachedOfflineEntitlement,
  });

  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  // Mirror game state to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state = gameState;
  }, [gameState]);

  // Persist academy course progress to localStorage
  useEffect(() => {
    saveAcademyProgress(academyProgress);
  }, [academyProgress]);

  // Persist progress to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors
    }
  }, [progress]);

  // Cross-device progress sync refs (prevent echo loops and race conditions)
  const progressRef = useRef<PlayerProgress>(progress);
  const academyProgressRef = useRef<AcademyProgress>(academyProgress);
  progressRef.current = progress;
  academyProgressRef.current = academyProgress;

  const localSyncTsRef = useRef<number>(loadLocalSyncTs());
  const initialPullDoneRef = useRef(false);
  const lastSyncedHashRef = useRef<string | null>(null);
  const pushTimerRef = useRef<number | null>(null);
  const activeSyncUidRef = useRef<string | null>(null);

  const applyMergedSnapshot = useCallback((merged: SyncSnapshot) => {
    const hash = computeSyncHash(merged);
    progressRef.current = merged.progress;
    academyProgressRef.current = merged.academy;
    localSyncTsRef.current = merged.clientUpdatedAtMs;
    saveLocalSyncTs(merged.clientUpdatedAtMs);
    setProgress(merged.progress);
    setAcademyProgress(merged.academy);
    setSession((prev) => {
      const nextPkgs = new Set(prev.installedPackages);
      let pkgChanged = false;
      for (const pkg of merged.progress.installedPackages) {
        if (!nextPkgs.has(pkg)) {
          nextPkgs.add(pkg);
          pkgChanged = true;
        }
      }
      const scriptEntries = Object.entries(merged.progress.savedScripts ?? {});
      if (!pkgChanged && scriptEntries.length === 0) return prev;
      const nextFs = { ...prev.fs };
      for (const [name, script] of scriptEntries) {
        writeFile(nextFs, `${TERMUX_HOME}/scripts/${name}`, script.content, {
          executable: script.executable,
        });
      }
      return {
        ...prev,
        installedPackages: nextPkgs,
        fs: nextFs,
      };
    });
    return hash;
  }, []);

  const classifySyncError = useCallback((err: unknown): SyncStatus => {
    const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
    if (
      (typeof navigator !== 'undefined' && navigator.onLine === false) ||
      msg.includes('unavailable') ||
      msg.includes('offline') ||
      msg.includes('network')
    ) {
      return 'offline';
    }
    return 'error';
  }, []);

  const pushSnapshotNow = useCallback(
    async (snapshot: SyncSnapshot, options?: { forceLeaderboard?: boolean }): Promise<boolean> => {
      const current = auth.currentUser;
      if (!current) {
        setSyncStatus('idle');
        return false;
      }
      if (!current.emailVerified) {
        setSyncStatus('unverified');
        return false;
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setSyncStatus('offline');
        return false;
      }
      setSyncStatus('syncing');
      try {
        await savePrivateProgress(
          snapshot.progress,
          snapshot.academy,
          snapshot.clientUpdatedAtMs
        );
        if (options?.forceLeaderboard || snapshot.progress.totalPoints > 0) {
          await publishLeaderboardScore(snapshot.progress).catch(() => {});
        }
        lastSyncedHashRef.current = computeSyncHash(snapshot);
        setLastSyncedAtMs(Date.now());
        setSyncStatus('synced');
        return true;
      } catch (err) {
        setSyncStatus(classifySyncError(err));
        return false;
      }
    },
    [classifySyncError]
  );

  const handleRemoteDocUpdate = useCallback(
    (remoteDoc: RemoteProgressDoc) => {
      const localSnap: SyncSnapshot = {
        progress: progressRef.current,
        academy: academyProgressRef.current,
        clientUpdatedAtMs: localSyncTsRef.current,
      };
      const localHash = computeSyncHash(localSnap);
      const merged = mergeRemoteDocIntoSnapshot(localSnap, remoteDoc);
      const mergedHash = computeSyncHash(merged);

      if (mergedHash !== localHash) {
        applyMergedSnapshot(merged);
      }

      const remoteHasExtended =
        typeof remoteDoc.extendedJson === 'string' && remoteDoc.extendedJson.length > 0;
      const remoteOnly = mergeRemoteDocIntoSnapshot(
        {
          progress: {
            ...localSnap.progress,
            codename: 'Operator',
            xp: 0,
            totalPoints: 0,
            completedMissionIds: [],
            auditedCityDeviceIds: [],
            unlockedAchievements: [],
            installedPackages: [],
            savedScripts: {},
            bestMissionTimes: {},
            bestMissionScores: {},
            scriptsExecutedTotal: 0,
            commandsRunTotal: 0,
            rootModeActivations: 0,
            sandboxUsed: false,
            hintsUsedTotal: 0,
            ownedVehicles: [],
            ownedHardware: [],
            ownedDisguises: ['outfit-street'],
            intelInventory: [],
            soldIntelIds: [],
          },
          academy: {
            completedLessonIds: [],
            bookmarkedLessonIds: [],
            bookmarkedToolIds: [],
            quizScores: {},
          },
          clientUpdatedAtMs: 0,
        },
        remoteDoc
      );
      const remoteHash = computeSyncHash(remoteOnly);

      if (remoteHasExtended && mergedHash === remoteHash) {
        lastSyncedHashRef.current = mergedHash;
        setLastSyncedAtMs(Date.now());
        setSyncStatus('synced');
        return false;
      }
      return true;
    },
    [applyMergedSnapshot]
  );

  const pullMergeAndSync = useCallback(
    async (isManual = false): Promise<boolean> => {
      const current = auth.currentUser;
      if (!current) {
        setSyncStatus('idle');
        return false;
      }
      if (!current.emailVerified) {
        setSyncStatus('unverified');
        if (isManual) {
          setSyncNotice('Verify your email address to enable cross-device cloud sync.');
        }
        return false;
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setSyncStatus('offline');
        if (isManual) {
          setSyncNotice('You are offline. Changes are saved locally and will sync when back online.');
        }
        return false;
      }

      setSyncStatus('syncing');
      try {
        const remoteDoc = await fetchPrivateProgress();
        if (remoteDoc) {
          const needsPush = handleRemoteDocUpdate(remoteDoc);
          const mergedSnap: SyncSnapshot = {
            progress: progressRef.current,
            academy: academyProgressRef.current,
            clientUpdatedAtMs: localSyncTsRef.current || Date.now(),
          };
          initialPullDoneRef.current = true;
          if (needsPush || isManual) {
            return await pushSnapshotNow(mergedSnap, { forceLeaderboard: isManual });
          }
          return true;
        } else {
          const localSnap: SyncSnapshot = {
            progress: progressRef.current,
            academy: academyProgressRef.current,
            clientUpdatedAtMs: localSyncTsRef.current || Date.now(),
          };
          initialPullDoneRef.current = true;
          if (hasMeaningfulProgress(localSnap) || isManual) {
            return await pushSnapshotNow(localSnap, { forceLeaderboard: isManual });
          }
          lastSyncedHashRef.current = computeSyncHash(localSnap);
          setLastSyncedAtMs(Date.now());
          setSyncStatus('synced');
          return true;
        }
      } catch (err) {
        initialPullDoneRef.current = true;
        setSyncStatus(classifySyncError(err));
        return false;
      }
    },
    [classifySyncError, handleRemoteDocUpdate, pushSnapshotNow]
  );

  // Clean Stripe return params from the URL bar once captured
  useEffect(() => {
    if (!billingReturn) return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('billing');
      url.searchParams.delete('session_id');
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    } catch {
      // Ignore history API errors
    }
  }, [billingReturn]);

  // Startup Firebase connection check + auth & membership listener
  useEffect(() => {
    testConnection().catch(() => {});
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        fetchUserMembership(nextUser.uid)
          .then((rec) => setMembership(rec))
          .catch(() => {});
        fetchStripeBillingStatus()
          .then((res) => {
            if (res.membership) {
              setMembership(res.membership);
              saveCachedMembership(res.membership);
            }
          })
          .catch(() => {});
      } else {
        setMembership(null);
        // Only clear cached online membership / offline entitlement when actually online
        // so verified Lifetime Access members keep offline access without a connection.
        if (typeof navigator === 'undefined' || navigator.onLine) {
          saveCachedMembership(null);
        }
      }
    });
    return unsub;
  }, []);

  // Sync verified Lifetime Access entitlement & offline service worker
  useEffect(() => {
    if (isLifetime && membership) {
      const ent = buildOfflineEntitlement(membership);
      if (ent) {
        saveOfflineEntitlement(ent);
        setCachedOfflineEntitlement(ent);
      }
      if (isOnline) {
        enableLifetimeOfflineCache().catch(() => {});
      }
    } else if (isOnline && membership && !isLifetime) {
      // User verified online with a non-Lifetime plan: revoke offline entitlement & cache
      clearOfflineEntitlement();
      setCachedOfflineEntitlement(null);
      disableAndClearOfflineCache().catch(() => {});
    }
  }, [isLifetime, membership, isOnline]);

  // Cross-device sync lifecycle: pull+merge on sign-in, live subscribe, and reset on sign-out
  useEffect(() => {
    if (!user) {
      activeSyncUidRef.current = null;
      initialPullDoneRef.current = false;
      lastSyncedHashRef.current = null;
      if (pushTimerRef.current) {
        window.clearTimeout(pushTimerRef.current);
        pushTimerRef.current = null;
      }
      setSyncStatus('idle');
      setLastSyncedAtMs(null);
      return;
    }

    if (!user.emailVerified) {
      initialPullDoneRef.current = false;
      setSyncStatus('unverified');
      return;
    }

    const uid = user.uid;
    activeSyncUidRef.current = uid;
    initialPullDoneRef.current = false;
    pullMergeAndSync(false).catch(() => {});

    const unsubProgress = subscribePrivateProgress(
      uid,
      (remoteDoc) => {
        if (activeSyncUidRef.current !== uid) return;
        handleRemoteDocUpdate(remoteDoc);
      },
      (err) => {
        if (activeSyncUidRef.current !== uid) return;
        setSyncStatus(classifySyncError(err));
      }
    );

    const onOnline = () => {
      if (activeSyncUidRef.current === uid) {
        pullMergeAndSync(false).catch(() => {});
      }
    };
    window.addEventListener('online', onOnline);

    return () => {
      window.removeEventListener('online', onOnline);
      unsubProgress();
    };
  }, [user, user?.uid, user?.emailVerified, authTick, pullMergeAndSync, handleRemoteDocUpdate, classifySyncError]);

  // Debounced auto-push when local progress or academy state changes while signed in
  useEffect(() => {
    if (!user || !user.emailVerified || !initialPullDoneRef.current) return;
    const snap: SyncSnapshot = {
      progress,
      academy: academyProgress,
      clientUpdatedAtMs: localSyncTsRef.current,
    };
    const nextHash = computeSyncHash(snap);
    if (nextHash === lastSyncedHashRef.current) return;

    const updatedTs = Date.now();
    localSyncTsRef.current = updatedTs;
    saveLocalSyncTs(updatedTs);
    snap.clientUpdatedAtMs = updatedTs;

    if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    pushTimerRef.current = window.setTimeout(() => {
      pushSnapshotNow(snap).catch(() => {});
    }, 1500);

    return () => {
      if (pushTimerRef.current) {
        window.clearTimeout(pushTimerRef.current);
        pushTimerRef.current = null;
      }
    };
  }, [progress, academyProgress, user, user?.emailVerified, pushSnapshotNow]);

  // Load leaderboard when entering Intel tab or on mount
  const refreshLeaderboard = useCallback(async () => {
    setLoadingLeaderboard(true);
    try {
      const res = await fetchGlobalLeaderboard();
      setLeaderboard(res.entries);
      setLeaderboardSource(res.source);
    } finally {
      setLoadingLeaderboard(false);
    }
  }, []);

  useEffect(() => {
    refreshLeaderboard();
  }, [refreshLeaderboard]);

  // Fetch customizable splash screen settings and affiliate products from Firestore
  const refreshAffiliateData = useCallback(async () => {
    const [cfgRes, prodRes, statsMap] = await Promise.all([
      fetchSplashConfig(),
      fetchAffiliateProducts(isUserAdmin(auth.currentUser)),
      fetchAffiliateStatsMap(),
    ]);
    setSplashConfig(cfgRes.config);
    setAffiliateProducts(prodRes.products);
    setAffiliateStatsMap(statsMap);
  }, []);

  useEffect(() => {
    refreshAffiliateData();
  }, [refreshAffiliateData, user?.uid, user?.emailVerified]);

  // Timer tick during active mission
  useEffect(() => {
    if (gameState !== 'playing' || session.sandboxMode) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [gameState, session.sandboxMode]);

  // Global keyboard shortcuts (Enter on title, Esc to pause, M mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (editorState) {
        if (e.key === 'Escape' && editorState.kind !== 'vi') setEditorState(null);
        return;
      }
      if (membershipOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setMembershipOpen(false);
        }
        return;
      }
      if (previewSplashConfig || forceSplashPreview || postLevelSplashProduct) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setPreviewSplashConfig(null);
          setForceSplashPreview(false);
          setPostLevelSplashProduct(null);
        }
        return;
      }
      if (adminOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setAdminOpen(false);
        }
        return;
      }
      if (missionSelectOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setMissionSelectOpen(false);
        }
        return;
      }
      if (gameState === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setGameState('playing');
        }
        return;
      }
      if (e.key === 'Escape') {
        if (gameState === 'playing') {
          e.preventDefault();
          setGameState('paused');
        } else if (gameState === 'paused') {
          e.preventDefault();
          setGameState('playing');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, editorState, missionSelectOpen, adminOpen, previewSplashConfig, forceSplashPreview]);

  const applyAchievements = useCallback(
    (base: PlayerProgress): PlayerProgress => {
      const newly = evaluateNewAchievements(base);
      if (newly.length === 0) return base;
      const bonusXp = newly.reduce((sum, id) => {
        const meta = ACHIEVEMENTS.find((a) => a.id === id);
        return sum + (meta?.xpBonus ?? 0);
      }, 0);
      const firstTitle = ACHIEVEMENTS.find((a) => a.id === newly[0])?.title ?? 'Badge';
      showToast(`Achievement unlocked: ${firstTitle} (+${bonusXp} XP)`);
      return {
        ...base,
        xp: base.xp + bonusXp,
        unlockedAchievements: [...base.unlockedAchievements, ...newly],
      };
    },
    [showToast]
  );

  const launchMission = useCallback(
    (missionId: string, sandbox = false) => {
      const m = missions.find((item) => item.id === missionId) ?? missions[0];
      setActiveMissionId(m.id);
      const fresh = createInitialSession(m, {
        installedPackages: progress.installedPackages,
        savedScripts: progress.savedScripts,
        sandboxMode: sandbox,
      });
      setSession(fresh);
      setLines(getBootLines(m, sandbox));
      setElapsedSec(0);
      setVictoryScore(null);
      setDeckTab('brief');
      setMobileView('terminal');
      setGameState('playing');
      if (sandbox) {
        setProgress((prev) => applyAchievements({ ...prev, sandboxUsed: true }));
      }
    },
    [missions, progress.installedPackages, progress.savedScripts, applyAchievements]
  );

  const handleTravel = useCallback(
    (districtId: string, mode: TravelMode) => {
      const dest = CITY_DISTRICTS.find((d) => d.id === districtId);
      if (!dest) return;
      const quote = getTravelQuote(progress.currentDistrictId, districtId, mode, progress);
      if (quote.hops === 0) {
        showToast(`Already in ${dest.shortName}.`);
        return;
      }
      if (!quote.canAfford) {
        setLines((prev) => [...prev, mkLine(`[-] Travel denied: ${quote.reason ?? 'Not enough funds.'}`, 'crimson')]);
        playSound('error', progress.soundEnabled);
        showToast(quote.reason ?? 'Cannot afford trip');
        return;
      }

      setProgress((prev) => ({
        ...prev,
        currentDistrictId: districtId,
        cash: Math.max(0, prev.cash - quote.cashCost),
        tickets: quote.usesTicket && quote.hasTicket
          ? {
              ...prev.tickets,
              [quote.usesTicket]: Math.max(0, prev.tickets[quote.usesTicket] - 1),
            }
          : prev.tickets,
      }));
      const costText = quote.usesTicket && quote.hasTicket
        ? `1 ${quote.usesTicket} ticket`
        : quote.cashCost === 0
        ? 'FREE'
        : `$${quote.cashCost}`;
      setLines((prev) => [
        ...prev,
        mkLine(`[+] Arrived at ${dest.name} via ${TRAVEL_MODE_META[mode].label} (${costText}, ~${quote.etaSec}s).`, 'phosphor'),
      ]);
      playSound('ok', progress.soundEnabled);
      showToast(`Arrived: ${dest.shortName} (${costText})`);
    },
    [progress, showToast]
  );

  const handleBuyItem = useCallback(
    (itemId: string) => {
      const veh = VEHICLE_SHOP.find((v) => v.id === itemId);
      if (veh) {
        if (progress.ownedVehicles.includes(veh.id)) return showToast(`${veh.name} already owned`);
        if (progress.cash < veh.price) {
          playSound('error', progress.soundEnabled);
          return showToast(`Need $${veh.price} for ${veh.name}`);
        }
        setProgress((prev) => ({
          ...prev,
          cash: prev.cash - veh.price,
          ownedVehicles: [...prev.ownedVehicles, veh.id],
        }));
        setLines((prev) => [...prev, mkLine(`[+] Purchased ${veh.name} for $${veh.price}. Zero-fare travel unlocked!`, 'success')]);
        playSound('objective', progress.soundEnabled);
        showToast(`Purchased ${veh.name}`);
        return;
      }

      const tkt = TICKET_SHOP.find((t) => t.id === itemId);
      if (tkt) {
        if (progress.cash < tkt.price) {
          playSound('error', progress.soundEnabled);
          return showToast(`Need $${tkt.price} for ${tkt.label}`);
        }
        setProgress((prev) => ({
          ...prev,
          cash: prev.cash - tkt.price,
          tickets: {
            ...prev.tickets,
            [tkt.mode]: prev.tickets[tkt.mode] + tkt.qty,
          },
        }));
        setLines((prev) => [...prev, mkLine(`[+] Bought ${tkt.label} ($${tkt.price}).`, 'phosphor')]);
        playSound('ok', progress.soundEnabled);
        showToast(`Added ${tkt.qty} ${tkt.mode} ticket(s)`);
        return;
      }

      const hw = HARDWARE_UPGRADES.find((h) => h.id === itemId);
      if (hw) {
        if (progress.ownedHardware.includes(hw.id)) return showToast(`${hw.name} already installed`);
        if (progress.cash < hw.price) {
          playSound('error', progress.soundEnabled);
          return showToast(`Need $${hw.price} for ${hw.name}`);
        }
        setProgress((prev) => ({
          ...prev,
          cash: prev.cash - hw.price,
          ownedHardware: [...prev.ownedHardware, hw.id],
        }));
        setLines((prev) => [...prev, mkLine(`[+] Installed hardware: ${hw.name} (${hw.description})`, 'success')]);
        playSound('objective', progress.soundEnabled);
        showToast(`Installed ${hw.name}`);
        return;
      }

      const outfit = DISGUISES.find((o) => o.id === itemId);
      if (outfit) {
        if (progress.ownedDisguises.includes(outfit.id)) {
          setProgress((prev) => ({ ...prev, equippedDisguiseId: outfit.id }));
          return showToast(`Equipped ${outfit.name}`);
        }
        if (progress.cash < outfit.price) {
          playSound('error', progress.soundEnabled);
          return showToast(`Need $${outfit.price} for ${outfit.name}`);
        }
        setProgress((prev) => ({
          ...prev,
          cash: prev.cash - outfit.price,
          ownedDisguises: [...prev.ownedDisguises, outfit.id],
          equippedDisguiseId: outfit.id,
        }));
        setLines((prev) => [...prev, mkLine(`[+] Bought & equipped disguise: ${outfit.name} (${outfit.perkLabel})`, 'success')]);
        playSound('objective', progress.soundEnabled);
        showToast(`Wearing ${outfit.name}`);
        return;
      }

      playSound('error', progress.soundEnabled);
      setLines((prev) => [...prev, mkLine(`[-] Unknown shop item '${itemId}'. Run \`shop\` to list IDs.`, 'crimson')]);
    },
    [progress, showToast]
  );

  const handleEquipDisguise = useCallback(
    (disguiseId: string) => {
      const outfit = DISGUISES.find((o) => o.id === disguiseId);
      if (!outfit) {
        setLines((prev) => [...prev, mkLine(`[-] Unknown disguise '${disguiseId}'.`, 'crimson')]);
        return;
      }
      if (!progress.ownedDisguises.includes(outfit.id)) {
        playSound('error', progress.soundEnabled);
        setLines((prev) => [...prev, mkLine(`[-] You don't own ${outfit.name} yet ($${outfit.price}). Run \`buy ${outfit.id}\`.`, 'amber')]);
        return;
      }
      setProgress((prev) => ({ ...prev, equippedDisguiseId: outfit.id }));
      setLines((prev) => [...prev, mkLine(`[+] Equipped disguise: ${outfit.name} (${outfit.perkLabel})`, 'cyan')]);
      playSound('ok', progress.soundEnabled);
      showToast(`Wearing ${outfit.name}`);
    },
    [progress.ownedDisguises, progress.soundEnabled, showToast]
  );

  const handleSellIntel = useCallback(
    (target: string) => {
      const toSell =
        target === 'all'
          ? progress.intelInventory
          : progress.intelInventory.filter((i) => i.id === target || i.deviceId === target);

      if (toSell.length === 0) {
        setLines((prev) => [...prev, mkLine('[-] No matching intel dossiers to sell.', 'amber')]);
        playSound('error', progress.soundEnabled);
        return;
      }

      const soldIds = new Set(toSell.map((i) => i.id));
      const totalPayout = toSell.reduce(
        (sum, item) =>
          sum + calculateIntelPayout(item, progress.ownedHardware, progress.equippedDisguiseId).total,
        0
      );

      setProgress((prev) => ({
        ...prev,
        cash: prev.cash + totalPayout,
        totalCashEarned: prev.totalCashEarned + totalPayout,
        intelInventory: prev.intelInventory.filter((i) => !soldIds.has(i.id)),
        soldIntelIds: [...prev.soldIntelIds, ...toSell.map((i) => i.id)],
      }));

      setLines((prev) => [
        ...prev,
        mkLine(`[+] Street Broker paid $${totalPayout} cash for ${toSell.length} intel dossier(s)!`, 'success'),
      ]);
      playSound('victory', progress.soundEnabled);
      showToast(`Sold ${toSell.length} intel for +$${totalPayout}`);
    },
    [progress.intelInventory, progress.ownedHardware, progress.equippedDisguiseId, progress.soundEnabled, showToast]
  );

  const handleExecute = useCallback(
    (cmd: string) => {
      const res = executeCommand(cmd, session, activeMission);
      setSession(res.nextState);
      if (res.clear) {
        setLines([]);
      } else {
        setLines((prev) => [...prev, ...res.lines]);
      }

      if (res.sound) {
        playSound(res.sound, progress.soundEnabled);
      }
      if (res.openEditorPath) {
        const node = getNode(res.nextState.fs, res.openEditorPath);
        setEditorState({
          path: res.openEditorPath,
          content: node?.content ?? '',
          kind: res.openEditorKind ?? 'nano',
        });
      }
      if (res.switchToSandbox) {
        launchMission(activeMission.id, true);
        return;
      }
      if (res.switchToCity) {
        setDeckTab('city');
      }
      if (res.cityAction) {
        if (res.cityAction.type === 'travel') {
          handleTravel(res.cityAction.districtId, res.cityAction.mode);
        } else if (res.cityAction.type === 'buy') {
          handleBuyItem(res.cityAction.itemId);
        } else if (res.cityAction.type === 'wear') {
          handleEquipDisguise(res.cityAction.disguiseId);
        } else if (res.cityAction.type === 'sell_intel') {
          handleSellIntel(res.cityAction.target);
        }
      }

      // Compute mission clear + accuracy-first points
      let scoreSnap: ScoreBreakdown | null = null;
      let isNewBest = false;

      if (res.missionCleared) {
        scoreSnap = calculateMissionScore(activeMission, {
          errorCount: res.nextState.errorCount,
          wrongFlagAttempts: res.nextState.wrongFlagAttempts,
          hintsUsed: res.nextState.hintsRevealed,
          elapsedSec: Math.max(1, elapsedSec),
        });
        const prevBest = progress.bestMissionScores[activeMission.id];
        isNewBest = !prevBest || scoreSnap.totalPoints > prevBest.points;
        setVictoryScore({ score: scoreSnap, isNewBest });
        // Show 1 randomly selected, click-through-weighted affiliate product for 5s after every completed level
        if (!isAdFree && splashConfig.enabled) {
          const nextProduct = selectNextAffiliateProduct(
            affiliateProducts,
            rotationState,
            affiliateStatsMap
          );
          if (nextProduct) {
            const nextRot = markAffiliateProductShown(rotationState, nextProduct.id);
            setRotationState(nextRot);
            saveRotationState(nextRot);
            setAffiliateStatsMap((prev) => {
              const cur = prev[nextProduct.id] ?? { impressions: 0, clicks: 0 };
              return {
                ...prev,
                [nextProduct.id]: { ...cur, impressions: cur.impressions + 1 },
              };
            });
            recordAffiliateImpression(nextProduct).catch(() => {});
            setPostLevelSplashProduct(nextProduct);
          } else {
            setPostLevelSplashProduct(null);
          }
        } else {
          setPostLevelSplashProduct(null);
        }
        setGameState('gameover');
      }

      setProgress((prev) => {
        const nextCompleted =
          res.missionCleared && !prev.completedMissionIds.includes(activeMission.id)
            ? [...prev.completedMissionIds, activeMission.id]
            : prev.completedMissionIds;
        const nextScores = { ...prev.bestMissionScores };
        const nextTimes = { ...prev.bestMissionTimes };
        let nextTotalPoints = prev.totalPoints;
        let nextXp = prev.xp;
        let nextAuditedCity = prev.auditedCityDeviceIds;
        let nextIntel = prev.intelInventory;
        let nextCash = prev.cash;
        let nextCashEarned = prev.totalCashEarned;

        if (res.auditedCityDevice && !prev.auditedCityDeviceIds.includes(res.auditedCityDevice.id)) {
          nextAuditedCity = [...prev.auditedCityDeviceIds, res.auditedCityDevice.id];
          nextTotalPoints += res.auditedCityDevice.points;
          nextXp += Math.round(res.auditedCityDevice.points / 4);
          const intelItem = createIntelFromDevice(res.auditedCityDevice);
          if (!prev.intelInventory.some((i) => i.id === intelItem.id) && !prev.soldIntelIds.includes(intelItem.id)) {
            nextIntel = [intelItem, ...prev.intelInventory];
          }
          showToast(`Intel captured: ${res.auditedCityDevice.name} (+${res.auditedCityDevice.points} pts · sell at Broker)`);
        }

        if (res.missionCleared && scoreSnap) {
          const prevBest = prev.bestMissionScores[activeMission.id];
          if (!prevBest || scoreSnap.totalPoints > prevBest.points) {
            nextTotalPoints = nextTotalPoints - (prevBest?.points ?? 0) + scoreSnap.totalPoints;
            nextScores[activeMission.id] = {
              points: scoreSnap.totalPoints,
              accuracyPct: scoreSnap.accuracyPct,
              elapsedSec: scoreSnap.elapsedSec,
              grade: scoreSnap.grade,
            };
          }
          if (!prev.completedMissionIds.includes(activeMission.id)) {
            nextXp += activeMission.xpReward;
            const cashReward = getMissionCashReward(activeMission.difficulty);
            nextCash += cashReward;
            nextCashEarned += cashReward;
          }
          if (!nextTimes[activeMission.id] || scoreSnap.elapsedSec < nextTimes[activeMission.id]) {
            nextTimes[activeMission.id] = scoreSnap.elapsedSec;
          }
        }

        const updated: PlayerProgress = {
          ...prev,
          xp: nextXp,
          totalPoints: nextTotalPoints,
          cash: nextCash,
          totalCashEarned: nextCashEarned,
          completedMissionIds: nextCompleted,
          auditedCityDeviceIds: nextAuditedCity,
          intelInventory: nextIntel,
          installedPackages: [...res.nextState.installedPackages],
          bestMissionScores: nextScores,
          bestMissionTimes: nextTimes,
          commandsRunTotal: prev.commandsRunTotal + 1,
          scriptsExecutedTotal:
            prev.scriptsExecutedTotal +
            (res.nextState.executedScriptsCount > session.executedScriptsCount ? 1 : 0),
          rootModeActivations:
            prev.rootModeActivations + (res.modeSwitched === 'nethunter' ? 1 : 0),
        };
        const withBadges = applyAchievements(updated);

        if (res.missionCleared && auth.currentUser?.emailVerified) {
          const ts = Date.now();
          localSyncTsRef.current = ts;
          saveLocalSyncTs(ts);
          publishLeaderboardScore(withBadges).then(refreshLeaderboard).catch(() => {});
          savePrivateProgress(withBadges, academyProgressRef.current, ts)
            .then(() => {
              lastSyncedHashRef.current = computeSyncHash({
                progress: withBadges,
                academy: academyProgressRef.current,
                clientUpdatedAtMs: ts,
              });
              setLastSyncedAtMs(Date.now());
              setSyncStatus('synced');
            })
            .catch(() => {});
        }
        return withBadges;
      });
    },
    [session, activeMission, elapsedSec, progress.soundEnabled, progress.bestMissionScores, launchMission, applyAchievements, refreshLeaderboard, handleTravel, handleBuyItem, handleEquipDisguise, handleSellIntel, showToast, affiliateProducts, rotationState, affiliateStatsMap, isAdFree, splashConfig.enabled]
  );

  const handleToggleMode = () => {
    handleExecute(session.mode === 'nethunter' ? 'exit' : 'nh');
  };

  const handleRevealHint = () => {
    handleExecute('hint');
  };

  const handleSaveScript = (filename: string, content: string, executable: boolean) => {
    const absPath = `${TERMUX_HOME}/scripts/${filename}`;
    setSession((prev) => {
      const nextFs = { ...prev.fs };
      writeFile(nextFs, absPath, content, { executable });
      return { ...prev, fs: nextFs };
    });
    setProgress((prev) => ({
      ...prev,
      savedScripts: { ...prev.savedScripts, [filename]: { content, executable } },
    }));
  };

  const handleDeleteScript = (filename: string) => {
    setProgress((prev) => {
      const copy = { ...prev.savedScripts };
      delete copy[filename];
      return { ...prev, savedScripts: copy };
    });
  };

  const handleRunScript = (filename: string) => {
    setMobileView('terminal');
    const cmd = filename.endsWith('.py') ? `python3 ~/scripts/${filename}` : `bash ~/scripts/${filename}`;
    handleExecute(cmd);
  };

  const handleSaveNano = (path: string, content: string, closeAfter = true) => {
    setSession((prev) => {
      const nextFs = { ...prev.fs };
      writeFile(nextFs, path, content, { executable: true });
      return { ...prev, fs: nextFs };
    });
    if (path.startsWith(`${TERMUX_HOME}/scripts/`)) {
      const name = path.slice(`${TERMUX_HOME}/scripts/`.length);
      setProgress((prev) => ({
        ...prev,
        savedScripts: { ...prev.savedScripts, [name]: { content, executable: true } },
      }));
    }
    setLines((prev) => [...prev, mkLine(`Saved ${path}`, 'phosphor')]);
    if (closeAfter) {
      setEditorState(null);
    }
  };

  const handleCheckUpdates = async () => {
    setSyncingUpdates(true);
    setUpdateStatusMsg(null);
    try {
      const remote = await fetchLiveScenarios();
      if (remote.length === 0) {
        setUpdateStatusMsg('All 8 labs are up to date (v1.2 Drop).');
      } else {
        setMissions((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          const additions = remote
            .filter((r): r is Partial<MissionDef> & { id: string } => Boolean(r.id && !existingIds.has(r.id)))
            .map((r) => ({
              ...ALL_MISSIONS[0],
              ...r,
              objectives: [
                {
                  id: `obj-${r.id}-flag`,
                  label: `Submit flag for ${r.title}`,
                  check: { type: 'flag_submitted' as const, flag: r.flag ?? '' },
                },
              ],
            }));
          return [...prev, ...additions];
        });
        setUpdateStatusMsg(`Synced ${remote.length} remote scenario update(s).`);
      }
    } finally {
      setSyncingUpdates(false);
    }
  };

  const handleSignIn = async () => {
    let displayName = 'Operator';
    try {
      const cred = await signInWithGoogle();
      displayName = cred.user.displayName ?? 'Operator';
      setSyncNotice(`Signed in as ${displayName}. Syncing progress across devices...`);
    } catch {
      setSyncNotice('Sign-in was canceled or blocked. Progress stays saved locally.');
      return;
    }

    const ok = await pullMergeAndSync(true);
    await refreshLeaderboard().catch(() => {});
    if (ok) {
      setSyncNotice(`Signed in as ${displayName} · progress & score synced.`);
    } else {
      setSyncNotice(`Signed in as ${displayName}. Cloud sync will retry when online.`);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    clearOfflineEntitlement();
    setCachedOfflineEntitlement(null);
    await disableAndClearOfflineCache().catch(() => {});
    setSyncNotice('Signed out. Local saves remain active.');
  };

  const handleSyncScore = async () => {
    setSyncNotice('Syncing progress across devices...');
    const ok = await pullMergeAndSync(true);
    await refreshLeaderboard().catch(() => {});
    if (ok) {
      setSyncNotice('Progress, academy & score synced across all your devices.');
    } else if (!auth.currentUser?.emailVerified) {
      setSyncNotice('Verify your email address to enable cross-device cloud sync.');
    } else {
      setSyncNotice('Could not sync right now. Saved locally — will retry automatically.');
    }
  };

  const handleSelectCityDevice = useCallback((dev: CityDevice) => {
    setSession((prev) => ({
      ...prev,
      cityMode: true,
      selectedCityDeviceId: dev.id,
    }));
  }, []);

  const openCityWorld = useCallback(() => {
    setDeckTab('city');
    setMobileView('deck');
    setGameState('playing');
    setSession((prev) => ({ ...prev, cityMode: true }));
    setLines((prev) => [
      ...prev,
      mkLine('Connected to Neo-Veridia Metro Open-World Grid (440 devices · 8 districts).', 'cyan'),
      mkLine('Try `wifi-scan`, `bt-scan`, `cell-scan`, `iot-scan`, or click any block to travel.', 'phosphor'),
    ]);
  }, []);

  const activeHosts = session.sandboxMode ? SANDBOX_HOSTS : activeMission.hosts;
  const cliAssistMode: CliAssistMode = isCliAssistMode(progress.cliAssistMode)
    ? progress.cliAssistMode
    : DEFAULT_CLI_ASSIST_MODE;
  const handleChangeCliAssistMode = useCallback(
    (nextMode: CliAssistMode) => {
      setProgress((prev) => ({ ...prev, cliAssistMode: nextMode }));
      const meta = getCliAssistMeta(nextMode);
      if (gameState !== 'title') {
        showToast(
          nextMode === 'expert'
            ? 'CLI Level: Expert — type commands manually (no selectable options)'
            : nextMode === 'novice'
            ? 'CLI Level: Novice — spurious distractor options added'
            : `CLI Level: ${meta.label} — standard selectable options`
        );
      }
    },
    [gameState, showToast]
  );
  const adaptedQuickCommands = useMemo(() => {
    const base = getQuickCommands(activeMission, session.sandboxMode);
    return applyCliAssistMode(base, cliAssistMode, {
      seedKey: session.sandboxMode ? 'sandbox' : activeMission.id,
      targetIps: activeHosts.map((h) => h.ip),
      spuriousCount: session.sandboxMode ? 4 : 5,
    });
  }, [activeMission, session.sandboxMode, cliAssistMode, activeHosts]);
  const liveAcc = getLiveAccuracyPct(session);
  const level = getLevelFromXp(progress.xp);
  const nextMissionIdx = missions.findIndex((m) => m.id === activeMission.id) + 1;
  const hasNextMission = nextMissionIdx > 0 && nextMissionIdx < missions.length;

  const handleReturnMainMenu = useCallback(() => {
    setAcademyOpen(false);
    setMissionSelectOpen(false);
    setAdminOpen(false);
    setMembershipOpen(false);
    setPreviewSplashConfig(null);
    setPreviewSplashProduct(null);
    setForceSplashPreview(false);
    setPostLevelSplashProduct(null);
    setEditorState(null);
    setGameState('title');
  }, []);

  return (
    <ErrorBoundary>
      {academyOpen ? (
        <AcademyView
          progress={academyProgress}
          onUpdateProgress={setAcademyProgress}
          onBack={() => setAcademyOpen(false)}
          onMainMenu={handleReturnMainMenu}
          backLabel={gameState === 'title' ? 'Title' : 'Back to Lab'}
          onOpenLab={(missionId) => {
            setAcademyOpen(false);
            if (missionId) {
              launchMission(missionId, false);
            } else {
              setGameState('playing');
            }
          }}
          onOpenSandbox={() => {
            setAcademyOpen(false);
            launchMission(activeMission.id, true);
          }}
        />
      ) : gameState === 'title' ? (
        <TitleScreen
          onStart={() => {
            setGameState('playing');
            playSound('ok', progress.soundEnabled);
          }}
          onStartCity={openCityWorld}
          onOpenMissionSelect={() => setMissionSelectOpen(true)}
          onOpenAcademy={() => setAcademyOpen(true)}
          onOpenLeaderboard={() => {
            setDeckTab('intel');
            setMobileView('deck');
            setGameState('playing');
          }}
          onOpenRemoveAds={() => setMembershipOpen(true)}
          isAdFreeMember={isAdFree}
          onOpenAdmin={() => setAdminOpen(true)}
          cliAssistMode={cliAssistMode}
          onChangeCliAssistMode={handleChangeCliAssistMode}
          bestPoints={progress.totalPoints}
          missionsCompleted={progress.completedMissionIds.length}
          totalMissions={missions.length}
        />
      ) : (
        <div className="app-shell-height flex flex-col bg-[#070b0e] text-[#d8e7e2] overflow-hidden">
          {/* Compact Tactical Top Bar (<= 52px) */}
          <header className="shrink-0 h-12 px-3 sm:px-4 bg-[#0a1014] border-b border-[#1d2d35] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={handleReturnMainMenu}
                aria-label="Main Menu"
                title="Return to Main Menu"
                className="flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-[#243d46] bg-[#0e171d] text-[#d8e7e2] hover:text-[#34f5a8] hover:border-[#34f5a8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Main Menu</span>
              </button>
              <button
                type="button"
                onClick={handleReturnMainMenu}
                className="font-display font-bold text-base tracking-wider text-[#e6f5ef] hover:text-[#34f5a8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                ROOTSHELL <span className="text-[#f2b84b] text-[11px] font-mono-term font-semibold">(Beta)</span>
              </button>
              <button
                type="button"
                onClick={handleToggleMode}
                title="Toggle Termux user shell and Kali NetHunter rootless mode"
                className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  session.mode === 'nethunter'
                    ? 'bg-[#1c160b] text-[#f2b84b] border-[#59441b]'
                    : 'bg-[#0e1f19] text-[#34f5a8] border-[#1f4f3c]'
                }`}
              >
                {session.mode === 'nethunter' ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Rootless #</span>
                  </>
                ) : (
                  <>
                    <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Termux $</span>
                  </>
                )}
              </button>
            </div>

            {/* Live Accuracy & Points Readout */}
            <div className="header-metrics hidden md:flex items-center gap-4 text-xs font-mono-term tabular-nums">
              <span className="text-[#8ea6a0]">
                Lv.{level}
              </span>
              <span className="text-[#34f5a8] font-semibold">
                {progress.totalPoints.toLocaleString()} pts
              </span>
              <span className="text-[#f2b84b] font-semibold">
                ${progress.cash.toLocaleString()}
              </span>
              {!session.sandboxMode && (
                <span className={liveAcc >= 90 ? 'text-[#34f5a8]' : liveAcc >= 70 ? 'text-[#f2b84b]' : 'text-[#ff6f7b]'}>
                  Acc {liveAcc}%
                </span>
              )}
              <button
                type="button"
                onClick={() => launchMission(activeMission.id, !session.sandboxMode)}
                className={`px-2.5 py-1 text-[11px] rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  session.sandboxMode
                    ? 'bg-[#0e2029] text-[#4cd8ff] border-[#295c73]'
                    : 'text-[#8ea6a0] border-[#22353d] hover:text-[#4cd8ff] hover:border-[#295c73]'
                }`}
              >
                {session.sandboxMode ? 'Exit Sandbox' : 'Sandbox'}
              </button>
            </div>

            {/* Right Utility Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <PWAInstallButton isLifetime={isLifetime} />
              <button
                type="button"
                onClick={() => setAcademyOpen(true)}
                aria-label="Open Learn Ethical Hacking course"
                title="Learn Ethical Hacking & Tool Manual"
                className="flex items-center gap-1 px-2 py-1 text-[11px] rounded border border-[#59441b] bg-[#16120b] text-[#f2b84b] hover:border-[#f2b84b] transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Learn</span>
              </button>
              <button
                type="button"
                onClick={() => setMissionSelectOpen(true)}
                aria-label="Open mission select"
                title="Mission Select & Replay"
                className="flex items-center gap-1 px-2 py-1 text-[11px] rounded border border-[#22353d] text-[#a4bbb4] hover:text-[#34f5a8] hover:border-[#34f5a8] transition-colors cursor-pointer"
              >
                <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Missions</span>
              </button>
              <button
                type="button"
                onClick={() => setMembershipOpen(true)}
                aria-label={isAdFree ? 'Manage Ad-Free Membership' : 'Remove Ads'}
                title={isAdFree ? 'Ad-Free Membership Active' : 'Remove Ads (£1/mo, £8/yr, £15 lifetime)'}
                className={`flex items-center gap-1 px-2 py-1 text-[11px] rounded border transition-colors cursor-pointer whitespace-nowrap ${
                  isAdFree
                    ? 'border-[#29684e] bg-[#0f241c] text-[#34f5a8] hover:border-[#34f5a8]'
                    : 'border-[#5c451b] bg-[#1a140a] text-[#f2b84b] hover:border-[#f2b84b]'
                }`}
              >
                <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden lg:inline">{isAdFree ? 'Ad-Free' : 'Remove Ads'}</span>
              </button>
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                aria-label="Open app admin settings"
                title={isAdmin ? 'Admin Settings (Signed in as Admin)' : 'Admin Settings'}
                className={`flex items-center gap-1 px-2 py-1 text-[11px] rounded border transition-colors cursor-pointer ${
                  isAdmin
                    ? 'border-[#29684e] bg-[#0f241c] text-[#34f5a8] hover:border-[#34f5a8]'
                    : 'border-[#22353d] text-[#8ea6a0] hover:text-[#e6f5ef] hover:border-[#3a5562]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden md:inline">Admin</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
                }
                aria-label={progress.soundEnabled ? 'Mute sound' : 'Unmute sound'}
                className="p-1.5 rounded text-[#8ea6a0] hover:text-[#e6f5ef] hover:bg-[#152028] transition-colors cursor-pointer"
              >
                {progress.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setGameState('paused')}
                aria-label="Pause session"
                className="p-1.5 rounded text-[#8ea6a0] hover:text-[#e6f5ef] hover:bg-[#152028] transition-colors cursor-pointer"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Mobile View Switcher */}
          <div className="workspace-mobile-tabs lg:hidden shrink-0 flex items-center gap-1 px-2 py-1.5 bg-[#0a1014] border-b border-[#1a2930]">
            <button
              type="button"
              onClick={() => setMobileView('terminal')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs rounded transition-colors cursor-pointer ${
                mobileView === 'terminal'
                  ? 'bg-[#17262e] text-[#34f5a8] font-medium'
                  : 'text-[#8ea6a0]'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              Terminal
            </button>
            <button
              type="button"
              onClick={() => setMobileView('deck')}
              className={`flex-1 py-1.5 text-xs rounded transition-colors cursor-pointer ${
                mobileView === 'deck'
                  ? 'bg-[#17262e] text-[#34f5a8] font-medium'
                  : 'text-[#8ea6a0]'
              }`}
            >
              Mission Deck · {liveAcc}%
            </button>
          </div>

          {/* Main Workspace Split */}
          <main className="workspace-main flex-1 min-h-0 flex flex-col lg:flex-row gap-3 p-2.5 sm:p-3 overflow-hidden">
            {/* Left Stage: Interactive Termux/NetHunter Terminal */}
            <section
              className={`workspace-terminal ${
                mobileView === 'terminal' ? 'flex' : 'hidden'
              } lg:flex flex-col flex-1 min-w-0 min-h-0 lg:w-[63%]`}
              aria-label="Interactive terminal"
            >
              <TerminalPane
                lines={lines}
                session={session}
                onExecute={handleExecute}
                onClear={() => setLines([])}
                onKeyTick={() => playSound('key', progress.soundEnabled)}
                quickCommands={adaptedQuickCommands}
                cliAssistMode={cliAssistMode}
                onChangeCliAssistMode={handleChangeCliAssistMode}
              />
            </section>

            {/* Right Deck: Tabbed Brief / Missions / Scripts / Packages / Intel */}
            <aside
              className={`workspace-deck ${
                mobileView === 'deck' ? 'flex' : 'hidden'
              } lg:flex flex-col min-h-0 w-full lg:w-[40%] lg:max-w-[520px] bg-[#0c1217] border border-[#1d2d35] rounded-lg overflow-hidden`}
              aria-label="Mission and tool deck"
            >
              <nav
                className="shrink-0 grid grid-cols-6 border-b border-[#1d2d35] bg-[#0a1014]"
                aria-label="Deck tabs"
              >
                {[
                  { id: 'brief', label: 'Brief' },
                  { id: 'city', label: 'City' },
                  { id: 'missions', label: 'Labs' },
                  { id: 'scripts', label: 'Scripts' },
                  { id: 'packages', label: 'Pkg' },
                  { id: 'intel', label: 'Intel' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDeckTab(tab.id as DeckTab)}
                    className={`py-2.5 text-[11px] font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                      deckTab === tab.id
                        ? 'border-[#34f5a8] text-[#34f5a8] bg-[#0f191e]'
                        : 'border-transparent text-[#8ea6a0] hover:text-[#d8e7e2]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>

              <div className="flex-1 overflow-y-auto p-3.5">
                {deckTab === 'brief' && (
                  <MissionBriefPanel
                    mission={activeMission}
                    session={session}
                    hosts={activeHosts}
                    elapsedSec={elapsedSec}
                    cliAssistMode={cliAssistMode}
                    onRevealHint={handleRevealHint}
                    onRunCommand={(cmd) => {
                      setMobileView('terminal');
                      handleExecute(cmd);
                    }}
                    onResetSandbox={() => launchMission(activeMission.id, true)}
                    onExitSandbox={() => launchMission(activeMission.id, false)}
                  />
                )}
                {deckTab === 'city' && (
                  <CityMapPanel
                    selectedDeviceId={session.selectedCityDeviceId}
                    progress={progress}
                    onSelectDevice={handleSelectCityDevice}
                    onRunCommand={(cmd) => {
                      setMobileView('terminal');
                      handleExecute(cmd);
                    }}
                    onTravel={handleTravel}
                    onBuyItem={handleBuyItem}
                    onEquipDisguise={handleEquipDisguise}
                    onSellIntel={handleSellIntel}
                    onMainMenu={handleReturnMainMenu}
                  />
                )}
                {deckTab === 'missions' && (
                  <MissionsDrawer
                    missions={missions}
                    activeMissionId={activeMission.id}
                    sandboxMode={session.sandboxMode}
                    progress={progress}
                    syncingUpdates={syncingUpdates}
                    updateStatusMsg={updateStatusMsg}
                    onSelectMission={(id) => launchMission(id, false)}
                    onOpenMissionSelect={() => setMissionSelectOpen(true)}
                    onEnterSandbox={() => launchMission(activeMission.id, true)}
                    onEnterCity={openCityWorld}
                    onCheckUpdates={handleCheckUpdates}
                  />
                )}
                {deckTab === 'scripts' && (
                  <ScriptsStudio
                    savedScripts={progress.savedScripts}
                    onSaveScript={handleSaveScript}
                    onDeleteScript={handleDeleteScript}
                    onRunScript={handleRunScript}
                  />
                )}
                {deckTab === 'packages' && (
                  <PackageManagerPanel
                    installedPackages={session.installedPackages}
                    onRunCommand={(cmd) => handleExecute(cmd)}
                  />
                )}
                {deckTab === 'intel' && (
                  <IntelPanel
                    user={user}
                    progress={progress}
                    leaderboard={leaderboard}
                    leaderboardSource={leaderboardSource}
                    loadingLeaderboard={loadingLeaderboard}
                    onUpdateCodename={(name) =>
                      setProgress((prev) => ({ ...prev, codename: name }))
                    }
                    onSignIn={handleSignIn}
                    onSignOut={handleSignOut}
                    onSyncScore={handleSyncScore}
                    syncNotice={syncNotice}
                    syncStatus={syncStatus}
                    lastSyncedAtMs={lastSyncedAtMs}
                    onOpenAccount={() => setMembershipOpen(true)}
                  />
                )}
              </div>
            </aside>
          </main>

          {/* Achievement Toast */}
          {toast && (
            <div
              role="status"
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 bg-[#10241c] text-[#34f5a8] border border-[#34f5a8]/60 rounded-md text-xs font-medium shadow-lg animate-fade-in-fast whitespace-nowrap"
            >
              {toast}
            </div>
          )}

          {/* Modals */}
          {gameState === 'paused' && (
            <PauseModal
              cliAssistMode={cliAssistMode}
              onChangeCliAssistMode={handleChangeCliAssistMode}
              onResume={() => setGameState('playing')}
              onRestart={() => launchMission(activeMission.id, session.sandboxMode)}
              onOpenMissionSelect={() => setMissionSelectOpen(true)}
              onReturnTitle={() => setGameState('title')}
            />
          )}

          {gameState === 'gameover' && victoryScore && !postLevelSplashProduct && (
            <VictoryModal
              mission={activeMission}
              score={victoryScore.score}
              isNewBest={victoryScore.isNewBest}
              hasNextMission={hasNextMission}
              onNextMission={() => launchMission(missions[nextMissionIdx].id, false)}
              onReplay={() => launchMission(activeMission.id, false)}
              onOpenMissionSelect={() => setMissionSelectOpen(true)}
              onOpenLeaderboard={() => {
                setDeckTab('intel');
                setMobileView('deck');
                setGameState('playing');
              }}
              onMainMenu={handleReturnMainMenu}
            />
          )}

          {editorState &&
            (editorState.kind === 'vi' ? (
              <ViEditorModal
                path={editorState.path}
                initialContent={editorState.content}
                onSave={(path, content, closeAfter) => handleSaveNano(path, content, closeAfter)}
                onClose={() => setEditorState(null)}
              />
            ) : (
              <NanoEditorModal
                path={editorState.path}
                initialContent={editorState.content}
                onSave={(path, content) => handleSaveNano(path, content, true)}
                onClose={() => setEditorState(null)}
              />
            ))}
        </div>
      )}

      {missionSelectOpen && (
        <MissionSelectModal
          missions={missions}
          activeMissionId={activeMission.id}
          progress={progress}
          onSelectMission={(id) => {
            setMissionSelectOpen(false);
            launchMission(id, false);
          }}
          onMainMenu={handleReturnMainMenu}
          onClose={() => setMissionSelectOpen(false)}
        />
      )}

      {adminOpen && (
        <AdminSettingsModal
          user={user}
          splashConfig={splashConfig}
          products={affiliateProducts}
          membership={membership}
          onMembershipChanged={(next) => {
            setMembership(next);
            saveCachedMembership(next);
          }}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onSplashConfigSaved={(next) => {
            setSplashConfig(next);
            saveCachedSplashConfig(next);
          }}
          onProductsChanged={(next) => {
            setAffiliateProducts(next);
            saveCachedAffiliateProducts(next);
          }}
          onPreviewSplash={(draftCfg) => {
            const pick = selectNextAffiliateProduct(
              affiliateProducts,
              rotationState,
              affiliateStatsMap
            );
            setPreviewSplashProduct(pick);
            setPreviewSplashConfig(draftCfg);
          }}
          onRefreshFromCloud={refreshAffiliateData}
          onMainMenu={handleReturnMainMenu}
          onClose={() => setAdminOpen(false)}
        />
      )}

      {membershipOpen && (
        <MembershipModal
          user={user}
          membership={membership}
          billingReturn={billingReturn}
          onClearBillingReturn={() => setBillingReturn(null)}
          onGoogleSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onMembershipUpdated={(next) => {
            setMembership(next);
            saveCachedMembership(next);
          }}
          onAuthRefresh={() => {
            const current = auth.currentUser;
            setUser(current);
            setAuthTick((t) => t + 1);
            if (current) {
              fetchUserMembership(current.uid)
                .then((rec) => setMembership(rec))
                .catch(() => {});
              fetchStripeBillingStatus()
                .then((res) => {
                  if (res.membership) {
                    setMembership(res.membership);
                    saveCachedMembership(res.membership);
                  }
                })
                .catch(() => {});
            }
          }}
          onMainMenu={handleReturnMainMenu}
          onClose={() => setMembershipOpen(false)}
        />
      )}

      {(previewSplashConfig || forceSplashPreview || postLevelSplashProduct) && (
        <AffiliateSplashScreen
          config={previewSplashConfig ?? splashConfig}
          products={affiliateProducts}
          featuredProduct={postLevelSplashProduct ?? previewSplashProduct}
          durationSec={5}
          contextLabel={
            postLevelSplashProduct
              ? `Mission Complete: ${activeMission.title}`
              : undefined
          }
          isAdmin={isAdmin}
          isPreview={Boolean(previewSplashConfig || forceSplashPreview)}
          onContinue={() => {
            setPreviewSplashConfig(null);
            setPreviewSplashProduct(null);
            setForceSplashPreview(false);
            setPostLevelSplashProduct(null);
          }}
          onProductClick={(product) => {
            setAffiliateStatsMap((prev) => {
              const cur = prev[product.id] ?? { impressions: 0, clicks: 0 };
              return {
                ...prev,
                [product.id]: { ...cur, clicks: cur.clicks + 1 },
              };
            });
            recordAffiliateClick(product).catch(() => {});
          }}
          onOpenRemoveAds={() => {
            setPreviewSplashConfig(null);
            setPreviewSplashProduct(null);
            setForceSplashPreview(false);
            setPostLevelSplashProduct(null);
            setMembershipOpen(true);
          }}
          onOpenAdmin={() => {
            setPreviewSplashConfig(null);
            setPreviewSplashProduct(null);
            setForceSplashPreview(false);
            setPostLevelSplashProduct(null);
            setAdminOpen(true);
          }}
          onMainMenu={handleReturnMainMenu}
        />
      )}

      <OfflineIndicator isOfflineAllowed={Boolean(isLifetime || cachedOfflineEntitlement)} />
      {!offlineAllowed && (
        <OfflineGateOverlay onRetry={() => window.location.reload()} />
      )}
    </ErrorBoundary>
  );
}
