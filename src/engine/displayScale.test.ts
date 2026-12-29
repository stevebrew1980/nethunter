import test from 'node:test';
import assert from 'node:assert/strict';
import { computeDisplayMetrics, STANDARD_DISPLAY_HEIGHT, STANDARD_DISPLAY_WIDTH } from './displayScale';

test('native 1080x2400 portrait viewport resolves to standard-1080x2400 stacked layout', () => {
  const m = computeDisplayMetrics(STANDARD_DISPLAY_WIDTH, STANDARD_DISPLAY_HEIGHT, 1);
  assert.equal(m.profile, 'standard-1080x2400');
  assert.equal(m.layoutMode, 'portrait-stack');
  assert.equal(m.isStandardRatio, true);
  assert.equal(m.fitRatioToStandard, 1);
  assert.ok(m.rootFontPx >= 17 && m.rootFontPx <= 19.5, `Unexpected rootFontPx: ${m.rootFontPx}`);
});

test('360x800 Android phone @3x DPR maps to 1.0x reference scale for 1080x2400 physical screen', () => {
  const m = computeDisplayMetrics(360, 800, 3);
  assert.equal(m.profile, 'phone-portrait');
  assert.equal(m.layoutMode, 'phone-tabs');
  assert.equal(m.isStandardRatio, true);
  assert.equal(m.scaleFactor, 1);
  assert.equal(m.rootFontPx, 16);
});

test('compact older Android and larger FHD+ phones scale proportionally without extreme sizes', () => {
  const small = computeDisplayMetrics(320, 568, 2);
  const large = computeDisplayMetrics(412, 915, 2.625);
  assert.ok(small.rootFontPx < large.rootFontPx);
  assert.ok(small.rootFontPx >= 13.75);
  assert.ok(large.rootFontPx <= 16.75);
});

test('tablets, rotated phones, and desktops select appropriate adaptive layouts', () => {
  const tablet = computeDisplayMetrics(768, 1024, 2);
  assert.equal(tablet.profile, 'tablet-portrait');
  assert.equal(tablet.layoutMode, 'portrait-stack');

  const rotatedPhone = computeDisplayMetrics(800, 360, 2);
  assert.equal(rotatedPhone.profile, 'compact-landscape');
  assert.equal(rotatedPhone.layoutMode, 'phone-tabs');

  const desktop = computeDisplayMetrics(1440, 900, 1);
  assert.equal(desktop.profile, 'desktop-split');
  assert.equal(desktop.layoutMode, 'landscape-split');
  assert.ok(desktop.rootFontPx >= 15 && desktop.rootFontPx <= 17.5);
});
