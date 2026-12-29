import test from 'node:test';
import assert from 'node:assert/strict';
import { getActiveRoles, tokenizeCommand } from './commandHighlight';

test('tokenizeCommand distinguishes command, option, argument, operator, and string cleanly', () => {
  const tokens = tokenizeCommand('sudo nmap -sV -p 22,80 10.10.14.2 | grep "open"');
  const findRole = (text: string) => tokens.find((t) => t.text === text)?.role;

  assert.equal(findRole('sudo'), 'command');
  assert.equal(findRole('nmap'), 'command');
  assert.equal(findRole('-sV'), 'option');
  assert.equal(findRole('-p'), 'option');
  assert.equal(findRole('22,80'), 'argument');
  assert.equal(findRole('10.10.14.2'), 'argument');
  assert.equal(findRole('|'), 'operator');
  assert.equal(findRole('grep'), 'command');
  assert.equal(findRole('"open"'), 'string');
});

test('tokenizeCommand highlights placeholders, Metasploit variables, FUZZ, and --opt=val pairs', () => {
  const t1 = tokenizeCommand('ffuf -u http://10.10.14.2/FUZZ -w <wordlist> --rate=20');
  assert.ok(t1.some((t) => t.text === 'FUZZ' && t.role === 'variable'));
  assert.ok(t1.some((t) => t.text === '<wordlist>' && t.role === 'variable'));
  assert.ok(t1.some((t) => t.text === '--rate' && t.role === 'option'));
  assert.ok(t1.some((t) => t.text === '=' && t.role === 'operator'));
  assert.ok(t1.some((t) => t.text === '20' && t.role === 'argument'));

  const t2 = tokenizeCommand('set RHOSTS 10.10.14.20 && run');
  assert.equal(t2.find((t) => t.text === 'set')?.role, 'command');
  assert.equal(t2.find((t) => t.text === 'RHOSTS')?.role, 'variable');
  assert.equal(t2.find((t) => t.text === '&&')?.role, 'operator');
  assert.equal(t2.find((t) => t.text === 'run')?.role, 'command');
});

test('getActiveRoles returns ordered unique semantic roles present in a command', () => {
  const roles = getActiveRoles(tokenizeCommand('nmap -sV <target-ip>'));
  assert.deepEqual(roles, ['command', 'option', 'variable']);
});
