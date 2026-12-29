import { LineTone, NetworkHost, SessionState, TerminalLine } from './types';
import { getNode, normalizePath, writeFile } from './vfs';

let simLineId = 1;
function mk(text: string, tone: LineTone = 'default'): TerminalLine {
  simLineId += 1;
  return { id: `fm-${simLineId}`, text, tone };
}

/** Splits input on `&&` or `;` while ignoring delimiters inside single or double quotes. */
export function splitChainsOutsideQuotes(input: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      cur += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === ';') {
      if (cur.trim()) parts.push(cur.trim());
      cur = '';
      continue;
    }
    if (ch === '&' && input[i + 1] === '&') {
      if (cur.trim()) parts.push(cur.trim());
      cur = '';
      i += 1;
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

/** Splits input on `|` while ignoring pipes inside single or double quotes. */
export function splitPipesOutsideQuotes(input: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      cur += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === '|') {
      if (cur.trim()) parts.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

/** Splits trailing `>` or `>>` redirection outside quotes so SQL `WHERE id > 1` is untouched. */
export function splitRedirOutsideQuotes(input: string): {
  mainCmd: string;
  redirectTarget: string | null;
  append: boolean;
} {
  let quote: '"' | "'" | null = null;
  let lastOpIndex = -1;
  let opLen = 0;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '>') {
      if (input[i + 1] === '>') {
        lastOpIndex = i;
        opLen = 2;
        i += 1;
      } else {
        lastOpIndex = i;
        opLen = 1;
      }
    }
  }
  if (lastOpIndex === -1) {
    return { mainCmd: input.trim(), redirectTarget: null, append: false };
  }
  const mainCmd = input.slice(0, lastOpIndex).trim();
  const target = input.slice(lastOpIndex + opLen).trim();
  if (!mainCmd || !target || /\s/.test(target)) {
    return { mainCmd: input.trim(), redirectTarget: null, append: false };
  }
  return { mainCmd, redirectTarget: target, append: opLen === 2 };
}

function findHost(target: string, hosts: NetworkHost[]): NetworkHost | null {
  const withoutProto = target.replace(/^ftps?:\/\//i, '');
  const withoutCreds = withoutProto.includes('@') ? withoutProto.split('@').slice(1).join('@') : withoutProto;
  const cleaned = withoutCreds.split('/')[0].split(':')[0].trim();
  return hosts.find((h) => h.ip === cleaned || h.hostname === cleaned) ?? null;
}

function tokenizeSub(input: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (cur) {
        out.push(cur);
        cur = '';
      }
    } else {
      cur += ch;
    }
  }
  if (cur) out.push(cur);
  return out;
}

export function runFtpCommand(
  args: string[],
  state: SessionState,
  hosts: NetworkHost[],
  home: string
): { lines: TerminalLine[]; sound: 'ok' | 'error' } {
  const lines: TerminalLine[] = [];

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    lines.push(mk('Usage: ftp [options] [user[:pass]@]host [subcommand...]', 'header'));
    lines.push(mk('  -p                  Use passive mode (PASV) — recommended behind NAT/firewalls', 'default'));
    lines.push(mk('  -P <port>           Connect to custom FTP control port (default: 21)', 'default'));
    lines.push(mk('  -n                  Disable auto-login on connect', 'default'));
    lines.push(mk('  -v                  Verbose server response codes', 'default'));
    lines.push(mk('  -d                  Debug control channel commands', 'default'));
    lines.push(mk('  -u <user>           Username for authentication (e.g. anonymous)', 'default'));
    lines.push(mk('  --pass, -w <pass>   Password for authentication (or use user:pass@host)', 'default'));
    lines.push(mk('  --anon              Shorthand for anonymous login', 'default'));
    lines.push(mk('  -c "<cmds>"         Run semicolon-separated FTP commands non-interactively', 'default'));
    lines.push(mk('Subcommands: ls, dir, pwd, get <file>, mget <pat>, put <local>, cat <file>, binary, ascii, passive, status, help', 'cyan'));
    lines.push(mk('Example: ftp -p -u anonymous 10.10.60.11 -c "ls; get readme.txt"', 'amber'));
    return { lines, sound: 'ok' };
  }

  let passive = false;
  let verbose = false;
  let debug = false;
  let noAutoLogin = false;
  let port = 21;
  let portSpecified = false;
  let user = '';
  let pass = '';
  let hostToken = '';
  let batchCmd = '';
  const trailingSubTokens: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-p' || a === '--passive') {
      passive = true;
    } else if (a === '-v' || a === '--verbose') {
      verbose = true;
    } else if (a === '-d' || a === '--debug') {
      debug = true;
    } else if (a === '-n') {
      noAutoLogin = true;
    } else if (a === '--anon' || a === '--anonymous') {
      user = 'anonymous';
      pass = pass || 'guest@rootshell.lab';
    } else if (a === '-P' || a === '--port') {
      port = Number(args[i + 1] ?? 21);
      portSpecified = true;
      i += 1;
    } else if (a === '-u' || a === '--user') {
      user = args[i + 1] ?? '';
      i += 1;
    } else if (a === '--pass' || a === '-w' || a === '--password') {
      pass = args[i + 1] ?? '';
      i += 1;
    } else if (a === '-c' || a === '--cmd') {
      batchCmd = args[i + 1] ?? '';
      i += 1;
    } else if (!hostToken && !a.startsWith('-')) {
      hostToken = a;
    } else {
      trailingSubTokens.push(a);
    }
  }

  if (!hostToken) {
    return {
      lines: [mk('ftp: missing target host. Run `ftp --help` for usage.', 'crimson')],
      sound: 'error',
    };
  }

  // Parse optional user:pass@host[:port] syntax
  const strippedProto = hostToken.replace(/^ftps?:\/\//i, '');
  let hostPart = strippedProto;
  if (strippedProto.includes('@')) {
    const atIdx = strippedProto.lastIndexOf('@');
    const credPart = strippedProto.slice(0, atIdx);
    hostPart = strippedProto.slice(atIdx + 1);
    const [u, ...pRest] = credPart.split(':');
    if (u && !user) user = u;
    if (pRest.length > 0 && !pass) pass = pRest.join(':');
  }
  if (hostPart.includes(':')) {
    const [, pStr] = hostPart.split(':');
    if (/^\d+$/.test(pStr) && !portSpecified) {
      port = Number(pStr);
      portSpecified = true;
    }
  }

  const host = findHost(hostToken, hosts);
  if (!host || !host.ftpService) {
    return {
      lines: [mk(`ftp: connect: Connection refused to ${hostPart.split(':')[0]}:${port} (no FTP service in this lab)`, 'crimson')],
      sound: 'error',
    };
  }

  const svc = host.ftpService;
  const actualPort = svc.port ?? 21;
  if (port !== actualPort) {
    return {
      lines: [
        mk(`ftp: connect to ${host.ip} port ${port}: Connection refused`, 'crimson'),
        mk(`Tip: Verify the open FTP port with \`nmap -sV ${host.ip}\` and pass \`-P <port>\`.`, 'amber'),
      ],
      sound: 'error',
    };
  }

  if (!state.discoveredHosts.includes(host.ip)) state.discoveredHosts.push(host.ip);

  const banner = svc.banner ?? '220 (vsFTPd 3.0.5)';
  lines.push(mk(`Connected to ${host.ip} (${host.hostname}) port ${actualPort}.`, 'cyan'));
  lines.push(mk(banner, 'default'));
  if (svc.ftpsEnabled && verbose) {
    lines.push(mk('234 Proceed with negotiation (TLS/FTPS advertised).', 'phosphor'));
  }

  // Handle no-auto-login banner inspection cleanly
  const subCommands: string[] = [];
  if (batchCmd.trim()) {
    subCommands.push(...splitChainsOutsideQuotes(batchCmd));
  } else if (trailingSubTokens.length > 0) {
    subCommands.push(trailingSubTokens.join(' '));
  }

  if (noAutoLogin && !user) {
    lines.push(mk('Auto-login disabled (-n). Control banner captured cleanly.', 'muted'));
    if (subCommands.length > 0) {
      for (const sc of subCommands) {
        const verb = tokenizeSub(sc)[0]?.toLowerCase();
        if (verb === 'status') {
          lines.push(mk(`Connected to ${host.ip}:${actualPort} | Mode: ${passive ? 'passive' : 'active'} | Auth: none`, 'default'));
        } else if (verb === 'help') {
          lines.push(mk('Commands: ls, dir, pwd, get <file>, mget <pat>, put <local>, cat <file>, binary, ascii, passive, status', 'cyan'));
        } else if (verb === 'quit' || verb === 'bye') {
          lines.push(mk('221 Goodbye.', 'muted'));
        } else {
          lines.push(mk('530 Please login with USER and PASS.', 'crimson'));
          return { lines, sound: 'error' };
        }
      }
    } else {
      lines.push(mk('221 Goodbye.', 'muted'));
    }
    return { lines, sound: 'ok' };
  }

  // Authenticate
  const loginUser = user || (svc.anonymousAllowed ? 'anonymous' : '');
  if (!loginUser) {
    lines.push(mk('530 Login required. Supply `-u <user> --pass <pass>` or `--anon`.', 'crimson'));
    return { lines, sound: 'error' };
  }

  if (debug) lines.push(mk(`---> USER ${loginUser}`, 'muted'));

  let authenticated = false;
  if ((loginUser === 'anonymous' || loginUser === 'ftp') && svc.anonymousAllowed) {
    if (verbose) lines.push(mk('331 Please specify the password (anonymous accepted).', 'muted'));
    if (debug) lines.push(mk(`---> PASS ${pass || 'guest@rootshell.lab'}`, 'muted'));
    authenticated = true;
  } else if (svc.credentials && Object.prototype.hasOwnProperty.call(svc.credentials, loginUser)) {
    const expectedPass = svc.credentials[loginUser];
    if (verbose) lines.push(mk('331 Password required.', 'muted'));
    if (debug) lines.push(mk('---> PASS ********', 'muted'));
    if (pass === expectedPass) {
      authenticated = true;
    }
  }

  if (!authenticated) {
    lines.push(mk(`530 Login incorrect for user '${loginUser}'.`, 'crimson'));
    return { lines, sound: 'error' };
  }

  lines.push(mk(`230 Login successful (${loginUser}).`, 'phosphor'));
  if (passive || svc.passiveRequired) {
    if (passive && verbose) lines.push(mk('227 Entering Passive Mode (PASV).', 'muted'));
  }

  if (subCommands.length === 0) {
    subCommands.push('ls');
  }

  let transferMode: 'binary' | 'ascii' = 'ascii';
  let hadErr = false;

  for (const rawSub of subCommands) {
    const parts = tokenizeSub(rawSub);
    const verb = (parts[0] ?? '').toLowerCase();
    const arg1 = parts[1] ?? '';
    if (!verb) continue;

    if (debug) lines.push(mk(`---> ${rawSub}`, 'muted'));

    switch (verb) {
      case 'ls':
      case 'dir':
      case 'nlist': {
        if (svc.passiveRequired && !passive) {
          lines.push(mk('425 Can\'t open data connection in Active mode. Re-run with `-p` (PASV).', 'crimson'));
          hadErr = true;
          break;
        }
        lines.push(mk('150 Here comes the directory listing.', 'muted'));
        const names = Object.keys(svc.files).sort();
        if (names.length === 0) {
          lines.push(mk('(empty directory)', 'muted'));
        } else {
          for (const name of names) {
            const size = svc.files[name].length;
            const perm = svc.writable ? '-rw-rw-r--' : '-rw-r--r--';
            lines.push(mk(`${perm}  1 ftp ftp ${String(size).padStart(6)} ${name}`, 'default'));
          }
        }
        lines.push(mk('226 Directory send OK.', 'phosphor'));
        break;
      }
      case 'pwd': {
        lines.push(mk('257 "/" is the current directory', 'default'));
        break;
      }
      case 'binary':
      case 'bin': {
        transferMode = 'binary';
        lines.push(mk('200 Switching to Binary mode.', 'muted'));
        break;
      }
      case 'ascii': {
        transferMode = 'ascii';
        lines.push(mk('200 Switching to ASCII mode.', 'muted'));
        break;
      }
      case 'passive': {
        passive = !passive;
        lines.push(mk(`Passive mode ${passive ? 'on' : 'off'}.`, 'muted'));
        break;
      }
      case 'status': {
        lines.push(mk(`Connected to ${host.ip}:${actualPort} | User: ${loginUser} | Mode: ${transferMode} | Passive: ${passive ? 'on' : 'off'} | FTPS: ${svc.ftpsEnabled ? 'enabled' : 'off'} | Writable: ${svc.writable ? 'yes' : 'no'}`, 'cyan'));
        break;
      }
      case 'help': {
        lines.push(mk('Available commands: ls, dir, pwd, get <file>, mget <pattern>, put <local>, cat <file>, binary, ascii, passive, status, quit', 'cyan'));
        break;
      }
      case 'cat': {
        if (!arg1) {
          lines.push(mk('usage: cat <remote-file>', 'amber'));
          hadErr = true;
          break;
        }
        if (svc.passiveRequired && !passive) {
          lines.push(mk('425 Can\'t open data connection in Active mode. Re-run with `-p`.', 'crimson'));
          hadErr = true;
          break;
        }
        const content = svc.files[arg1];
        if (content === undefined) {
          lines.push(mk(`550 Failed to open file '${arg1}'.`, 'crimson'));
          hadErr = true;
          break;
        }
        lines.push(mk(`--- ${arg1} ---`, 'cyan'));
        for (const l of content.split('\n')) {
          lines.push(mk(l, l.includes('RS{') ? 'amber' : 'default'));
        }
        break;
      }
      case 'get':
      case 'recv': {
        if (!arg1) {
          lines.push(mk('usage: get <remote-file>', 'amber'));
          hadErr = true;
          break;
        }
        if (svc.passiveRequired && !passive) {
          lines.push(mk('425 Can\'t open data connection in Active mode. Re-run with `-p`.', 'crimson'));
          hadErr = true;
          break;
        }
        const content = svc.files[arg1];
        if (content === undefined) {
          lines.push(mk(`550 Failed to open file '${arg1}'.`, 'crimson'));
          hadErr = true;
          break;
        }
        const dest = normalizePath(parts[2] ?? arg1.split('/').pop() ?? arg1, state.cwd, home);
        writeFile(state.fs, dest, content);
        lines.push(mk(`150 Opening ${transferMode.toUpperCase()} mode data connection for ${arg1} (${content.length} bytes).`, 'muted'));
        lines.push(mk(`226 Transfer complete. Saved to ${dest}`, 'phosphor'));
        break;
      }
      case 'mget': {
        if (svc.passiveRequired && !passive) {
          lines.push(mk('425 Can\'t open data connection in Active mode. Re-run with `-p`.', 'crimson'));
          hadErr = true;
          break;
        }
        const pat = (arg1 || '*').replace(/\./g, '\\.').replace(/\*/g, '.*');
        const re = new RegExp(`^${pat}$`, 'i');
        const matches = Object.keys(svc.files).filter((n) => re.test(n));
        if (matches.length === 0) {
          lines.push(mk(`550 No files matched '${arg1 || '*'}'.`, 'crimson'));
          hadErr = true;
          break;
        }
        for (const name of matches) {
          const dest = normalizePath(name, state.cwd, home);
          writeFile(state.fs, dest, svc.files[name]);
          lines.push(mk(`226 Downloaded ${name} -> ${dest} (${svc.files[name].length} bytes)`, 'phosphor'));
        }
        break;
      }
      case 'put':
      case 'send': {
        if (!arg1) {
          lines.push(mk('usage: put <local-file>', 'amber'));
          hadErr = true;
          break;
        }
        if (svc.passiveRequired && !passive) {
          lines.push(mk('425 Can\'t open data connection in Active mode. Re-run with `-p`.', 'crimson'));
          hadErr = true;
          break;
        }
        const localPath = normalizePath(arg1, state.cwd, home);
        const localNode = getNode(state.fs, localPath);
        if (!localNode || localNode.type !== 'file') {
          lines.push(mk(`local: ${arg1}: No such file or directory`, 'crimson'));
          hadErr = true;
          break;
        }
        if (!svc.writable) {
          lines.push(mk(`553 Could not create file '${arg1}' (read-only FTP share).`, 'crimson'));
          hadErr = true;
          break;
        }
        const remoteName = parts[2] ?? arg1.split('/').pop() ?? arg1;
        svc.files[remoteName] = localNode.content ?? '';
        lines.push(mk(`150 Ok to send data (${(localNode.content ?? '').length} bytes).`, 'muted'));
        lines.push(mk(`226 Transfer complete. Uploaded '${remoteName}' to server.`, 'phosphor'));
        break;
      }
      case 'quit':
      case 'bye': {
        lines.push(mk('221 Goodbye.', 'muted'));
        break;
      }
      default: {
        lines.push(mk(`500 Unknown FTP command '${verb}'. Try: help`, 'amber'));
        hadErr = true;
      }
    }
  }

  return { lines, sound: hadErr ? 'error' : 'ok' };
}

function formatAsciiTable(columns: string[], rows: string[][]): string[] {
  const widths = columns.map((c, idx) =>
    Math.max(c.length, ...rows.map((r) => (r[idx] ?? '').length))
  );
  const border = `+${widths.map((w) => '-'.repeat(w + 2)).join('+')}+`;
  const rowLine = (cells: string[]) =>
    `|${cells.map((c, i) => ` ${(c ?? '').padEnd(widths[i])} `).join('|')}|`;
  return [border, rowLine(columns), border, ...rows.map(rowLine), border];
}

function filterRowsWhere(
  columns: string[],
  rows: string[][],
  whereExpr: string
): string[][] {
  const likeMatch = whereExpr.match(/^([a-zA-Z0-9_]+)\s+LIKE\s+['"]?([^'"]+)['"]?$/i);
  if (likeMatch) {
    const colIdx = columns.findIndex((c) => c.toLowerCase() === likeMatch[1].toLowerCase());
    if (colIdx === -1) return rows;
    const regexStr = likeMatch[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.');
    const re = new RegExp(`^${regexStr}$`, 'i');
    return rows.filter((r) => re.test(r[colIdx] ?? ''));
  }

  const eqMatch = whereExpr.match(/^([a-zA-Z0-9_]+)\s*=\s*['"]?([^'"]+)['"]?$/i);
  if (eqMatch) {
    const colIdx = columns.findIndex((c) => c.toLowerCase() === eqMatch[1].toLowerCase());
    if (colIdx === -1) return rows;
    const expected = eqMatch[2].toLowerCase();
    return rows.filter((r) => (r[colIdx] ?? '').toLowerCase() === expected);
  }

  const neqMatch = whereExpr.match(/^([a-zA-Z0-9_]+)\s*(?:!=|<>)\s*['"]?([^'"]+)['"]?$/i);
  if (neqMatch) {
    const colIdx = columns.findIndex((c) => c.toLowerCase() === neqMatch[1].toLowerCase());
    if (colIdx === -1) return rows;
    const blocked = neqMatch[2].toLowerCase();
    return rows.filter((r) => (r[colIdx] ?? '').toLowerCase() !== blocked);
  }

  return rows;
}

export function runMysqlCommand(
  args: string[],
  state: SessionState,
  hosts: NetworkHost[]
): { lines: TerminalLine[]; sound: 'ok' | 'error' } {
  const lines: TerminalLine[] = [];

  if (args.length === 0 || args.includes('--help')) {
    lines.push(mk('Usage: mysql [options] [database]', 'header'));
    lines.push(mk('  -h <host>           Target MySQL/MariaDB host IP or hostname', 'default'));
    lines.push(mk('  -P <port>           TCP port (default: 3306)', 'default'));
    lines.push(mk('  -u <user>           Database username', 'default'));
    lines.push(mk('  -p<pass>            Password attached to -p (no space) or `-p <pass>`', 'default'));
    lines.push(mk('  -D <db>             Select default database on connect', 'default'));
    lines.push(mk('  -e "<SQL>"          Execute semicolon-separated SQL statements and exit', 'default'));
    lines.push(mk('  -B                  Batch mode (tab-separated values, no ASCII borders)', 'default'));
    lines.push(mk('  -N                  Skip column names in output', 'default'));
    lines.push(mk('  -t                  Force ASCII table format', 'default'));
    lines.push(mk('  -v                  Verbose query summary', 'default'));
    lines.push(mk('  --ssl-mode=REQUIRED Require TLS transport for the session', 'default'));
    lines.push(mk('Example: mysql -h 10.10.60.12 -u reader -pread123 -D labdb -e "SHOW TABLES; SELECT * FROM audit;"', 'amber'));
    return { lines, sound: 'ok' };
  }

  let hostToken = '';
  let port = 3306;
  let user = '';
  let pass = '';
  let activeDb = '';
  let sqlInput = '';
  let batchMode = false;
  let skipCols = false;
  let forceTable = false;
  let verbose = false;
  let sslEnabled = false;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-h' || a === '--host') {
      hostToken = args[i + 1] ?? '';
      i += 1;
    } else if (a.startsWith('--host=')) {
      hostToken = a.slice('--host='.length);
    } else if (a === '-P' || a === '--port') {
      port = Number(args[i + 1] ?? 3306);
      i += 1;
    } else if (a.startsWith('--port=')) {
      port = Number(a.slice('--port='.length));
    } else if (a === '-u' || a === '--user') {
      user = args[i + 1] ?? '';
      i += 1;
    } else if (a.startsWith('--user=')) {
      user = a.slice('--user='.length);
    } else if (a === '-p' || a === '--password') {
      const next = args[i + 1];
      if (next && !next.startsWith('-')) {
        pass = next;
        i += 1;
      }
    } else if (a.startsWith('-p') && a.length > 2) {
      pass = a.slice(2);
    } else if (a.startsWith('--password=')) {
      pass = a.slice('--password='.length);
    } else if (a === '-D' || a === '--database') {
      activeDb = args[i + 1] ?? '';
      i += 1;
    } else if (a.startsWith('--database=')) {
      activeDb = a.slice('--database='.length);
    } else if (a === '-e' || a === '--execute') {
      sqlInput = args[i + 1] ?? '';
      i += 1;
    } else if (a === '-B' || a === '--batch') {
      batchMode = true;
    } else if (a === '-N' || a === '--skip-column-names') {
      skipCols = true;
    } else if (a === '-t' || a === '--table') {
      forceTable = true;
    } else if (a === '-v' || a === '--verbose') {
      verbose = true;
    } else if (a.startsWith('--ssl-mode=')) {
      const modeVal = a.slice('--ssl-mode='.length).toUpperCase();
      sslEnabled = modeVal === 'REQUIRED' || modeVal === 'VERIFY_CA' || modeVal === 'VERIFY_IDENTITY';
    } else if (!a.startsWith('-') && !activeDb) {
      activeDb = a;
    }
  }

  if (!hostToken) {
    return {
      lines: [mk('ERROR 2002 (HY000): Missing target host. Supply `-h <ip>` (see `mysql --help`).', 'crimson')],
      sound: 'error',
    };
  }

  const host = findHost(hostToken, hosts);
  if (!host || !host.mysqlService) {
    return {
      lines: [mk(`ERROR 2003 (HY000): Can't connect to MySQL server on '${hostToken}:${port}' (111)`, 'crimson')],
      sound: 'error',
    };
  }

  const svc = host.mysqlService;
  const actualPort = svc.port ?? 3306;
  if (port !== actualPort) {
    return {
      lines: [
        mk(`ERROR 2003 (HY000): Can't connect to MySQL server on '${host.ip}:${port}'`, 'crimson'),
        mk(`Tip: Run \`nmap -sV ${host.ip}\` to confirm the MySQL port and pass \`-P <port>\`.`, 'amber'),
      ],
      sound: 'error',
    };
  }

  if (svc.sslRequired && !sslEnabled) {
    return {
      lines: [
        mk(`ERROR 1045 (28000): Access denied — server enforces TLS/SSL transport.`, 'crimson'),
        mk('Tip: Re-run with `--ssl-mode=REQUIRED`.', 'amber'),
      ],
      sound: 'error',
    };
  }

  const userRec = svc.users[user];
  if (!user || !userRec || pass !== userRec.pass) {
    return {
      lines: [mk(`ERROR 1045 (28000): Access denied for user '${user || 'anonymous'}'@'10.10.0.42' (using password: ${pass ? 'YES' : 'NO'})`, 'crimson')],
      sound: 'error',
    };
  }

  if (!state.discoveredHosts.includes(host.ip)) state.discoveredHosts.push(host.ip);

  const serverVer = svc.version ?? '10.11.6-MariaDB';
  const useTable = forceTable || !batchMode;

  if (activeDb && !svc.databases[activeDb]) {
    return {
      lines: [mk(`ERROR 1049 (42000): Unknown database '${activeDb}'`, 'crimson')],
      sound: 'error',
    };
  }

  const emitResult = (columns: string[], rows: string[][]) => {
    if (useTable) {
      const tableLines = formatAsciiTable(columns, rows);
      for (const tl of tableLines) {
        if (skipCols && tl === tableLines[1]) continue;
        lines.push(mk(tl, tl.includes('RS{') ? 'amber' : 'default'));
      }
    } else {
      if (!skipCols) {
        lines.push(mk(columns.join('\t'), 'cyan'));
      }
      for (const r of rows) {
        const joined = r.join('\t');
        lines.push(mk(joined, joined.includes('RS{') ? 'amber' : 'default'));
      }
    }
    if (verbose) {
      lines.push(mk(`${rows.length} row(s) in set (0.01 sec)`, 'muted'));
    }
  };

  if (!sqlInput.trim()) {
    lines.push(mk(`Welcome to the MariaDB/MySQL monitor. Server version: ${serverVer}`, 'cyan'));
    lines.push(mk(`Connected to ${host.ip}:${actualPort} as '${user}' (${sslEnabled ? 'SSL/TLS active' : 'cleartext'}).`, 'phosphor'));
    if (activeDb) lines.push(mk(`Database changed: ${activeDb}`, 'default'));
    lines.push(mk('Pass `-e "<SQL>"` to run queries non-interactively (e.g. `-e "SHOW DATABASES;"`).', 'muted'));
    return { lines, sound: 'ok' };
  }

  const statements = sqlInput
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  let hadErr = false;

  for (const stmt of statements) {
    const clean = stmt.replace(/\s+/g, ' ').trim();
    const upper = clean.toUpperCase();

    if (verbose) {
      lines.push(mk(`mysql> ${clean};`, 'muted'));
    }

    if (upper === 'STATUS' || clean === '\\s') {
      lines.push(mk(`Server version: ${serverVer} | Host: ${host.ip}:${actualPort} | User: ${user} | DB: ${activeDb || '(none)'} | SSL: ${sslEnabled ? 'Cipher TLSv1.3' : 'Not in use'}`, 'cyan'));
      continue;
    }

    if (upper.startsWith('USE ')) {
      const dbName = clean.slice(4).trim().replace(/[`'"]/g, '');
      if (!svc.databases[dbName]) {
        lines.push(mk(`ERROR 1049 (42000): Unknown database '${dbName}'`, 'crimson'));
        hadErr = true;
      } else {
        activeDb = dbName;
        lines.push(mk(`Database changed to '${activeDb}'.`, 'phosphor'));
      }
      continue;
    }

    if (upper === 'SHOW DATABASES') {
      emitResult(
        ['Database'],
        Object.keys(svc.databases).sort().map((d) => [d])
      );
      continue;
    }

    if (upper === 'SHOW TABLES' || upper.startsWith('SHOW TABLES FROM ')) {
      const targetDb = upper.startsWith('SHOW TABLES FROM ')
        ? clean.slice('SHOW TABLES FROM '.length).trim().replace(/[`'"]/g, '')
        : activeDb;
      if (!targetDb || !svc.databases[targetDb]) {
        lines.push(mk(targetDb ? `ERROR 1049 (42000): Unknown database '${targetDb}'` : 'ERROR 1046 (3D000): No database selected (pass -D <db> or USE <db>)', 'crimson'));
        hadErr = true;
        continue;
      }
      emitResult(
        [`Tables_in_${targetDb}`],
        Object.keys(svc.databases[targetDb].tables).sort().map((t) => [t])
      );
      continue;
    }

    if (upper === 'SHOW GRANTS' || upper.startsWith('SHOW GRANTS FOR ')) {
      const grants = userRec.grants ?? `GRANT SELECT ON *.* TO '${user}'@'%'`;
      emitResult([`Grants for ${user}@%`], [[grants]]);
      continue;
    }

    if (upper.startsWith('SHOW VARIABLES')) {
      emitResult(
        ['Variable_name', 'Value'],
        [
          ['version', serverVer],
          ['port', String(actualPort)],
          ['require_secure_transport', svc.sslRequired ? 'ON' : 'OFF'],
          ['local_infile', 'OFF'],
        ]
      );
      continue;
    }

    const descMatch = clean.match(/^(?:DESCRIBE|DESC|SHOW\s+COLUMNS\s+FROM)\s+([`'"a-zA-Z0-9_.-]+)$/i);
    if (descMatch) {
      const rawRef = descMatch[1].replace(/[`'"]/g, '');
      const [dbRef, tblRef] = rawRef.includes('.') ? rawRef.split('.') : [activeDb, rawRef];
      const tbl = dbRef ? svc.databases[dbRef]?.tables[tblRef] : undefined;
      if (!tbl) {
        lines.push(mk(`ERROR 1146 (42S02): Table '${rawRef}' doesn't exist`, 'crimson'));
        hadErr = true;
        continue;
      }
      emitResult(
        ['Field', 'Type', 'Null', 'Key'],
        tbl.columns.map((c, idx) => [c, idx === 0 ? 'int' : 'varchar(255)', idx === 0 ? 'NO' : 'YES', idx === 0 ? 'PRI' : ''])
      );
      continue;
    }

    if (upper === 'SELECT VERSION()' || upper === 'SELECT @@VERSION') {
      emitResult(['VERSION()'], [[serverVer]]);
      continue;
    }
    if (upper === 'SELECT USER()' || upper === 'SELECT CURRENT_USER()') {
      emitResult(['USER()'], [[`${user}@10.10.0.42`]]);
      continue;
    }
    if (upper === 'SELECT DATABASE()') {
      emitResult(['DATABASE()'], [[activeDb || 'NULL']]);
      continue;
    }

    const selectMatch = clean.match(
      /^SELECT\s+(.+?)\s+FROM\s+([`'"a-zA-Z0-9_.-]+)(?:\s+WHERE\s+(.+?))?(?:\s+LIMIT\s+(\d+))?$/i
    );
    if (selectMatch) {
      const [, colsRaw, tableRaw, whereRaw, limitRaw] = selectMatch;
      const cleanedRef = tableRaw.replace(/[`'"]/g, '');
      const [dbRef, tblRef] = cleanedRef.includes('.') ? cleanedRef.split('.') : [activeDb, cleanedRef];
      if (!dbRef || !svc.databases[dbRef]) {
        lines.push(mk('ERROR 1046 (3D000): No database selected (use `-D <db>` or `db.table`).', 'crimson'));
        hadErr = true;
        continue;
      }
      const tbl = svc.databases[dbRef].tables[tblRef];
      if (!tbl) {
        lines.push(mk(`ERROR 1146 (42S02): Table '${dbRef}.${tblRef}' doesn't exist`, 'crimson'));
        hadErr = true;
        continue;
      }

      let rows = tbl.rows;
      if (whereRaw) {
        rows = filterRowsWhere(tbl.columns, rows, whereRaw.trim());
      }
      if (limitRaw) {
        rows = rows.slice(0, Math.max(0, Number(limitRaw)));
      }

      const trimmedCols = colsRaw.trim();
      if (/^COUNT\(\*\)$/i.test(trimmedCols)) {
        emitResult(['COUNT(*)'], [[String(rows.length)]]);
        continue;
      }

      if (trimmedCols === '*') {
        emitResult(tbl.columns, rows);
      } else {
        const wanted = trimmedCols.split(',').map((c) => c.trim().replace(/[`'"]/g, ''));
        const indices = wanted.map((w) =>
          tbl.columns.findIndex((c) => c.toLowerCase() === w.toLowerCase())
        );
        if (indices.some((i) => i === -1)) {
          const bad = wanted[indices.findIndex((i) => i === -1)];
          lines.push(mk(`ERROR 1054 (42S22): Unknown column '${bad}' in 'field list'`, 'crimson'));
          hadErr = true;
          continue;
        }
        emitResult(
          wanted,
          rows.map((r) => indices.map((idx) => r[idx] ?? ''))
        );
      }
      continue;
    }

    if (/^(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE|CREATE)\b/i.test(clean)) {
      lines.push(mk('ERROR 1142 (42000): Write/DDL command denied in read-only audit sandbox.', 'amber'));
      hadErr = true;
      continue;
    }

    lines.push(mk(`ERROR 1064 (42000): You have an error in your SQL syntax near '${clean}'`, 'crimson'));
    hadErr = true;
  }

  return { lines, sound: hadErr ? 'error' : 'ok' };
}
