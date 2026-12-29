import test from 'node:test';
import assert from 'node:assert/strict';
import { ACADEMY_LESSONS, ADVANCED_LESSONS, BEGINNER_LESSONS, INTERMEDIATE_LESSONS } from './academyLessons';
import { TOOL_GUIDES } from './academyTools';
import { computeTrackCompletion, filterLessons, filterTools } from './academyTypes';

test('academy provides complete Beginner, Intermediate, and Advanced lesson tracks with unique IDs', () => {
  assert.ok(BEGINNER_LESSONS.length >= 7);
  assert.ok(INTERMEDIATE_LESSONS.length >= 7);
  assert.ok(ADVANCED_LESSONS.length >= 7);

  const ids = new Set<string>();
  for (const lesson of ACADEMY_LESSONS) {
    assert.ok(!ids.has(lesson.id), `Duplicate lesson id: ${lesson.id}`);
    ids.add(lesson.id);
    assert.ok(lesson.outcomes.length >= 2, `${lesson.id} needs learning outcomes`);
    assert.ok(lesson.blocks.length >= 1, `${lesson.id} needs content blocks`);
    assert.ok(lesson.quiz.length >= 1, `${lesson.id} needs quiz check`);
    assert.ok(lesson.defenseTakeaway.length > 10, `${lesson.id} needs defensive takeaway`);
  }
});

test('tool field manual includes all flagship ethical hacking tools with flags, examples, and mitigations', () => {
  const required = ['nmap', 'metasploit', 'aircrack-ng', 'wireshark-tshark', 'tcpdump', 'burpsuite', 'sqlmap', 'ffuf-gobuster', 'hydra', 'john', 'hashcat', 'netcat-socat', 'curl', 'openssl'];
  const ids = new Set(TOOL_GUIDES.map((t) => t.id));
  for (const req of required) {
    assert.ok(ids.has(req), `Missing required tool guide: ${req}`);
  }
  for (const tool of TOOL_GUIDES) {
    assert.ok(tool.flags.length >= 2, `${tool.id} needs flag explanations`);
    assert.ok(tool.examples.length >= 1, `${tool.id} needs practical examples`);
    assert.ok(tool.defensiveMitigation.length > 10, `${tool.id} needs defensive mitigation`);
    assert.ok(tool.safetyNote.length > 10, `${tool.id} needs safety note`);
  }
});

test('academy search filters and completion percentage helpers work accurately', () => {
  const nmapTools = filterTools(TOOL_GUIDES, 'nmap');
  assert.ok(nmapTools.some((t) => t.id === 'nmap'));

  const wirelessLessons = filterLessons(ACADEMY_LESSONS, 'aircrack-ng');
  assert.ok(wirelessLessons.length >= 1);

  const begComp = computeTrackCompletion(ACADEMY_LESSONS, ['beg-01-start-ethics', 'beg-02-hardware'], 'Beginner');
  assert.equal(begComp.completed, 2);
  assert.equal(begComp.total, BEGINNER_LESSONS.length);
  assert.equal(begComp.pct, Math.round((2 / BEGINNER_LESSONS.length) * 100));
});
