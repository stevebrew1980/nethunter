import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCliAssistMode,
  CLI_ASSIST_MODES,
  DEFAULT_CLI_ASSIST_MODE,
  isCliAssistMode,
} from './cliAssist';

const SAMPLE_COMMANDS = [
  'pwd',
  'pkg update',
  'pkg install nmap',
  'nmap -sV 10.10.14.2',
  'curl http://10.10.14.2/status',
];

test('CLI assist modes default to beginner and validate strictly', () => {
  assert.equal(DEFAULT_CLI_ASSIST_MODE, 'beginner');
  assert.deepEqual(
    CLI_ASSIST_MODES.map((m) => m.id),
    ['beginner', 'novice', 'expert']
  );
  assert.equal(isCliAssistMode('beginner'), true);
  assert.equal(isCliAssistMode('novice'), true);
  assert.equal(isCliAssistMode('expert'), true);
  assert.equal(isCliAssistMode('hard'), false);
  assert.equal(isCliAssistMode(undefined), false);
});

test('beginner mode leaves selectable CLI commands completely unchanged', () => {
  const result = applyCliAssistMode(SAMPLE_COMMANDS, 'beginner', {
    seedKey: 'm1-termux-recon',
    targetIps: ['10.10.14.2'],
  });
  assert.deepEqual(result, SAMPLE_COMMANDS);
});

test('novice mode preserves all original commands and adds unique spurious options deterministically', () => {
  const run1 = applyCliAssistMode(SAMPLE_COMMANDS, 'novice', {
    seedKey: 'm1-termux-recon',
    targetIps: ['10.10.14.2'],
    spuriousCount: 5,
  });
  const run2 = applyCliAssistMode(SAMPLE_COMMANDS, 'novice', {
    seedKey: 'm1-termux-recon',
    targetIps: ['10.10.14.2'],
    spuriousCount: 5,
  });

  // Deterministic across renders
  assert.deepEqual(run1, run2);

  // Every original command is still selectable
  for (const cmd of SAMPLE_COMMANDS) {
    assert.ok(run1.includes(cmd), `Expected original command "${cmd}" to remain in novice options`);
  }

  // Adds 5 unique spurious distractors
  assert.equal(run1.length, SAMPLE_COMMANDS.length + 5);
  assert.equal(new Set(run1.map((c) => c.toLowerCase())).size, run1.length);
});

test('expert mode removes all selectable CLI options', () => {
  const result = applyCliAssistMode(SAMPLE_COMMANDS, 'expert', {
    seedKey: 'm1-termux-recon',
    targetIps: ['10.10.14.2'],
  });
  assert.deepEqual(result, []);
});
