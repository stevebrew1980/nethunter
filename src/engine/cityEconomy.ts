import { CITY_DISTRICTS } from './cityWorld';
import {
  CityDevice,
  CityIntelItem,
  DisguiseDef,
  HardwareUpgradeDef,
  PlayerProgress,
  TicketPassItem,
  TravelMode,
  VehicleShopItem,
} from './types';

export const STARTING_CASH = 150;
export const STARTING_DISTRICT_ID = 'transit';

export const VEHICLE_SHOP: VehicleShopItem[] = [
  {
    id: 'bike',
    name: 'Street Bicycle',
    price: 180,
    speedLabel: '2.4× faster than walking',
    description: 'Own it once, ride free across any district with zero ticket cost.',
    color: '#34f5a8',
  },
  {
    id: 'scooter',
    name: 'Volt E-Scooter',
    price: 420,
    speedLabel: '3.6× faster than walking',
    description: 'Electric sidewalk hopper for rapid, zero-fare city runs.',
    color: '#4cd8ff',
  },
];

export const TICKET_SHOP: TicketPassItem[] = [
  {
    id: 'bus-1',
    mode: 'bus',
    qty: 1,
    price: 12,
    label: 'Bus Ticket (×1)',
    description: 'Single hop or cross-town Metro Bus fare.',
  },
  {
    id: 'bus-5',
    mode: 'bus',
    qty: 5,
    price: 45,
    label: 'Bus Day Pack (×5)',
    description: 'Save 25% on five Metro Bus rides.',
  },
  {
    id: 'train-1',
    mode: 'train',
    qty: 1,
    price: 24,
    label: 'Rail Ticket (×1)',
    description: 'Single ride on the Emerald Metro Rail loop.',
  },
  {
    id: 'train-5',
    mode: 'train',
    qty: 5,
    price: 95,
    label: 'Rail Commuter Pack (×5)',
    description: 'Fast rail access across the city at $19 per trip.',
  },
];

export const HARDWARE_UPGRADES: HardwareUpgradeDef[] = [
  {
    id: 'hw-wifi-alfa',
    name: 'Dual-Band Wi-Fi Adapter',
    price: 220,
    targetSignals: ['wifi-open', 'wifi-wpa'],
    bonusPct: 35,
    description: '+35% cash payout on Open & WPA Wi-Fi intel dossiers.',
    accentColor: '#34f5a8',
  },
  {
    id: 'hw-ble-sniffer',
    name: 'BLE Proximity Receiver',
    price: 280,
    targetSignals: ['ble'],
    targetTypes: ['phone'],
    bonusPct: 35,
    description: '+35% cash payout on Bluetooth & mobile phone findings.',
    accentColor: '#f2b84b',
  },
  {
    id: 'hw-sdr-dongle',
    name: 'SDR 4G/5G Analyzer',
    price: 460,
    targetSignals: ['4g', '5g'],
    targetTypes: ['tower'],
    bonusPct: 40,
    description: '+40% cash payout on 4G LTE & 5G mmWave tower audits.',
    accentColor: '#c48bff',
  },
  {
    id: 'hw-nvme-rig',
    name: 'Portable Rig Pack',
    price: 680,
    targetTypes: ['server', 'pos', 'printer', 'laptop'],
    bonusPct: 30,
    description: '+30% cash payout on corporate servers, POS, printers & laptops.',
    accentColor: '#4cd8ff',
  },
  {
    id: 'hw-iot-probe',
    name: 'Smart-Home IoT Auditor',
    price: 310,
    targetTypes: ['iot', 'smart-light', 'smart-fridge', 'smart-washer', 'smart-tv', 'robot-vac'],
    bonusPct: 35,
    description: '+35% cash payout on smart lights, fridges, washers, TVs & vacuums.',
    accentColor: '#ff7d6b',
  },
];

export const DISGUISES: DisguiseDef[] = [
  {
    id: 'outfit-street',
    name: 'Street Hoodie',
    roleTag: 'Runner',
    price: 0,
    jacketColor: '#243a35',
    accentColor: '#34f5a8',
    skinTone: '#d9b193',
    hatStyle: 'hood',
    glasses: false,
    perkLabel: 'Standard loadout',
    intelBonusPct: 0,
    stealthRating: 55,
  },
  {
    id: 'outfit-courier',
    name: 'Transit Courier',
    roleTag: 'Courier',
    price: 160,
    jacketColor: '#4c3818',
    accentColor: '#f2b84b',
    skinTone: '#c89b79',
    hatStyle: 'cap',
    glasses: false,
    perkLabel: '−20% bus & train ticket prices',
    intelBonusPct: 5,
    transitDiscountPct: 20,
    stealthRating: 68,
  },
  {
    id: 'outfit-tech',
    name: 'IT Field Tech',
    roleTag: 'Field Tech',
    price: 290,
    jacketColor: '#153447',
    accentColor: '#4cd8ff',
    skinTone: '#e2bfa4',
    hatStyle: 'none',
    glasses: true,
    perkLabel: '+15% server, printer & POS intel',
    intelBonusPct: 0,
    bonusTypes: ['server', 'printer', 'pos', 'router'],
    stealthRating: 76,
  },
  {
    id: 'outfit-medic',
    name: 'Clinic Scrubs',
    roleTag: 'Medic',
    price: 340,
    jacketColor: '#164242',
    accentColor: '#66f0c2',
    skinTone: '#a97b5c',
    hatStyle: 'visor',
    glasses: false,
    perkLabel: '+20% Hospital & University intel',
    intelBonusPct: 0,
    bonusDistricts: ['hospital', 'university'],
    stealthRating: 82,
  },
  {
    id: 'outfit-suit',
    name: 'Corporate Suit',
    roleTag: 'Exec',
    price: 520,
    jacketColor: '#252b3b',
    accentColor: '#7da6ff',
    skinTone: '#d6ae91',
    hatStyle: 'fedora',
    glasses: true,
    perkLabel: '+20% Financial & Telecom intel',
    intelBonusPct: 5,
    bonusDistricts: ['financial', 'telecom'],
    stealthRating: 88,
  },
  {
    id: 'outfit-phantom',
    name: 'Night Phantom',
    roleTag: 'Phantom',
    price: 890,
    jacketColor: '#181822',
    accentColor: '#c48bff',
    skinTone: '#cfa68a',
    hatStyle: 'stealth',
    glasses: true,
    perkLabel: '+25% ALL intel · −15% taxi fares',
    intelBonusPct: 25,
    taxiDiscountPct: 15,
    stealthRating: 98,
  },
];

export const TRAVEL_MODE_META: Record<
  TravelMode,
  { label: string; shortLabel: string; color: string }
> = {
  walk: { label: 'Walk (Free)', shortLabel: 'Walk', color: '#8ea6a0' },
  bike: { label: 'Street Bicycle', shortLabel: 'Bike', color: '#34f5a8' },
  scooter: { label: 'Volt E-Scooter', shortLabel: 'Scooter', color: '#4cd8ff' },
  bus: { label: 'Metro Bus', shortLabel: 'Bus', color: '#f2b84b' },
  train: { label: 'Emerald Rail', shortLabel: 'Train', color: '#7da6ff' },
  taxi: { label: 'CyberCab Taxi', shortLabel: 'Taxi', color: '#ff9f6b' },
};

export function getDisguiseById(id: string): DisguiseDef {
  return DISGUISES.find((d) => d.id === id) ?? DISGUISES[0];
}

export function getDistrictHops(fromId: string, toId: string): number {
  const from = CITY_DISTRICTS.find((d) => d.id === fromId);
  const to = CITY_DISTRICTS.find((d) => d.id === toId);
  if (!from || !to) return 1;
  return Math.abs(from.gridCol - to.gridCol) + Math.abs(from.gridRow - to.gridRow);
}

export interface TravelQuote {
  fromId: string;
  toId: string;
  mode: TravelMode;
  hops: number;
  cashCost: number;
  usesTicket: 'bus' | 'train' | null;
  requiresOwnership: 'bike' | 'scooter' | null;
  hasTicket: boolean;
  owned: boolean;
  etaSec: number;
  canAfford: boolean;
  reason?: string;
}

export function getTravelQuote(
  fromId: string,
  toId: string,
  mode: TravelMode,
  progress: Pick<PlayerProgress, 'cash' | 'tickets' | 'ownedVehicles' | 'equippedDisguiseId'>
): TravelQuote {
  const hops = getDistrictHops(fromId, toId);
  const outfit = getDisguiseById(progress.equippedDisguiseId);
  const transitMult = 1 - (outfit.transitDiscountPct ?? 0) / 100;
  const taxiMult = 1 - (outfit.taxiDiscountPct ?? 0) / 100;

  if (hops === 0) {
    return {
      fromId,
      toId,
      mode,
      hops: 0,
      cashCost: 0,
      usesTicket: null,
      requiresOwnership: null,
      hasTicket: true,
      owned: true,
      etaSec: 0,
      canAfford: true,
      reason: 'Already in this district',
    };
  }

  switch (mode) {
    case 'walk':
      return {
        fromId,
        toId,
        mode,
        hops,
        cashCost: 0,
        usesTicket: null,
        requiresOwnership: null,
        hasTicket: true,
        owned: true,
        etaSec: hops * 18,
        canAfford: true,
      };
    case 'bike': {
      const owned = progress.ownedVehicles.includes('bike');
      return {
        fromId,
        toId,
        mode,
        hops,
        cashCost: 0,
        usesTicket: null,
        requiresOwnership: 'bike',
        hasTicket: true,
        owned,
        etaSec: Math.max(4, hops * 7),
        canAfford: owned,
        reason: owned ? undefined : 'Buy bicycle ($180)',
      };
    }
    case 'scooter': {
      const owned = progress.ownedVehicles.includes('scooter');
      return {
        fromId,
        toId,
        mode,
        hops,
        cashCost: 0,
        usesTicket: null,
        requiresOwnership: 'scooter',
        hasTicket: true,
        owned,
        etaSec: Math.max(3, hops * 5),
        canAfford: owned,
        reason: owned ? undefined : 'Buy e-scooter ($420)',
      };
    }
    case 'bus': {
      const hasTicket = progress.tickets.bus > 0;
      const fare = Math.max(8, Math.round(12 * transitMult));
      return {
        fromId,
        toId,
        mode,
        hops,
        cashCost: hasTicket ? 0 : fare,
        usesTicket: 'bus',
        requiresOwnership: null,
        hasTicket,
        owned: true,
        etaSec: Math.max(4, hops * 6),
        canAfford: hasTicket || progress.cash >= fare,
        reason: hasTicket || progress.cash >= fare ? undefined : `Need $${fare} bus fare`,
      };
    }
    case 'train': {
      const hasTicket = progress.tickets.train > 0;
      const fare = Math.max(16, Math.round(24 * transitMult));
      return {
        fromId,
        toId,
        mode,
        hops,
        cashCost: hasTicket ? 0 : fare,
        usesTicket: 'train',
        requiresOwnership: null,
        hasTicket,
        owned: true,
        etaSec: Math.max(2, hops * 3),
        canAfford: hasTicket || progress.cash >= fare,
        reason: hasTicket || progress.cash >= fare ? undefined : `Need $${fare} rail fare`,
      };
    }
    case 'taxi': {
      const rawFare = 35 + hops * 18;
      const fare = Math.round(rawFare * taxiMult);
      return {
        fromId,
        toId,
        mode,
        hops,
        cashCost: fare,
        usesTicket: null,
        requiresOwnership: null,
        hasTicket: true,
        owned: true,
        etaSec: Math.max(1, hops * 2),
        canAfford: progress.cash >= fare,
        reason: progress.cash >= fare ? undefined : `Need $${fare} taxi fare`,
      };
    }
  }
}

export function createIntelFromDevice(device: CityDevice): CityIntelItem {
  const rarity: CityIntelItem['rarity'] =
    device.difficulty === 'Expert'
      ? device.deviceType === 'tower' || device.deviceType === 'server'
        ? 'Classified'
        : 'Rare'
      : device.difficulty === 'Intermediate'
      ? 'Uncommon'
      : 'Common';

  const baseValue =
    rarity === 'Classified' ? 210 : rarity === 'Rare' ? 145 : rarity === 'Uncommon' ? 85 : 48;

  return {
    id: `intel-${device.id}`,
    deviceId: device.id,
    deviceName: device.name,
    districtId: device.districtId,
    signal: device.signal,
    deviceType: device.deviceType,
    category: device.vulnCategory,
    rarity,
    baseValue,
    collectedAt: new Date().toISOString(),
  };
}

export function calculateIntelPayout(
  intel: CityIntelItem,
  ownedHardware: string[],
  equippedDisguiseId: string
): { total: number; bonusPct: number; multiplier: number } {
  let bonusPct = 0;

  for (const hwId of ownedHardware) {
    const hw = HARDWARE_UPGRADES.find((h) => h.id === hwId);
    if (!hw) continue;
    const matchSig = hw.targetSignals?.includes(intel.signal) ?? false;
    const matchType = hw.targetTypes?.includes(intel.deviceType) ?? false;
    if (matchSig || matchType) {
      bonusPct += hw.bonusPct;
    }
  }

  const outfit = getDisguiseById(equippedDisguiseId);
  bonusPct += outfit.intelBonusPct;
  if (outfit.bonusDistricts?.includes(intel.districtId)) {
    bonusPct += 20;
  }
  if (outfit.bonusTypes?.includes(intel.deviceType)) {
    bonusPct += 15;
  }

  const multiplier = 1 + bonusPct / 100;
  return {
    total: Math.round(intel.baseValue * multiplier),
    bonusPct,
    multiplier,
  };
}

export function getMissionCashReward(difficulty: 'Beginner' | 'Intermediate' | 'Expert'): number {
  if (difficulty === 'Expert') return 420;
  if (difficulty === 'Intermediate') return 240;
  return 120;
}
