import { CityDevice, CityDeviceType, CityDistrict, Difficulty, SignalLayer } from './types';

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const CITY_DISTRICTS: CityDistrict[] = [
  {
    id: 'financial',
    name: 'Harbor Financial',
    shortName: 'Harbor Fin.',
    subtitle: 'Business servers, laptops & printers',
    centerX: 215,
    centerY: 160,
    radius: 90,
    rectX: 118,
    rectY: 50,
    rectW: 194,
    rectH: 218,
    gridCol: 0,
    gridRow: 0,
    blockTone: '#1b242c',
    zoneLabel: 'DOWNTOWN',
    hasRailStation: true,
    subnet: '172.16.20',
  },
  {
    id: 'hospital',
    name: 'Civic Medical Center',
    shortName: 'Civic Med.',
    subtitle: 'Wireless pagers, BLE & badge access',
    centerX: 435,
    centerY: 160,
    radius: 85,
    rectX: 342,
    rectY: 50,
    rectW: 186,
    rectH: 218,
    gridCol: 1,
    gridRow: 0,
    blockTone: '#1a2726',
    zoneLabel: 'MEDICAL',
    hasRailStation: false,
    subnet: '172.16.50',
  },
  {
    id: 'market',
    name: 'Neon Market Row',
    shortName: 'Neon Market',
    subtitle: 'POS terminals, cafés & open hotspots',
    centerX: 650,
    centerY: 160,
    radius: 85,
    rectX: 558,
    rectY: 50,
    rectW: 184,
    rectH: 218,
    gridCol: 2,
    gridRow: 0,
    blockTone: '#252028',
    zoneLabel: 'COMMERCE',
    hasRailStation: true,
    subnet: '172.16.30',
  },
  {
    id: 'university',
    name: 'University Quarter',
    shortName: 'University',
    subtitle: 'Student phones, labs & guest APs',
    centerX: 866,
    centerY: 160,
    radius: 85,
    rectX: 772,
    rectY: 50,
    rectW: 188,
    rectH: 218,
    gridCol: 3,
    gridRow: 0,
    blockTone: '#1c2620',
    zoneLabel: 'CAMPUS',
    hasRailStation: false,
    subnet: '172.16.60',
  },
  {
    id: 'residential',
    name: 'Southside Commons',
    shortName: 'Southside',
    subtitle: 'Smart streetlights, EV chargers & home Wi-Fi',
    centerX: 215,
    centerY: 446,
    radius: 85,
    rectX: 118,
    rectY: 336,
    rectW: 194,
    rectH: 220,
    gridCol: 0,
    gridRow: 1,
    blockTone: '#22211b',
    zoneLabel: 'RESIDENTIAL',
    hasRailStation: false,
    subnet: '172.16.80',
  },
  {
    id: 'foundry',
    name: 'Foundry Tech Park',
    shortName: 'Foundry Park',
    subtitle: 'Cloud gateways, 5G edge & corporate LAN',
    centerX: 435,
    centerY: 446,
    radius: 85,
    rectX: 342,
    rectY: 336,
    rectW: 186,
    rectH: 220,
    gridCol: 1,
    gridRow: 1,
    blockTone: '#1a232a',
    zoneLabel: 'INDUSTRIAL',
    hasRailStation: true,
    subnet: '172.16.40',
  },
  {
    id: 'transit',
    name: 'Central Transit Hub',
    shortName: 'Transit Hub',
    subtitle: 'Public Wi-Fi, commuters & ticketing kiosks',
    centerX: 650,
    centerY: 446,
    radius: 90,
    rectX: 558,
    rectY: 336,
    rectW: 184,
    rectH: 220,
    gridCol: 2,
    gridRow: 1,
    blockTone: '#23241f',
    zoneLabel: 'TRANSIT HUB',
    hasRailStation: true,
    subnet: '172.16.10',
  },
  {
    id: 'telecom',
    name: 'Skyline Telecom Ridge',
    shortName: 'Telecom Ridge',
    subtitle: '4G LTE / 5G mmWave towers & backhaul',
    centerX: 866,
    centerY: 446,
    radius: 85,
    rectX: 772,
    rectY: 336,
    rectW: 188,
    rectH: 220,
    gridCol: 3,
    gridRow: 1,
    blockTone: '#211d29',
    zoneLabel: 'TELECOM',
    hasRailStation: true,
    subnet: '172.16.70',
  },
];

export const SIGNAL_META: Record<SignalLayer, { label: string; shortLabel: string; color: string }> = {
  'wifi-open': { label: 'Open Public Wi-Fi', shortLabel: 'Open Wi-Fi', color: '#34f5a8' },
  'wifi-wpa': { label: 'Secured Wi-Fi (WPA)', shortLabel: 'WPA Wi-Fi', color: '#4cd8ff' },
  '4g': { label: '4G LTE Mobile', shortLabel: '4G LTE', color: '#7da6ff' },
  '5g': { label: '5G mmWave Signal', shortLabel: '5G', color: '#c48bff' },
  ble: { label: 'Bluetooth / BLE', shortLabel: 'BLE', color: '#f2b84b' },
  lan: { label: 'Corporate LAN', shortLabel: 'LAN', color: '#ff7d6b' },
};

export const DEVICE_TYPE_META: Record<CityDeviceType, { label: string }> = {
  phone: { label: 'Phone / Mobile' },
  printer: { label: 'Network Printer' },
  pos: { label: 'POS Terminal' },
  server: { label: 'Business Server' },
  laptop: { label: 'Corporate Laptop' },
  router: { label: 'Access Point / Router' },
  iot: { label: 'City IoT / Camera' },
  tower: { label: '4G/5G Cell Tower' },
  'smart-light': { label: 'Smart Light' },
  'smart-fridge': { label: 'Smart Fridge' },
  'smart-washer': { label: 'Washing Machine' },
  'smart-tv': { label: 'Smart TV' },
  'robot-vac': { label: 'Robot Vacuum' },
};

export const SMART_HOME_TYPES: CityDeviceType[] = [
  'smart-light',
  'smart-fridge',
  'smart-washer',
  'smart-tv',
  'robot-vac',
];

export function isSmartHomeDeviceType(type: CityDeviceType): boolean {
  return SMART_HOME_TYPES.includes(type);
}

const VULN_CATALOG: Record<CityDeviceType, { category: string; summary: string; mitigation: string; diff: Difficulty; ports: { port: number; service: string; version: string }[]; requiresRoot?: boolean }[]> = {
  phone: [
    {
      category: 'Open Bluetooth Discovery',
      summary: 'Device broadcasts discoverable BLE metadata and model identifier in public spaces.',
      mitigation: 'Disable discoverable Bluetooth when idle and enable MAC address randomization.',
      diff: 'Beginner',
      ports: [{ port: 62078, service: 'ble-sync', version: 'BLE 5.3' }],
    },
    {
      category: 'Auto-Join Public Wi-Fi',
      summary: 'Client probes unencrypted open SSIDs frequently, exposing network association habits.',
      mitigation: 'Turn off auto-join on open hotspots and route public traffic through an encrypted VPN.',
      diff: 'Intermediate',
      ports: [{ port: 5353, service: 'mdns', version: 'mDNS Responder' }],
    },
  ],
  printer: [
    {
      category: 'Unauthenticated Print Queue',
      summary: 'Network printer exposes status console and job metadata on LAN without login.',
      mitigation: 'Enable admin authentication on the printer UI, disable unused legacy protocols, and isolate printers on a dedicated VLAN.',
      diff: 'Beginner',
      ports: [
        { port: 80, service: 'http', version: 'PrintWeb UI 4.2' },
        { port: 9100, service: 'jetdirect', version: 'Raw Print' },
      ],
    },
    {
      category: 'Outdated Firmware Service',
      summary: 'Embedded web server runs deprecated firmware with weak TLS settings.',
      mitigation: 'Schedule vendor firmware updates and enforce TLS 1.2+ for remote print management.',
      diff: 'Intermediate',
      ports: [
        { port: 443, service: 'https', version: 'Embedded TLS 1.0' },
        { port: 631, service: 'ipp', version: 'IPP 2.0' },
      ],
    },
  ],
  pos: [
    {
      category: 'Default Admin Interface',
      summary: 'Retail payment terminal kiosk exposes management status banner on local store Wi-Fi.',
      mitigation: 'Segment POS terminals onto isolated PCI-DSS VLANs with strict egress filtering and rotated admin credentials.',
      diff: 'Intermediate',
      ports: [
        { port: 80, service: 'http', version: 'KioskOS 3.1' },
        { port: 8443, service: 'pos-tls', version: 'TermAPI 2.4' },
      ],
    },
    {
      category: 'Weak Access Control',
      summary: 'Diagnostic telemetry endpoint accepts unauthenticated status queries.',
      mitigation: 'Require mutual TLS device certificates and disable maintenance ports outside service windows.',
      diff: 'Expert',
      ports: [
        { port: 443, service: 'https', version: 'POS-Gateway 5.0' },
        { port: 22, service: 'ssh', version: 'Dropbear 2022' },
      ],
      requiresRoot: true,
    },
  ],
  server: [
    {
      category: 'Exposed Service Banner',
      summary: 'Business application server reveals outdated runtime version headers to external probes.',
      mitigation: 'Patch server packages regularly, hide version banners, and apply reverse-proxy rate limiting.',
      diff: 'Intermediate',
      ports: [
        { port: 22, service: 'ssh', version: 'OpenSSH 8.9' },
        { port: 80, service: 'http', version: 'nginx 1.20' },
        { port: 443, service: 'https', version: 'TLS 1.2' },
      ],
    },
    {
      category: 'Misconfigured Database ACL',
      summary: 'Internal database management port reachable from untrusted subnet segment.',
      mitigation: 'Bind databases strictly to internal interfaces, require strong RBAC, and monitor query logs.',
      diff: 'Expert',
      ports: [
        { port: 443, service: 'https', version: 'API Gateway' },
        { port: 5432, service: 'postgres', version: 'PostgreSQL 14 (filtered)' },
      ],
      requiresRoot: true,
    },
  ],
  laptop: [
    {
      category: 'Exposed Local Dev Server',
      summary: 'Corporate laptop runs a local preview HTTP server bound to 0.0.0.0 on café Wi-Fi.',
      mitigation: 'Bind local dev tools to 127.0.0.1 only and keep host firewall rules active on public networks.',
      diff: 'Beginner',
      ports: [
        { port: 3000, service: 'http-dev', version: 'Local Preview' },
        { port: 5353, service: 'mdns', version: 'Avahi 0.8' },
      ],
    },
    {
      category: 'Unpatched Remote Service',
      summary: 'Workstation allows legacy SSH password login over shared guest network.',
      mitigation: 'Require SSH key authentication with hardware 2FA and enable full-disk encryption.',
      diff: 'Intermediate',
      ports: [
        { port: 22, service: 'ssh', version: 'OpenSSH 8.4' },
        { port: 445, service: 'smb', version: 'Samba 4.15' },
      ],
    },
  ],
  router: [
    {
      category: 'Open Public Hotspot',
      summary: 'Unencrypted public Wi-Fi access point provides no link-layer confidentiality.',
      mitigation: 'Deploy Opportunistic Wireless Encryption (OWE) or WPA3 and isolate clients from each other.',
      diff: 'Beginner',
      ports: [
        { port: 80, service: 'http', version: 'CaptivePortal 2.1' },
        { port: 53, service: 'dns', version: 'dnsmasq 2.89' },
      ],
    },
    {
      category: 'Legacy Management Protocol',
      summary: 'Access point leaves SNMP/admin console reachable from client VLAN.',
      mitigation: 'Disable remote management on guest SSIDs and migrate monitoring to SNMPv3 with auth/priv.',
      diff: 'Expert',
      ports: [
        { port: 161, service: 'snmp', version: 'SNMP v2c' },
        { port: 443, service: 'https', version: 'RouterOS 7.x' },
      ],
      requiresRoot: true,
    },
  ],
  iot: [
    {
      category: 'Default Telemetry Credentials',
      summary: 'Municipal sensor or camera streams diagnostic status over unencrypted HTTP.',
      mitigation: 'Rotate factory credentials at provisioning, isolate IoT gear on private VLANs, and use signed TLS telemetry.',
      diff: 'Beginner',
      ports: [
        { port: 80, service: 'http', version: 'CamWeb 1.8' },
        { port: 554, service: 'rtsp', version: 'RTSP Stream' },
      ],
    },
    {
      category: 'Unsigned Firmware Update Risk',
      summary: 'Street infrastructure controller lacks clear firmware signing verification.',
      mitigation: 'Enforce cryptographic firmware signatures and secure boot on all field controllers.',
      diff: 'Expert',
      ports: [
        { port: 1883, service: 'mqtt', version: 'MQTT Broker' },
        { port: 443, service: 'https', version: 'EdgeCtl 2.2' },
      ],
      requiresRoot: true,
    },
  ],
  tower: [
    {
      category: '4G/5G Edge Telemetry Audit',
      summary: 'Cellular base-station edge router broadcasts simulated carrier diagnostics for lab audit.',
      mitigation: 'Restrict telecom OAM interfaces to dedicated encrypted backhaul VRFs with strict mutual authentication.',
      diff: 'Expert',
      ports: [
        { port: 443, service: 'https', version: 'RAN-OAM 5G' },
        { port: 8443, service: 'sctp-mon', version: 'Telemetry API' },
      ],
      requiresRoot: true,
    },
  ],
  'smart-light': [
    {
      category: 'Unauthenticated Home Hub Bridge',
      summary: 'Smart lighting bridge exposes a local pairing API on the home Wi-Fi that can act as an entry point into neighboring LAN devices.',
      mitigation: 'Place smart lighting hubs on an isolated IoT VLAN, disable UPnP, and keep bridge firmware auto-updated.',
      diff: 'Beginner',
      ports: [
        { port: 80, service: 'http', version: 'LightBridge API 1.4' },
        { port: 1900, service: 'ssdp', version: 'UPnP Discovery' },
      ],
    },
    {
      category: 'Weak Local Pairing PIN',
      summary: 'Zigbee/Wi-Fi smart bulb gateway accepts default pairing tokens from the same broadcast domain.',
      mitigation: 'Rotate hub admin credentials, require physical button pairing, and block IoT-to-LAN lateral routing.',
      diff: 'Intermediate',
      ports: [
        { port: 443, service: 'https', version: 'HueMesh 2.1' },
        { port: 1883, service: 'mqtt', version: 'HomeMQTT 1.6' },
      ],
    },
  ],
  'smart-fridge': [
    {
      category: 'Exposed Appliance Dashboard',
      summary: 'Connected refrigerator runs an unpatched smart-screen web service directly on the primary home network.',
      mitigation: 'Segment smart kitchen appliances onto a guest/IoT SSID with strict firewall rules blocking access to PCs and NAS storage.',
      diff: 'Intermediate',
      ports: [
        { port: 80, service: 'http', version: 'CoolScreen OS 3.0' },
        { port: 8080, service: 'http-api', version: 'InventorySync 1.2' },
      ],
    },
    {
      category: 'Stale Cloud Sync Certificate',
      summary: 'Refrigerator telemetry service exposes legacy debug headers and shares the flat home subnet with personal devices.',
      mitigation: 'Apply vendor security patches, disable unused remote debug endpoints, and monitor outbound DNS requests.',
      diff: 'Expert',
      ports: [
        { port: 443, service: 'https', version: 'FrostTLS 1.0' },
        { port: 5353, service: 'mdns', version: 'HomeDiscovery' },
      ],
      requiresRoot: true,
    },
  ],
  'smart-washer': [
    {
      category: 'Default Local Control Token',
      summary: 'Smart washing machine accepts unauthenticated cycle-status probes on the home Wi-Fi, mapping internal subnet hosts.',
      mitigation: 'Change default appliance app passwords, disable unnecessary LAN discovery, and isolate laundry IoT gear from work laptops.',
      diff: 'Beginner',
      ports: [
        { port: 80, service: 'http', version: 'WashCtl UI 2.3' },
        { port: 1900, service: 'ssdp', version: 'UPnP 1.1' },
      ],
    },
    {
      category: 'Unencrypted Status Broadcast',
      summary: 'Appliance broadcasts plaintext MQTT telemetry that reveals home network naming and gateway addresses.',
      mitigation: 'Require TLS-secured MQTT brokers, turn off local broadcast fallback, and use WPA3 with client isolation.',
      diff: 'Intermediate',
      ports: [
        { port: 1883, service: 'mqtt', version: 'LaundryBroker 1.9' },
        { port: 8883, service: 'mqtt-tls', version: 'TLS 1.2' },
      ],
    },
  ],
  'smart-tv': [
    {
      category: 'Open Cast & Remote Control Port',
      summary: 'Smart television leaves local remote-control and casting services open across the home network without pairing lock.',
      mitigation: 'Require PIN pairing for casting/remote apps, disable network wake-on-LAN if unused, and segment TVs onto a media VLAN.',
      diff: 'Beginner',
      ports: [
        { port: 8008, service: 'cast-http', version: 'ScreenCast API 2.0' },
        { port: 8443, service: 'tv-remote', version: 'RemoteCtl 3.4' },
      ],
    },
    {
      category: 'Developer Debug Bridge Left On',
      summary: 'Living-room smart TV exposes an engineering debug daemon on the flat home LAN, creating a high-risk pivot point.',
      mitigation: 'Turn off developer/debug mode immediately after testing and restrict management ports via router ACLs.',
      diff: 'Expert',
      ports: [
        { port: 5555, service: 'debug-tcp', version: 'TV-DevBridge' },
        { port: 8080, service: 'http', version: 'MediaHub 4.1' },
      ],
      requiresRoot: true,
    },
  ],
  'robot-vac': [
    {
      category: 'Unauthenticated Local Map API',
      summary: 'Robot vacuum cleaner exposes room-layout metadata and local diagnostics on the home Wi-Fi with minimal authentication.',
      mitigation: 'Restrict robot vacuums to an isolated IoT VLAN, enforce strong cloud account 2FA, and disable direct local API access.',
      diff: 'Intermediate',
      ports: [
        { port: 80, service: 'http', version: 'VacNav Web 2.7' },
        { port: 6668, service: 'iot-ctl', version: 'LocalProto 3.3' },
      ],
    },
    {
      category: 'Legacy Companion App Service',
      summary: 'Autonomous floor cleaner runs outdated embedded firmware sharing trust with the main home router and family laptops.',
      mitigation: 'Install signed vendor firmware updates promptly and block IoT appliances from initiating connections into the main LAN.',
      diff: 'Expert',
      ports: [
        { port: 443, service: 'https', version: 'FloorOS 2.2' },
        { port: 1883, service: 'mqtt', version: 'DockMQTT 1.5' },
      ],
      requiresRoot: true,
    },
  ],
};

const PUBLIC_SSIDS = [
  'MetroTransit_FREE',
  'NeonBean_Guest',
  'CivicLibrary_Open',
  'HarborPlaza_WiFi',
  'Campus_EduGuest',
  'MarketRow_FreeNet',
  'Clinic_Visitors',
  'EVCharge_Spot',
];

const VENDORS: Record<CityDeviceType, string[]> = {
  phone: ['PixelOS', 'GalaxyMobile', 'OneDroid', 'NordPhone', 'iMobile'],
  printer: ['JetPrint', 'LaserCore', 'DocuPro', 'OmniOffice'],
  pos: ['PayWave', 'TapTerminal', 'RetailPos', 'KioskPay'],
  server: ['RackEdge', 'CloudVault', 'CoreNode', 'NetScale'],
  laptop: ['ThinkBook', 'ZenStation', 'ProBlade', 'DevAir'],
  router: ['OpenMesh', 'WrtLink', 'MetroAP', 'AirGrid'],
  iot: ['SmartGrid', 'CivicCam', 'LuxNode', 'TransitSign'],
  tower: ['AeroCell-4G', 'NovaRAN-5G', 'BackhaulCore'],
  'smart-light': ['LumiBulb', 'GlowHub', 'HueNode', 'BrightMesh'],
  'smart-fridge': ['FrostSync', 'CoolOS', 'ChillerIQ', 'FreshNet'],
  'smart-washer': ['SpinLogic', 'WashIQ', 'HydroSmart', 'CleanOS'],
  'smart-tv': ['VisionCast', 'CineStream', 'ScreenOS', 'NovaTV'],
  'robot-vac': ['SweepBot', 'AeroVac', 'FloorNav', 'DustRover'],
};

const HOME_NETWORK_TEMPLATES = [
  { label: 'MapleApt', hosts: ['home-router', 'family-laptop', 'nas-backup'] },
  { label: 'HarborLoft', hosts: ['mesh-gw', 'work-macbook', 'ip-camera'] },
  { label: 'ParksideHome', hosts: ['isp-modem', 'study-pc', 'smart-thermostat'] },
  { label: 'NeonStudio', hosts: ['wifi6-ap', 'edit-desktop', 'media-nas'] },
  { label: 'CampusFlat', hosts: ['flat-router', 'student-laptop', 'cloud-printer'] },
];

function makeMac(rand: () => number): string {
  const byte = () => Math.floor(rand() * 256).toString(16).padStart(2, '0').toUpperCase();
  return `${byte()}:${byte()}:${byte()}:${byte()}:${byte()}:${byte()}`;
}

function buildCityDevices(): CityDevice[] {
  const rand = mulberry32(20261223);
  const devices: CityDevice[] = [];
  let seq = 1;

  const totalPerDistrict = 55; // 8 districts * 55 = 440 devices!

  for (const district of CITY_DISTRICTS) {
    for (let i = 0; i < totalPerDistrict; i++) {
      // Place devices cleanly inside each district's rectangular street block (leaving header banner clear)
      const padX = 16;
      const topPad = 42;
      const bottomPad = 18;
      const x = Math.round(district.rectX + padX + rand() * (district.rectW - padX * 2));
      const y = Math.round(district.rectY + topPad + rand() * (district.rectH - topPad - bottomPad));

      let deviceType: CityDeviceType;
      let signal: SignalLayer;

      if (i < 3) {
        deviceType = 'tower';
        signal = i === 0 ? '5g' : '4g';
      } else if (i < 7) {
        deviceType = 'router';
        signal = i % 2 === 0 ? 'wifi-open' : 'wifi-wpa';
      } else if (i < 20) {
        deviceType = 'phone';
        signal = rand() < 0.62 ? 'ble' : rand() < 0.5 ? '5g' : '4g';
      } else if (i < 25) {
        deviceType = 'printer';
        signal = rand() < 0.65 ? 'lan' : 'wifi-wpa';
      } else if (i < 31) {
        deviceType = 'pos';
        signal = rand() < 0.5 ? 'wifi-wpa' : 'lan';
      } else if (i < 36) {
        deviceType = 'server';
        signal = 'lan';
      } else if (i < 41) {
        deviceType = 'laptop';
        signal = rand() < 0.5 ? 'wifi-open' : 'wifi-wpa';
      } else if (i < 45) {
        deviceType = 'iot';
        signal = rand() < 0.45 ? 'wifi-open' : rand() < 0.6 ? '4g' : 'ble';
      } else if (i < 47) {
        deviceType = 'smart-light';
        signal = rand() < 0.5 ? 'ble' : 'wifi-wpa';
      } else if (i < 49) {
        deviceType = 'smart-fridge';
        signal = 'wifi-wpa';
      } else if (i < 51) {
        deviceType = 'smart-washer';
        signal = rand() < 0.6 ? 'wifi-wpa' : 'wifi-open';
      } else if (i < 53) {
        deviceType = 'smart-tv';
        signal = rand() < 0.5 ? 'wifi-wpa' : 'lan';
      } else {
        deviceType = 'robot-vac';
        signal = rand() < 0.5 ? 'wifi-wpa' : 'ble';
      }

      const vendorList = VENDORS[deviceType];
      const vendor = vendorList[Math.floor(rand() * vendorList.length)];
      const vulns = VULN_CATALOG[deviceType];
      const vuln = vulns[Math.floor(rand() * vulns.length)];

      const ip = `${district.subnet}.${10 + i}`;
      const id = `city-${district.id}-${String(i + 1).padStart(2, '0')}`;
      const tag = String(seq).padStart(3, '0');
      const flag = `RS{CITY_${district.id.slice(0, 3).toUpperCase()}_${deviceType.toUpperCase()}_${tag}}`;
      const points = vuln.diff === 'Expert' ? 420 : vuln.diff === 'Intermediate' ? 240 : 120;
      const signalDbm = signal === 'ble' ? -45 - Math.floor(rand() * 40) : -35 - Math.floor(rand() * 45);
      const ssid =
        signal === 'wifi-open'
          ? PUBLIC_SSIDS[Math.floor(rand() * PUBLIC_SSIDS.length)]
          : signal === 'wifi-wpa'
          ? `${district.id.toUpperCase()}_CORP_${i}`
          : undefined;

      const homeTpl = isSmartHomeDeviceType(deviceType)
        ? HOME_NETWORK_TEMPLATES[seq % HOME_NETWORK_TEMPLATES.length]
        : null;
      const pivotHomeNetwork = homeTpl
        ? {
            homeLabel: `${homeTpl.label}-${String((seq % 89) + 10)}`,
            subnet: `192.168.${10 + (seq % 200)}.0/24`,
            internalHosts: homeTpl.hosts,
          }
        : undefined;

      devices.push({
        id,
        ip,
        mac: makeMac(rand),
        name: `${vendor} ${DEVICE_TYPE_META[deviceType].label} #${tag}`,
        hostname: `${deviceType}-${tag}.${district.id}.city`,
        districtId: district.id,
        x,
        y,
        signal,
        deviceType,
        vendor,
        os:
          deviceType === 'phone'
            ? 'Android / iOS Mobile'
            : deviceType === 'server'
            ? 'Linux Enterprise'
            : deviceType === 'tower'
            ? 'RAN Embedded OS'
            : deviceType === 'smart-tv'
            ? 'SmartTV Linux'
            : isSmartHomeDeviceType(deviceType)
            ? 'IoT RTOS / Embedded Linux'
            : 'Embedded Linux',
        difficulty: vuln.diff,
        vulnCategory: vuln.category,
        summary: vuln.summary,
        mitigation: vuln.mitigation,
        requiresRoot: vuln.requiresRoot,
        flag,
        points,
        ports: vuln.ports.map((p) => ({ ...p, protocol: 'tcp' as const, state: 'open' as const })),
        ssid,
        signalDbm,
        pivotHomeNetwork,
      });

      seq += 1;
    }
  }

  return devices;
}

export const CITY_DEVICES: CityDevice[] = buildCityDevices();

export function findCityDeviceByTarget(target: string): CityDevice | null {
  const cleaned = target.replace(/^https?:\/\//i, '').split('/')[0].split(':')[0].trim().toLowerCase();
  return (
    CITY_DEVICES.find(
      (d) =>
        d.ip === cleaned ||
        d.hostname.toLowerCase() === cleaned ||
        d.id.toLowerCase() === cleaned
    ) ?? null
  );
}

export function getCityStats(devices: CityDevice[] = CITY_DEVICES) {
  const bySignal: Record<SignalLayer, number> = {
    'wifi-open': 0,
    'wifi-wpa': 0,
    '4g': 0,
    '5g': 0,
    ble: 0,
    lan: 0,
  };
  const byType: Record<CityDeviceType, number> = {
    phone: 0,
    printer: 0,
    pos: 0,
    server: 0,
    laptop: 0,
    router: 0,
    iot: 0,
    tower: 0,
    'smart-light': 0,
    'smart-fridge': 0,
    'smart-washer': 0,
    'smart-tv': 0,
    'robot-vac': 0,
  };
  for (const d of devices) {
    bySignal[d.signal] += 1;
    byType[d.deviceType] += 1;
  }
  return { total: devices.length, districts: CITY_DISTRICTS.length, bySignal, byType };
}

export function filterCityDevices(opts: {
  signal?: SignalLayer | 'all';
  deviceType?: CityDeviceType | 'all';
  districtId?: string | 'all';
  query?: string;
}): CityDevice[] {
  const q = (opts.query ?? '').trim().toLowerCase();
  return CITY_DEVICES.filter((d) => {
    if (opts.signal && opts.signal !== 'all' && d.signal !== opts.signal) return false;
    if (opts.deviceType && opts.deviceType !== 'all' && d.deviceType !== opts.deviceType) return false;
    if (opts.districtId && opts.districtId !== 'all' && d.districtId !== opts.districtId) return false;
    if (q) {
      return (
        d.name.toLowerCase().includes(q) ||
        d.ip.includes(q) ||
        d.hostname.toLowerCase().includes(q) ||
        d.vulnCategory.toLowerCase().includes(q) ||
        (d.ssid ?? '').toLowerCase().includes(q)
      );
    }
    return true;
  });
}
