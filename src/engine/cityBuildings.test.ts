import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILDING_CATEGORY_META,
  CITY_BUILDINGS,
  getBuildingBaseActions,
  getBuildingCategoryCounts,
  getBuildingsByDistrict,
  getNearbyDevicesForBuilding,
} from './cityBuildings';
import {
  clampCameraDistance,
  getBuildingCameraGoal,
  getDistrictCameraGoal,
  getMetroOverviewGoal,
  getTouchGestureMetrics,
  isCameraGoalSettled,
  normalizeAngleDelta,
  pickClearBuildingAzimuth,
  svgToWorld,
} from './cityCameraMath';
import { CITY_DISTRICTS } from './cityWorld';

test('every district contains multiple selectable publicly accessible buildings with diverse types', () => {
  assert.ok(CITY_BUILDINGS.length >= 40, `Expected >= 40 buildings, got ${CITY_BUILDINGS.length}`);

  for (const district of CITY_DISTRICTS) {
    const list = getBuildingsByDistrict(district.id);
    assert.ok(list.length >= 5, `District ${district.id} should have >= 5 buildings`);
    for (const b of list) {
      assert.ok(b.svgX >= district.rectX && b.svgX <= district.rectX + district.rectW);
      assert.ok(b.svgY >= district.rectY && b.svgY <= district.rectY + district.rectH);
      assert.ok(b.height >= 6 && b.height <= 35);
      assert.ok(b.wifiSsid.length > 0);
      assert.ok(b.publicAccessNote.length > 10);
      assert.ok(BUILDING_CATEGORY_META[b.category]);
    }
  }

  const counts = getBuildingCategoryCounts();
  assert.ok(counts.office >= 4, 'Expected multiple offices');
  assert.ok(counts.cafe >= 6, 'Expected multiple cafes');
  assert.ok(counts.supermarket >= 5, 'Expected multiple supermarkets');
  assert.ok(counts.library >= 2, 'Expected public libraries');
  assert.ok(counts.hotel >= 4, 'Expected hotels');
  assert.ok(counts.mall >= 2, 'Expected malls');
  assert.ok(counts.coworking >= 3, 'Expected coworking hubs');
  assert.ok(counts.clinic >= 1, 'Expected clinic');
  assert.ok(counts.transit >= 1, 'Expected transit concourse');
});

test('selectable building bases resolve nearby devices and ready-to-run recon actions', () => {
  const cafe = CITY_BUILDINGS.find((b) => b.id === 'trn-track-cafe')!;
  assert.ok(cafe);

  const nearby = getNearbyDevicesForBuilding(cafe, 5);
  assert.equal(nearby.length, 5);
  assert.ok(nearby.every((d) => d.districtId === cafe.districtId));

  const actions = getBuildingBaseActions(cafe);
  assert.ok(actions.some((a) => a.command === 'wifi-scan'));
  assert.ok(actions.some((a) => a.command.startsWith('nmap -sV ')));
  assert.ok(actions.some((a) => a.command.startsWith('city audit ')));
});

test('3D camera math frames metro overview, districts, and buildings smoothly and accurately', () => {
  const origin = svgToWorld(500, 305);
  assert.equal(origin.x, 0);
  assert.equal(origin.z, 0);

  const overview = getMetroOverviewGoal(1.6);
  const portraitOverview = getMetroOverviewGoal(0.5);
  assert.ok(portraitOverview.position.y > overview.position.y);

  const district = CITY_DISTRICTS[0];
  const dGoal = getDistrictCameraGoal(district.centerX, district.centerY, 0.52, 1.6);
  const dWorld = svgToWorld(district.centerX, district.centerY);
  assert.equal(dGoal.target.x, dWorld.x);
  assert.equal(dGoal.target.z, dWorld.z);
  assert.ok(dGoal.position.y > 20 && dGoal.position.y < overview.position.y);

  const b = CITY_BUILDINGS[0];
  const bGoal = getBuildingCameraGoal(b.worldX, b.worldZ, b.height, 0.6, 1.6);
  assert.equal(bGoal.target.x, b.worldX);
  assert.equal(bGoal.target.z, b.worldZ);
  assert.ok(bGoal.position.y < dGoal.position.y || b.height >= 26);

  assert.equal(isCameraGoalSettled(bGoal.position, bGoal.target, bGoal), true);
  assert.equal(clampCameraDistance(2, 14, 260), 14);
  assert.equal(clampCameraDistance(500, 14, 260), 260);
});

test('pinch-to-zoom and twist-to-rotate gesture metrics compute accurately', () => {
  const m1 = getTouchGestureMetrics({ x: 100, y: 100 }, { x: 200, y: 100 });
  assert.equal(m1.distance, 100);
  assert.equal(m1.angleRad, 0);
  assert.equal(m1.midX, 150);

  const m2 = getTouchGestureMetrics({ x: 100, y: 100 }, { x: 100, y: 200 });
  assert.equal(Math.round(m2.distance), 100);
  assert.ok(Math.abs(m2.angleRad - Math.PI / 2) < 0.0001);

  const wrapped = normalizeAngleDelta(-Math.PI * 1.9);
  assert.ok(wrapped > 0 && wrapped < Math.PI / 4);
});

test('pickClearBuildingAzimuth avoids taller neighbor blocking the preferred sightline', () => {
  const cafe = { worldX: 0, worldZ: 0, width: 6, depth: 6, height: 7 };
  const tallTowerSE = {
    worldX: Math.sin(0.65) * 12,
    worldZ: Math.cos(0.65) * 12,
    width: 8,
    depth: 8,
    height: 28,
  };
  const chosenAz = pickClearBuildingAzimuth(cafe, [cafe, tallTowerSE], 0.65);
  const diffFromBlocked = Math.abs(normalizeAngleDelta(chosenAz - 0.65));
  assert.ok(diffFromBlocked > 0.4, `Expected unobstructed angle away from 0.65, got ${chosenAz}`);

  // Harbor Brew Cafe should select a clear azimuth away from Pierline Coworking
  const harborCafe = CITY_BUILDINGS.find((b) => b.name === 'Harbor Brew Café');
  assert.ok(harborCafe, 'Harbor Brew Café should exist');
  const harborNeighbors = getBuildingsByDistrict(harborCafe.districtId);
  const harborAz = pickClearBuildingAzimuth(harborCafe, harborNeighbors, 0.65);
  assert.ok(Number.isFinite(harborAz));
});
