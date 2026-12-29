import assert from 'node:assert/strict';
import test from 'node:test';
import { TOOL_GUIDES } from './academyTools';
import { MISSIONS, PACKAGES } from './data';
import { FTP_MYSQL_CHALLENGES } from './ftpMysqlChallenges';

// Keep aligned with pkgAliases in shell.ts
const PKG_ALIASES: Record<string, string> = {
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

// Explicit mapping for combined Tool Manual entries that cover multiple package IDs
const TOOL_ID_TO_PACKAGES: Record<string, string[]> = {
  'wireshark-tshark': ['tshark'],
  'ffuf-gobuster': ['ffuf', 'gobuster'],
  'netcat-socat': ['netcat', 'socat'],
  'enum4linux-smbclient': ['enum4linux', 'smbclient'],
  'impacket-bloodhound': ['impacket', 'bloodhound'],
  'linpeas-winpeas': ['linpeas', 'winpeas'],
  'ssh-chisel': ['openssh', 'chisel'],
  'ghidra-strings': ['ghidra', 'binutils'],
  'jadx-apktool': ['jadx', 'apktool'],
};

function packagesForTool(toolId: string): string[] {
  return TOOL_ID_TO_PACKAGES[toolId] ?? [toolId];
}

function extractPkgInstallTokens(installCmd: string): string[] {
  const tokens: string[] = [];
  const regex = /pkg install\s+([^&|;)`(]+)/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(installCmd)) !== null) {
    const rawArgs = match[1].trim().split(/\s+/);
    for (const arg of rawArgs) {
      if (!arg || arg.startsWith('-')) continue;
      // Strip trailing punctuation like commas or periods from prose
      const cleaned = arg.replace(/[.,;:]+$/, '');
      if (cleaned) tokens.push(cleaned);
    }
  }
  return tokens;
}

test('PACKAGES and TOOL_GUIDES have unique IDs', () => {
  const pkgIds = PACKAGES.map((p) => p.id);
  assert.equal(new Set(pkgIds).size, pkgIds.length, 'Duplicate package IDs found in PACKAGES');

  const toolIds = TOOL_GUIDES.map((t) => t.id);
  assert.equal(new Set(toolIds).size, toolIds.length, 'Duplicate tool IDs found in TOOL_GUIDES');
});

test('every package in PACKAGES is referenced in TOOL_GUIDES', () => {
  const coveredPackageIds = new Set<string>();
  for (const tool of TOOL_GUIDES) {
    for (const pkgId of packagesForTool(tool.id)) {
      coveredPackageIds.add(pkgId);
    }
  }

  const missingFromManual = PACKAGES.filter((p) => !coveredPackageIds.has(p.id)).map((p) => p.id);
  assert.deepEqual(
    missingFromManual,
    [],
    `Packages missing from TOOL_GUIDES: ${missingFromManual.join(', ')}`
  );
});

test('every tool in TOOL_GUIDES maps to existing package(s) in PACKAGES', () => {
  const validPkgIds = new Set(PACKAGES.map((p) => p.id));
  const missingPackages: string[] = [];

  for (const tool of TOOL_GUIDES) {
    for (const pkgId of packagesForTool(tool.id)) {
      if (!validPkgIds.has(pkgId)) {
        missingPackages.push(`${tool.id} -> ${pkgId}`);
      }
    }
  }

  assert.deepEqual(
    missingPackages,
    [],
    `Tool guide entries missing from PACKAGES: ${missingPackages.join(', ')}`
  );
});

test('every pkg install token mentioned in TOOL_GUIDES resolves in PACKAGES (direct or alias)', () => {
  const validPkgIds = new Set(PACKAGES.map((p) => p.id));
  const unresolved: string[] = [];

  for (const tool of TOOL_GUIDES) {
    const tokens = extractPkgInstallTokens(tool.installTermux);
    for (const token of tokens) {
      const resolved = PKG_ALIASES[token] ?? token;
      if (!validPkgIds.has(resolved)) {
        unresolved.push(`${tool.id}: "${token}" (resolved "${resolved}")`);
      }
    }
  }

  assert.deepEqual(
    unresolved,
    [],
    `Unresolved pkg install references in TOOL_GUIDES: ${unresolved.join(', ')}`
  );
});

test('every relatedMissionId in TOOL_GUIDES references an existing mission', () => {
  const validMissionIds = new Set<string>([
    ...MISSIONS.map((m) => m.id),
    ...FTP_MYSQL_CHALLENGES.map((m) => m.id),
  ]);
  const badRefs: string[] = [];
  for (const tool of TOOL_GUIDES) {
    if (tool.relatedMissionId && !validMissionIds.has(tool.relatedMissionId)) {
      badRefs.push(`${tool.id} -> ${tool.relatedMissionId}`);
    }
  }
  assert.deepEqual(badRefs, [], `Invalid relatedMissionId references: ${badRefs.join(', ')}`);
});
