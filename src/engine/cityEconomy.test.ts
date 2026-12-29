import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateIntelPayout,
  createIntelFromDevice,
  getDistrictHops,
  getTravelQuote,
  STARTING_CASH,
} from './cityEconomy';
import { CITY_DEVICES } from './cityWorld';

test('travel quotes enforce free walking, bicycle ownership, bus/train tickets, and disguise discounts', () => {
  const baseProgress = {
    cash: STARTING_CASH,
    tickets: { bus: 0, train: 0 },
    ownedVehicles: [] as string[],
    equippedDisguiseId: 'outfit-street',
  };

  assert.equal(getDistrictHops('financial', 'financial'), 0);
  assert.equal(getDistrictHops('financial', 'telecom'), 4);

  const walk = getTravelQuote('financial', 'telecom', 'walk', baseProgress);
  assert.equal(walk.cashCost, 0);
  assert.equal(walk.canAfford, true);

  const bikeLocked = getTravelQuote('financial', 'telecom', 'bike', baseProgress);
  assert.equal(bikeLocked.canAfford, false);
  assert.equal(bikeLocked.owned, false);

  const bikeOwned = getTravelQuote('financial', 'telecom', 'bike', {
    ...baseProgress,
    ownedVehicles: ['bike'],
  });
  assert.equal(bikeOwned.canAfford, true);
  assert.equal(bikeOwned.cashCost, 0);
  assert.ok(bikeOwned.etaSec < walk.etaSec);

  const busTicketed = getTravelQuote('transit', 'market', 'bus', {
    ...baseProgress,
    tickets: { bus: 2, train: 0 },
  });
  assert.equal(busTicketed.hasTicket, true);
  assert.equal(busTicketed.cashCost, 0);

  const busCourier = getTravelQuote('transit', 'market', 'bus', {
    ...baseProgress,
    equippedDisguiseId: 'outfit-courier',
  });
  const busStreet = getTravelQuote('transit', 'market', 'bus', baseProgress);
  assert.ok(busCourier.cashCost < busStreet.cashCost);

  const taxi = getTravelQuote('financial', 'telecom', 'taxi', baseProgress);
  assert.ok(taxi.cashCost > busStreet.cashCost);
});

test('intel broker payout scales cleanly with matching hardware upgrades and disguises', () => {
  const tower = CITY_DEVICES.find((d) => d.deviceType === 'tower' && d.signal === '5g')!;
  const intel = createIntelFromDevice(tower);
  assert.equal(intel.rarity, 'Classified');

  const base = calculateIntelPayout(intel, [], 'outfit-street');
  const withSdr = calculateIntelPayout(intel, ['hw-sdr-dongle'], 'outfit-street');
  const withBoth = calculateIntelPayout(intel, ['hw-sdr-dongle'], 'outfit-phantom');

  assert.equal(base.total, intel.baseValue);
  assert.ok(withSdr.total > base.total);
  assert.ok(withBoth.total > withSdr.total);
});
