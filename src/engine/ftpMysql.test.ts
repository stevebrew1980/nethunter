import test from 'node:test';
import assert from 'node:assert/strict';
import { ACADEMY_LESSONS } from './academyLessons';
import { TOOL_GUIDES } from './academyTools';
import { ALL_MISSIONS } from './challenges';
import { PACKAGES } from './data';
import {
  FTP_MYSQL_BEGINNER_CHALLENGES,
  FTP_MYSQL_CHALLENGES,
  FTP_MYSQL_EXPERT_CHALLENGES,
  FTP_MYSQL_NOVICE_CHALLENGES,
} from './ftpMysqlChallenges';
import { createInitialSession, executeCommand } from './shell';
import { getNode } from './vfs';

test('packages catalog includes ftp and mysql with pkg install aliases', () => {
  assert.ok(PACKAGES.some((p) => p.id === 'ftp'));
  assert.ok(PACKAGES.some((p) => p.id === 'mysql'));

  const mission = FTP_MYSQL_BEGINNER_CHALLENGES[0];
  let session = createInitialSession(mission);

  const installRes = executeCommand('pkg install inetutils-ftp mariadb', session, mission);
  assert.notEqual(installRes.sound, 'error');
  session = installRes.nextState;
  assert.ok(session.installedPackages.has('ftp'));
  assert.ok(session.installedPackages.has('mysql'));
});

test('30 FTP & MySQL challenges are registered cleanly across 10 Beginner, 10 Novice, and 10 Expert', () => {
  assert.equal(FTP_MYSQL_BEGINNER_CHALLENGES.length, 10);
  assert.equal(FTP_MYSQL_NOVICE_CHALLENGES.length, 10);
  assert.equal(FTP_MYSQL_EXPERT_CHALLENGES.length, 10);
  assert.equal(FTP_MYSQL_CHALLENGES.length, 30);

  const allIds = new Set(ALL_MISSIONS.map((m) => m.id));
  assert.equal(allIds.size, ALL_MISSIONS.length, 'Every mission must have a unique id');
  assert.ok(ALL_MISSIONS.length >= 188);

  const flags = new Set<string>();
  for (const m of FTP_MYSQL_CHALLENGES) {
    assert.ok(m.flag.startsWith('RS{'), `Invalid flag format in ${m.id}`);
    assert.ok(!flags.has(m.flag), `Duplicate flag in ${m.id}`);
    flags.add(m.flag);
    assert.ok(m.objectives.length >= 2, `${m.id} needs >= 2 objectives`);
  }
});

test('ftp command supports anonymous login, passive mode, custom port, get to VFS, put upload, and auth errors', () => {
  const mission = FTP_MYSQL_NOVICE_CHALLENGES.find((m) => m.id === 'fm-nov-04')!;
  let session = createInitialSession(mission, { installedPackages: ['ftp'] });

  // Wrong password fails cleanly
  const badAuth = executeCommand('ftp -p -u uploader --pass wrong 10.10.62.14 -c "ls"', session, mission);
  assert.equal(badAuth.sound, 'error');
  assert.ok(badAuth.lines.some((l) => l.text.includes('530')));

  // Create local proof file and upload via put
  let res = executeCommand('echo "audit-ok" > proof.txt', session, mission);
  session = res.nextState;
  res = executeCommand('ftp -p -u uploader --pass drop2026 10.10.62.14 -c "put proof.txt; cat receipt.txt"', session, mission);
  assert.notEqual(res.sound, 'error');
  assert.ok(res.lines.some((l) => l.text.includes('Uploaded')));
  assert.ok(res.lines.some((l) => l.text.includes(mission.flag)));
  session = res.nextState;

  // Submit clears mission
  res = executeCommand(`submit ${mission.flag}`, session, mission);
  assert.equal(res.missionCleared, true);

  // Passive-only enforcement + get writes file to VFS
  const pasvMission = FTP_MYSQL_NOVICE_CHALLENGES.find((m) => m.id === 'fm-nov-02')!;
  let pSess = createInitialSession(pasvMission, { installedPackages: ['ftp'] });
  const activeErr = executeCommand('ftp --anon 10.10.62.12 -c "ls"', pSess, pasvMission);
  assert.equal(activeErr.sound, 'error');
  assert.ok(activeErr.lines.some((l) => l.text.includes('425')));

  const pasvOk = executeCommand('ftp -p --anon 10.10.62.12 -c "get nat_fix.log"', pSess, pasvMission);
  assert.notEqual(pasvOk.sound, 'error');
  pSess = pasvOk.nextState;
  assert.ok(getNode(pSess.fs, `${pSess.cwd}/nat_fix.log`) !== null);
});

test('mysql command handles SHOW DATABASES, WHERE/LIKE, TSV batch piping, TLS, and errors', () => {
  const capMission = FTP_MYSQL_EXPERT_CHALLENGES.find((m) => m.id === 'fm-exp-10')!;
  let session = createInitialSession(capMission, { installedPackages: ['nmap', 'ftp', 'mysql'] });

  // Scan host
  let res = executeCommand('nmap -sV 10.10.63.20', session, capMission);
  assert.notEqual(res.sound, 'error');
  session = res.nextState;

  // Pull ini over custom FTP port 2125
  res = executeCommand('ftp -p -P 2125 --anon 10.10.63.20 -c "mget *.ini"', session, capMission);
  assert.notEqual(res.sound, 'error');
  session = res.nextState;
  assert.ok(getNode(session.fs, `${session.cwd}/db.ini`) !== null);

  // Missing TLS flag fails cleanly
  const noTls = executeCommand('mysql -h 10.10.63.20 -P 3310 -u cap_ro -pCap!2026 -D capstone -e "SHOW TABLES;"', session, capMission);
  assert.equal(noTls.sound, 'error');
  assert.ok(noTls.lines.some((l) => l.text.includes('TLS/SSL')));

  // Wrong port fails cleanly
  const wrongPort = executeCommand('mysql -h 10.10.63.20 -u cap_ro -pCap!2026 --ssl-mode=REQUIRED -e "SHOW DATABASES;"', session, capMission);
  assert.equal(wrongPort.sound, 'error');

  // Proper TLS + batch TSV + WHERE query succeeds
  res = executeCommand(
    'mysql -h 10.10.63.20 -P 3310 -u cap_ro -pCap!2026 --ssl-mode=REQUIRED -B -N -D capstone -e "SHOW TABLES; SELECT * FROM audit WHERE status=\'final\';"',
    session,
    capMission
  );
  assert.notEqual(res.sound, 'error');
  assert.ok(res.lines.some((l) => l.text.includes(capMission.flag)));
  session = res.nextState;

  // Submit clears capstone
  res = executeCommand(`submit ${capMission.flag}`, session, capMission);
  assert.equal(res.missionCleared, true);
});

test('learning course includes FTP and MySQL lessons and tool field manuals', () => {
  assert.equal(ACADEMY_LESSONS.length, 27);
  assert.ok(TOOL_GUIDES.some((t) => t.id === 'ftp'));
  assert.ok(TOOL_GUIDES.some((t) => t.id === 'mysql'));
  assert.ok(ACADEMY_LESSONS.some((l) => l.id === 'beg-08-ftp-fundamentals'));
  assert.ok(ACADEMY_LESSONS.some((l) => l.id === 'beg-09-mysql-fundamentals'));
  assert.ok(ACADEMY_LESSONS.some((l) => l.id === 'int-08-ftp-auditing-workflows'));
  assert.ok(ACADEMY_LESSONS.some((l) => l.id === 'int-09-mysql-auditing-automation'));
  assert.ok(ACADEMY_LESSONS.some((l) => l.id === 'adv-08-ftp-mysql-pivoting'));
  assert.ok(ACADEMY_LESSONS.some((l) => l.id === 'adv-09-hardened-ftps-mysql-tls'));
});
