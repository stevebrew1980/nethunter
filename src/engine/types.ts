export type ShellMode = 'termux' | 'nethunter';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Expert';

export type SignalLayer = 'wifi-open' | 'wifi-wpa' | '4g' | '5g' | 'ble' | 'lan';

export type CityDeviceType =
  | 'phone'
  | 'printer'
  | 'pos'
  | 'server'
  | 'laptop'
  | 'router'
  | 'iot'
  | 'tower'
  | 'smart-light'
  | 'smart-fridge'
  | 'smart-washer'
  | 'smart-tv'
  | 'robot-vac';

export interface CityDistrict {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  centerX: number;
  centerY: number;
  radius: number;
  rectX: number;
  rectY: number;
  rectW: number;
  rectH: number;
  gridCol: number;
  gridRow: number;
  blockTone: string;
  zoneLabel: string;
  hasRailStation?: boolean;
  subnet: string;
}

export type TravelMode = 'walk' | 'bike' | 'bus' | 'train' | 'taxi' | 'scooter';

export interface CityIntelItem {
  id: string;
  deviceId: string;
  deviceName: string;
  districtId: string;
  signal: SignalLayer;
  deviceType: CityDeviceType;
  category: string;
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Classified';
  baseValue: number;
  collectedAt: string;
}

export interface VehicleShopItem {
  id: 'bike' | 'scooter';
  name: string;
  price: number;
  speedLabel: string;
  description: string;
  color: string;
}

export interface TicketPassItem {
  id: 'bus-1' | 'bus-5' | 'train-1' | 'train-5';
  mode: 'bus' | 'train';
  qty: number;
  price: number;
  label: string;
  description: string;
}

export interface HardwareUpgradeDef {
  id: string;
  name: string;
  price: number;
  targetSignals?: SignalLayer[];
  targetTypes?: CityDeviceType[];
  bonusPct: number;
  description: string;
  accentColor: string;
}

export interface DisguiseDef {
  id: string;
  name: string;
  roleTag: string;
  price: number;
  jacketColor: string;
  accentColor: string;
  skinTone: string;
  hatStyle: 'hood' | 'cap' | 'none' | 'visor' | 'fedora' | 'stealth';
  glasses: boolean;
  perkLabel: string;
  intelBonusPct: number;
  bonusDistricts?: string[];
  bonusTypes?: CityDeviceType[];
  transitDiscountPct?: number;
  taxiDiscountPct?: number;
  stealthRating: number;
}

export type CityCommandAction =
  | { type: 'travel'; districtId: string; mode: TravelMode }
  | { type: 'buy'; itemId: string }
  | { type: 'wear'; disguiseId: string }
  | { type: 'sell_intel'; target: string };

export interface CityDevice {
  id: string;
  ip: string;
  mac: string;
  name: string;
  hostname: string;
  districtId: string;
  x: number;
  y: number;
  signal: SignalLayer;
  deviceType: CityDeviceType;
  vendor: string;
  os: string;
  difficulty: Difficulty;
  vulnCategory: string;
  summary: string;
  mitigation: string;
  requiresRoot?: boolean;
  flag: string;
  points: number;
  ports: HostPort[];
  ssid?: string;
  signalDbm: number;
  pivotHomeNetwork?: {
    homeLabel: string;
    subnet: string;
    internalHosts: string[];
  };
}

export type LineTone =
  | 'default'
  | 'prompt'
  | 'phosphor'
  | 'cyan'
  | 'amber'
  | 'crimson'
  | 'muted'
  | 'header'
  | 'success';

export interface TerminalLine {
  id: string;
  text: string;
  tone: LineTone;
  timestamp?: string;
}

export interface VfsNode {
  type: 'file' | 'dir';
  content?: string;
  permissions: string; // e.g. 'rwxr-xr-x' or 'rw-r--r--'
  owner: 'u0_a194' | 'root';
  executable?: boolean;
  requiresRootToRead?: boolean;
  children?: Record<string, VfsNode>;
}

export interface PackageDef {
  id: string;
  name: string;
  version: string;
  size: string;
  category: 'recon' | 'web' | 'wireless' | 'crypto' | 'scripting' | 'utility';
  description: string;
  installedByDefault?: boolean;
  requiresNetHunter?: boolean;
  commandHint: string;
}

export interface HostPort {
  port: number;
  protocol: 'tcp' | 'udp';
  service: string;
  version: string;
  state: 'open' | 'filtered';
}

export interface FtpServiceDef {
  port?: number;
  banner?: string;
  anonymousAllowed?: boolean;
  credentials?: Record<string, string>;
  files: Record<string, string>;
  writable?: boolean;
  passiveRequired?: boolean;
  ftpsEnabled?: boolean;
}

export interface MysqlTableDef {
  columns: string[];
  rows: string[][];
}

export interface MysqlDatabaseDef {
  tables: Record<string, MysqlTableDef>;
}

export interface MysqlUserDef {
  pass: string;
  grants?: string;
  role?: string;
}

export interface MysqlServiceDef {
  port?: number;
  version?: string;
  sslRequired?: boolean;
  users: Record<string, MysqlUserDef>;
  databases: Record<string, MysqlDatabaseDef>;
}

export interface NetworkHost {
  ip: string;
  hostname: string;
  role: string;
  os: string;
  ports: HostPort[];
  httpPaths?: Record<string, string>;
  httpHeaders?: Record<string, string>;
  sqlEndpoint?: {
    path: string;
    dbName: string;
    table: string;
    columns: string[];
    rows: string[];
  };
  ftpService?: FtpServiceDef;
  mysqlService?: MysqlServiceDef;
  packetCapture?: string[];
  wirelessAp?: {
    bssid: string;
    essid: string;
    channel: number;
    pwr: number;
    encryption: string;
    psk: string;
  };
  banner?: string;
}

export interface MissionObjective {
  id: string;
  label: string;
  check:
    | { type: 'command_match'; pattern: string }
    | { type: 'pkg_installed'; pkg: string }
    | { type: 'mode'; mode: ShellMode }
    | { type: 'file_exists'; path: string }
    | { type: 'script_executed'; minCount?: number }
    | { type: 'host_scanned'; ip: string }
    | { type: 'flag_submitted'; flag: string };
}

export interface MissionDef {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  category: string;
  xpReward: number;
  estimatedMinutes: number;
  briefing: string;
  tutorialSteps: string[];
  hints: string[];
  requiresRootlessMode?: boolean;
  suggestedPackages: string[];
  flag: string;
  hosts: NetworkHost[];
  initialFiles?: Record<string, { content: string; executable?: boolean; owner?: 'u0_a194' | 'root'; requiresRootToRead?: boolean }>;
  objectives: MissionObjective[];
  quickCommands?: string[];
  mitigation?: string;
  releaseTag?: string;
  isLiveUpdate?: boolean;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
  category: 'recon' | 'root' | 'scripting' | 'mastery' | 'packages';
}

export interface ScriptTemplate {
  id: string;
  filename: string;
  language: 'bash' | 'python';
  title: string;
  description: string;
  content: string;
}

export interface LeaderboardEntry {
  id: string;
  codename: string;
  points: number;
  accuracyPct: number;
  xp: number;
  level: number;
  missionsCompleted: number;
  badgesCount: number;
  rankTitle: string;
  updatedAt?: string;
  isLocal?: boolean;
}

export interface SessionState {
  mode: ShellMode;
  cwd: string;
  fs: VfsNode;
  installedPackages: Set<string>;
  aptUpdated: boolean;
  history: string[];
  missionId: string;
  sandboxMode: boolean;
  cityMode: boolean;
  selectedCityDeviceId: string | null;
  discoveredHosts: string[];
  completedObjectives: string[];
  executedScriptsCount: number;
  flagsSubmitted: string[];
  commandCount: number;
  errorCount: number;
  wrongFlagAttempts: number;
  hintsRevealed: number;
  startedAtMs: number;
  env: Record<string, string>;
  monitorInterfaceActive: boolean;
  capturedHandshake: boolean;
}

export interface CommandResult {
  lines: TerminalLine[];
  nextState: SessionState;
  clear?: boolean;
  openEditorPath?: string;
  openEditorKind?: 'nano' | 'vi';
  newlyCompletedObjectives: string[];
  missionCleared?: boolean;
  modeSwitched?: ShellMode;
  sound?: 'ok' | 'error' | 'root' | 'objective' | 'victory';
  switchToSandbox?: boolean;
  switchToCity?: boolean;
  selectedCityDeviceId?: string;
  auditedCityDevice?: CityDevice;
  cityAction?: CityCommandAction;
  xpDelta?: number;
  hadError?: boolean;
  hadWrongFlag?: boolean;
}

export interface MissionBestRecord {
  points: number;
  accuracyPct: number;
  elapsedSec: number;
  grade: 'S' | 'A' | 'B' | 'C';
}

export interface PlayerProgress {
  codename: string;
  xp: number;
  totalPoints: number;
  completedMissionIds: string[];
  auditedCityDeviceIds: string[];
  unlockedAchievements: string[];
  installedPackages: string[];
  savedScripts: Record<string, { content: string; executable: boolean }>;
  bestMissionTimes: Record<string, number>;
  bestMissionScores: Record<string, MissionBestRecord>;
  scriptsExecutedTotal: number;
  commandsRunTotal: number;
  rootModeActivations: number;
  sandboxUsed: boolean;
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
  cliAssistMode?: 'beginner' | 'novice' | 'expert';
}
