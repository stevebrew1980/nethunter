export type CliAssistMode = 'beginner' | 'novice' | 'expert';

export interface CliAssistMeta {
  id: CliAssistMode;
  label: string;
  shortDesc: string;
  accent: string;
  borderActive: string;
  bgActive: string;
}

export const CLI_ASSIST_MODES: readonly CliAssistMeta[] = [
  {
    id: 'beginner',
    label: 'Beginner',
    shortDesc: 'Current settings with standard selectable CLI options and Tab autocomplete.',
    accent: 'text-[#34f5a8]',
    borderActive: 'border-[#34f5a8]',
    bgActive: 'bg-[#0e221b]',
  },
  {
    id: 'novice',
    label: 'Novice',
    shortDesc: 'Selectable CLI options kept, mixed with extra spurious distractor commands.',
    accent: 'text-[#f2b84b]',
    borderActive: 'border-[#f2b84b]',
    bgActive: 'bg-[#211a0c]',
  },
  {
    id: 'expert',
    label: 'Expert',
    shortDesc: 'No selectable CLI options or Tab autocomplete — type every command manually.',
    accent: 'text-[#ff7b86]',
    borderActive: 'border-[#ff7b86]',
    bgActive: 'bg-[#241215]',
  },
];

export const DEFAULT_CLI_ASSIST_MODE: CliAssistMode = 'beginner';

export function isCliAssistMode(value: unknown): value is CliAssistMode {
  return value === 'beginner' || value === 'novice' || value === 'expert';
}

export function getCliAssistMeta(mode: CliAssistMode): CliAssistMeta {
  return CLI_ASSIST_MODES.find((m) => m.id === mode) ?? CLI_ASSIST_MODES[0];
}

/** Realistic Linux/Termux/security distractor commands for Novice mode */
const GENERIC_SPURIOUS_COMMANDS: readonly string[] = [
  'cat /etc/resolv.conf',
  'ls -lh /var/tmp',
  'pkg install figlet',
  'ps aux --sort=-%cpu',
  'netstat -tulnp',
  'uname -r',
  'date -u',
  'df -h',
  'free -m',
  'id -g',
  'cat /etc/passwd',
  'env | sort',
  'iwlist scan',
  'ping -c 2 10.0.0.1',
  'nmap -sU 127.0.0.1',
  'curl -I http://localhost:8080',
  'openssl rand -hex 8',
  'traceroute 10.10.0.1',
  'grep -rn error /var/log',
  'ssh -p 2222 guest@127.0.0.1',
  'find /tmp -maxdepth 1',
  'dig +short localhost',
  'ftp -p -u anonymous 10.0.0.5 -c "ls"',
  'ftp -P 2121 -n 127.0.0.1 -c "status"',
  'mysql -h 127.0.0.1 -u guest -e "SHOW DATABASES;"',
  'mysql -h 10.0.0.5 -P 3307 -e "SELECT VERSION();"',
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic PRNG (Mulberry32) so Novice option order stays stable per mission */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicShuffle<T>(items: T[], seedKey: string): T[] {
  const arr = [...items];
  const rand = mulberry32(hashString(seedKey));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildContextSpuriousCommands(targetIps: string[]): string[] {
  const firstIp = targetIps[0];
  if (!firstIp) return [];
  return [
    `nmap -sn ${firstIp}`,
    `nmap -p 8080 ${firstIp}`,
    `ping -c 3 ${firstIp}`,
    `curl -I http://${firstIp}/health`,
    `curl http://${firstIp}/favicon.ico`,
    `ssh admin@${firstIp}`,
  ];
}

export interface ApplyCliAssistOptions {
  /** Seed key (e.g., mission id) for deterministic Novice distractor selection and ordering */
  seedKey?: string;
  /** Target host IPs for blending realistic IP-matched distractors in Novice mode */
  targetIps?: string[];
  /** Number of spurious options to add in Novice mode (defaults to 5) */
  spuriousCount?: number;
}

/**
 * Adapts the selectable CLI command options based on the active setting:
 * - beginner: returns the exact original selectable options unchanged.
 * - novice: keeps all original options and mixes in unique spurious distractor commands.
 * - expert: returns an empty list so all commands must be typed manually.
 */
export function applyCliAssistMode(
  baseCommands: readonly string[],
  mode: CliAssistMode,
  options: ApplyCliAssistOptions = {}
): string[] {
  if (mode === 'beginner') {
    return [...baseCommands];
  }
  if (mode === 'expert') {
    return [];
  }

  // Novice mode: preserve every base command and mix in deterministic spurious commands
  const seedKey = options.seedKey ?? 'default';
  const spuriousCount = Math.max(2, Math.min(8, options.spuriousCount ?? 5));
  const normalizedBase = new Set(baseCommands.map((c) => c.trim().toLowerCase()));

  const contextualPool = buildContextSpuriousCommands(options.targetIps ?? []);
  const combinedPool = deterministicShuffle(
    [...contextualPool, ...GENERIC_SPURIOUS_COMMANDS],
    `${seedKey}:pool`
  );

  const distractors: string[] = [];
  for (const cmd of combinedPool) {
    const key = cmd.trim().toLowerCase();
    if (normalizedBase.has(key)) continue;
    normalizedBase.add(key);
    distractors.push(cmd);
    if (distractors.length >= spuriousCount) break;
  }

  return deterministicShuffle([...baseCommands, ...distractors], `${seedKey}:mix`);
}
