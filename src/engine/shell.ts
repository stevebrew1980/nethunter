import {
  DISGUISES,
  HARDWARE_UPGRADES,
  TICKET_SHOP,
  VEHICLE_SHOP,
} from './cityEconomy';
import {
  CITY_DEVICES,
  CITY_DISTRICTS,
  findCityDeviceByTarget,
  getCityStats,
  isSmartHomeDeviceType,
  SIGNAL_META,
} from './cityWorld';
import { PACKAGES, SANDBOX_HOSTS } from './data';
import {
  runFtpCommand,
  runMysqlCommand,
  splitChainsOutsideQuotes,
  splitPipesOutsideQuotes,
  splitRedirOutsideQuotes,
} from './ftpMysqlSim';
import {
  CityCommandAction,
  CityDevice,
  CommandResult,
  LineTone,
  MissionDef,
  NetworkHost,
  PlayerProgress,
  SessionState,
  TerminalLine,
  TravelMode,
} from './types';
import {
  cloneVfs,
  createBaseFs,
  deleteNode,
  ensureDir,
  findPaths,
  getNode,
  normalizePath,
  ROOT_HOME,
  TERMUX_HOME,
  writeFile,
} from './vfs';

let lineCounter = 1;
export function mkLine(text: string, tone: LineTone = 'default'): TerminalLine {
  lineCounter += 1;
  return { id: `l-${lineCounter}`, text, tone };
}

export function getHome(mode: 'termux' | 'nethunter'): string {
  return mode === 'nethunter' ? ROOT_HOME : TERMUX_HOME;
}

export function formatPrompt(state: SessionState): string {
  const home = getHome(state.mode);
  const shortCwd = state.cwd === home ? '~' : state.cwd.startsWith(home + '/') ? '~' + state.cwd.slice(home.length) : state.cwd;
  if (state.mode === 'nethunter') {
    return `root@kali:${shortCwd}#`;
  }
  return `u0_a194@termux:${shortCwd}$`;
}

export function createInitialSession(
  mission: MissionDef,
  options?: {
    installedPackages?: string[];
    savedScripts?: Record<string, { content: string; executable: boolean }>;
    sandboxMode?: boolean;
    mode?: 'termux' | 'nethunter';
  }
): SessionState {
  const defaultPkgs = PACKAGES.filter((p) => p.installedByDefault).map((p) => p.id);
  const mergedPkgs = new Set<string>([...defaultPkgs, ...(options?.installedPackages ?? [])]);
  const mode = options?.mode ?? 'termux';
  const sandboxMode = options?.sandboxMode ?? false;

  return {
    mode,
    cwd: getHome(mode),
    fs: createBaseFs(sandboxMode ? null : mission, options?.savedScripts ?? {}),
    installedPackages: mergedPkgs,
    aptUpdated: false,
    history: [],
    missionId: mission.id,
    sandboxMode,
    cityMode: false,
    selectedCityDeviceId: null,
    discoveredHosts: [],
    completedObjectives: [],
    executedScriptsCount: 0,
    flagsSubmitted: [],
    commandCount: 0,
    errorCount: 0,
    wrongFlagAttempts: 0,
    hintsRevealed: 0,
    startedAtMs: Date.now(),
    env: {
      USER: mode === 'nethunter' ? 'root' : 'u0_a194',
      HOME: getHome(mode),
      PREFIX: '/data/data/com.termux/files/usr',
      SHELL: mode === 'nethunter' ? '/bin/bash' : '/data/data/com.termux/files/usr/bin/bash',
      TERM: 'xterm-256color',
      MODE: mode === 'nethunter' ? 'PROOT_ROOTLESS_UID0' : 'TERMUX_USER',
    },
    monitorInterfaceActive: false,
    capturedHandshake: false,
  };
}

function cityDeviceToHost(d: CityDevice): NetworkHost {
  return {
    ip: d.ip,
    hostname: d.hostname,
    role: `${d.vendor} ${d.deviceType} (${SIGNAL_META[d.signal].shortLabel})`,
    os: d.os,
    ports: d.ports,
    banner: `${d.name} :: ${d.vulnCategory}`,
    httpHeaders: {
      Server: d.ports[0]?.version ?? 'Embedded',
      'X-City-District': d.districtId,
      'X-Signal-Layer': SIGNAL_META[d.signal].shortLabel,
    },
    httpPaths: {
      '/': `${d.name} (${d.vulnCategory})\nInspect /status for audit summary and verification flag.`,
      '/status': `device=${d.name}\nvuln=${d.vulnCategory}\ndifficulty=${d.difficulty}\nflag=${d.flag}\nmitigation=${d.mitigation}`,
    },
  };
}

function getActiveHosts(mission: MissionDef, state: SessionState): NetworkHost[] {
  if (state.cityMode) {
    return CITY_DEVICES.map(cityDeviceToHost);
  }
  return state.sandboxMode ? SANDBOX_HOSTS : mission.hosts;
}

function expandEnv(input: string, state: SessionState): string {
  return input.replace(/\$([A-Z_][A-Z0-9_]*)/g, (_, key: string) => {
    if (key === 'HOME') return getHome(state.mode);
    if (key === 'USER') return state.mode === 'nethunter' ? 'root' : 'u0_a194';
    return state.env[key] ?? '';
  });
}

function tokenize(cmd: string): string[] {
  const tokens: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        cur += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (cur.length > 0) {
        tokens.push(cur);
        cur = '';
      }
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0) tokens.push(cur);
  return tokens;
}

function decodeBase64Safe(input: string): string {
  try {
    if (typeof atob === 'function') {
      return atob(input.trim());
    }
    return Buffer.from(input.trim(), 'base64').toString('utf8');
  } catch {
    return '[base64: invalid input]';
  }
}

function encodeBase64Safe(input: string): string {
  try {
    if (typeof btoa === 'function') {
      return btoa(input);
    }
    return Buffer.from(input, 'utf8').toString('base64');
  } catch {
    return '';
  }
}

function findHostByInput(target: string, hosts: NetworkHost[]): NetworkHost | null {
  const cleaned = target.replace(/^https?:\/\//i, '').split('/')[0].split(':')[0].trim();
  return hosts.find((h) => h.ip === cleaned || h.hostname === cleaned) ?? null;
}

function extractUrlPath(target: string): string {
  const withoutProto = target.replace(/^https?:\/\//i, '');
  const idx = withoutProto.indexOf('/');
  if (idx === -1) return '/';
  return withoutProto.slice(idx).split('?')[0] || '/';
}

function evaluateObjectives(mission: MissionDef, state: SessionState, rawCmd: string, commandSucceeded = true): string[] {
  if (state.sandboxMode) return [];
  const newly: string[] = [];
  for (const obj of mission.objectives) {
    if (state.completedObjectives.includes(obj.id)) continue;
    let passed = false;
    switch (obj.check.type) {
      case 'command_match': {
        if (!commandSucceeded) {
          passed = false;
          break;
        }
        const re = new RegExp(obj.check.pattern, 'i');
        passed = re.test(rawCmd.trim());
        break;
      }
      case 'pkg_installed':
        passed = state.installedPackages.has(obj.check.pkg);
        break;
      case 'mode':
        passed = state.mode === obj.check.mode;
        break;
      case 'file_exists':
        passed = getNode(state.fs, obj.check.path) !== null;
        break;
      case 'script_executed':
        passed = state.executedScriptsCount >= (obj.check.minCount ?? 1);
        break;
      case 'host_scanned':
        passed = state.discoveredHosts.includes(obj.check.ip);
        break;
      case 'flag_submitted':
        passed = state.flagsSubmitted.includes(obj.check.flag);
        break;
    }
    if (passed) {
      state.completedObjectives.push(obj.id);
      newly.push(obj.id);
    }
  }
  return newly;
}

function runSingleCommand(
  rawSegment: string,
  state: SessionState,
  mission: MissionDef,
  stdinText: string | null,
  depth = 0
): {
  lines: TerminalLine[];
  clear?: boolean;
  openEditorPath?: string;
  openEditorKind?: 'nano' | 'vi';
  modeSwitched?: 'termux' | 'nethunter';
  sound?: 'ok' | 'error' | 'root' | 'objective' | 'victory';
  switchToSandbox?: boolean;
  switchToCity?: boolean;
  selectedCityDeviceId?: string;
  auditedCityDevice?: CityDevice;
  cityAction?: CityCommandAction;
} {
  if (depth > 4) {
    return { lines: [mkLine('sh: recursion limit reached', 'crimson')], sound: 'error' };
  }

  // Handle variable assignments like TARGET="10.10.30.12"
  const assignMatch = rawSegment.trim().match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
  if (assignMatch) {
    const [, key, rawVal] = assignMatch;
    const unquoted = rawVal.trim().replace(/^["']|["']$/g, '');
    state.env[key] = expandEnv(unquoted, state);
    return { lines: [] };
  }

  const expanded = expandEnv(rawSegment.trim(), state);
  const tokens = tokenize(expanded);
  if (tokens.length === 0) return { lines: [] };

  const cmd = tokens[0];
  const args = tokens.slice(1);
  const home = getHome(state.mode);
  const hosts = getActiveHosts(mission, state);
  const lines: TerminalLine[] = [];

  const requireRoot = (toolName: string): boolean => {
    if (state.mode === 'nethunter') return true;
    lines.push(mkLine(`${toolName}: permission denied (requires simulated UID 0).`, 'crimson'));
    lines.push(mkLine(`Tip: Run 'nh' or 'proot-distro login kali' for rootless Kali NetHunter (no pre-rooted device needed).`, 'amber'));
    return false;
  };

  const requirePackage = (pkgId: string, binaryLabel?: string): boolean => {
    if (state.installedPackages.has(pkgId)) return true;
    lines.push(mkLine(`bash: ${binaryLabel ?? pkgId}: command not found`, 'crimson'));
    lines.push(mkLine(`Install it with: pkg install ${pkgId}`, 'amber'));
    return false;
  };

  // Direct script execution: ./script.sh or /path/to/script.sh
  if (cmd.startsWith('./') || (cmd.includes('/') && (cmd.endsWith('.sh') || cmd.endsWith('.py')))) {
    const scriptPath = normalizePath(cmd, state.cwd, home);
    const node = getNode(state.fs, scriptPath);
    if (!node || node.type !== 'file') {
      return { lines: [mkLine(`bash: ${cmd}: No such file or directory`, 'crimson')], sound: 'error' };
    }
    if (!node.executable) {
      return {
        lines: [
          mkLine(`bash: ${cmd}: Permission denied`, 'crimson'),
          mkLine(`Run: chmod +x ${cmd}`, 'amber'),
        ],
        sound: 'error',
      };
    }
    if (cmd.endsWith('.py')) {
      return runPythonScript(node.content ?? '', scriptPath, state, mission, depth);
    }
    return runBashScript(node.content ?? '', scriptPath, state, mission, depth);
  }

  switch (cmd) {
    case 'help': {
      lines.push(mkLine('Termux + NetHunter Rootless Command Reference', 'header'));
      lines.push(mkLine('  Core FS     : ls [-la], cd, pwd, cat, find, mkdir, touch, rm, cp, mv, chmod, grep, base64', 'default'));
      lines.push(mkLine('  Packages    : pkg update | upgrade | install <name> | remove <name> | search | list-installed', 'default'));
      lines.push(mkLine('  Rootless NH : nh  |  proot-distro login kali  |  tsu  |  id  |  exit', 'phosphor'));
      lines.push(mkLine('  Scripting   : nano <file>, vi <file>, bash <file.sh>, python3 <file.py>, ./<script>', 'cyan'));
      lines.push(mkLine('  Security    : nmap, ping, curl, gobuster, sqlmap, john, hashcat, hydra, nikto, tcpdump, iwconfig, airodump-ng, aircrack-ng, nc, ftp, mysql', 'amber'));
      lines.push(mkLine('  Open World  : city [stats|districts|list|audit <ip>], wifi-scan, bt-scan, cell-scan', 'cyan'));
      lines.push(mkLine('  Game        : objectives, hint, submit <RS{FLAG}>, sandbox, clear', 'default'));
      return { lines, sound: 'ok' };
    }

    case 'clear':
      return { lines: [], clear: true };

    case 'pwd':
      return { lines: [mkLine(state.cwd, 'default')], sound: 'ok' };

    case 'whoami':
      return { lines: [mkLine(state.mode === 'nethunter' ? 'root' : 'u0_a194', state.mode === 'nethunter' ? 'amber' : 'phosphor')], sound: 'ok' };

    case 'id':
      if (state.mode === 'nethunter') {
        lines.push(mkLine('uid=0(root) gid=0(root) groups=0(root) [PRoot syscall emulation — host Android unrooted]', 'amber'));
      } else {
        lines.push(mkLine('uid=10194(u0_a194) gid=10194(u0_a194) groups=3003(inet),9997(everybody)', 'phosphor'));
      }
      return { lines, sound: 'ok' };

    case 'uname':
      if (args.includes('-a')) {
        lines.push(
          mkLine(
            state.mode === 'nethunter'
              ? 'Linux kali-nethunter 6.1.75-android14-proot #1 SMP PREEMPT aarch64 GNU/Linux'
              : 'Linux localhost 6.1.75-android14 #1 SMP PREEMPT aarch64 Android',
            'default'
          )
        );
      } else {
        lines.push(mkLine('Linux', 'default'));
      }
      return { lines, sound: 'ok' };

    case 'date':
      return { lines: [mkLine(new Date().toUTCString(), 'default')], sound: 'ok' };

    case 'history':
      state.history.slice(-20).forEach((entry, i) => {
        lines.push(mkLine(`${String(i + 1).padStart(3, ' ')}  ${entry}`, 'muted'));
      });
      return { lines, sound: 'ok' };

    case 'env':
      for (const [k, v] of Object.entries(state.env)) {
        lines.push(mkLine(`${k}=${v}`, 'default'));
      }
      return { lines, sound: 'ok' };

    case 'echo':
      return { lines: [mkLine(args.join(' '), 'default')], sound: 'ok' };

    case 'ls': {
      const showAll = args.some((a) => a.startsWith('-') && a.includes('a'));
      const longFmt = args.some((a) => a.startsWith('-') && a.includes('l'));
      const pathArgs = args.filter((a) => !a.startsWith('-'));
      const targetPath = pathArgs[0] ? normalizePath(pathArgs[0], state.cwd, home) : state.cwd;
      const node = getNode(state.fs, targetPath);
      if (!node) {
        return { lines: [mkLine(`ls: cannot access '${pathArgs[0]}': No such file or directory`, 'crimson')], sound: 'error' };
      }
      if (node.type === 'file') {
        const name = targetPath.split('/').pop() ?? targetPath;
        return { lines: [mkLine(longFmt ? `-${node.permissions} 1 ${node.owner} ${node.owner} ${(node.content ?? '').length} ${name}` : name, 'default')], sound: 'ok' };
      }
      const names = Object.keys(node.children ?? {})
        .filter((n) => showAll || !n.startsWith('.'))
        .sort();
      if (names.length === 0) {
        return { lines: [mkLine('', 'muted')], sound: 'ok' };
      }
      if (longFmt) {
        lines.push(mkLine(`total ${names.length * 4}`, 'muted'));
        for (const n of names) {
          const child = node.children![n];
          const prefix = child.type === 'dir' ? 'd' : '-';
          const size = child.type === 'dir' ? 4096 : (child.content ?? '').length;
          const tone: LineTone = child.type === 'dir' ? 'cyan' : child.executable ? 'phosphor' : n.startsWith('.') ? 'muted' : 'default';
          lines.push(
            mkLine(`${prefix}${child.permissions} 1 ${child.owner.padEnd(7)} ${String(size).padStart(5)} ${n}${child.type === 'dir' ? '/' : ''}`, tone)
          );
        }
      } else {
        const rendered = names.map((n) => (node.children![n].type === 'dir' ? `${n}/` : n)).join('  ');
        lines.push(mkLine(rendered, 'default'));
      }
      return { lines, sound: 'ok' };
    }

    case 'cd': {
      const target = args[0] ?? '~';
      const abs = normalizePath(target, state.cwd, home);
      const node = getNode(state.fs, abs);
      if (!node) {
        return { lines: [mkLine(`cd: ${target}: No such file or directory`, 'crimson')], sound: 'error' };
      }
      if (node.type !== 'dir') {
        return { lines: [mkLine(`cd: ${target}: Not a directory`, 'crimson')], sound: 'error' };
      }
      state.cwd = abs;
      return { lines: [], sound: 'ok' };
    }

    case 'cat':
    case 'head':
    case 'tail': {
      if (args.length === 0 && stdinText !== null) {
        const rows = stdinText.split('\n');
        const out = cmd === 'head' ? rows.slice(0, 10) : cmd === 'tail' ? rows.slice(-10) : rows;
        return { lines: out.map((r) => mkLine(r, 'default')), sound: 'ok' };
      }
      const target = args.find((a) => !a.startsWith('-'));
      if (!target) {
        return { lines: [mkLine(`${cmd}: missing file operand`, 'crimson')], sound: 'error' };
      }
      const abs = normalizePath(target, state.cwd, home);
      const node = getNode(state.fs, abs);
      if (!node) {
        return { lines: [mkLine(`${cmd}: ${target}: No such file or directory`, 'crimson')], sound: 'error' };
      }
      if (node.type === 'dir') {
        return { lines: [mkLine(`${cmd}: ${target}: Is a directory`, 'crimson')], sound: 'error' };
      }
      if (node.requiresRootToRead && state.mode !== 'nethunter') {
        lines.push(mkLine(`${cmd}: ${target}: Permission denied`, 'crimson'));
        lines.push(mkLine('Hint: Enter rootless NetHunter mode with `nh` or `tsu` to inspect privileged paths.', 'amber'));
        return { lines, sound: 'error' };
      }
      const rawLines = (node.content ?? '').replace(/\n$/, '').split('\n');
      const sliced = cmd === 'head' ? rawLines.slice(0, 10) : cmd === 'tail' ? rawLines.slice(-10) : rawLines;
      return { lines: sliced.map((l) => mkLine(l, 'default')), sound: 'ok' };
    }

    case 'grep': {
      const pattern = args.find((a) => !a.startsWith('-'));
      if (!pattern) return { lines: [mkLine('Usage: grep [-i] <pattern> [file]', 'amber')], sound: 'error' };
      const caseInsensitive = args.includes('-i');
      const fileArg = args.filter((a) => !a.startsWith('-'))[1];
      let source = stdinText ?? '';
      if (fileArg) {
        const abs = normalizePath(fileArg, state.cwd, home);
        const node = getNode(state.fs, abs);
        if (!node || node.type !== 'file') {
          return { lines: [mkLine(`grep: ${fileArg}: No such file`, 'crimson')], sound: 'error' };
        }
        source = node.content ?? '';
      }
      const re = new RegExp(pattern, caseInsensitive ? 'i' : '');
      const matches = source.split('\n').filter((line) => re.test(line));
      return {
        lines: matches.length ? matches.map((m) => mkLine(m, 'phosphor')) : [],
        sound: 'ok',
      };
    }

    case 'strings': {
      const target = args[0];
      let text = stdinText ?? '';
      if (target) {
        const node = getNode(state.fs, normalizePath(target, state.cwd, home));
        if (!node || node.type !== 'file') return { lines: [mkLine(`strings: ${target}: No such file`, 'crimson')], sound: 'error' };
        text = node.content ?? '';
      }
      return { lines: text.split('\n').filter((l) => l.trim().length >= 4).map((l) => mkLine(l, 'default')), sound: 'ok' };
    }

    case 'base64': {
      const isDecode = args.includes('-d') || args.includes('--decode');
      const input = stdinText ?? args.filter((a) => !a.startsWith('-')).join(' ');
      if (!input.trim()) {
        return { lines: [mkLine('Usage: echo <text> | base64 -d', 'amber')], sound: 'error' };
      }
      const out = isDecode ? decodeBase64Safe(input) : encodeBase64Safe(input);
      return { lines: [mkLine(out, 'phosphor')], sound: 'ok' };
    }

    case 'mkdir': {
      const target = args.find((a) => !a.startsWith('-'));
      if (!target) return { lines: [mkLine('mkdir: missing operand', 'crimson')], sound: 'error' };
      ensureDir(state.fs, normalizePath(target, state.cwd, home), state.mode === 'nethunter' ? 'root' : 'u0_a194');
      return { lines: [], sound: 'ok' };
    }

    case 'touch': {
      const target = args[0];
      if (!target) return { lines: [mkLine('touch: missing file operand', 'crimson')], sound: 'error' };
      const abs = normalizePath(target, state.cwd, home);
      if (!getNode(state.fs, abs)) {
        writeFile(state.fs, abs, '', { owner: state.mode === 'nethunter' ? 'root' : 'u0_a194' });
      }
      return { lines: [], sound: 'ok' };
    }

    case 'rm': {
      const target = args.find((a) => !a.startsWith('-'));
      if (!target) return { lines: [mkLine('rm: missing operand', 'crimson')], sound: 'error' };
      const ok = deleteNode(state.fs, normalizePath(target, state.cwd, home));
      return ok
        ? { lines: [], sound: 'ok' }
        : { lines: [mkLine(`rm: cannot remove '${target}': No such file or directory`, 'crimson')], sound: 'error' };
    }

    case 'cp': {
      if (args.length < 2) return { lines: [mkLine('cp: missing destination operand', 'crimson')], sound: 'error' };
      const src = getNode(state.fs, normalizePath(args[0], state.cwd, home));
      if (!src || src.type !== 'file') return { lines: [mkLine(`cp: ${args[0]}: No such file`, 'crimson')], sound: 'error' };
      writeFile(state.fs, normalizePath(args[1], state.cwd, home), src.content ?? '', { executable: src.executable });
      return { lines: [], sound: 'ok' };
    }

    case 'mv': {
      if (args.length < 2) return { lines: [mkLine('mv: missing destination operand', 'crimson')], sound: 'error' };
      const srcAbs = normalizePath(args[0], state.cwd, home);
      const src = getNode(state.fs, srcAbs);
      if (!src || src.type !== 'file') return { lines: [mkLine(`mv: ${args[0]}: No such file`, 'crimson')], sound: 'error' };
      writeFile(state.fs, normalizePath(args[1], state.cwd, home), src.content ?? '', { executable: src.executable });
      deleteNode(state.fs, srcAbs);
      return { lines: [], sound: 'ok' };
    }

    case 'chmod': {
      if (args.length < 2) return { lines: [mkLine('Usage: chmod +x <file>', 'amber')], sound: 'error' };
      const modeArg = args[0];
      const abs = normalizePath(args[1], state.cwd, home);
      const node = getNode(state.fs, abs);
      if (!node || node.type !== 'file') return { lines: [mkLine(`chmod: cannot access '${args[1]}': No such file`, 'crimson')], sound: 'error' };
      if (modeArg.includes('+x') || modeArg === '755' || modeArg === '777') {
        node.executable = true;
        node.permissions = 'rwxr-xr-x';
      } else if (modeArg.includes('-x') || modeArg === '644') {
        node.executable = false;
        node.permissions = 'rw-r--r--';
      }
      return { lines: [mkLine(`permissions updated: ${args[1]} (${node.permissions})`, 'muted')], sound: 'ok' };
    }

    case 'find': {
      const start = args[0] && !args[0].startsWith('-') ? normalizePath(args[0], state.cwd, home) : state.cwd;
      const permIdx = args.indexOf('-perm');
      const nameIdx = args.indexOf('-name');
      if (permIdx !== -1 && args[permIdx + 1]?.includes('4000')) {
        const suids = findPaths(state.fs, start, (_, __, n) => n.permissions.includes('s'));
        return { lines: suids.map((p) => mkLine(p, 'amber')), sound: 'ok' };
      }
      if (nameIdx !== -1 && args[nameIdx + 1]) {
        const pat = args[nameIdx + 1].replace(/\*/g, '.*');
        const re = new RegExp(`^${pat}$`, 'i');
        const hits = findPaths(state.fs, start, (_, name) => re.test(name));
        return { lines: hits.map((p) => mkLine(p, 'default')), sound: 'ok' };
      }
      const all = findPaths(state.fs, start, () => true).slice(0, 40);
      return { lines: all.map((p) => mkLine(p, 'muted')), sound: 'ok' };
    }

    case 'nano':
    case 'edit': {
      const fileArg = args[0] ?? '~/scripts/custom.sh';
      const abs = normalizePath(fileArg, state.cwd, home);
      if (!getNode(state.fs, abs)) {
        const starter = abs.endsWith('.py') ? '#!/usr/bin/env python3\nprint("Hello from Termux Python")\n' : '#!/data/data/com.termux/files/usr/bin/bash\necho "Hello from Termux"\n';
        writeFile(state.fs, abs, starter, { executable: true });
      }
      return { lines: [mkLine(`Opening editor: ${abs}`, 'cyan')], openEditorPath: abs, openEditorKind: 'nano', sound: 'ok' };
    }

    case 'vi':
    case 'vim': {
      if (!requirePackage('vi', cmd)) return { lines, sound: 'error' };
      const fileArg = args[0] ?? '~/scripts/custom.sh';
      const abs = normalizePath(fileArg, state.cwd, home);
      if (!getNode(state.fs, abs)) {
        const starter = abs.endsWith('.py')
          ? '#!/usr/bin/env python3\nprint("Hello from Termux Python")\n'
          : '#!/data/data/com.termux/files/usr/bin/bash\necho "Hello from Termux"\n';
        writeFile(state.fs, abs, starter, { executable: true });
      }
      return { lines: [mkLine(`Opening vi: ${abs}`, 'cyan')], openEditorPath: abs, openEditorKind: 'vi', sound: 'ok' };
    }

    case 'bash':
    case 'sh': {
      if (!args[0]) return { lines: [mkLine('Usage: bash <script.sh>', 'amber')], sound: 'error' };
      const abs = normalizePath(args[0], state.cwd, home);
      const node = getNode(state.fs, abs);
      if (!node || node.type !== 'file') return { lines: [mkLine(`bash: ${args[0]}: No such file or directory`, 'crimson')], sound: 'error' };
      return runBashScript(node.content ?? '', abs, state, mission, depth);
    }

    case 'python':
    case 'python3': {
      if (!requirePackage('python', 'python3')) return { lines, sound: 'error' };
      if (!args[0]) return { lines: [mkLine('Python 3.12.7 on Android Termux. Usage: python3 <script.py>', 'cyan')], sound: 'ok' };
      if (args[0] === '-c' && args[1]) {
        return runPythonScript(args.slice(1).join(' '), '<stdin>', state, mission, depth);
      }
      const abs = normalizePath(args[0], state.cwd, home);
      const node = getNode(state.fs, abs);
      if (!node || node.type !== 'file') return { lines: [mkLine(`python3: can't open file '${args[0]}': No such file`, 'crimson')], sound: 'error' };
      return runPythonScript(node.content ?? '', abs, state, mission, depth);
    }

    case 'nh':
    case 'nethunter':
    case 'tsu':
    case 'proot-distro': {
      if (cmd === 'proot-distro' && args[0] !== 'login') {
        lines.push(mkLine('proot-distro list: kali-nethunter (rootless ARM64 container)', 'cyan'));
        lines.push(mkLine('Run: proot-distro login kali', 'default'));
        return { lines, sound: 'ok' };
      }
      if (state.mode === 'nethunter') {
        return { lines: [mkLine('Already inside Kali NetHunter PRoot container (uid=0). Type `exit` to return to Termux.', 'amber')], sound: 'ok' };
      }
      state.mode = 'nethunter';
      state.cwd = ROOT_HOME;
      state.env.USER = 'root';
      state.env.HOME = ROOT_HOME;
      state.env.MODE = 'PROOT_ROOTLESS_UID0';
      lines.push(mkLine('[*] Launching Kali NetHunter Rootless via PRoot ptrace syscall translation...', 'cyan'));
      lines.push(mkLine('[+] Host Android device remains unrooted. Simulated UID mapped to 0 (root).', 'phosphor'));
      lines.push(mkLine('Kali GNU/Linux Rolling — Type `exit` to return to Termux user shell.', 'muted'));
      return { lines, modeSwitched: 'nethunter', sound: 'root' };
    }

    case 'sudo': {
      if (args.length === 0) return { lines: [mkLine('Usage: sudo <command> (or enter NetHunter with `nh`)', 'amber')], sound: 'error' };
      lines.push(mkLine('[sudo] PRoot rootless elevation active for this command.', 'amber'));
      const savedMode = state.mode;
      state.mode = 'nethunter';
      const inner = runSingleCommand(args.join(' '), state, mission, stdinText, depth + 1);
      state.mode = savedMode;
      return { ...inner, lines: [...lines, ...inner.lines] };
    }

    case 'exit': {
      if (state.mode === 'nethunter') {
        state.mode = 'termux';
        state.cwd = TERMUX_HOME;
        state.env.USER = 'u0_a194';
        state.env.HOME = TERMUX_HOME;
        state.env.MODE = 'TERMUX_USER';
        return {
          lines: [mkLine('Exited Kali NetHunter PRoot container. Back in Termux ($).', 'muted')],
          modeSwitched: 'termux',
          sound: 'ok',
        };
      }
      return { lines: [mkLine('Use Esc or Pause menu to exit the active lab.', 'muted')], sound: 'ok' };
    }

    case 'pkg':
    case 'apt':
    case 'apt-get': {
      const sub = args[0];
      if (!sub || sub === 'help') {
        lines.push(mkLine('Usage: pkg <update | upgrade | install | remove | search | list-installed>', 'cyan'));
        return { lines, sound: 'ok' };
      }
      if (sub === 'update') {
        state.aptUpdated = true;
        lines.push(mkLine('Hit:1 https://packages.termux.dev/apt/termux-main stable InRelease', 'muted'));
        lines.push(mkLine('Hit:2 https://kali.download/kali kali-rolling InRelease', 'muted'));
        lines.push(mkLine(`Reading package lists... Done (${PACKAGES.length} lab packages indexed)`, 'phosphor'));
        return { lines, sound: 'ok' };
      }
      if (sub === 'upgrade') {
        lines.push(mkLine('Reading package lists... Done', 'muted'));
        lines.push(mkLine('All Termux and NetHunter packages are up to date.', 'phosphor'));
        return { lines, sound: 'ok' };
      }
      if (sub === 'list-installed' || sub === 'list') {
        const list = [...state.installedPackages].sort();
        lines.push(mkLine(`Listing installed packages (${list.length}):`, 'header'));
        for (const id of list) {
          const meta = PACKAGES.find((p) => p.id === id);
          lines.push(mkLine(`  ${id.padEnd(14)} ${meta?.version ?? '1.0'}  ${meta?.category ?? ''}`, 'default'));
        }
        return { lines, sound: 'ok' };
      }
      if (sub === 'search') {
        const term = (args[1] ?? '').toLowerCase();
        const hits = PACKAGES.filter(
          (p) => !term || p.id.includes(term) || p.description.toLowerCase().includes(term) || p.category.includes(term)
        );
        for (const p of hits) {
          const mark = state.installedPackages.has(p.id) ? '[installed]' : '[available]';
          lines.push(mkLine(`${p.id.padEnd(14)} ${mark.padEnd(12)} ${p.description}`, state.installedPackages.has(p.id) ? 'phosphor' : 'default'));
        }
        return { lines, sound: 'ok' };
      }
      if (sub === 'install') {
        const targets = args.slice(1).filter((a) => !a.startsWith('-'));
        if (targets.length === 0) return { lines: [mkLine('pkg install: specify package name(s)', 'crimson')], sound: 'error' };
        let anyError = false;
        for (const rawPkg of targets) {
          const pkgAliases: Record<string, string> = {
            python3: 'python',
            nc: 'netcat',
            'netcat-openbsd': 'netcat',
            mariadb: 'mysql',
            'mysql-client': 'mysql',
            'mariadb-client': 'mysql',
            'inetutils-ftp': 'ftp',
            lftp: 'ftp',
            'openssl-tool': 'openssl',
            wireshark: 'tshark',
            'wireshark-tshark': 'tshark',
            msf: 'metasploit',
            msfconsole: 'metasploit',
            'metasploit-framework': 'metasploit',
            peass: 'linpeas',
            exploitdb: 'searchsploit',
            go: 'golang',
            ssh: 'openssh',
            strings: 'binutils',
          };
          const pkgId = pkgAliases[rawPkg] ?? rawPkg;
          const found = PACKAGES.find((p) => p.id === pkgId);
          if (!found) {
            lines.push(mkLine(`E: Unable to locate package ${rawPkg}`, 'crimson'));
            anyError = true;
            continue;
          }
          if (state.installedPackages.has(found.id)) {
            lines.push(mkLine(`${found.name} is already the newest version (${found.version}).`, 'muted'));
          } else {
            state.installedPackages.add(found.id);
            lines.push(mkLine(`Fetched ${found.size} for ${found.name} (${found.version})`, 'muted'));
            lines.push(mkLine(`Setting up ${found.name} ... done. Try: ${found.commandHint}`, 'phosphor'));
          }
        }
        return { lines, sound: anyError ? 'error' : 'ok' };
      }
      if (sub === 'remove' || sub === 'uninstall') {
        const targets = args.slice(1).filter((a) => !a.startsWith('-'));
        for (const id of targets) {
          if (['coreutils', 'bash'].includes(id)) {
            lines.push(mkLine(`Refusing to remove essential package '${id}'.`, 'crimson'));
          } else if (state.installedPackages.delete(id)) {
            lines.push(mkLine(`Removed ${id}.`, 'amber'));
          } else {
            lines.push(mkLine(`Package '${id}' is not installed.`, 'muted'));
          }
        }
        return { lines, sound: 'ok' };
      }
      return { lines: [mkLine(`Unknown pkg operation '${sub}'. Try: pkg help`, 'amber')], sound: 'error' };
    }

    case 'ifconfig':
    case 'ip': {
      lines.push(mkLine('wlan0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500', 'cyan'));
      lines.push(mkLine('        inet 10.10.0.42  netmask 255.255.0.0  broadcast 10.10.255.255', 'default'));
      lines.push(mkLine('lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536', 'muted'));
      lines.push(mkLine('        inet 127.0.0.1  netmask 255.0.0.0', 'muted'));
      if (state.monitorInterfaceActive) {
        lines.push(mkLine('wlan0mon: flags=4163<UP,RUNNING>  mode Monitor (virtual lab radio)', 'amber'));
      }
      return { lines, sound: 'ok' };
    }

    case 'iwconfig': {
      const ap = hosts.find((h) => h.wirelessAp)?.wirelessAp;
      lines.push(mkLine(`wlan0     IEEE 802.11  Mode:${state.monitorInterfaceActive ? 'Monitor' : 'Managed'}  Lab-Radio:Virtual`, 'cyan'));
      if (ap) {
        lines.push(mkLine(`          Nearby AP: ${ap.essid}  BSSID:${ap.bssid}  CH:${ap.channel}  ${ap.encryption}`, 'phosphor'));
      }
      return { lines, sound: 'ok' };
    }

    case 'ping': {
      const target = args.find((a) => !a.startsWith('-') && !/^\d+$/.test(a));
      if (!target) return { lines: [mkLine('Usage: ping [-c 1] <host>', 'amber')], sound: 'error' };
      const host = findHostByInput(target, hosts);
      if (!host) {
        return { lines: [mkLine(`ping: ${target}: Destination Host Unreachable (outside current lab subnet)`, 'crimson')], sound: 'error' };
      }
      if (!state.discoveredHosts.includes(host.ip)) state.discoveredHosts.push(host.ip);
      lines.push(mkLine(`PING ${host.ip} (${host.hostname}) 56(84) bytes of data.`, 'default'));
      lines.push(mkLine(`64 bytes from ${host.ip}: icmp_seq=1 ttl=64 time=1.4 ms`, 'phosphor'));
      lines.push(mkLine('1 packets transmitted, 1 received, 0% packet loss', 'muted'));
      return { lines, sound: 'ok' };
    }

    case 'nmap': {
      if (!requirePackage('nmap')) return { lines, sound: 'error' };
      const target = args.find((a) => !a.startsWith('-'));
      if (!target) return { lines: [mkLine('Usage: nmap [-sV] <ip or hostname>', 'amber')], sound: 'error' };
      const host = findHostByInput(target, hosts);
      if (!host) {
        const available = hosts.map((h) => h.ip).join(', ');
        lines.push(mkLine(`Note: Host '${target}' seems down. Active lab hosts: ${available}`, 'amber'));
        return { lines, sound: 'error' };
      }
      if (!state.discoveredHosts.includes(host.ip)) state.discoveredHosts.push(host.ip);
      lines.push(mkLine(`Starting Nmap 7.95 (isolated ethical lab) at ${new Date().toISOString().slice(11, 19)} UTC`, 'muted'));
      lines.push(mkLine(`Nmap scan report for ${host.hostname} (${host.ip})`, 'cyan'));
      lines.push(mkLine(`Host is up (0.0021s latency). OS: ${host.os}`, 'default'));
      lines.push(mkLine('PORT     STATE     SERVICE   VERSION', 'header'));
      for (const p of host.ports) {
        lines.push(
          mkLine(
            `${`${p.port}/${p.protocol}`.padEnd(9)}${p.state.padEnd(10)}${p.service.padEnd(10)}${p.version}`,
            p.state === 'open' ? 'phosphor' : 'amber'
          )
        );
      }
      if (host.banner) {
        lines.push(mkLine(`Banner: ${host.banner}`, 'amber'));
      }
      lines.push(mkLine('Nmap done: 1 IP address (1 host up) scanned in 0.42s', 'muted'));
      return { lines, sound: 'ok' };
    }

    case 'nc':
    case 'netcat': {
      if (!requirePackage('netcat', 'nc')) return { lines, sound: 'error' };
      const host = args[0] ? findHostByInput(args[0], hosts) : null;
      if (!host) return { lines: [mkLine('Usage: nc <ip> <port>', 'amber')], sound: 'error' };
      if (!state.discoveredHosts.includes(host.ip)) state.discoveredHosts.push(host.ip);
      lines.push(mkLine(`Connection to ${host.ip} ${args[1] ?? '80'} port succeeded!`, 'phosphor'));
      lines.push(mkLine(host.banner ?? `${host.hostname} ready.`, 'default'));
      return { lines, sound: 'ok' };
    }

    case 'curl': {
      if (!requirePackage('curl')) return { lines, sound: 'error' };
      const urlArg = args.find((a) => !a.startsWith('-'));
      if (!urlArg) return { lines: [mkLine('Usage: curl [-i] http://<ip>/<path>', 'amber')], sound: 'error' };
      const includeHeaders = args.includes('-i') || args.includes('-I');
      const host = findHostByInput(urlArg, hosts);
      if (!host) return { lines: [mkLine(`curl: (6) Could not resolve host in lab: ${urlArg}`, 'crimson')], sound: 'error' };
      if (!state.discoveredHosts.includes(host.ip)) state.discoveredHosts.push(host.ip);
      const path = extractUrlPath(urlArg);
      const body = host.httpPaths?.[path];
      if (includeHeaders) {
        lines.push(mkLine(`HTTP/1.1 ${body ? '200 OK' : '404 Not Found'}`, body ? 'phosphor' : 'crimson'));
        for (const [hk, hv] of Object.entries(host.httpHeaders ?? { Server: 'lab-httpd/2.4' })) {
          lines.push(mkLine(`${hk}: ${hv}`, 'cyan'));
        }
        lines.push(mkLine('', 'default'));
      }
      if (!body) {
        lines.push(mkLine(`404 Not Found: ${path}`, 'crimson'));
        return { lines, sound: 'error' };
      }
      for (const l of body.split('\n')) {
        lines.push(mkLine(l, l.includes('RS{') ? 'amber' : 'default'));
      }
      return { lines, sound: 'ok' };
    }

    case 'gobuster': {
      if (!requirePackage('gobuster')) return { lines, sound: 'error' };
      const urlArg = args.find((a) => a.includes('http') || a.includes('10.'));
      const host = urlArg ? findHostByInput(urlArg, hosts) : hosts[0];
      if (!host || !host.httpPaths) {
        return { lines: [mkLine('gobuster: no web routes discovered on target', 'amber')], sound: 'error' };
      }
      if (!state.discoveredHosts.includes(host.ip)) state.discoveredHosts.push(host.ip);
      lines.push(mkLine(`Gobuster v3.6.0 :: Target http://${host.ip}`, 'cyan'));
      for (const route of Object.keys(host.httpPaths)) {
        if (route === '/') continue;
        lines.push(mkLine(`${route.padEnd(18)} (Status: 200) [Size: ${host.httpPaths[route].length}]`, 'phosphor'));
      }
      return { lines, sound: 'ok' };
    }

    case 'nikto': {
      if (!requirePackage('nikto')) return { lines, sound: 'error' };
      const urlArg = args.find((a) => a.includes('http') || a.includes('10.'));
      const host = urlArg ? findHostByInput(urlArg, hosts) : hosts[0];
      if (!host) return { lines: [mkLine('Usage: nikto -h http://<ip>', 'amber')], sound: 'error' };
      lines.push(mkLine(`- Nikto v2.5.0 :: Scanning ${host.ip}`, 'cyan'));
      lines.push(mkLine(`+ Server: ${host.httpHeaders?.Server ?? 'Apache/2.4'}`, 'default'));
      if (host.sqlEndpoint) {
        lines.push(mkLine(`+ OSVDB-3092: ${host.sqlEndpoint.path} appears vulnerable to unescaped SQL input.`, 'amber'));
      }
      lines.push(mkLine('+ Scan completed safely inside isolated training lab.', 'muted'));
      return { lines, sound: 'ok' };
    }

    case 'sqlmap': {
      if (!requirePackage('sqlmap')) return { lines, sound: 'error' };
      const urlArg = args.find((a) => a.includes('http') || a.includes('10.'));
      const host = urlArg ? findHostByInput(urlArg, hosts) : hosts.find((h) => h.sqlEndpoint);
      if (!host?.sqlEndpoint) {
        return { lines: [mkLine('sqlmap: target parameter does not appear injectable in this lab.', 'amber')], sound: 'error' };
      }
      if (!state.discoveredHosts.includes(host.ip)) state.discoveredHosts.push(host.ip);
      lines.push(mkLine(`[INFO] testing GET parameter 'user' on http://${host.ip}${host.sqlEndpoint.path}`, 'cyan'));
      lines.push(mkLine(`[INFO] target DBMS appears to be MariaDB 10.6`, 'phosphor'));
      if (args.includes('--dump')) {
        lines.push(mkLine(`Database: ${host.sqlEndpoint.dbName} | Table: ${host.sqlEndpoint.table}`, 'header'));
        lines.push(mkLine(host.sqlEndpoint.columns.join(' | '), 'muted'));
        for (const r of host.sqlEndpoint.rows) {
          lines.push(mkLine(r, 'amber'));
        }
        writeFile(state.fs, `${home}/hash.txt`, 'admin:5f4dcc3b5aa765d61d8327deb882cf99\n');
        lines.push(mkLine(`[+] Extracted hash saved to ${home}/hash.txt`, 'phosphor'));
      } else {
        lines.push(mkLine('Hint: re-run with `--dump` to enumerate table entries.', 'amber'));
      }
      return { lines, sound: 'ok' };
    }

    case 'ftp': {
      if (!requirePackage('ftp')) return { lines, sound: 'error' };
      return runFtpCommand(args, state, hosts, home);
    }

    case 'mysql':
    case 'mariadb': {
      if (!requirePackage('mysql', cmd)) return { lines, sound: 'error' };
      return runMysqlCommand(args, state, hosts);
    }

    case 'john':
    case 'hashcat': {
      if (!requirePackage(cmd)) return { lines, sound: 'error' };
      lines.push(mkLine(`[*] Loading hashes using rockyou.txt wordlist...`, 'cyan'));
      lines.push(mkLine(`[+] 5f4dcc3b5aa765d61d8327deb882cf99 -> password (admin)`, 'phosphor'));
      const sqlNote = hosts.find((h) => h.sqlEndpoint)?.sqlEndpoint?.rows[0];
      if (sqlNote) {
        lines.push(mkLine(`[+] Associated record: ${sqlNote}`, 'amber'));
      }
      return { lines, sound: 'ok' };
    }

    case 'hydra': {
      if (!requirePackage('hydra')) return { lines, sound: 'error' };
      lines.push(mkLine('[DATA] attacking lab service with 4 tasks...', 'cyan'));
      lines.push(mkLine('[22][ssh] host: lab-target   login: admin   password: password (simulated audit)', 'phosphor'));
      return { lines, sound: 'ok' };
    }

    case 'tcpdump':
    case 'tshark': {
      if (!requirePackage('tcpdump')) return { lines, sound: 'error' };
      if (!requireRoot(cmd)) return { lines, sound: 'error' };
      const host = hosts.find((h) => h.packetCapture);
      if (!host?.packetCapture) {
        return { lines: [mkLine('tcpdump: listening on wlan0 — 0 interesting packets in current lab.', 'muted')], sound: 'ok' };
      }
      lines.push(mkLine('tcpdump: verbose output suppressed, listening on wlan0 (virtual interface)', 'cyan'));
      for (const pkt of host.packetCapture) {
        lines.push(mkLine(pkt, pkt.includes('RS{') || pkt.includes('PASS') ? 'amber' : 'default'));
      }
      lines.push(mkLine(`${host.packetCapture.length} packets captured`, 'muted'));
      return { lines, sound: 'ok' };
    }

    case 'airodump-ng': {
      if (!requirePackage('aircrack-ng', 'airodump-ng')) return { lines, sound: 'error' };
      if (!requireRoot('airodump-ng')) return { lines, sound: 'error' };
      const ap = hosts.find((h) => h.wirelessAp)?.wirelessAp;
      if (!ap) return { lines: [mkLine('No virtual AP beacons detected in this lab.', 'amber')], sound: 'error' };
      state.monitorInterfaceActive = true;
      state.capturedHandshake = true;
      writeFile(state.fs, `${state.cwd}/capture.cap`, `PCAP_HANDSHAKE:${ap.essid}:${ap.bssid}\n`, { owner: 'root' });
      lines.push(mkLine('CH 36 ][ Virtual wlan0mon ][ NetHunter Rootless Lab', 'cyan'));
      lines.push(mkLine('BSSID              PWR  CH  ENC        ESSID', 'header'));
      lines.push(mkLine(`${ap.bssid}  ${ap.pwr}   ${ap.channel}  ${ap.encryption}  ${ap.essid}`, 'phosphor'));
      lines.push(mkLine(`[+] WPA2 4-way handshake captured -> saved to capture.cap`, 'amber'));
      return { lines, sound: 'ok' };
    }

    case 'aircrack-ng': {
      if (!requirePackage('aircrack-ng')) return { lines, sound: 'error' };
      if (!requireRoot('aircrack-ng')) return { lines, sound: 'error' };
      if (!state.capturedHandshake && !getNode(state.fs, normalizePath('capture.cap', state.cwd, home))) {
        return { lines: [mkLine('aircrack-ng: capture.cap not found. Run `airodump-ng wlan0mon` first.', 'crimson')], sound: 'error' };
      }
      const ap = hosts.find((h) => h.wirelessAp)?.wirelessAp;
      lines.push(mkLine(`Reading packets from capture.cap (${ap?.essid ?? 'LAB_AP'})...`, 'cyan'));
      lines.push(mkLine(`KEY FOUND! [ ${ap?.psk ?? 'cyber2026!'} ]`, 'phosphor'));
      lines.push(mkLine(`Audit Verification Flag: ${mission.flag}`, 'amber'));
      return { lines, sound: 'ok' };
    }

    case 'objectives':
    case 'status': {
      if (state.sandboxMode) {
        lines.push(mkLine('Sandbox Mode active — free experimentation enabled. Hosts: 10.99.0.1, 10.99.0.10, 10.99.0.20', 'cyan'));
        return { lines, sound: 'ok' };
      }
      lines.push(mkLine(`Mission: ${mission.title}`, 'header'));
      for (const obj of mission.objectives) {
        const done = state.completedObjectives.includes(obj.id);
        lines.push(mkLine(`  [${done ? 'X' : ' '}] ${obj.label}`, done ? 'phosphor' : 'default'));
      }
      return { lines, sound: 'ok' };
    }

    case 'hint': {
      const idx = Math.min(state.hintsRevealed, mission.hints.length - 1);
      if (state.hintsRevealed < mission.hints.length) state.hintsRevealed += 1;
      lines.push(mkLine(`Hint ${idx + 1}/${mission.hints.length}: ${mission.hints[idx]}`, 'amber'));
      return { lines, sound: 'ok' };
    }

    case 'submit': {
      const flag = args[0]?.trim();
      if (!flag) return { lines: [mkLine('Usage: submit RS{FLAG_HERE}', 'amber')], sound: 'error' };
      const cityMatch = CITY_DEVICES.find((d) => d.flag === flag);
      if (cityMatch) {
        if (!state.flagsSubmitted.includes(flag)) state.flagsSubmitted.push(flag);
        lines.push(mkLine(`[+] CITY AUDIT VERIFIED: ${cityMatch.name} (+${cityMatch.points} pts)`, 'success'));
        lines.push(mkLine(`Defensive takeaway: ${cityMatch.mitigation}`, 'phosphor'));
        return { lines, auditedCityDevice: cityMatch, selectedCityDeviceId: cityMatch.id, sound: 'objective' };
      }
      if (state.sandboxMode) {
        return { lines: [mkLine(`Sandbox captured: ${flag} (no scoring penalty in Sandbox Mode)`, 'cyan')], sound: 'ok' };
      }
      if (flag === mission.flag) {
        if (!state.flagsSubmitted.includes(flag)) state.flagsSubmitted.push(flag);
        lines.push(mkLine(`[+] VERIFIED: ${flag} accepted!`, 'success'));
        return { lines, sound: 'victory' };
      }
      lines.push(mkLine(`[-] Rejected: '${flag}' does not match active mission or city audit flag.`, 'crimson'));
      return { lines, sound: 'error' };
    }

    case 'sandbox':
      return {
        lines: [mkLine('[*] Switching into isolated Sandbox Mode...', 'cyan')],
        switchToSandbox: true,
        sound: 'ok',
      };

    case 'city': {
      const sub = args[0]?.toLowerCase();
      if (!sub || sub === 'map') {
        state.cityMode = true;
        const st = getCityStats();
        lines.push(mkLine('Connected to Neo-Veridia Metro Open-World Network', 'header'));
        lines.push(mkLine(`  Districts: ${st.districts} · Total devices: ${st.total}`, 'cyan'));
        lines.push(mkLine(`  Open Wi-Fi: ${st.bySignal['wifi-open']} · WPA Wi-Fi: ${st.bySignal['wifi-wpa']} · 4G: ${st.bySignal['4g']} · 5G: ${st.bySignal['5g']} · BLE: ${st.bySignal.ble} · LAN: ${st.bySignal.lan}`, 'default'));
        lines.push(mkLine('Try: wifi-scan | bt-scan | cell-scan | city districts | city audit <ip>', 'phosphor'));
        return { lines, switchToCity: true, sound: 'ok' };
      }
      if (sub === 'stats') {
        const st = getCityStats();
        lines.push(mkLine(`Neo-Veridia Metro — ${st.total} simulated devices across ${st.districts} districts`, 'header'));
        lines.push(mkLine(`  Phones: ${st.byType.phone} | Printers: ${st.byType.printer} | POS: ${st.byType.pos} | Servers: ${st.byType.server} | Laptops: ${st.byType.laptop} | IoT: ${st.byType.iot}`, 'default'));
        return { lines, sound: 'ok' };
      }
      if (sub === 'districts') {
        lines.push(mkLine('City Districts & Subnets:', 'header'));
        for (const d of CITY_DISTRICTS) {
          lines.push(mkLine(`  ${d.id.padEnd(13)} ${d.subnet}.0/24   ${d.name}`, 'cyan'));
        }
        return { lines, sound: 'ok' };
      }
      if (sub === 'list') {
        const distFilter = args[1]?.toLowerCase();
        const items = CITY_DEVICES.filter((d) => !distFilter || d.districtId === distFilter).slice(0, 12);
        lines.push(mkLine(`Showing ${items.length} city devices${distFilter ? ` in ${distFilter}` : ''}:`, 'header'));
        for (const d of items) {
          lines.push(mkLine(`  ${d.ip.padEnd(14)} ${SIGNAL_META[d.signal].shortLabel.padEnd(11)} ${d.name} — ${d.vulnCategory}`, d.signal === 'ble' ? 'amber' : 'default'));
        }
        return { lines, switchToCity: true, sound: 'ok' };
      }
      if (sub === 'audit' && args[1]) {
        const dev = findCityDeviceByTarget(args[1]);
        if (!dev) {
          return { lines: [mkLine(`city audit: host '${args[1]}' not found on metro network.`, 'crimson')], sound: 'error' };
        }
        if (dev.requiresRoot && state.mode !== 'nethunter') {
          lines.push(mkLine(`city audit: ${dev.ip} (${dev.difficulty}) requires NetHunter rootless mode.`, 'crimson'));
          lines.push(mkLine('Run `nh` first to emulate UID 0 without rooting your device.', 'amber'));
          return { lines, sound: 'error' };
        }
        state.cityMode = true;
        state.selectedCityDeviceId = dev.id;
        if (!state.discoveredHosts.includes(dev.ip)) state.discoveredHosts.push(dev.ip);
        lines.push(mkLine(`[*] Auditing ${dev.name} (${dev.ip}) · ${SIGNAL_META[dev.signal].label}`, 'cyan'));
        lines.push(mkLine(`Finding   : ${dev.vulnCategory} [${dev.difficulty}]`, 'amber'));
        lines.push(mkLine(`Summary   : ${dev.summary}`, 'default'));
        if (dev.pivotHomeNetwork) {
          lines.push(
            mkLine(
              `Home Pivot: ${dev.pivotHomeNetwork.homeLabel} (${dev.pivotHomeNetwork.subnet}) -> ${dev.pivotHomeNetwork.internalHosts.join(', ')}`,
              'amber'
            )
          );
          lines.push(mkLine('Concept   : Unsegmented IoT appliances share LAN trust with home PCs & routers.', 'muted'));
        }
        lines.push(mkLine(`Mitigation: ${dev.mitigation}`, 'phosphor'));
        lines.push(mkLine(`Audit Flag: ${dev.flag}  (+${dev.points} pts — submit with 'submit ${dev.flag}')`, 'success'));
        return { lines, switchToCity: true, selectedCityDeviceId: dev.id, sound: 'ok' };
      }
      return { lines: [mkLine('Usage: city [map | stats | districts | list [district] | audit <ip>]', 'amber')], sound: 'error' };
    }

    case 'wifi-scan': {
      state.cityMode = true;
      const aps = CITY_DEVICES.filter((d) => d.signal === 'wifi-open' || d.signal === 'wifi-wpa').slice(0, 12);
      lines.push(mkLine('Scanning public Wi-Fi & WPA beacons across Neo-Veridia Metro...', 'header'));
      for (const ap of aps) {
        const tag = ap.signal === 'wifi-open' ? 'OPEN' : 'WPA ';
        lines.push(mkLine(`  [${tag}] ${(ap.ssid ?? ap.name).padEnd(22)} ${ap.signalDbm}dBm  ${ap.ip}  (${ap.districtId})`, ap.signal === 'wifi-open' ? 'phosphor' : 'cyan'));
      }
      lines.push(mkLine('Run `city audit <ip>` to inspect any discovered host safely.', 'muted'));
      return { lines, switchToCity: true, sound: 'ok' };
    }

    case 'bt-scan': {
      state.cityMode = true;
      const bt = CITY_DEVICES.filter((d) => d.signal === 'ble').slice(0, 12);
      lines.push(mkLine('Scanning nearby Bluetooth / BLE mobile & wearable advertisements...', 'header'));
      for (const dev of bt) {
        lines.push(mkLine(`  ${dev.mac}  ${dev.signalDbm}dBm  ${dev.name.padEnd(24)} ${dev.ip}`, 'amber'));
      }
      lines.push(mkLine('Tip: crowd BLE devices move organically across districts on the City Map.', 'muted'));
      return { lines, switchToCity: true, sound: 'ok' };
    }

    case 'cell-scan': {
      state.cityMode = true;
      const filter = args[0]?.toLowerCase();
      const cells = CITY_DEVICES.filter((d) =>
        filter === '4g' ? d.signal === '4g' : filter === '5g' ? d.signal === '5g' : d.signal === '4g' || d.signal === '5g'
      ).slice(0, 12);
      lines.push(mkLine('Scanning simulated 4G LTE & 5G mmWave infrastructure...', 'header'));
      for (const c of cells) {
        lines.push(mkLine(`  [${SIGNAL_META[c.signal].shortLabel.padEnd(6)}] ${c.ip.padEnd(14)} ${c.signalDbm}dBm  ${c.name} (${c.districtId})`, 'cyan'));
      }
      return { lines, switchToCity: true, sound: 'ok' };
    }

    case 'iot-scan': {
      state.cityMode = true;
      const distFilter = args[0]?.toLowerCase();
      const smart = CITY_DEVICES.filter(
        (d) =>
          (isSmartHomeDeviceType(d.deviceType) || d.deviceType === 'iot') &&
          (!distFilter || d.districtId === distFilter)
      ).slice(0, 15);
      lines.push(mkLine('Scanning smart-home IoT appliances (lights, fridges, washers, TVs, vacuums)...', 'header'));
      for (const dev of smart) {
        const pivotTag = dev.pivotHomeNetwork ? ` [HOME:${dev.pivotHomeNetwork.homeLabel}]` : '';
        lines.push(
          mkLine(
            `  ${dev.ip.padEnd(14)} ${dev.name.padEnd(28)} ${SIGNAL_META[dev.signal].shortLabel.padEnd(9)}${pivotTag}`,
            dev.pivotHomeNetwork ? 'amber' : 'cyan'
          )
        );
      }
      lines.push(mkLine('Run `city audit <ip>` to inspect home network exposure & VLAN mitigation.', 'muted'));
      return { lines, switchToCity: true, sound: 'ok' };
    }

    case 'travel':
    case 'go': {
      const destArg = args[0]?.toLowerCase();
      const modeArg = (args[1]?.toLowerCase() ?? 'walk') as TravelMode;
      const validModes: TravelMode[] = ['walk', 'bike', 'scooter', 'bus', 'train', 'taxi'];
      const dest = CITY_DISTRICTS.find(
        (d) => d.id === destArg || d.name.toLowerCase().includes(destArg ?? '___')
      );
      if (!dest) {
        lines.push(mkLine('Usage: go <district> [walk|bike|scooter|bus|train|taxi]', 'amber'));
        lines.push(mkLine(`Districts: ${CITY_DISTRICTS.map((d) => d.id).join(', ')}`, 'muted'));
        return { lines, sound: 'error' };
      }
      if (!validModes.includes(modeArg)) {
        return {
          lines: [mkLine(`Unknown travel mode '${modeArg}'. Use: ${validModes.join(', ')}`, 'crimson')],
          sound: 'error',
        };
      }
      state.cityMode = true;
      lines.push(mkLine(`[*] Plotting route to ${dest.name} via ${modeArg}...`, 'cyan'));
      return {
        lines,
        switchToCity: true,
        cityAction: { type: 'travel', districtId: dest.id, mode: modeArg },
        sound: 'ok',
      };
    }

    case 'broker': {
      const sub = args[0]?.toLowerCase() ?? 'list';
      if (sub === 'sell') {
        const target = args[1] ?? 'all';
        state.cityMode = true;
        return {
          lines: [mkLine(`[*] Contacting Neo-Veridia Street Broker (sell ${target})...`, 'cyan')],
          switchToCity: true,
          cityAction: { type: 'sell_intel', target },
          sound: 'ok',
        };
      }
      return {
        lines: [
          mkLine('Street Intel Broker — Cash for Audited Device Dossiers', 'header'),
          mkLine('Run `broker sell all` or open City > Broker to sell collected intel.', 'phosphor'),
        ],
        switchToCity: true,
        sound: 'ok',
      };
    }

    case 'wallet': {
      return {
        lines: [
          mkLine('Operator Wallet synced with City Deck (City > Map / Shop / Style).', 'cyan'),
          mkLine('Use `shop`, `buy <id>`, `wear <outfit-id>`, `go <district> [mode]`, or `broker sell all`.', 'muted'),
        ],
        switchToCity: true,
        sound: 'ok',
      };
    }

    case 'shop': {
      lines.push(mkLine('Neo-Veridia Street Shop — Rides, Tickets, Hardware & Disguises', 'header'));
      lines.push(mkLine('Rides:', 'amber'));
      for (const v of VEHICLE_SHOP) lines.push(mkLine(`  ${v.id.padEnd(16)} $${String(v.price).padEnd(5)} ${v.name}`, 'default'));
      lines.push(mkLine('Tickets:', 'amber'));
      for (const t of TICKET_SHOP) lines.push(mkLine(`  ${t.id.padEnd(16)} $${String(t.price).padEnd(5)} ${t.label}`, 'default'));
      lines.push(mkLine('Hardware:', 'amber'));
      for (const h of HARDWARE_UPGRADES) lines.push(mkLine(`  ${h.id.padEnd(16)} $${String(h.price).padEnd(5)} ${h.name}`, 'default'));
      lines.push(mkLine('Disguises:', 'amber'));
      for (const o of DISGUISES) {
        if (o.price === 0) continue;
        lines.push(mkLine(`  ${o.id.padEnd(16)} $${String(o.price).padEnd(5)} ${o.name} (${o.perkLabel})`, 'default'));
      }
      lines.push(mkLine('Buy with `buy <item-id>` or open City > Shop / Style.', 'phosphor'));
      return { lines, switchToCity: true, sound: 'ok' };
    }

    case 'buy': {
      const itemId = args[0]?.toLowerCase();
      if (!itemId) {
        return { lines: [mkLine('Usage: buy <item-id> (run `shop` to list items)', 'amber')], sound: 'error' };
      }
      return {
        lines: [mkLine(`[*] Purchasing '${itemId}'...`, 'cyan')],
        switchToCity: true,
        cityAction: { type: 'buy', itemId },
        sound: 'ok',
      };
    }

    case 'wear': {
      const outfitId = args[0]?.toLowerCase();
      if (!outfitId) {
        return { lines: [mkLine(`Usage: wear <disguise-id> (${DISGUISES.map((d) => d.id).join(', ')})`, 'amber')], sound: 'error' };
      }
      return {
        lines: [mkLine(`[*] Switching disguise to '${outfitId}'...`, 'cyan')],
        switchToCity: true,
        cityAction: { type: 'wear', disguiseId: outfitId },
        sound: 'ok',
      };
    }

    case 'ps':
      lines.push(mkLine('  PID TTY          TIME CMD', 'header'));
      lines.push(mkLine('  101 pts/0    00:00:01 bash', 'default'));
      if (state.mode === 'nethunter') {
        lines.push(mkLine('  204 pts/0    00:00:00 proot --link2symlink -0 /kali', 'amber'));
      }
      return { lines, sound: 'ok' };

    default:
      return {
        lines: [
          mkLine(`bash: ${cmd}: command not found`, 'crimson'),
          mkLine("Type 'help' to see available Termux & NetHunter commands.", 'muted'),
        ],
        sound: 'error',
      };
  }
}

function runBashScript(
  content: string,
  scriptPath: string,
  state: SessionState,
  mission: MissionDef,
  depth: number
): { lines: TerminalLine[]; sound: 'ok' | 'error' } {
  const lines: TerminalLine[] = [mkLine(`[bash] Executing ${scriptPath}`, 'cyan')];
  state.executedScriptsCount += 1;
  const scriptLines = content.split('\n');
  for (const raw of scriptLines) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const res = runSingleCommand(trimmed, state, mission, null, depth + 1);
    lines.push(...res.lines);
  }
  return { lines, sound: 'ok' };
}

function runPythonScript(
  content: string,
  scriptPath: string,
  state: SessionState,
  mission: MissionDef,
  depth: number
): { lines: TerminalLine[]; sound: 'ok' | 'error' } {
  const lines: TerminalLine[] = [mkLine(`[python3] Running ${scriptPath}`, 'cyan')];
  state.executedScriptsCount += 1;
  const pyVars: Record<string, string> = {};
  for (const raw of content.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#') || line.startsWith('import ') || line.startsWith('from ')) continue;
    const assign = line.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*["']([^"']*)["']$/);
    if (assign) {
      pyVars[assign[1]] = assign[2];
      continue;
    }
    const fmt = (s: string) => s.replace(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g, (_, k: string) => pyVars[k] ?? '');
    const printMatch = line.match(/^print\((?:f)?["'](.*)["']\)$/);
    if (printMatch) {
      lines.push(mkLine(fmt(printMatch[1]), 'default'));
      continue;
    }
    const sysMatch = line.match(/^os\.system\((?:f)?["'](.*)["']\)$/);
    if (sysMatch) {
      const innerCmd = fmt(sysMatch[1]);
      const res = runSingleCommand(innerCmd, state, mission, null, depth + 1);
      lines.push(...res.lines);
      continue;
    }
  }
  return { lines, sound: 'ok' };
}

export function executeCommand(
  rawInput: string,
  prevState: SessionState,
  mission: MissionDef
): CommandResult {
  const input = rawInput.trim();
  const nextState: SessionState = {
    ...prevState,
    fs: cloneVfs(prevState.fs),
    installedPackages: new Set(prevState.installedPackages),
    history: [...prevState.history],
    discoveredHosts: [...prevState.discoveredHosts],
    completedObjectives: [...prevState.completedObjectives],
    flagsSubmitted: [...prevState.flagsSubmitted],
    env: { ...prevState.env },
  };

  if (!input) {
    return {
      lines: [],
      nextState,
      newlyCompletedObjectives: [],
    };
  }

  nextState.history.push(input);
  nextState.commandCount += 1;

  const outputLines: TerminalLine[] = [mkLine(`${formatPrompt(prevState)} ${input}`, 'prompt')];
  let clear = false;
  let openEditorPath: string | undefined;
  let openEditorKind: 'nano' | 'vi' | undefined;
  let modeSwitched: 'termux' | 'nethunter' | undefined;
  let switchToSandbox: boolean | undefined;
  let switchToCity: boolean | undefined;
  let selectedCityDeviceId: string | undefined;
  let auditedCityDevice: CityDevice | undefined;
  let cityAction: CityCommandAction | undefined;
  let sound: CommandResult['sound'] = 'ok';
  let hadError = false;
  let hadWrongFlag = false;
  const newlyCompleted = new Set<string>();

  // Split chained commands on && or ; outside quotes
  const chains = splitChainsOutsideQuotes(input);
  for (const chain of chains) {
    // Handle output redirection > or >> outside quotes
    const redir = splitRedirOutsideQuotes(chain);
    const mainCmd = redir.mainCmd;
    const append = redir.append;
    const redirectPath = redir.redirectTarget
      ? normalizePath(redir.redirectTarget, nextState.cwd, getHome(nextState.mode))
      : null;

    // Handle piping | outside quotes
    const pipeParts = splitPipesOutsideQuotes(mainCmd);
    let stdinText: string | null = null;
    let lastLines: TerminalLine[] = [];

    for (let i = 0; i < pipeParts.length; i++) {
      const part = pipeParts[i];
      const res = runSingleCommand(part, nextState, mission, stdinText);
      if (res.clear) clear = true;
      if (res.openEditorPath) {
        openEditorPath = res.openEditorPath;
        openEditorKind = res.openEditorKind ?? 'nano';
      }
      if (res.modeSwitched) modeSwitched = res.modeSwitched;
      if (res.switchToSandbox) switchToSandbox = true;
      if (res.switchToCity) switchToCity = true;
      if (res.selectedCityDeviceId) selectedCityDeviceId = res.selectedCityDeviceId;
      if (res.auditedCityDevice) auditedCityDevice = res.auditedCityDevice;
      if (res.cityAction) cityAction = res.cityAction;
      if (res.sound) sound = res.sound;
      if (!nextState.sandboxMode && res.sound === 'error') {
        hadError = true;
        nextState.errorCount += 1;
        if (/^submit(\s|$)/i.test(part) && res.lines.some((l) => l.text.includes('Rejected:'))) {
          hadWrongFlag = true;
          nextState.wrongFlagAttempts += 1;
        }
      }
      lastLines = res.lines;
      stdinText = res.lines.map((l) => l.text).join('\n');

      for (const objId of evaluateObjectives(mission, nextState, part, res.sound !== 'error')) {
        newlyCompleted.add(objId);
      }
    }

    if (redirectPath) {
      writeFile(nextState.fs, redirectPath, lastLines.map((l) => l.text).join('\n') + '\n', { append });
      outputLines.push(mkLine(`Wrote output to ${redirectPath}`, 'muted'));
      for (const objId of evaluateObjectives(mission, nextState, chain, sound !== 'error')) {
        newlyCompleted.add(objId);
      }
    } else {
      outputLines.push(...lastLines);
    }
  }

  const prevDone = prevState.completedObjectives.length;
  const totalObjs = mission.objectives.length;
  const missionCleared =
    !nextState.sandboxMode &&
    totalObjs > 0 &&
    nextState.completedObjectives.length === totalObjs &&
    prevDone < totalObjs;

  if (missionCleared) {
    sound = 'victory';
    outputLines.push(mkLine(`=== MISSION COMPLETE: ${mission.title} ===`, 'success'));
  } else if (newlyCompleted.size > 0 && sound !== 'victory' && sound !== 'error') {
    sound = 'objective';
    outputLines.push(mkLine(`Objective updated (${nextState.completedObjectives.length}/${totalObjs})`, 'phosphor'));
  }

  return {
    lines: outputLines,
    nextState,
    clear,
    openEditorPath,
    openEditorKind,
    newlyCompletedObjectives: [...newlyCompleted],
    missionCleared,
    modeSwitched,
    sound,
    switchToSandbox,
    switchToCity,
    selectedCityDeviceId,
    auditedCityDevice,
    cityAction,
    hadError,
    hadWrongFlag,
  };
}

export function getTabCompletions(partial: string, state: SessionState): string[] {
  const knownCommands = [
    'help', 'clear', 'ls', 'cd', 'pwd', 'cat', 'head', 'tail', 'grep', 'strings',
    'echo', 'mkdir', 'touch', 'rm', 'cp', 'mv', 'chmod', 'find', 'base64', 'nano', 'vi', 'vim',
    'bash', 'python3', 'pkg', 'apt', 'nh', 'proot-distro', 'tsu', 'sudo', 'exit',
    'id', 'whoami', 'uname', 'ifconfig', 'iwconfig', 'ping', 'nmap', 'curl',
    'gobuster', 'nikto', 'sqlmap', 'john', 'hashcat', 'hydra', 'tcpdump',
    'airodump-ng', 'aircrack-ng', 'nc', 'ftp', 'mysql', 'mariadb', 'objectives', 'hint', 'submit', 'sandbox',
    'city', 'wifi-scan', 'bt-scan', 'cell-scan', 'iot-scan', 'travel', 'go', 'wallet', 'broker', 'shop', 'buy', 'wear',
  ];

  const parts = partial.split(/\s+/);
  if (parts.length <= 1) {
    const q = (parts[0] ?? '').toLowerCase();
    return knownCommands.filter((c) => c.startsWith(q)).sort();
  }

  const last = parts[parts.length - 1];
  const prefix = parts.slice(0, -1).join(' ');

  if (parts[0] === 'pkg' || parts[0] === 'apt') {
    if (parts.length === 2) {
      return ['update', 'upgrade', 'install', 'remove', 'search', 'list-installed']
        .filter((s) => s.startsWith(last))
        .map((s) => `${prefix} ${s}`);
    }
    if (parts[1] === 'install') {
      return PACKAGES.map((p) => p.id)
        .filter((id) => id.startsWith(last))
        .map((id) => `${prefix} ${id}`);
    }
  }

  // Complete file names in cwd
  const node = getNode(state.fs, state.cwd);
  if (node?.type === 'dir' && node.children) {
    return Object.keys(node.children)
      .filter((name) => name.startsWith(last))
      .map((name) => `${prefix} ${name}`);
  }
  return [];
}

export function evaluateNewAchievements(progress: PlayerProgress): string[] {
  const fresh: string[] = [];
  const has = (id: string) => progress.unlockedAchievements.includes(id) || fresh.includes(id);

  if (progress.completedMissionIds.length >= 1 && !has('first-blood')) fresh.push('first-blood');
  if (progress.rootModeActivations >= 1 && !has('rootless-pilot')) fresh.push('rootless-pilot');
  if (progress.installedPackages.length >= 8 && !has('pkg-hoarder')) fresh.push('pkg-hoarder');
  if (progress.scriptsExecutedTotal >= 1 && !has('script-kiddie-no-more')) fresh.push('script-kiddie-no-more');
  if (progress.scriptsExecutedTotal >= 5 && !has('automator')) fresh.push('automator');
  if (progress.sandboxUsed && !has('sandbox-explorer')) fresh.push('sandbox-explorer');
  if (progress.completedMissionIds.includes('m5-sqli-audit') && !has('web-auditor')) fresh.push('web-auditor');
  if (progress.completedMissionIds.includes('m7-wpa2-handshake') && !has('wireless-phantom')) fresh.push('wireless-phantom');
  if (progress.commandsRunTotal >= 50 && !has('command-veteran')) fresh.push('command-veteran');
  if (progress.completedMissionIds.length >= 8 && !has('root-master')) fresh.push('root-master');

  return fresh;
}
