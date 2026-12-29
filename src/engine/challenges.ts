import { Difficulty, MissionDef } from './types';
import { MISSIONS as CORE_MISSIONS } from './data';
import { FTP_MYSQL_CHALLENGES } from './ftpMysqlChallenges';

interface TrackSeed {
  category: string;
  pkg: string;
  secondaryPkg?: string;
  requiresRoot?: boolean;
  hosts: string[];
  ports: { port: number; service: string; version: string }[];
  actionCmd: (ip: string) => string;
  actionLabel: (ip: string) => string;
  briefingTemplate: (title: string, ip: string) => string;
  mitigation: string;
}

const BEGINNER_TOPICS: string[] = [
  'Shell Navigation Check', 'Directory Tree Audit', 'Permission Mask Review', 'Environment Variable Check',
  'Dotfile Discovery Lab', 'Alias Hygiene Audit', 'Text Stream Filtering', 'Process List Inspection',
  'Cron Schedule Review', 'SSH Banner Check', 'Open Port Triage', 'HTTP Header Check',
  'Robots.txt Discovery', 'DNS Record Overview', 'Ping Latency Check', 'ICMP Reachability Test',
  'Package Index Sync', 'Local Tool Inventory', 'Base64 Token Decode', 'Checksum Verification',
  'Log Timestamp Search', 'Error Pattern Grep', 'User Group Audit', 'Symlink Target Check',
  'Temp Folder Hygiene', 'Path Variable Audit', 'Bash Echo Script', 'Loop Automation Intro',
  'File Redirect Output', 'Pipe Chaining Practice', 'JSON Status Inspection', 'TLS Certificate Note',
  'Default Welcome Page', 'Guest Account Review', 'Static Asset Listing', 'Backup Naming Audit',
  'Config File Permissions', 'Service Version Check', 'Loopback Port Review', 'Interface Status Read',
  'MTU Configuration Check', 'ARP Neighbor Overview', 'Route Table Basics', 'Localhost Listener Check',
  'Archive Extraction Note', 'Read-Only Mount Check', 'Sudo Policy Overview', 'MOTD Banner Review',
  'World-Readable File Check', 'Starter Flag Submission',
];

const INTERMEDIATE_TOPICS: string[] = [
  'API Route Enumeration', 'Header Security Audit', 'Cookie Flag Review', 'CORS Policy Check',
  'Session Token Entropy', 'Directory Wordlist Sweep', 'Admin Endpoint Discovery', 'Query Parameter Audit',
  'Database Schema Exposure', 'Error Leakage Triage', 'Hash Format Identification', 'Wordlist Policy Audit',
  'FTP Anonymous Check', 'Telnet Cleartext Audit', 'SNMP Community Review', 'SMB Share Listing',
  'Reverse Proxy Headers', 'WebSocket Handshake Check', 'JWT Claim Inspection', 'OAuth Redirect Review',
  'Rate Limit Verification', 'Password Reset Flow Check', 'File Upload Validation', 'MIME Type Mismatch Check',
  'SSRF Boundary Review', 'Path Traversal Safeguard', 'XML Parser Hardening', 'Template Output Escaping',
  'Bash Recon Pipeline', 'Python Banner Parser', 'Cron Job Integrity Audit', 'Systemd Unit Permissions',
  'SUID Binary Inventory', 'Container Escape Boundary', 'Docker Socket Exposure', 'Git Config Secret Leak',
  'CI Artifact Hygiene', 'Webhook Signature Check', 'Packet Capture Filtering', 'DNS Query Leak Audit',
  'HTTP Basic Auth Capture', 'TLS Cipher Audit', 'Certificate Pinning Note', 'VPN Split-Tunnel Check',
  'MFA Enforcement Review', 'RBAC Matrix Audit', 'IDOR Access Check', 'Pagination Bound Audit',
  'Backup Encryption Review', 'Incident Log Correlation',
];

const EXPERT_TOPICS: string[] = [
  'WPA2 Handshake Assessment', 'WPA3 Transition Audit', 'Rogue AP Detection Lab', 'Evil Twin Signal Triage',
  'BLE Beacon Spoof Review', 'Bluetooth Pairing Audit', 'NFC Card Policy Review', 'RF Spectrum Anomaly Check',
  '5G Core Slice Isolation', '4G LTE IMSI Exposure Note', 'SIP VoIP Signaling Audit', 'BGP Route Hygiene Check',
  'DNSSEC Validation Review', 'Kernel Namespace Audit', 'Seccomp Profile Review', 'Cgroups Resource Guard',
  'PRoot Syscall Boundary', 'LD_PRELOAD Risk Audit', 'Capability Drop Review', 'AppArmor Policy Check',
  'SELinux Context Audit', 'eBPF Telemetry Verification', 'Firmware Entropy Review', 'Bootloader Lock Audit',
  'UART Debug Exposure Note', 'JTAG Access Hardening', 'OTA Update Signing Check', 'TPM Attestation Review',
  'Cloud IAM Least Privilege', 'Metadata Endpoint Guard', 'K8s RBAC Escalation Audit', 'Secret Manager Rotation',
  'Zero-Trust mTLS Check', 'Service Mesh Policy Audit', 'GraphQL Depth Limit Audit', 'gRPC Auth Interceptor Check',
  'Supply Chain Hash Check', 'SBOM Dependency Audit', 'Binary Hardening PIE/NX', 'ASLR Status Assessment',
  'Memory Safety Audit', 'Side-Channel Timing Note', 'HSM Key Separation Audit', 'PKI CA Hierarchy Review',
  'SIEM Alert Tuning Lab', 'Lateral Movement Triage', 'Egress Filtering Audit', 'Data Loss Prevention Check',
  'Purple Team Validation', 'Metro Infrastructure Exam',
];

const TRACKS: Record<Difficulty, TrackSeed[]> = {
  Beginner: [
    {
      category: 'Reconnaissance',
      pkg: 'nmap',
      hosts: ['10.20'],
      ports: [
        { port: 22, service: 'ssh', version: 'OpenSSH 9.2' },
        { port: 80, service: 'http', version: 'nginx 1.24' },
      ],
      actionCmd: (ip) => `nmap -sV ${ip}`,
      actionLabel: (ip) => `Scan ${ip} with nmap`,
      briefingTemplate: (t, ip) =>
        `Complete the "${t}" exercise against isolated training node ${ip}. Enumerate open services safely, inspect the status endpoint, and submit the verification flag.`,
      mitigation: 'Disable unused ports, apply firewall allowlists, and keep service banners minimal.',
    },
    {
      category: 'Web Basics',
      pkg: 'curl',
      hosts: ['10.21'],
      ports: [{ port: 80, service: 'http', version: 'Apache 2.4' }],
      actionCmd: (ip) => `curl -i http://${ip}/status`,
      actionLabel: (ip) => `Inspect HTTP headers on ${ip}`,
      briefingTemplate: (t, ip) =>
        `Audit web response metadata for "${t}" on ${ip}. Inspect HTTP headers using curl, verify the diagnostic token, and submit it to score accuracy points.`,
      mitigation: 'Strip version-revealing headers and add strict security response headers (HSTS, CSP, X-Content-Type-Options).',
    },
    {
      category: 'Linux Basics',
      pkg: 'coreutils',
      hosts: ['10.22'],
      ports: [{ port: 22, service: 'ssh', version: 'OpenSSH 8.9' }],
      actionCmd: (ip) => `ping -c 1 ${ip}`,
      actionLabel: (ip) => `Verify reachability to ${ip}`,
      briefingTemplate: (t, ip) =>
        `Practice foundational Termux hygiene in "${t}". Confirm reachability to ${ip}, review the local lab notes, and submit the verification flag cleanly.`,
      mitigation: 'Apply least-privilege file permissions (600/640 for configs) and avoid storing plaintext secrets in dotfiles.',
    },
  ],
  Intermediate: [
    {
      category: 'Web Auditing',
      pkg: 'gobuster',
      secondaryPkg: 'curl',
      hosts: ['10.30'],
      ports: [
        { port: 80, service: 'http', version: 'nginx 1.25' },
        { port: 8080, service: 'http-alt', version: 'Express 4.19' },
      ],
      actionCmd: (ip) => `gobuster dir -u http://${ip}`,
      actionLabel: (ip) => `Enumerate web routes on ${ip}`,
      briefingTemplate: (t, ip) =>
        `In "${t}", assess exposed routes on lab host ${ip}. Map hidden diagnostic paths, inspect the discovered endpoint, and submit the verification flag.`,
      mitigation: 'Enforce server-side authorization on every route and remove debug endpoints from production builds.',
    },
    {
      category: 'Database & Crypto',
      pkg: 'sqlmap',
      secondaryPkg: 'john',
      hosts: ['10.31'],
      ports: [
        { port: 80, service: 'http', version: 'Apache 2.4 / PHP 8.2' },
        { port: 3306, service: 'mysql', version: 'MariaDB 10.6 (filtered)' },
      ],
      actionCmd: (ip) => `sqlmap -u http://${ip}/login --dump`,
      actionLabel: (ip) => `Audit query safety on ${ip}`,
      briefingTemplate: (t, ip) =>
        `Perform a defensive audit for "${t}" on ${ip}. Confirm parameterized-query gaps in this isolated simulator and submit the audit proof flag.`,
      mitigation: 'Always use parameterized queries/prepared statements and store passwords with Argon2id or bcrypt.',
    },
    {
      category: 'Network Forensics',
      pkg: 'tcpdump',
      requiresRoot: true,
      hosts: ['10.32'],
      ports: [
        { port: 21, service: 'ftp', version: 'vsftpd 3.0.5' },
        { port: 80, service: 'http', version: 'micro_httpd' },
      ],
      actionCmd: () => 'tcpdump -i wlan0 -n',
      actionLabel: () => 'Capture virtual wlan0 traffic',
      briefingTemplate: (t, ip) =>
        `Activate NetHunter rootless mode (nh) to complete "${t}". Capture simulated packets associated with ${ip}, spot cleartext exposure, and submit the proof flag.`,
      mitigation: 'Replace cleartext HTTP/FTP/Telnet with TLS 1.3 and SSH/SFTP everywhere.',
    },
  ],
  Expert: [
    {
      category: 'Wireless & RF',
      pkg: 'aircrack-ng',
      requiresRoot: true,
      hosts: ['10.40'],
      ports: [{ port: 80, service: 'http', version: 'OpenWrt uHTTPd' }],
      actionCmd: () => 'iwconfig',
      actionLabel: () => 'Inspect wireless radio state',
      briefingTemplate: (t, ip) =>
        `Expert simulation "${t}" targeting AP gateway ${ip}. Enter rootless NetHunter mode, review radio configuration safely, and submit the audit verification flag.`,
      mitigation: 'Enforce WPA3-SAE with strong unique passphrases and disable legacy WPS and open management frames.',
    },
    {
      category: 'Infrastructure & Kernel',
      pkg: 'nmap',
      requiresRoot: true,
      hosts: ['10.41'],
      ports: [
        { port: 22, service: 'ssh', version: 'OpenSSH 9.6 Hardened' },
        { port: 443, service: 'https', version: 'Envoy 1.30 mTLS' },
        { port: 6443, service: 'k8s-api', version: 'Kubernetes 1.31' },
      ],
      actionCmd: (ip) => `nmap -sV ${ip}`,
      actionLabel: (ip) => `Audit service surface on ${ip}`,
      briefingTemplate: (t, ip) =>
        `High-stakes review "${t}" on ${ip}. Switch to NetHunter rootless mode, inspect the hardened service surface, and record the verified audit flag.`,
      mitigation: 'Adopt zero-trust mTLS, drop unnecessary Linux capabilities, enable seccomp/AppArmor, and rotate credentials continuously.',
    },
    {
      category: 'Telecom & Cloud Defense',
      pkg: 'curl',
      requiresRoot: true,
      hosts: ['10.42'],
      ports: [
        { port: 443, service: 'https', version: 'API Gateway TLS 1.3' },
        { port: 8443, service: 'edge-mgmt', version: '5G Core Telemetry' },
      ],
      actionCmd: (ip) => `curl -i http://${ip}/status`,
      actionLabel: (ip) => `Inspect edge telemetry on ${ip}`,
      briefingTemplate: (t, ip) =>
        `Complete expert scenario "${t}" auditing edge node ${ip}. Enter rootless NetHunter mode, verify endpoint controls, and submit the audit proof flag.`,
      mitigation: 'Isolate telecom control planes with strict network slicing, signed OTA firmware, and continuous anomaly monitoring.',
    },
  ],
};

const TERMUX_HOME = '/data/data/com.termux/files/home';

function encodeB64(text: string): string {
  if (typeof btoa === 'function') {
    return btoa(text);
  }
  // Safe fallback in Node.js test runner
  return Buffer.from(text, 'utf8').toString('base64');
}

function mixCommands(required: string[], decoys: string[], seed: number): string[] {
  const pool = [...required, ...decoys];
  const out: string[] = [];
  let s = seed + 7;
  while (pool.length > 0) {
    s = (s * 31 + 17) % 100000;
    const idx = s % pool.length;
    const [picked] = pool.splice(idx, 1);
    if (!out.includes(picked)) out.push(picked);
  }
  return out;
}

interface BeginnerVariationSpec {
  variantTag: string;
  subtitle: string;
  briefing: string;
  tutorialSteps: string[];
  hints: string[];
  initialFiles: NonNullable<MissionDef['initialFiles']>;
  objectives: MissionDef['objectives'];
  quickCommands: string[];
}

function buildBeginnerVariation(
  i: number,
  id: string,
  num: string,
  topic: string,
  ip: string,
  flag: string,
  track: TrackSeed
): BeginnerVariationSpec {
  const archetype = i % 5;

  if (archetype === 0) {
    // Archetype 0: Nested directory tree + hidden dotfile
    const base = `${TERMUX_HOME}/labs/${id}`;
    const shortBase = `~/labs/${id}`;
    return {
      variantTag: 'Dotfile Hunt',
      subtitle: `Dotfile & Folder Hunt · ${shortBase}`,
      briefing: `In "${topic}", inspect the nested directory tree under ${shortBase}. A real token is hidden inside a dotfile while decoy notes sit in plain sight. Navigate the folders, reveal hidden files, and ignore unnecessary commands.`,
      tutorialSteps: [
        `Move into the lab folder: \`cd ${shortBase}\`.`,
        'List hidden dotfiles with `ls -la` (standard `ls` hides `.env.lab`).',
        'Inspect `.env.lab` with `cat .env.lab` and ignore decoy notes.',
        `Submit the flag using \`submit ${flag}\`.`,
      ],
      hints: [
        `Start with \`cd ${shortBase}\` then \`ls -la\`.`,
        'Decoy files in `notes/` and `archive/` do not hold the real token.',
        `Flag format: ${flag}`,
      ],
      initialFiles: {
        [`${base}/README.txt`]: {
          content: `Lab: ${topic}\nReal verification values are stored in hidden dotfiles (starting with '.').\nSkip archive/summary.txt unless comparing old notes.\n`,
        },
        [`${base}/notes/old_notes.txt`]: {
          content: '[archived] Older lab check complete.\nNOTE=decoy-value-ignore\n',
        },
        [`${base}/archive/summary.txt`]: {
          content: `Summary for ${id}\nStatus: deprecated snapshot\nHost reference: ${ip}\n`,
        },
        [`${base}/.cache_hint`]: {
          content: 'Almost there! The token is stored inside .env.lab (not .cache_hint).\n',
        },
        [`${base}/.env.lab`]: {
          content: `LAB_ID=${id}\nNODE_REF=${ip}\nFLAG=${flag}\n`,
        },
      },
      objectives: [
        { id: `${id}-ls`, label: 'Reveal hidden files with ls -la', check: { type: 'command_match', pattern: '^ls\\s+.*-.*a' } },
        { id: `${id}-cat`, label: 'Inspect hidden .env.lab file', check: { type: 'command_match', pattern: 'cat\\s+.*\\.env\\.lab' } },
        { id: `${id}-flag`, label: 'Submit verification flag', check: { type: 'flag_submitted', flag } },
      ],
      quickCommands: mixCommands(
        [`cd ${shortBase}`, 'ls -la', 'cat .env.lab'],
        ['pwd', 'ls', 'cat notes/old_notes.txt', 'cat archive/summary.txt', 'whoami', 'cat .cache_hint', 'uname -a'],
        i
      ),
    };
  }

  if (archetype === 1) {
    // Archetype 1: Log triage & grep filtering
    const base = `${TERMUX_HOME}/logs/${id}`;
    const shortBase = `~/logs/${id}`;
    return {
      variantTag: 'Log Triage',
      subtitle: `Log Inspection & Grep · ${shortBase}`,
      briefing: `In "${topic}", multiple service logs were copied into ${shortBase}. Only one log file holds the active AUDIT_TOKEN entry. Filter out noise with grep, skip decoy logs, and submit the verified flag.`,
      tutorialSteps: [
        `Enter the logs directory: \`cd ${shortBase}\`.`,
        'List the available log files with `ls`.',
        'Filter for the token using `grep -i flag access.log`.',
        `Submit the flag using \`submit ${flag}\`.`,
      ],
      hints: [
        'Use `grep -i flag access.log` instead of reading every unrelated log.',
        'cron.log and system.log contain harmless background noise.',
        `Flag format: ${flag}`,
      ],
      initialFiles: {
        [`${base}/README.txt`]: {
          content: `Log triage target: ${topic}\nCheck active request records to locate the verification flag.\n`,
        },
        [`${base}/system.log`]: {
          content: '[08:01:02] boot: init complete\n[08:04:19] svc: healthcheck ok\n[08:09:44] disk: 42% used\n',
        },
        [`${base}/cron.log`]: {
          content: '[03:00:00] cron: rotate tmp\n[03:00:02] cron: cleanup complete\n',
        },
        [`${base}/access.log`]: {
          content: `10.10.0.14 - GET /index.html 200\n10.10.0.21 - GET /health 200\n${ip} - GET /audit 200 FLAG=${flag}\n10.10.0.99 - GET /favicon.ico 404\n`,
        },
      },
      objectives: [
        { id: `${id}-cd`, label: `Navigate to ${shortBase}`, check: { type: 'command_match', pattern: `(cd|ls)\\s+.*logs/${id}` } },
        { id: `${id}-grep`, label: 'Filter access.log with grep', check: { type: 'command_match', pattern: 'grep\\s+.*access\\.log' } },
        { id: `${id}-flag`, label: 'Submit verification flag', check: { type: 'flag_submitted', flag } },
      ],
      quickCommands: mixCommands(
        [`cd ${shortBase}`, 'ls', 'grep -i flag access.log'],
        ['head system.log', 'cat cron.log', 'cat /etc/hostname', 'date', 'ls ~/scripts', `ping -c 1 ${ip}`, 'whoami'],
        i
      ),
    };
  }

  if (archetype === 2) {
    // Archetype 2: Base64 encoded backup archive
    const base = `${TERMUX_HOME}/backups/${id}`;
    const shortBase = `~/backups/${id}`;
    const encoded = encodeB64(flag);
    const decoyEncoded = encodeB64('DECOY_OLD_TOKEN_NOT_FLAG');
    return {
      variantTag: 'Encoded Backup',
      subtitle: `Base64 Backup Audit · ${shortBase}`,
      briefing: `In "${topic}", an automated backup bundle sits inside ${shortBase}. One file holds a fake plaintext value while the real flag is Base64-encoded inside token.b64. Inspect the directory, decode the real payload, and submit it.`,
      tutorialSteps: [
        `Navigate to \`cd ${shortBase}\`.`,
        'List files using `ls -la` and inspect `token.b64` with `cat token.b64`.',
        `Decode the token with \`echo ${encoded} | base64 -d\`.`,
        `Submit the decoded flag with \`submit ${flag}\`.`,
      ],
      hints: [
        'Skip decoy `config.bak` — the real encoded token is inside `token.b64`.',
        'Use `base64 -d` to decode Base64 strings.',
        `Flag format: ${flag}`,
      ],
      initialFiles: {
        [`${base}/manifest.txt`]: {
          content: `Backup bundle ${id}\nFiles:\n- config.bak (legacy)\n- checksums.sha\n- token.b64 (encoded verification token)\n`,
        },
        [`${base}/config.bak`]: {
          content: `LEGACY_ENV=true\nOLD_ENCODED=${decoyEncoded}\n`,
        },
        [`${base}/checksums.sha`]: {
          content: 'd41d8cd98f00b204e9800998ecf8427e  manifest.txt\n',
        },
        [`${base}/token.b64`]: {
          content: `${encoded}\n`,
        },
      },
      objectives: [
        { id: `${id}-cat`, label: 'Inspect token.b64', check: { type: 'command_match', pattern: 'cat\\s+.*token\\.b64' } },
        { id: `${id}-b64`, label: 'Decode token with base64 -d', check: { type: 'command_match', pattern: 'base64\\s+(-d|--decode)' } },
        { id: `${id}-flag`, label: 'Submit decoded flag', check: { type: 'flag_submitted', flag } },
      ],
      quickCommands: mixCommands(
        [`cd ${shortBase}`, 'cat token.b64', `echo ${encoded} | base64 -d`],
        ['ls -la', 'cat manifest.txt', 'strings config.bak', 'cat checksums.sha', 'pwd', 'id', 'uname -a'],
        i
      ),
    };
  }

  if (archetype === 3) {
    // Archetype 3: Deep directory find hunt
    const base = `${TERMUX_HOME}/workspace/${id}`;
    const shortBase = `~/workspace/${id}`;
    const targetName = `audit-${num}.txt`;
    const targetPath = `${shortBase}/beta/archive/${targetName}`;
    return {
      variantTag: 'Deep File Hunt',
      subtitle: `Recursive Find Lab · ${shortBase}`,
      briefing: `In "${topic}", dozens of nested workspace subfolders exist under ${shortBase}. Instead of guessing blindly, use find to locate the real audit file tucked away beneath decoy configs, read it, and submit the flag.`,
      tutorialSteps: [
        `Search recursively with \`find ${shortBase} -name *audit*\`.`,
        `Read the discovered file using \`cat ${targetPath}\`.`,
        `Submit the flag with \`submit ${flag}\`.`,
      ],
      hints: [
        'Use wildcards (`*audit*`) with `find` to jump straight past decoy folders.',
        'Ignore `dummy.conf` and `temp.bak`.',
        `Flag format: ${flag}`,
      ],
      initialFiles: {
        [`${base}/alpha/index.txt`]: {
          content: 'Placeholder workspace index. Nothing secret stored here.\n',
        },
        [`${base}/beta/cache/temp.bak`]: {
          content: 'CACHE_OK=true\nEXPIRY=3600\n',
        },
        [`${base}/gamma/conf/dummy.conf`]: {
          content: 'mode=sandbox\ndebug=false\n# Decoy config\n',
        },
        [`${base}/beta/archive/${targetName}`]: {
          content: `Audit Record ${id} (${topic})\nVerified Host: ${ip}\nFLAG=${flag}\n`,
        },
      },
      objectives: [
        { id: `${id}-find`, label: `Locate ${targetName} with find`, check: { type: 'command_match', pattern: 'find\\s+.*workspace' } },
        { id: `${id}-cat`, label: `Inspect ${targetName}`, check: { type: 'command_match', pattern: `cat\\s+.*${targetName.replace('.', '\\.')}` } },
        { id: `${id}-flag`, label: 'Submit verification flag', check: { type: 'flag_submitted', flag } },
      ],
      quickCommands: mixCommands(
        [`find ${shortBase} -name *audit*`, `cat ${targetPath}`],
        [
          `ls ${shortBase}/alpha`,
          `cat ${shortBase}/alpha/index.txt`,
          `cat ${shortBase}/gamma/conf/dummy.conf`,
          `cat ${shortBase}/beta/cache/temp.bak`,
          'pwd',
          'echo check',
          'whoami',
          'ls ~/scripts',
        ],
        i
      ),
    };
  }

  // Archetype 4: Hybrid local target config + network recon
  const base = `${TERMUX_HOME}/targets/${id}`;
  const shortBase = `~/targets/${id}`;
  const actionCmd = track.actionCmd(ip);
  return {
    variantTag: 'Config + Recon',
    subtitle: `Local Config & ${track.category} · ${shortBase}`,
    briefing: `In "${topic}", inspect the local target config under ${shortBase} to confirm the right lab host (skip decoy.cfg), run your network audit command, and submit the verification flag.`,
    tutorialSteps: [
      `Read the target memo: \`cat ${shortBase}/target.cfg\`.`,
      `Confirm \`${track.pkg}\` is installed (or run \`pkg install ${track.pkg}\`).`,
      `Run \`${actionCmd}\` against the confirmed target host.`,
      `Submit the returned flag with \`submit ${flag}\`.`,
    ],
    hints: [
      `Ignore decoy.cfg — real target host is listed in ${shortBase}/target.cfg (${ip}).`,
      `Use \`curl http://${ip}/status\` to inspect the endpoint directly if needed.`,
      `Flag format: ${flag}`,
    ],
    initialFiles: {
      [`${base}/target.cfg`]: {
        content: `TARGET_IP=${ip}\nCATEGORY=${track.category}\nTOOL=${track.pkg}\nSTATUS_ENDPOINT=/status\n`,
      },
      [`${base}/decoy.cfg`]: {
        content: 'TARGET_IP=127.0.0.1\nNOTE=Inactive loopback sample — ignore this host.\n',
      },
      [`${base}/checklist.txt`]: {
        content: '1. Verify target.cfg\n2. Run required recon tool\n3. Ignore unrelated quick options\n',
      },
    },
    objectives: [
      { id: `${id}-cfg`, label: 'Inspect target.cfg', check: { type: 'command_match', pattern: 'cat\\s+.*target\\.cfg' } },
      { id: `${id}-pkg`, label: `Ensure ${track.pkg} is installed`, check: { type: 'pkg_installed', pkg: track.pkg } },
      { id: `${id}-act`, label: track.actionLabel(ip), check: { type: 'command_match', pattern: ip.replace(/\./g, '\\.') } },
      { id: `${id}-flag`, label: 'Submit verification flag', check: { type: 'flag_submitted', flag } },
    ],
    quickCommands: mixCommands(
      [`cat ${shortBase}/target.cfg`, `pkg install ${track.pkg}`, actionCmd, `curl http://${ip}/status`],
      [`cat ${shortBase}/decoy.cfg`, `cat ${shortBase}/checklist.txt`, 'pwd', 'cat /etc/hostname', 'ls ~/scripts', 'whoami'],
      i
    ),
  };
}

function makeSlug(idx: number, prefix: string): string {
  return `${prefix}-${String(idx + 1).padStart(2, '0')}`;
}

function generateTierMissions(
  tier: Difficulty,
  topics: string[],
  prefix: string,
  startOrder: number,
  baseXp: number,
  estMinutes: number
): MissionDef[] {
  const tracks = TRACKS[tier];
  return topics.map((topic, i) => {
    const track = tracks[i % tracks.length];
    const num = String(i + 1).padStart(2, '0');
    const ip = `${track.hosts[0]}.${Math.floor(i / 20) + 1}.${(i % 200) + 10}`;
    const flag = `RS{${prefix.toUpperCase()}_${num}_${topic.replace(/[^A-Za-z0-9]/g, '').slice(0, 6).toUpperCase()}}`;
    const id = makeSlug(i, prefix);

    const begVar =
      tier === 'Beginner'
        ? buildBeginnerVariation(i, id, num, topic, ip, flag, track)
        : null;

    const objectives: MissionDef['objectives'] = begVar
      ? begVar.objectives
      : (() => {
          const list: MissionDef['objectives'] = [];
          if (track.requiresRoot) {
            list.push({ id: `${id}-nh`, label: 'Enter NetHunter rootless mode (nh)', check: { type: 'mode', mode: 'nethunter' } });
          }
          list.push({ id: `${id}-pkg`, label: `Ensure ${track.pkg} is installed`, check: { type: 'pkg_installed', pkg: track.pkg } });
          list.push({
            id: `${id}-act`,
            label: track.actionLabel(ip),
            check: {
              type: 'command_match',
              pattern: track.pkg === 'tcpdump' ? 'tcpdump' : track.pkg === 'aircrack-ng' ? 'iwconfig|airodump-ng' : ip.replace(/\./g, '\\.'),
            },
          });
          list.push({ id: `${id}-flag`, label: 'Submit verification flag', check: { type: 'flag_submitted', flag } });
          return list;
        })();

    const defaultQuick = mixCommands(
      [
        ...(track.requiresRoot ? ['nh'] : []),
        `pkg install ${track.pkg}`,
        track.actionCmd(ip),
        `curl http://${ip}/status`,
      ],
      ['ls -la', 'pwd', 'whoami', `ping -c 1 ${ip}`, 'cat /etc/hostname'],
      i
    );

    return {
      id,
      order: startOrder + i,
      title: topic,
      subtitle: begVar ? begVar.subtitle : `${track.category} · Target ${ip}`,
      difficulty: tier,
      category: begVar ? begVar.variantTag : track.category,
      xpReward: baseXp + (i % 5) * 15,
      estimatedMinutes: estMinutes + (i % 3),
      requiresRootlessMode: track.requiresRoot,
      briefing: begVar ? begVar.briefing : track.briefingTemplate(topic, ip),
      tutorialSteps: begVar
        ? begVar.tutorialSteps
        : [
            ...(track.requiresRoot ? ['Run `nh` to activate rootless Kali NetHunter (uid=0).'] : []),
            `Confirm \`${track.pkg}\` is installed (or run \`pkg install ${track.pkg}\`).`,
            `Execute \`${track.actionCmd(ip)}\` to examine the simulated target.`,
            `Read the returned flag and run \`submit ${flag}\` (accuracy scores higher than speed).`,
          ],
      hints: begVar
        ? begVar.hints
        : [
            `Target host for this lab is ${ip}.`,
            `Use \`curl http://${ip}/status\` to check the diagnostic token if needed.`,
            `Flag format: ${flag}`,
          ],
      suggestedPackages: track.secondaryPkg ? [track.pkg, track.secondaryPkg] : [track.pkg],
      flag,
      mitigation: track.mitigation,
      releaseTag: tier === 'Expert' ? 'v2.0 Expert' : tier === 'Intermediate' ? 'v2.0 Core' : 'v2.0 Starter',
      initialFiles: begVar?.initialFiles,
      quickCommands: begVar ? begVar.quickCommands : defaultQuick,
      hosts: [
        {
          ip,
          hostname: `${id}.neo-veridia.lab`,
          role: `${track.category} Training Node`,
          os: tier === 'Expert' ? 'Hardened Linux 6.6' : tier === 'Intermediate' ? 'Debian 12 Lab' : 'Ubuntu 24.04 Lab',
          banner: `${topic} :: flag=${flag}`,
          ports: track.ports.map((p) => ({ ...p, protocol: 'tcp' as const, state: 'open' as const })),
          httpHeaders: {
            Server: track.ports[0]?.version ?? 'lab-httpd',
            'X-Training-Tier': tier,
          },
          httpPaths: {
            '/': `${topic} lab ready. Inspect /status for diagnostic token.`,
            '/status': `status=ok\nchallenge=${id}\ntier=${tier}\nflag=${flag}\nmitigation=${track.mitigation}`,
            '/robots.txt': 'Disallow: /status\nDisallow: /audit',
            '/audit': `audit_pass=true\nflag=${flag}`,
          },
          sqlEndpoint:
            track.pkg === 'sqlmap'
              ? {
                  path: '/login',
                  dbName: `${prefix}_db`,
                  table: 'audit_items',
                  columns: ['id', 'hash', 'flag'],
                  rows: [`1 | 5f4dcc3b5aa765d61d8327deb882cf99 | ${flag}`],
                }
              : undefined,
          packetCapture:
            track.pkg === 'tcpdump'
              ? [
                  `10:02:11.012 IP ${ip}.49122 > 10.10.0.42.80: HTTP GET /status`,
                  `    X-Audit-Token: ${flag}`,
                ]
              : undefined,
          wirelessAp:
            track.pkg === 'aircrack-ng'
              ? {
                  bssid: `AA:BB:CC:${num}:11:22`,
                  essid: `METRO_${prefix.toUpperCase()}_${num}`,
                  channel: 6 + (i % 11),
                  pwr: -45 - (i % 25),
                  encryption: i % 2 === 0 ? 'WPA2-PSK' : 'WPA3-Transition',
                  psk: `labkey-${num}!`,
                }
              : undefined,
        },
      ],
      objectives,
    };
  });
}

export const BEGINNER_CHALLENGES: MissionDef[] = generateTierMissions(
  'Beginner',
  BEGINNER_TOPICS,
  'beg',
  9,
  120,
  3
);

export const INTERMEDIATE_CHALLENGES: MissionDef[] = generateTierMissions(
  'Intermediate',
  INTERMEDIATE_TOPICS,
  'int',
  59,
  260,
  5
);

export const EXPERT_CHALLENGES: MissionDef[] = generateTierMissions(
  'Expert',
  EXPERT_TOPICS,
  'exp',
  109,
  480,
  7
);

/** Complete catalog: 8 flagship labs + 150 tiered + 30 FTP/MySQL (10 Beg / 10 Nov / 10 Exp) = 188 challenges */
export const ALL_MISSIONS: MissionDef[] = [
  ...CORE_MISSIONS,
  ...BEGINNER_CHALLENGES,
  ...INTERMEDIATE_CHALLENGES,
  ...EXPERT_CHALLENGES,
  ...FTP_MYSQL_CHALLENGES,
];

export function getMissionCounts(missions: MissionDef[]): Record<'All' | Difficulty, number> {
  return {
    All: missions.length,
    Beginner: missions.filter((m) => m.difficulty === 'Beginner').length,
    Intermediate: missions.filter((m) => m.difficulty === 'Intermediate').length,
    Expert: missions.filter((m) => m.difficulty === 'Expert').length,
  };
}
