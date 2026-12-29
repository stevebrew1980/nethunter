import test from 'node:test';
import assert from 'node:assert/strict';
import { createBaseFs, deleteNode, findPaths, getNode, normalizePath, TERMUX_HOME, writeFile } from './vfs';
import { MISSIONS } from './data';

test('normalizePath resolves relative, parent, and tilde paths', () => {
  assert.equal(normalizePath('~', '/tmp', TERMUX_HOME), TERMUX_HOME);
  assert.equal(normalizePath('~/scripts/a.sh', '/tmp', TERMUX_HOME), `${TERMUX_HOME}/scripts/a.sh`);
  assert.equal(normalizePath('../etc/passwd', '/root/sub', '/root'), '/root/etc/passwd');
  assert.equal(normalizePath('/etc/./crontab', TERMUX_HOME, TERMUX_HOME), '/etc/crontab');
});

test('writeFile, getNode, and deleteNode operate cleanly', () => {
  const fs = createBaseFs(MISSIONS[0]);
  const target = `${TERMUX_HOME}/scripts/test.sh`;
  assert.equal(writeFile(fs, target, 'echo hi\n', { executable: true }), true);
  const node = getNode(fs, target);
  assert.ok(node);
  assert.equal(node.type, 'file');
  assert.equal(node.executable, true);
  assert.equal(node.content, 'echo hi\n');
  assert.equal(deleteNode(fs, target), true);
  assert.equal(getNode(fs, target), null);
});

test('findPaths detects SUID binaries and hidden mission files', () => {
  const fs = createBaseFs(MISSIONS[7]);
  const suids = findPaths(fs, '/', (_, __, n) => n.permissions.includes('s'));
  assert.ok(suids.includes('/usr/local/bin/backup-runner'));

  const fs2 = createBaseFs(MISSIONS[1]);
  assert.ok(getNode(fs2, `${TERMUX_HOME}/lab_backup/.env.staging`));
});
