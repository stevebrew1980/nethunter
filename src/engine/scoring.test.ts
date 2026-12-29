import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS } from './data';
import { calculateMissionScore, computeAccuracyPct, computeGrade } from './scoring';

test('accuracy-first scoring awards much more for accuracy than speed', () => {
  const m1 = MISSIONS[0];
  const perfectSlow = calculateMissionScore(m1, {
    errorCount: 0,
    wrongFlagAttempts: 0,
    hintsUsed: 0,
    elapsedSec: 179, // almost at target limit (slow)
  });
  const fastSloppy = calculateMissionScore(m1, {
    errorCount: 6,
    wrongFlagAttempts: 2,
    hintsUsed: 2,
    elapsedSec: 15, // blazing fast
  });

  assert.equal(perfectSlow.accuracyPct, 100);
  assert.equal(perfectSlow.grade, 'S');
  assert.equal(perfectSlow.precisionBonus, 150);
  assert.ok(perfectSlow.accuracyPoints > perfectSlow.speedPoints * 4);
  assert.ok(
    perfectSlow.totalPoints > fastSloppy.totalPoints,
    `Expected accurate slow (${perfectSlow.totalPoints}) > fast sloppy (${fastSloppy.totalPoints})`
  );
});

test('speed bonus never beats accuracy pool even on instant run', () => {
  const m8 = MISSIONS[7];
  const instant = calculateMissionScore(m8, {
    errorCount: 0,
    wrongFlagAttempts: 0,
    hintsUsed: 0,
    elapsedSec: 1,
  });
  assert.ok(instant.accuracyPoints > instant.speedPoints * 4);
  assert.equal(computeAccuracyPct(0, 0, 0), 100);
  assert.equal(computeAccuracyPct(2, 1, 1), 60);
  assert.equal(computeGrade(95), 'S');
  assert.equal(computeGrade(85), 'A');
  assert.equal(computeGrade(70), 'B');
  assert.equal(computeGrade(50), 'C');
});
