import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_MISSIONS } from './challenges';
import { CITY_DEVICES, CITY_DISTRICTS, filterCityDevices, getCityStats } from './cityWorld';
import { createInitialSession, executeCommand } from './shell';

test('open-world city simulates hundreds of devices across all network layers and types', () => {
  const stats = getCityStats(CITY_DEVICES);
  assert.ok(stats.total >= 300, `Expected >= 300 devices, got ${stats.total}`);
  assert.equal(stats.districts, CITY_DISTRICTS.length);

  // Every signal layer populated
  assert.ok(stats.bySignal['wifi-open'] > 0);
  assert.ok(stats.bySignal['wifi-wpa'] > 0);
  assert.ok(stats.bySignal['4g'] > 0);
  assert.ok(stats.bySignal['5g'] > 0);
  assert.ok(stats.bySignal.ble > 0);
  assert.ok(stats.bySignal.lan > 0);

  // All requested device categories populated
  assert.ok(stats.byType.phone > 0);
  assert.ok(stats.byType.printer > 0);
  assert.ok(stats.byType.pos > 0);
  assert.ok(stats.byType.server > 0);
  assert.ok(stats.byType.laptop > 0);
  assert.ok(stats.byType.iot > 0);
  assert.ok(stats.byType.tower > 0);
  assert.ok(stats.byType['smart-light'] > 0);
  assert.ok(stats.byType['smart-fridge'] > 0);
  assert.ok(stats.byType['smart-washer'] > 0);
  assert.ok(stats.byType['smart-tv'] > 0);
  assert.ok(stats.byType['robot-vac'] > 0);

  // Every smart-home appliance exposes simulated home network entry-point metadata
  const smartFridge = CITY_DEVICES.find((d) => d.deviceType === 'smart-fridge')!;
  assert.ok(smartFridge.pivotHomeNetwork?.subnet.startsWith('192.168.'));
  assert.ok(smartFridge.pivotHomeNetwork!.internalHosts.length >= 2);

  // Filter works accurately
  const openWifi = filterCityDevices({ signal: 'wifi-open' });
  assert.equal(openWifi.length, stats.bySignal['wifi-open']);
});

test('terminal wifi-scan, bt-scan, cell-scan, iot-scan, and city audit commands work end-to-end', () => {
  let s = createInitialSession(ALL_MISSIONS[0]);
  let r = executeCommand('wifi-scan', s, ALL_MISSIONS[0]);
  s = r.nextState;
  assert.equal(s.cityMode, true);
  assert.equal(r.switchToCity, true);

  r = executeCommand('bt-scan', s, ALL_MISSIONS[0]);
  s = r.nextState;
  assert.ok(r.lines.length >= 5);

  r = executeCommand('cell-scan 5g', s, ALL_MISSIONS[0]);
  s = r.nextState;
  assert.ok(r.lines.some((l) => l.text.includes('5G')));

  r = executeCommand('iot-scan', s, ALL_MISSIONS[0]);
  s = r.nextState;
  assert.ok(r.lines.some((l) => l.text.includes('[HOME:')));

  const beginnerSmart = CITY_DEVICES.find((d) => d.deviceType === 'smart-light' && !d.requiresRoot)!;
  r = executeCommand(`city audit ${beginnerSmart.ip}`, s, ALL_MISSIONS[0]);
  s = r.nextState;
  assert.ok(r.lines.some((l) => l.text.includes('Home Pivot:')));
  assert.ok(r.lines.some((l) => l.text.includes(beginnerSmart.flag)));

  r = executeCommand(`submit ${beginnerSmart.flag}`, s, ALL_MISSIONS[0]);
  assert.equal(r.auditedCityDevice?.id, beginnerSmart.id);
});
