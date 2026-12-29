import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS } from './data';
import { createInitialSession, executeCommand, getTabCompletions } from './shell';
import { writeFile, TERMUX_HOME } from './vfs';

test('mission 1 full Termux workflow completes cleanly with 0 errors', () => {
  const m1 = MISSIONS[0];
  let s = createInitialSession(m1);

  let r = executeCommand('pkg update && pkg install nmap', s, m1);
  s = r.nextState;
  assert.ok(s.installedPackages.has('nmap'));
  assert.equal(s.errorCount, 0);

  r = executeCommand('nmap -sV 10.10.14.2', s, m1);
  s = r.nextState;
  assert.ok(s.discoveredHosts.includes('10.10.14.2'));

  r = executeCommand('submit RS{TERMUX_RECON_01}', s, m1);
  s = r.nextState;
  assert.equal(r.missionCleared, true);
  assert.equal(s.errorCount, 0);
  assert.equal(s.wrongFlagAttempts, 0);
});

test('wrong flag and unknown commands record accuracy penalties', () => {
  const m1 = MISSIONS[0];
  let s = createInitialSession(m1);
  let r = executeCommand('notarealcommand', s, m1);
  s = r.nextState;
  assert.equal(r.hadError, true);
  assert.equal(s.errorCount, 1);

  r = executeCommand('submit RS{WRONG_FLAG}', s, m1);
  s = r.nextState;
  assert.equal(r.hadWrongFlag, true);
  assert.equal(s.wrongFlagAttempts, 1);
  assert.equal(s.errorCount, 2);
});

test('rootless NetHunter mode enables root commands without pre-rooted device', () => {
  const m6 = MISSIONS[5];
  let s = createInitialSession(m6, { installedPackages: ['tcpdump'] });

  // Denied in Termux user mode
  let r = executeCommand('tcpdump -i wlan0 -n', s, m6);
  s = r.nextState;
  assert.equal(r.sound, 'error');

  // Switch into NetHunter PRoot rootless mode
  r = executeCommand('nh', s, m6);
  s = r.nextState;
  assert.equal(s.mode, 'nethunter');
  assert.equal(r.modeSwitched, 'nethunter');

  // Now tcpdump works and reveals flag
  r = executeCommand('tcpdump -i wlan0 -n', s, m6);
  assert.ok(r.lines.some((l) => l.text.includes('RS{CLEARTEXT_HTTP_LEAK}')));
});

test('custom bash script runs and triggers objective', () => {
  const m4 = MISSIONS[3];
  const s = createInitialSession(m4, { installedPackages: ['nmap', 'curl'] });
  writeFile(s.fs, `${TERMUX_HOME}/scripts/sweep.sh`, '#!/bin/bash\nping -c 1 10.10.30.12\ncurl http://10.10.30.12/banner\n', {
    executable: true,
  });
  const r = executeCommand('./scripts/sweep.sh', s, m4);
  assert.equal(r.nextState.executedScriptsCount, 1);
  assert.ok(r.nextState.discoveredHosts.includes('10.10.30.12'));
  assert.ok(r.lines.some((l) => l.text.includes('RS{SCRIPT_AUTOMATED_04}')));
});

test('tab completion suggests packages and commands', () => {
  const s = createInitialSession(MISSIONS[0]);
  assert.ok(getTabCompletions('nm', s).includes('nmap'));
  assert.ok(getTabCompletions('pkg install sq', s).includes('pkg install sqlmap'));
  assert.ok(getTabCompletions('pkg install v', s).includes('pkg install vi'));
  assert.ok(getTabCompletions('vi', s).includes('vi'));
});

test('vi package is installable and required before running vi or vim', () => {
  const m1 = MISSIONS[0];
  let s = createInitialSession(m1);

  // Blocked before install
  let r = executeCommand('vi ~/scripts/note.sh', s, m1);
  assert.equal(r.sound, 'error');
  assert.equal(r.openEditorPath, undefined);
  assert.ok(r.lines.some((l) => l.text.includes('pkg install vi')));

  // Install vi
  r = executeCommand('pkg install vi', r.nextState, m1);
  s = r.nextState;
  assert.ok(s.installedPackages.has('vi'));

  // Now vi and vim open the vi editor modal
  r = executeCommand('vi ~/scripts/note.sh', s, m1);
  assert.equal(r.openEditorKind, 'vi');
  assert.ok(r.openEditorPath?.endsWith('/scripts/note.sh'));

  r = executeCommand('vim ~/scripts/note.sh', r.nextState, m1);
  assert.equal(r.openEditorKind, 'vi');
});

