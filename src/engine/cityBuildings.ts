import { CITY_DEVICES, CITY_DISTRICTS } from './cityWorld';
import { svgSizeToWorld, svgToWorld, worldDistance2D } from './cityCameraMath';
import { CityDevice, SignalLayer } from './types';

export type BuildingCategory =
  | 'office'
  | 'cafe'
  | 'supermarket'
  | 'library'
  | 'hotel'
  | 'mall'
  | 'coworking'
  | 'clinic'
  | 'transit'
  | 'cinema'
  | 'laundromat'
  | 'diner'
  | 'pharmacy'
  | 'techstore';

export interface BuildingAction {
  id: string;
  label: string;
  description: string;
  command: string;
  tone: 'recon' | 'wifi' | 'iot' | 'audit';
}

export interface CityBuilding {
  id: string;
  districtId: string;
  name: string;
  category: BuildingCategory;
  /** SVG center coordinates matching the 1000x610 city map */
  svgX: number;
  svgY: number;
  svgW: number;
  svgH: number;
  /** 3D world-space footprint & elevation */
  worldX: number;
  worldZ: number;
  width: number;
  depth: number;
  height: number;
  rotationY: number;
  /** Public base metadata for recon & hacking activities */
  publicAccessNote: string;
  coverLabel: string;
  wifiSsid: string;
  wifiType: SignalLayer;
  stealthBonusPct: number;
  reconRadiusSvg: number;
  accentColor: string;
  wallColor: string;
  roofColor: string;
  openingHours: string;
  /** Flagship IP anchor near this building */
  anchorIp: string;
}

export const BUILDING_CATEGORY_META: Record<
  BuildingCategory,
  { label: string; shortLabel: string; defaultAccent: string; defaultCover: string }
> = {
  office: {
    label: 'Office Tower',
    shortLabel: 'Office',
    defaultAccent: '#4cd8ff',
    defaultCover: 'Lobby seating & guest Wi-Fi near reception',
  },
  cafe: {
    label: 'Coffee Shop / Café',
    shortLabel: 'Café',
    defaultAccent: '#f2b84b',
    defaultCover: 'Window booth with power outlets & open hotspot',
  },
  supermarket: {
    label: 'Supermarket',
    shortLabel: 'Market',
    defaultAccent: '#34f5a8',
    defaultCover: 'High foot traffic seating area & public Wi-Fi',
  },
  library: {
    label: 'Public Library',
    shortLabel: 'Library',
    defaultAccent: '#7da6ff',
    defaultCover: 'Quiet study desks with long dwell time & zero suspicion',
  },
  hotel: {
    label: 'Hotel Lobby',
    shortLabel: 'Hotel',
    defaultAccent: '#c48bff',
    defaultCover: '24/7 lounge couches blending in with business travelers',
  },
  mall: {
    label: 'Shopping Mall',
    shortLabel: 'Mall',
    defaultAccent: '#ff9f6b',
    defaultCover: 'Food court vantage across dozens of retail APs & POS nodes',
  },
  coworking: {
    label: 'Coworking Hub',
    shortLabel: 'Cowork',
    defaultAccent: '#48e5c2',
    defaultCover: 'Laptops everywhere — blends straight into dev crowd',
  },
  clinic: {
    label: 'Medical Clinic',
    shortLabel: 'Clinic',
    defaultAccent: '#66f0c2',
    defaultCover: 'Public waiting atrium with visitor wireless access',
  },
  transit: {
    label: 'Transit Hall',
    shortLabel: 'Transit',
    defaultAccent: '#7ab7ff',
    defaultCover: 'Concourse benches surrounded by commuter mobile traffic',
  },
  cinema: {
    label: 'Cinema / Theater',
    shortLabel: 'Cinema',
    defaultAccent: '#e66c8a',
    defaultCover: 'Box office lounge & dim mezzanine waiting gallery',
  },
  laundromat: {
    label: '24h Laundromat',
    shortLabel: 'Laundry',
    defaultAccent: '#5fd4e8',
    defaultCover: 'Quiet late-night bench with free neighborhood Wi-Fi',
  },
  diner: {
    label: 'Corner Diner',
    shortLabel: 'Diner',
    defaultAccent: '#ffab5e',
    defaultCover: 'Back booth overlooking avenue cameras & smart signage',
  },
  pharmacy: {
    label: 'Pharmacy',
    shortLabel: 'Pharmacy',
    defaultAccent: '#5de8a6',
    defaultCover: 'Bright retail counter with public pickup seating',
  },
  techstore: {
    label: 'Electronics Store',
    shortLabel: 'Tech',
    defaultAccent: '#9e8cff',
    defaultCover: 'Demo floor filled with BLE beacons & display routers',
  },
};

interface RawBuildingSlot {
  id: string;
  districtId: string;
  name: string;
  category: BuildingCategory;
  /** Local normalized center offset inside district parcel (0..1) */
  col: number;
  row: number;
  wFrac: number;
  hFrac: number;
  height: number;
  accentColor?: string;
  wallColor: string;
  roofColor: string;
  wifiSsid: string;
  wifiType: SignalLayer;
  stealthBonusPct: number;
  publicAccessNote: string;
  openingHours: string;
}

const RAW_BUILDINGS: RawBuildingSlot[] = [
  // 1. Harbor Financial
  {
    id: 'fin-meridian-office',
    districtId: 'financial',
    name: 'Meridian Tower Offices',
    category: 'office',
    col: 0.24,
    row: 0.24,
    wFrac: 0.34,
    hFrac: 0.26,
    height: 28,
    wallColor: '#273a48',
    roofColor: '#1b2933',
    wifiSsid: 'Meridian_Visitor',
    wifiType: 'wifi-wpa',
    stealthBonusPct: 18,
    publicAccessNote: 'Public ground atrium and coffee kiosk open to visitors without keycard.',
    openingHours: '07:00 – 20:00',
  },
  {
    id: 'fin-harbor-brew',
    districtId: 'financial',
    name: 'Harbor Brew Café',
    category: 'cafe',
    col: 0.72,
    row: 0.23,
    wFrac: 0.32,
    hFrac: 0.24,
    height: 9,
    wallColor: '#46372c',
    roofColor: '#2e241d',
    wifiSsid: 'HarborBrew_FREE',
    wifiType: 'wifi-open',
    stealthBonusPct: 26,
    publicAccessNote: 'Corner patio overlooking corporate fiber drops and commuter laptops.',
    openingHours: '06:30 – 21:00',
  },
  {
    id: 'fin-exchange-hotel',
    districtId: 'financial',
    name: 'The Exchange Hotel',
    category: 'hotel',
    col: 0.26,
    row: 0.56,
    wFrac: 0.36,
    hFrac: 0.26,
    height: 22,
    wallColor: '#363242',
    roofColor: '#23202d',
    wifiSsid: 'ExchangeLobby_Guest',
    wifiType: 'wifi-open',
    stealthBonusPct: 24,
    publicAccessNote: 'Executive lounge seating blends seamlessly with visiting consultants.',
    openingHours: 'Open 24 Hours',
  },
  {
    id: 'fin-apex-cowork',
    districtId: 'financial',
    name: 'Pierline Coworking',
    category: 'coworking',
    col: 0.74,
    row: 0.55,
    wFrac: 0.34,
    hFrac: 0.25,
    height: 15,
    wallColor: '#2b3e42',
    roofColor: '#1d2b2e',
    wifiSsid: 'Pierline_DayPass',
    wifiType: 'wifi-wpa',
    stealthBonusPct: 30,
    publicAccessNote: 'Open day-pass desks where packet tools and dual monitors draw zero attention.',
    openingHours: '08:00 – 22:00',
  },
  {
    id: 'fin-bay-market',
    districtId: 'financial',
    name: 'Bayfront Fresh Market',
    category: 'supermarket',
    col: 0.32,
    row: 0.86,
    wFrac: 0.44,
    hFrac: 0.2,
    height: 8,
    wallColor: '#2e3c38',
    roofColor: '#1e2825',
    wifiSsid: 'BayfrontMarket_WiFi',
    wifiType: 'wifi-open',
    stealthBonusPct: 22,
    publicAccessNote: 'Mezzanine deli tables right above the checkout POS network segment.',
    openingHours: '07:00 – 23:00',
  },
  {
    id: 'fin-vault-diner',
    districtId: 'financial',
    name: 'Chrome Anchor Diner',
    category: 'diner',
    col: 0.77,
    row: 0.86,
    wFrac: 0.28,
    hFrac: 0.19,
    height: 7,
    wallColor: '#47362e',
    roofColor: '#2d211c',
    wifiSsid: 'AnchorDiner_Guest',
    wifiType: 'wifi-open',
    stealthBonusPct: 20,
    publicAccessNote: 'Late-night booths with clear line-of-sight across Harbor Avenue traffic IoT.',
    openingHours: 'Open 24 Hours',
  },

  // 2. Civic Medical Center
  {
    id: 'hos-civic-clinic',
    districtId: 'hospital',
    name: 'Civic Outpatient Clinic',
    category: 'clinic',
    col: 0.28,
    row: 0.26,
    wFrac: 0.4,
    hFrac: 0.28,
    height: 17,
    wallColor: '#2d4547',
    roofColor: '#1c2d2e',
    wifiSsid: 'CivicMed_Visitors',
    wifiType: 'wifi-open',
    stealthBonusPct: 25,
    publicAccessNote: 'Public waiting atrium adjacent to paging repeaters and badge doors.',
    openingHours: '06:00 – 22:00',
  },
  {
    id: 'hos-careplus-pharm',
    districtId: 'hospital',
    name: 'CarePlus Pharmacy',
    category: 'pharmacy',
    col: 0.76,
    row: 0.25,
    wFrac: 0.3,
    hFrac: 0.24,
    height: 8.5,
    wallColor: '#29403a',
    roofColor: '#1b2c27',
    wifiSsid: 'CarePlus_Free',
    wifiType: 'wifi-open',
    stealthBonusPct: 21,
    publicAccessNote: 'Bright walk-in counter next to automated pickup kiosk subnet.',
    openingHours: '08:00 – 22:00',
  },
  {
    id: 'hos-pulse-cafe',
    districtId: 'hospital',
    name: 'Pulse Courtyard Café',
    category: 'cafe',
    col: 0.24,
    row: 0.58,
    wFrac: 0.32,
    hFrac: 0.23,
    height: 8,
    wallColor: '#45382e',
    roofColor: '#2e241d',
    wifiSsid: 'PulseCafe_Guest',
    wifiType: 'wifi-open',
    stealthBonusPct: 28,
    publicAccessNote: 'Quiet staff-and-visitor espresso bar ideal for passive BLE surveys.',
    openingHours: '06:00 – 20:00',
  },
  {
    id: 'hos-medpark-office',
    districtId: 'hospital',
    name: 'BioHealth Admin Offices',
    category: 'office',
    col: 0.72,
    row: 0.57,
    wFrac: 0.36,
    hFrac: 0.25,
    height: 21,
    wallColor: '#2d3f4a',
    roofColor: '#1d2b33',
    wifiSsid: 'BioHealth_Lobby',
    wifiType: 'wifi-wpa',
    stealthBonusPct: 19,
    publicAccessNote: 'Reception lounge connects directly to vendor check-in tablet segment.',
    openingHours: '08:00 – 19:00',
  },
  {
    id: 'hos-recovery-hotel',
    districtId: 'hospital',
    name: 'Cedar Inn & Suites',
    category: 'hotel',
    col: 0.3,
    row: 0.87,
    wFrac: 0.38,
    hFrac: 0.2,
    height: 14,
    wallColor: '#3a3444',
    roofColor: '#25212d',
    wifiSsid: 'CedarInn_Guest',
    wifiType: 'wifi-open',
    stealthBonusPct: 24,
    publicAccessNote: '24-hour family lounge frequented by out-of-town visitors on laptops.',
    openingHours: 'Open 24 Hours',
  },
  {
    id: 'hos-green-market',
    districtId: 'hospital',
    name: 'GreenCross Grocer',
    category: 'supermarket',
    col: 0.74,
    row: 0.87,
    wFrac: 0.34,
    hFrac: 0.2,
    height: 7.5,
    wallColor: '#2b3e36',
    roofColor: '#1c2a24',
    wifiSsid: 'GreenCross_WiFi',
    wifiType: 'wifi-open',
    stealthBonusPct: 22,
    publicAccessNote: 'Corner seating bay with steady Wi-Fi traffic masking passive scans.',
    openingHours: '07:00 – 23:00',
  },

  // 3. Neon Market Row
  {
    id: 'mkt-neon-mall',
    districtId: 'market',
    name: 'Neon Galleria Mall',
    category: 'mall',
    col: 0.31,
    row: 0.26,
    wFrac: 0.45,
    hFrac: 0.27,
    height: 13,
    wallColor: '#3a3140',
    roofColor: '#251e2a',
    wifiSsid: 'NeonGalleria_Free',
    wifiType: 'wifi-open',
    stealthBonusPct: 30,
    publicAccessNote: 'Massive multi-floor atrium overlooking 30+ retail POS terminals & APs.',
    openingHours: '09:00 – 23:00',
  },
  {
    id: 'mkt-bean-cafe',
    districtId: 'market',
    name: 'NeonBean Roasters',
    category: 'cafe',
    col: 0.79,
    row: 0.24,
    wFrac: 0.26,
    hFrac: 0.24,
    height: 8.5,
    wallColor: '#4c382c',
    roofColor: '#30231b',
    wifiSsid: 'NeonBean_Guest',
    wifiType: 'wifi-open',
    stealthBonusPct: 28,
    publicAccessNote: 'Popular hacker-friendly café with free open Wi-Fi and long bench seating.',
    openingHours: '07:00 – 00:00',
  },
  {
    id: 'mkt-byte-tech',
    districtId: 'market',
    name: 'Circuit Alley Electronics',
    category: 'techstore',
    col: 0.23,
    row: 0.58,
    wFrac: 0.32,
    hFrac: 0.24,
    height: 10,
    wallColor: '#312f45',
    roofColor: '#201e2f',
    wifiSsid: 'CircuitAlley_Demo',
    wifiType: 'wifi-open',
    stealthBonusPct: 25,
    publicAccessNote: 'Showroom full of live routers, smart TVs, and BLE beacons ready for recon.',
    openingHours: '10:00 – 21:00',
  },
  {
    id: 'mkt-velvet-cinema',
    districtId: 'market',
    name: 'Velvet Star Cinema',
    category: 'cinema',
    col: 0.72,
    row: 0.57,
    wFrac: 0.38,
    hFrac: 0.25,
    height: 12,
    wallColor: '#452b38',
    roofColor: '#2b1a23',
    wifiSsid: 'VelvetCinema_Guest',
    wifiType: 'wifi-open',
    stealthBonusPct: 23,
    publicAccessNote: 'Upper mezzanine lobby with low light and high crowd cover.',
    openingHours: '11:00 – 01:00',
  },
  {
    id: 'mkt-night-super',
    districtId: 'market',
    name: 'NightOwl Supermarket',
    category: 'supermarket',
    col: 0.3,
    row: 0.87,
    wFrac: 0.42,
    hFrac: 0.2,
    height: 7.5,
    wallColor: '#2e3f38',
    roofColor: '#1f2b26',
    wifiSsid: 'NightOwl_24h',
    wifiType: 'wifi-open',
    stealthBonusPct: 24,
    publicAccessNote: '24-hour market with café counter bridging commercial and residential IoT.',
    openingHours: 'Open 24 Hours',
  },
  {
    id: 'mkt-ramen-diner',
    districtId: 'market',
    name: 'Lantern Street Diner',
    category: 'diner',
    col: 0.77,
    row: 0.87,
    wFrac: 0.28,
    hFrac: 0.2,
    height: 8,
    wallColor: '#4a3529',
    roofColor: '#30221a',
    wifiSsid: 'Lantern_WiFi',
    wifiType: 'wifi-open',
    stealthBonusPct: 22,
    publicAccessNote: 'Second-floor window counter looking directly onto Market Row AP masts.',
    openingHours: '09:00 – 02:00',
  },

  // 4. University Quarter
  {
    id: 'uni-central-lib',
    districtId: 'university',
    name: 'Alder Central Library',
    category: 'library',
    col: 0.3,
    row: 0.26,
    wFrac: 0.44,
    hFrac: 0.27,
    height: 15,
    wallColor: '#2f3d4d',
    roofColor: '#1f2a36',
    wifiSsid: 'CivicLibrary_Open',
    wifiType: 'wifi-open',
    stealthBonusPct: 34,
    publicAccessNote: 'Public reading hall — stay for hours with zero scrutiny and clean desk power.',
    openingHours: '08:00 – 22:00',
  },
  {
    id: 'uni-quad-cafe',
    districtId: 'university',
    name: 'Quad Pages Coffee',
    category: 'cafe',
    col: 0.77,
    row: 0.25,
    wFrac: 0.3,
    hFrac: 0.24,
    height: 8.5,
    wallColor: '#46382b',
    roofColor: '#2d241b',
    wifiSsid: 'Campus_EduGuest',
    wifiType: 'wifi-open',
    stealthBonusPct: 28,
    publicAccessNote: 'Packed with student laptops, making terminal work completely natural.',
    openingHours: '07:00 – 23:00',
  },
  {
    id: 'uni-makers-cowork',
    districtId: 'university',
    name: 'Founders Makerspace',
    category: 'coworking',
    col: 0.26,
    row: 0.57,
    wFrac: 0.34,
    hFrac: 0.24,
    height: 11,
    wallColor: '#29403e',
    roofColor: '#1b2b2a',
    wifiSsid: 'Makerspace_Lab',
    wifiType: 'wifi-wpa',
    stealthBonusPct: 32,
    publicAccessNote: 'Open community workbench with SDR antennas and IoT test gear everywhere.',
    openingHours: '09:00 – 22:00',
  },
  {
    id: 'uni-faculty-office',
    districtId: 'university',
    name: 'Innovation Hall Offices',
    category: 'office',
    col: 0.73,
    row: 0.58,
    wFrac: 0.36,
    hFrac: 0.26,
    height: 19,
    wallColor: '#2e4047',
    roofColor: '#1f2d33',
    wifiSsid: 'InnovHall_Visitor',
    wifiType: 'wifi-wpa',
    stealthBonusPct: 20,
    publicAccessNote: 'Public atrium bridging campus research LANs and guest wireless zones.',
    openingHours: '08:00 – 20:00',
  },
  {
    id: 'uni-campus-market',
    districtId: 'university',
    name: 'Scholar Co-op Market',
    category: 'supermarket',
    col: 0.28,
    row: 0.87,
    wFrac: 0.36,
    hFrac: 0.2,
    height: 7.5,
    wallColor: '#2f3d33',
    roofColor: '#1f2922',
    wifiSsid: 'CoopMarket_Free',
    wifiType: 'wifi-open',
    stealthBonusPct: 23,
    publicAccessNote: 'Busy student grocery with open patio facing dormitory Wi-Fi relays.',
    openingHours: '07:00 – 23:00',
  },
  {
    id: 'uni-spin-laundry',
    districtId: 'university',
    name: 'Varsity 24h Laundromat',
    category: 'laundromat',
    col: 0.74,
    row: 0.87,
    wFrac: 0.3,
    hFrac: 0.2,
    height: 7,
    wallColor: '#2d3f4a',
    roofColor: '#1f2b33',
    wifiSsid: 'VarsityWash_FREE',
    wifiType: 'wifi-open',
    stealthBonusPct: 26,
    publicAccessNote: 'Quiet overnight folding tables beside campus-edge residential smart homes.',
    openingHours: 'Open 24 Hours',
  },

  // 5. Southside Commons
  {
    id: 'res-fresh-super',
    districtId: 'residential',
    name: 'Southside Supermarket',
    category: 'supermarket',
    col: 0.3,
    row: 0.25,
    wFrac: 0.44,
    hFrac: 0.25,
    height: 8.5,
    wallColor: '#304037',
    roofColor: '#202b25',
    wifiSsid: 'SouthsideFresh_WiFi',
    wifiType: 'wifi-open',
    stealthBonusPct: 25,
    publicAccessNote: 'Neighborhood anchor store overlooking smart-home appliance networks.',
    openingHours: '07:00 – 23:00',
  },
  {
    id: 'res-maple-cafe',
    districtId: 'residential',
    name: 'Maple Corner Café',
    category: 'cafe',
    col: 0.77,
    row: 0.24,
    wFrac: 0.28,
    hFrac: 0.23,
    height: 8,
    wallColor: '#4a382c',
    roofColor: '#30231b',
    wifiSsid: 'MapleCafe_Open',
    wifiType: 'wifi-open',
    stealthBonusPct: 28,
    publicAccessNote: 'Quiet residential espresso bar directly inside smart-bulb mesh range.',
    openingHours: '07:00 – 20:00',
  },
  {
    id: 'res-branch-lib',
    districtId: 'residential',
    name: 'Commons Branch Library',
    category: 'library',
    col: 0.26,
    row: 0.56,
    wFrac: 0.38,
    hFrac: 0.25,
    height: 11,
    wallColor: '#313d4a',
    roofColor: '#202933',
    wifiSsid: 'CommonsLib_Public',
    wifiType: 'wifi-open',
    stealthBonusPct: 33,
    publicAccessNote: 'Zero-suspicion public reading room with strong rooftop directional reach.',
    openingHours: '09:00 – 20:00',
  },
  {
    id: 'res-sudsy-laundry',
    districtId: 'residential',
    name: 'Maple Wash Laundromat',
    category: 'laundromat',
    col: 0.74,
    row: 0.56,
    wFrac: 0.32,
    hFrac: 0.23,
    height: 7,
    wallColor: '#2c4147',
    roofColor: '#1d2b30',
    wifiSsid: 'MapleWash_Free',
    wifiType: 'wifi-open',
    stealthBonusPct: 27,
    publicAccessNote: 'Low-traffic 24/7 bench seating directly beside MapleApt IoT entry points.',
    openingHours: 'Open 24 Hours',
  },
  {
    id: 'res-park-pharmacy',
    districtId: 'residential',
    name: 'Parkside Pharmacy',
    category: 'pharmacy',
    col: 0.27,
    row: 0.87,
    wFrac: 0.32,
    hFrac: 0.2,
    height: 8,
    wallColor: '#2b403b',
    roofColor: '#1c2b28',
    wifiSsid: 'ParksideRx_Guest',
    wifiType: 'wifi-open',
    stealthBonusPct: 20,
    publicAccessNote: 'Community shop front bordering residential EV chargers and smart TVs.',
    openingHours: '08:00 – 21:00',
  },
  {
    id: 'res-sun-diner',
    districtId: 'residential',
    name: 'Oakwood Family Diner',
    category: 'diner',
    col: 0.73,
    row: 0.87,
    wFrac: 0.36,
    hFrac: 0.2,
    height: 7.5,
    wallColor: '#48352a',
    roofColor: '#2f221a',
    wifiSsid: 'OakwoodDiner_WiFi',
    wifiType: 'wifi-open',
    stealthBonusPct: 23,
    publicAccessNote: 'Corner booth overlooking smart streetlights and South Ring Road.',
    openingHours: '06:00 – 22:00',
  },

  // 6. Foundry Tech Park
  {
    id: 'fnd-grid-office',
    districtId: 'foundry',
    name: 'Foundry One Offices',
    category: 'office',
    col: 0.28,
    row: 0.26,
    wFrac: 0.4,
    hFrac: 0.27,
    height: 24,
    wallColor: '#293b47',
    roofColor: '#1b2831',
    wifiSsid: 'FoundryOne_Guest',
    wifiType: 'wifi-wpa',
    stealthBonusPct: 20,
    publicAccessNote: 'Visitor lobby and atrium coffee bar facing enterprise cloud gateways.',
    openingHours: '07:00 – 20:00',
  },
  {
    id: 'fnd-forge-cowork',
    districtId: 'foundry',
    name: 'The Forge Cowork',
    category: 'coworking',
    col: 0.74,
    row: 0.25,
    wFrac: 0.34,
    hFrac: 0.25,
    height: 14,
    wallColor: '#293f42',
    roofColor: '#1b2b2e',
    wifiSsid: 'ForgeHub_Open',
    wifiType: 'wifi-open',
    stealthBonusPct: 32,
    publicAccessNote: 'Open engineering loft — dual laptops and SDR dongles look right at home.',
    openingHours: '07:00 – 23:00',
  },
  {
    id: 'fnd-byte-super',
    districtId: 'foundry',
    name: 'TechPark Supply Mart',
    category: 'supermarket',
    col: 0.25,
    row: 0.58,
    wFrac: 0.34,
    hFrac: 0.24,
    height: 8.5,
    wallColor: '#2f3d39',
    roofColor: '#1f2926',
    wifiSsid: 'SupplyMart_Guest',
    wifiType: 'wifi-open',
    stealthBonusPct: 22,
    publicAccessNote: 'Public lunch counter facing 5G edge testbeds across the plaza.',
    openingHours: '07:00 – 22:00',
  },
  {
    id: 'fnd-silicon-tech',
    districtId: 'foundry',
    name: 'Silicon Direct Store',
    category: 'techstore',
    col: 0.73,
    row: 0.57,
    wFrac: 0.36,
    hFrac: 0.25,
    height: 11,
    wallColor: '#312f47',
    roofColor: '#201f30',
    wifiSsid: 'SiliconDirect_Demo',
    wifiType: 'wifi-open',
    stealthBonusPct: 26,
    publicAccessNote: 'Demo workstations and wireless hardware right beside corporate LANs.',
    openingHours: '09:00 – 21:00',
  },
  {
    id: 'fnd-volt-cafe',
    districtId: 'foundry',
    name: 'Volt & Roast Café',
    category: 'cafe',
    col: 0.3,
    row: 0.87,
    wFrac: 0.36,
    hFrac: 0.2,
    height: 8,
    wallColor: '#47362a',
    roofColor: '#2f231b',
    wifiSsid: 'VoltRoast_FREE',
    wifiType: 'wifi-open',
    stealthBonusPct: 27,
    publicAccessNote: 'Outdoor deck near Emerald Rail station with booming Wi-Fi signal.',
    openingHours: '06:30 – 21:00',
  },
  {
    id: 'fnd-exec-hotel',
    districtId: 'foundry',
    name: 'Foundry Yard Hotel',
    category: 'hotel',
    col: 0.74,
    row: 0.87,
    wFrac: 0.34,
    hFrac: 0.2,
    height: 18,
    wallColor: '#363144',
    roofColor: '#231f2e',
    wifiSsid: 'FoundryYard_Guest',
    wifiType: 'wifi-open',
    stealthBonusPct: 24,
    publicAccessNote: '24/7 work lobby with charging desks and fast guest backhaul.',
    openingHours: 'Open 24 Hours',
  },

  // 7. Central Transit Hub (Starting District!)
  {
    id: 'trn-grand-hall',
    districtId: 'transit',
    name: 'Central Rail Concourse',
    category: 'transit',
    col: 0.5,
    row: 0.23,
    wFrac: 0.78,
    hFrac: 0.24,
    height: 14,
    wallColor: '#2b3b4a',
    roofColor: '#1d2833',
    wifiSsid: 'MetroTransit_FREE',
    wifiType: 'wifi-open',
    stealthBonusPct: 31,
    publicAccessNote: 'Massive commuter hall — ideal starting base surrounded by public Wi-Fi & BLE.',
    openingHours: 'Open 24 Hours',
  },
  {
    id: 'trn-track-cafe',
    districtId: 'transit',
    name: 'Platform 9 Espresso',
    category: 'cafe',
    col: 0.24,
    row: 0.56,
    wFrac: 0.32,
    hFrac: 0.23,
    height: 8.5,
    wallColor: '#48382c',
    roofColor: '#2f241c',
    wifiSsid: 'Platform9_Free',
    wifiType: 'wifi-open',
    stealthBonusPct: 28,
    publicAccessNote: 'Power-equipped counter overlooking ticketing kiosks and bus bay routers.',
    openingHours: '05:00 – 00:00',
  },
  {
    id: 'trn-metro-mall',
    districtId: 'transit',
    name: 'Station Square Arcade',
    category: 'mall',
    col: 0.72,
    row: 0.56,
    wFrac: 0.38,
    hFrac: 0.25,
    height: 12,
    wallColor: '#3a3040',
    roofColor: '#261e2b',
    wifiSsid: 'SquareArcade_FREE',
    wifiType: 'wifi-open',
    stealthBonusPct: 29,
    publicAccessNote: 'Indoor shopping concourse linking rail travelers to retail POS networks.',
    openingHours: '07:00 – 23:00',
  },
  {
    id: 'trn-express-super',
    districtId: 'transit',
    name: 'Metro Express Grocery',
    category: 'supermarket',
    col: 0.26,
    row: 0.87,
    wFrac: 0.36,
    hFrac: 0.2,
    height: 8,
    wallColor: '#2e3f38',
    roofColor: '#1f2b26',
    wifiSsid: 'MetroExpress_WiFi',
    wifiType: 'wifi-open',
    stealthBonusPct: 23,
    publicAccessNote: 'High-turnover corner supermarket with seating beside EV charging pods.',
    openingHours: '06:00 – 01:00',
  },
  {
    id: 'trn-terminus-hotel',
    districtId: 'transit',
    name: 'Grand Terminus Hotel',
    category: 'hotel',
    col: 0.73,
    row: 0.87,
    wFrac: 0.36,
    hFrac: 0.2,
    height: 22,
    wallColor: '#373245',
    roofColor: '#23202e',
    wifiSsid: 'TerminusLobby_WiFi',
    wifiType: 'wifi-open',
    stealthBonusPct: 25,
    publicAccessNote: 'Upper mezzanine overlooks Central Hub with unhurried 24/7 seating.',
    openingHours: 'Open 24 Hours',
  },
  {
    id: 'trn-signal-office',
    districtId: 'transit',
    name: 'Union Square Offices',
    category: 'office',
    col: 0.5,
    row: 0.56,
    wFrac: 0.14,
    hFrac: 0.18,
    height: 20,
    wallColor: '#2a3d4a',
    roofColor: '#1c2a33',
    wifiSsid: 'UnionSq_Visitor',
    wifiType: 'wifi-wpa',
    stealthBonusPct: 19,
    publicAccessNote: 'Compact glass annex with ground-floor public kiosk lounge.',
    openingHours: '08:00 – 19:00',
  },

  // 8. Skyline Telecom Ridge
  {
    id: 'tel-ridge-office',
    districtId: 'telecom',
    name: 'Skyline NOC Offices',
    category: 'office',
    col: 0.28,
    row: 0.26,
    wFrac: 0.38,
    hFrac: 0.27,
    height: 30,
    wallColor: '#2c334a',
    roofColor: '#1d2233',
    wifiSsid: 'Skyline_Guest',
    wifiType: 'wifi-wpa',
    stealthBonusPct: 20,
    publicAccessNote: 'Tallest ridge glass atrium with sweeping line-of-sight to 5G mmWave cells.',
    openingHours: '07:00 – 20:00',
  },
  {
    id: 'tel-array-hotel',
    districtId: 'telecom',
    name: 'Overlook Ridge Hotel',
    category: 'hotel',
    col: 0.74,
    row: 0.25,
    wFrac: 0.34,
    hFrac: 0.25,
    height: 24,
    wallColor: '#362f48',
    roofColor: '#241e30',
    wifiSsid: 'Overlook_Guest',
    wifiType: 'wifi-open',
    stealthBonusPct: 26,
    publicAccessNote: 'Elevated rooftop lounge perfect for passive 4G/5G RF telemetry audits.',
    openingHours: 'Open 24 Hours',
  },
  {
    id: 'tel-signal-cafe',
    districtId: 'telecom',
    name: 'Antenna Terrace Café',
    category: 'cafe',
    col: 0.24,
    row: 0.58,
    wFrac: 0.32,
    hFrac: 0.24,
    height: 9,
    wallColor: '#48372c',
    roofColor: '#2e231c',
    wifiSsid: 'AntennaCafe_FREE',
    wifiType: 'wifi-open',
    stealthBonusPct: 29,
    publicAccessNote: 'Outdoor umbrella terrace under prime cellular backhaul line-of-sight.',
    openingHours: '07:00 – 22:00',
  },
  {
    id: 'tel-uplink-cowork',
    districtId: 'telecom',
    name: 'Uplink Studio Cowork',
    category: 'coworking',
    col: 0.74,
    row: 0.57,
    wFrac: 0.34,
    hFrac: 0.25,
    height: 15,
    wallColor: '#2b3e45',
    roofColor: '#1d2b30',
    wifiSsid: 'Uplink_DayPass',
    wifiType: 'wifi-wpa',
    stealthBonusPct: 33,
    publicAccessNote: 'Radio-friendly workspace filled with RF researchers and SDR gear.',
    openingHours: '08:00 – 23:00',
  },
  {
    id: 'tel-ridge-cinema',
    districtId: 'telecom',
    name: 'Horizon Dome Cinema',
    category: 'cinema',
    col: 0.3,
    row: 0.87,
    wFrac: 0.4,
    hFrac: 0.2,
    height: 12.5,
    wallColor: '#442b3c',
    roofColor: '#2c1a26',
    wifiSsid: 'HorizonDome_Guest',
    wifiType: 'wifi-open',
    stealthBonusPct: 24,
    publicAccessNote: 'Panoramic lobby bar bordering South Ring backhaul cabinets.',
    openingHours: '11:00 – 01:00',
  },
  {
    id: 'tel-ridge-tech',
    districtId: 'telecom',
    name: 'WaveCore Mobile Store',
    category: 'techstore',
    col: 0.75,
    row: 0.87,
    wFrac: 0.32,
    hFrac: 0.2,
    height: 9.5,
    wallColor: '#322d47',
    roofColor: '#211d30',
    wifiSsid: 'WaveCore_Demo5G',
    wifiType: '5g',
    stealthBonusPct: 27,
    publicAccessNote: 'Public 5G showroom hosting live demo routers and millimeter-wave repeaters.',
    openingHours: '10:00 – 21:00',
  },
];

function buildCityBuildings(): CityBuilding[] {
  const results: CityBuilding[] = [];

  for (const slot of RAW_BUILDINGS) {
    const district = CITY_DISTRICTS.find((d) => d.id === slot.districtId);
    if (!district) continue;

    // Keep buildings strictly inside parcel padding so sidewalks & district roads remain clear
    const usableW = district.rectW - 22;
    const usableH = district.rectH - 28;
    const svgW = usableW * slot.wFrac;
    const svgH = usableH * slot.hFrac;
    const svgX = district.rectX + 11 + usableW * slot.col;
    const svgY = district.rectY + 14 + usableH * slot.row;

    const worldPos = svgToWorld(svgX, svgY);
    const width = svgSizeToWorld(svgW);
    const depth = svgSizeToWorld(svgH);
    const catMeta = BUILDING_CATEGORY_META[slot.category];

    // Find closest device inside the same district as this building's anchor IP
    const districtDevices = CITY_DEVICES.filter((d) => d.districtId === district.id);
    let anchor = districtDevices[0];
    let bestDist = Infinity;
    for (const dev of districtDevices) {
      const dist = Math.hypot(dev.x - svgX, dev.y - svgY);
      if (dist < bestDist) {
        bestDist = dist;
        anchor = dev;
      }
    }

    results.push({
      id: slot.id,
      districtId: slot.districtId,
      name: slot.name,
      category: slot.category,
      svgX,
      svgY,
      svgW,
      svgH,
      worldX: worldPos.x,
      worldZ: worldPos.z,
      width,
      depth,
      height: slot.height,
      rotationY: 0,
      publicAccessNote: slot.publicAccessNote,
      coverLabel: catMeta.defaultCover,
      wifiSsid: slot.wifiSsid,
      wifiType: slot.wifiType,
      stealthBonusPct: slot.stealthBonusPct,
      reconRadiusSvg: 62,
      accentColor: slot.accentColor ?? catMeta.defaultAccent,
      wallColor: slot.wallColor,
      roofColor: slot.roofColor,
      openingHours: slot.openingHours,
      anchorIp: anchor?.ip ?? `${district.subnet}.10`,
    });
  }

  return results;
}

export const CITY_BUILDINGS: CityBuilding[] = buildCityBuildings();

export function getBuildingsByDistrict(districtId: string): CityBuilding[] {
  return CITY_BUILDINGS.filter((b) => b.districtId === districtId);
}

export function findBuildingById(id: string | null | undefined): CityBuilding | null {
  if (!id) return null;
  return CITY_BUILDINGS.find((b) => b.id === id) ?? null;
}

/**
 * Returns city devices within recon range of the given base building, sorted closest first.
 */
export function getNearbyDevicesForBuilding(
  building: CityBuilding,
  limit = 6
): CityDevice[] {
  const bWorld = { x: building.worldX, z: building.worldZ };
  const inDistrict = CITY_DEVICES.filter((d) => d.districtId === building.districtId);

  const scored = inDistrict.map((device) => {
    const dWorld = svgToWorld(device.x, device.y);
    return {
      device,
      worldDist: worldDistance2D(bWorld, dWorld),
    };
  });

  scored.sort((a, b) => a.worldDist - b.worldDist);
  return scored.slice(0, limit).map((s) => s.device);
}

/**
 * Builds ready-to-launch recon & hacking actions tailored to the selected building base.
 */
export function getBuildingBaseActions(building: CityBuilding): BuildingAction[] {
  const nearby = getNearbyDevicesForBuilding(building, 3);
  const primary = nearby[0];
  const smartNearby = CITY_DEVICES.find(
    (d) => d.districtId === building.districtId && Boolean(d.pivotHomeNetwork)
  );

  const actions: BuildingAction[] = [
    {
      id: 'wifi-recon',
      label: 'Wi-Fi Survey',
      description: `Scan open & WPA access points around ${building.name}`,
      command: 'wifi-scan',
      tone: 'wifi',
    },
    {
      id: 'bt-sweep',
      label: 'BLE Sweep',
      description: 'Detect nearby phones, wearables & public beacons',
      command: 'bt-scan',
      tone: 'recon',
    },
  ];

  if (primary) {
    actions.push({
      id: 'nmap-anchor',
      label: `Scan ${primary.ip}`,
      description: `Run service & version discovery on nearest target (${primary.name})`,
      command: `nmap -sV ${primary.ip}`,
      tone: 'recon',
    });
    actions.push({
      id: 'audit-anchor',
      label: 'Audit Nearest',
      description: `Inspect vulnerabilities & flag on ${primary.ip}`,
      command: `city audit ${primary.ip}`,
      tone: 'audit',
    });
  }

  if (smartNearby) {
    actions.push({
      id: 'iot-sweep',
      label: 'IoT Entry Scan',
      description: `Probe smart-home entry points reachable from ${building.name}`,
      command: 'iot-scan',
      tone: 'iot',
    });
  }

  return actions;
}

export function getBuildingCategoryCounts(): Record<BuildingCategory, number> {
  const counts = Object.keys(BUILDING_CATEGORY_META).reduce((acc, k) => {
    acc[k as BuildingCategory] = 0;
    return acc;
  }, {} as Record<BuildingCategory, number>);
  for (const b of CITY_BUILDINGS) {
    counts[b.category] += 1;
  }
  return counts;
}
