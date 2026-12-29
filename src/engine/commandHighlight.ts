/**
 * Semantic shell command highlighter for the Academy & Tool Field Manual.
 * Splits command lines into color-coded tokens: Command (green), Option (blue),
 * Argument (orange), Variable/Placeholder (purple), String (gold), Operator (rose).
 * Uses ES2018-safe regexes and logic for older Android WebView compatibility.
 */

export type CommandTokenRole =
  | 'command'
  | 'option'
  | 'argument'
  | 'variable'
  | 'string'
  | 'operator'
  | 'whitespace';

export interface CommandToken {
  text: string;
  role: CommandTokenRole;
}

export interface TokenRoleMeta {
  role: Exclude<CommandTokenRole, 'whitespace'>;
  label: string;
  colorClass: string;
  dotClass: string;
  borderClass: string;
  bgClass: string;
}

export const TOKEN_ROLE_META: Record<Exclude<CommandTokenRole, 'whitespace'>, TokenRoleMeta> = {
  command: {
    role: 'command',
    label: 'Command',
    colorClass: 'text-[#34f5a8]',
    dotClass: 'bg-[#34f5a8]',
    borderClass: 'border-[#1f4f3c]',
    bgClass: 'bg-[#0e1f19]',
  },
  option: {
    role: 'option',
    label: 'Option',
    colorClass: 'text-[#4cd8ff]',
    dotClass: 'bg-[#4cd8ff]',
    borderClass: 'border-[#214c60]',
    bgClass: 'bg-[#0d1c24]',
  },
  argument: {
    role: 'argument',
    label: 'Argument',
    colorClass: 'text-[#ff9f43]',
    dotClass: 'bg-[#ff9f43]',
    borderClass: 'border-[#5c3c1b]',
    bgClass: 'bg-[#1e150c]',
  },
  variable: {
    role: 'variable',
    label: 'Variable',
    colorClass: 'text-[#c792ea]',
    dotClass: 'bg-[#c792ea]',
    borderClass: 'border-[#4a2f5c]',
    bgClass: 'bg-[#191120]',
  },
  string: {
    role: 'string',
    label: 'String',
    colorClass: 'text-[#f2d675]',
    dotClass: 'bg-[#f2d675]',
    borderClass: 'border-[#5c501d]',
    bgClass: 'bg-[#1c190b]',
  },
  operator: {
    role: 'operator',
    label: 'Operator',
    colorClass: 'text-[#ff6b81]',
    dotClass: 'bg-[#ff6b81]',
    borderClass: 'border-[#5c232d]',
    bgClass: 'bg-[#1f0e12]',
  },
};

const PREFIX_WRAPPERS = new Set(['sudo', 'env', 'nohup', 'proxychains4', 'proxychains']);

const CHAIN_OPERATORS = new Set(['|', '&&', '||', ';', '→', '->', '>', '>>', '<', '2>&1', '2>/dev/null']);

const MSF_KEYWORDS = new Set(['use', 'set', 'run', 'exploit', 'check', 'search', 'show', 'exit']);

const UPPER_VAR_KEYWORDS = new Set([
  'RHOSTS',
  'RHOST',
  'RPORT',
  'LHOST',
  'LPORT',
  'FUZZ',
  'PAYLOAD',
  'THREADS',
  'WORDLIST',
]);

function isVariableToken(raw: string): boolean {
  if (/^<[^>]+>$/.test(raw)) return true;
  if (/^\$[A-Za-z_][A-Za-z0-9_]*$/.test(raw)) return true;
  if (/^\$\{[^}]+\}$/.test(raw)) return true;
  if (/^\{[^}]+\}$/.test(raw)) return true;
  if (UPPER_VAR_KEYWORDS.has(raw)) return true;
  if (raw.includes('FUZZ') && !raw.startsWith('http') && !raw.startsWith('-')) return true;
  return false;
}

function isOptionToken(raw: string): boolean {
  if (raw === '-' || raw === '--') return false;
  if (/^--[A-Za-z0-9][A-Za-z0-9_-]*(=.*)?$/.test(raw)) return true;
  if (/^-[A-Za-z0-9]+$/.test(raw)) return true;
  if (/^-[A-Za-z]+=$/.test(raw)) return true;
  if (/^-[A-Za-z]+-/.test(raw)) return true;
  return false;
}

function isOperatorToken(raw: string): boolean {
  if (CHAIN_OPERATORS.has(raw)) return true;
  if (/^(2>&1|2>\/dev\/null|>>|>|<|\|\||&&|\||;)$/.test(raw)) return true;
  return false;
}

function isQuotedToken(raw: string): boolean {
  return (
    (raw.startsWith('"') && raw.endsWith('"') && raw.length >= 2) ||
    (raw.startsWith("'") && raw.endsWith("'") && raw.length >= 2)
  );
}

/**
 * Tokenizes a shell/Metasploit/conceptual command string into semantic segments.
 * Preserves whitespace exactly so copying and line breaks remain faithful.
 */
export function tokenizeCommand(command: string): CommandToken[] {
  const tokens: CommandToken[] = [];
  // Matches: whitespace | quoted strings | multi-char operators | angle placeholders | words/paths
  const pattern = /(\s+|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|2>\/dev\/null|2>&1|&&|\|\||>>|->|→|<[^>]+>|[|;<>]|[^\s|;<>]+)/g;

  let expectCommand = true;
  let afterRedir = false;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(command)) !== null) {
    const raw = match[0];

    if (/^\s+$/.test(raw)) {
      tokens.push({ text: raw, role: 'whitespace' });
      continue;
    }

    if (isOperatorToken(raw)) {
      tokens.push({ text: raw, role: 'operator' });
      if (raw === '>' || raw === '>>' || raw === '<') {
        afterRedir = true;
        expectCommand = false;
      } else if (raw === '2>/dev/null' || raw === '2>&1') {
        afterRedir = false;
        expectCommand = false;
      } else {
        afterRedir = false;
        expectCommand = true;
      }
      continue;
    }

    if (afterRedir) {
      tokens.push({ text: raw, role: isVariableToken(raw) ? 'variable' : 'argument' });
      afterRedir = false;
      continue;
    }

    if (isQuotedToken(raw)) {
      tokens.push({ text: raw, role: 'string' });
      expectCommand = false;
      continue;
    }

    // Handle KEY=VALUE options or env vars like FLAG=123 or --level=3
    if (isOptionToken(raw)) {
      const eqIdx = raw.indexOf('=');
      if (eqIdx > 0 && eqIdx < raw.length - 1) {
        const optPart = raw.slice(0, eqIdx);
        const valPart = raw.slice(eqIdx + 1);
        tokens.push({ text: optPart, role: 'option' });
        tokens.push({ text: '=', role: 'operator' });
        tokens.push({
          text: valPart,
          role: isVariableToken(valPart)
            ? 'variable'
            : isQuotedToken(valPart)
            ? 'string'
            : 'argument',
        });
      } else {
        tokens.push({ text: raw, role: 'option' });
      }
      expectCommand = false;
      continue;
    }

    if (isVariableToken(raw)) {
      tokens.push({ text: raw, role: 'variable' });
      expectCommand = false;
      continue;
    }

    // Handle key=value inline assignments (e.g. target=10.10.14.2)
    if (!expectCommand && /^[A-Za-z_][A-Za-z0-9_]*=.+$/.test(raw) && !raw.startsWith('http')) {
      const eqIdx = raw.indexOf('=');
      const key = raw.slice(0, eqIdx);
      const val = raw.slice(eqIdx + 1);
      tokens.push({ text: key, role: 'variable' });
      tokens.push({ text: '=', role: 'operator' });
      tokens.push({ text: val, role: isVariableToken(val) ? 'variable' : 'argument' });
      continue;
    }

    // Handle URLs with FUZZ inside them cleanly
    if (raw.includes('FUZZ') && /^https?:\/\//i.test(raw)) {
      const idx = raw.indexOf('FUZZ');
      tokens.push({ text: raw.slice(0, idx), role: 'argument' });
      tokens.push({ text: 'FUZZ', role: 'variable' });
      if (idx + 4 < raw.length) {
        tokens.push({ text: raw.slice(idx + 4), role: 'argument' });
      }
      expectCommand = false;
      continue;
    }

    if (expectCommand) {
      tokens.push({ text: raw, role: 'command' });
      // Wrappers like `sudo` or `proxychains4` keep the next token as a command too
      if (PREFIX_WRAPPERS.has(raw)) {
        expectCommand = true;
      } else if (MSF_KEYWORDS.has(raw)) {
        expectCommand = false;
      } else {
        expectCommand = false;
      }
      continue;
    }

    tokens.push({ text: raw, role: 'argument' });
  }

  return tokens;
}

/**
 * Generates an automatic plain-English legend/summary for commands that do not
 * yet carry custom per-variable annotations, grouping unique non-whitespace roles.
 */
export function getActiveRoles(tokens: CommandToken[]): Exclude<CommandTokenRole, 'whitespace'>[] {
  const seen = new Set<Exclude<CommandTokenRole, 'whitespace'>>();
  const order: Exclude<CommandTokenRole, 'whitespace'>[] = [
    'command',
    'option',
    'argument',
    'variable',
    'string',
    'operator',
  ];
  for (const t of tokens) {
    if (t.role !== 'whitespace') seen.add(t.role);
  }
  return order.filter((r) => seen.has(r));
}
