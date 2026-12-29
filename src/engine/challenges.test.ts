import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_MISSIONS, BEGINNER_CHALLENGES, EXPERT_CHALLENGES, getMissionCounts, INTERMEDIATE_CHALLENGES } from './challenges';
import { createInitialSession, executeCommand } from './shell';

test('curriculum contains at least 50 challenges per difficulty tier', () => {
  assert.ok(BEGINNER_CHALLENGES.length >= 50);
  assert.ok(INTERMEDIATE_CHALLENGES.length >= 50);
  assert.ok(EXPERT_CHALLENGES.length >= 50);

  const counts = getMissionCounts(ALL_MISSIONS);
  assert.ok(counts.Beginner >= 50);
  assert.ok(counts.Intermediate >= 50);
  assert.ok(counts.Expert >= 50);
  assert.equal(counts.All, ALL_MISSIONS.length);
});

test('all challenge IDs and flags are unique and non-empty', () => {
  const ids = new Set<string>();
  const flags = new Set<string>();
  for (const m of ALL_MISSIONS) {
    assert.ok(m.id.length > 0);
    assert.ok(!ids.has(m.id), `Duplicate id: ${m.id}`);
    ids.add(m.id);

    assert.ok(m.flag.startsWith('RS{'), `Invalid flag format on ${m.id}: ${m.flag}`);
    assert.ok(!flags.has(m.flag), `Duplicate flag: ${m.flag}`);
    flags.add(m.flag);
    assert.ok(m.objectives.length >= 2);
  }
});

test('generated beginner labs cover 5 navigation/file archetypes with decoys and expanded quick commands', () => {
  const generated = BEGINNER_CHALLENGES.filter((m) => m.id.startsWith('beg-'));
  assert.equal(generated.length, 50);

  const archetypes = new Map<string, number>();
  for (const m of generated) {
    assert.ok(m.initialFiles && Object.keys(m.initialFiles).length >= 3, `${m.id} missing decoy/lab files`);
    assert.ok(m.quickCommands && m.quickCommands.length >= 8, `${m.id} should provide 2-3 rows of quick commands`);
    const tag = m.subtitle.split('·')[0].trim();
    archetypes.set(tag, (archetypes.get(tag) ?? 0) + 1);
  }

  assert.equal(archetypes.size >= 5, true, `Expected >=5 beginner variation styles, got ${Array.from(archetypes.keys()).join(', ')}`);
});

test('one sample from each of the 5 beginner archetypes clears cleanly with 0 errors', () => {
  const runSteps = (id: string, cmds: string[]) => {
    const m = BEGINNER_CHALLENGES.find((c) => c.id === id);
    assert.ok(m, `Missing mission ${id}`);
    let s = createInitialSession(m);
    let cleared = false;
    for (const cmd of cmds) {
      const r = executeCommand(cmd, s, m);
      s = r.nextState;
      assert.equal(r.hadError, false, `${id} errored on "${cmd}": ${r.lines.map((l) => l.text).join(' | ')}`);
      if (r.missionCleared) cleared = true;
    }
    assert.equal(cleared, true, `${id} did not clear`);
    assert.equal(s.errorCount, 0, `${id} recorded errors`);
  };

  const b1 = BEGINNER_CHALLENGES.find((c) => c.id === 'beg-01')!;
  runSteps('beg-01', ['cd ~/labs/beg-01', 'ls -la', 'cat .env.lab', `submit ${b1.flag}`]);

  const b2 = BEGINNER_CHALLENGES.find((c) => c.id === 'beg-02')!;
  runSteps('beg-02', ['cd ~/logs/beg-02', 'ls', 'grep -i flag access.log', `submit ${b2.flag}`]);

  const b3 = BEGINNER_CHALLENGES.find((c) => c.id === 'beg-03')!;
  const b3Decode = b3.quickCommands!.find((c) => c.includes('base64 -d'))!;
  runSteps('beg-03', ['cd ~/backups/beg-03', 'cat token.b64', b3Decode, `submit ${b3.flag}`]);

  const b4 = BEGINNER_CHALLENGES.find((c) => c.id === 'beg-04')!;
  const b4Cat = b4.quickCommands!.find((c) => c.includes('audit-04.txt'))!;
  runSteps('beg-04', ['find ~/workspace/beg-04 -name *audit*', b4Cat, `submit ${b4.flag}`]);

  const b5 = BEGINNER_CHALLENGES.find((c) => c.id === 'beg-05')!;
  const b5Pkg = b5.quickCommands!.find((c) => c.startsWith('pkg install '))!;
  const b5Act =
    b5.quickCommands!.find((c) => c.includes(b5.hosts[0].ip) && !c.startsWith('curl http://')) ||
    b5.quickCommands!.find((c) => c.includes(b5.hosts[0].ip))!;
  runSteps('beg-05', ['cat ~/targets/beg-05/target.cfg', b5Pkg, b5Act, `submit ${b5.flag}`]);
});
