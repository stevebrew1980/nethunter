import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  type LucideIcon,
  Navigation,
  Radio,
  Search,
  Shirt,
  ShoppingBag,
  Terminal,
  TrainFront,
} from 'lucide-react';
import { PlayerProgress } from '../engine/types';

export type GuideTargetTab = 'map' | 'broker' | 'shop' | 'style';

interface CityGuidePanelProps {
  progress: PlayerProgress;
  onNavigateTab: (tab: GuideTargetTab) => void;
  onRunCommand: (cmd: string) => void;
}

interface HowToSection {
  id: string;
  title: string;
  summary: string;
  accent: string;
  icon: LucideIcon;
  steps: { label: string; detail: string }[];
  quickCmd?: { label: string; cmd: string };
  tabLink?: { label: string; tab: GuideTargetTab };
}

const HOW_TO_SECTIONS: HowToSection[] = [
  {
    id: 'map-nav',
    title: 'How to Read & Navigate the Map',
    summary: 'City blocks, harbor, rail loop, and live signal markers',
    accent: '#4cd8ff',
    icon: Compass,
    steps: [
      {
        label: 'District Blocks (8 zones)',
        detail:
          'Tap any named block (Harbor Fin., Civic Med., Neon Market, University, Southside, Foundry Park, Transit Hub, Telecom Ridge) to filter devices in that area and plot a GPS route from your current block.',
      },
      {
        label: 'Live Avatar & Destination Rings',
        detail:
          'Your round portrait marker shows which district you are currently standing in and updates live whenever you change disguises. An emerald rim marks your current block; a pulsing amber line & ring trace your planned GPS route.',
      },
      {
        label: 'Map Icon Key',
        detail:
          'Round dots are Wi-Fi, 4G/5G, BLE, and LAN nodes. Double-ringed dots are cell towers. Rotated diamonds are Smart-Home IoT entry points (smart lights, fridges, washers, TVs, robot vacs). Green nodes have already been audited.',
      },
      {
        label: 'Harbor, Highways & Metro Rail',
        detail:
          'Veridia Bay borders the west coast with piers and moored vessels. Blue dashed lines mark the Metro Rail loop—blocks with a circular "M" badge have rail stations for fast train travel.',
      },
    ],
    tabLink: { label: 'Open Map', tab: 'map' },
  },
  {
    id: 'travel',
    title: 'How to Get Around & Use Transit',
    summary: 'Walk free, buy a bike/scooter, or ride bus, train & taxi',
    accent: '#f2b84b',
    icon: TrainFront,
    steps: [
      {
        label: 'Plotting a Route',
        detail:
          'Select any block other than your current one (or tap "Plot Route" on a device card) to open the Travel Bar beneath the map showing live costs and ETAs for all 6 travel modes.',
      },
      {
        label: 'Free & Personal Rides',
        detail:
          'Walking is always FREE across the city. Buying a Bicycle ($180) or E-Scooter ($420) once in the Shop lets you ride between any district for free at much faster speeds.',
      },
      {
        label: 'Bus & Train Tickets',
        detail:
          'Buses and trains consume 1 ticket if you have one in your wallet strip (top right of the City panel), or charge a cash fare if you run out. Buy discounted multi-ride ticket packs inside the Shop tab.',
      },
      {
        label: 'Taxi & Disguise Perks',
        detail:
          'Taxis charge a distance-based cash fare (no ticket needed) and are the fastest way across Neo-Veridia. Certain outfits like the City Courier or Corpo Suit lower transit and taxi fares automatically.',
      },
    ],
    quickCmd: { label: 'Try: wallet', cmd: 'wallet' },
    tabLink: { label: 'Buy Tickets / Rides', tab: 'shop' },
  },
  {
    id: 'scanning',
    title: 'How to Scan Wireless & Smart-Home IoT',
    summary: 'Open Wi-Fi, WPA, 4G/5G, BLE crowd phones & home appliances',
    accent: '#34f5a8',
    icon: Radio,
    steps: [
      {
        label: 'One-Tap Scan Buttons',
        detail:
          'Above the map, tap wifi-scan, bt-scan, cell-scan, or iot-scan to sweep nearby networks in the terminal. You can also type those exact commands directly into the Termux shell.',
      },
      {
        label: 'Filtering 440 City Devices',
        detail:
          'Use the signal layer pills (All, Open Wi-Fi, WPA Wi-Fi, 4G LTE, 5G, BLE, LAN) to isolate frequencies, then narrow further with the Search bar (IP or SSID), Device Type dropdown, or District dropdown.',
      },
      {
        label: 'Smart-Home IoT Entry Points',
        detail:
          'Smart lights, fridges, washing machines, TVs, and robot vacuums appear as diamond markers and show a "Home Network Entry Point" box detailing the simulated home subnet (192.168.x.0/24) and adjacent hosts, plus defensive VLAN fixes.',
      },
    ],
    quickCmd: { label: 'Run iot-scan', cmd: 'iot-scan' },
  },
  {
    id: 'auditing',
    title: 'How to Audit Devices & Switch Shell Modes',
    summary: 'Using Termux ($), rootless NetHunter (#) & device actions',
    accent: '#c48bff',
    icon: Terminal,
    steps: [
      {
        label: 'Travel Before Auditing',
        detail:
          'When a selected device is in another district, its button says "Plot Route". Once you travel into that same district, it turns green: "Audit in Terminal".',
      },
      {
        label: 'Rootless NetHunter Mode (#)',
        detail:
          'Devices tagged "(NetHunter #)" require rootless PRoot mode. Run `nh` in the terminal (or tap the Termux $/Rootless # badge in the top bar) without needing a pre-rooted Android phone.',
      },
      {
        label: 'Inspecting Safely',
        detail:
          'Use the Device Inspector buttons (`Audit in Terminal`, `nmap -sV`, `curl /status`) to enumerate simulated services, read the vulnerability summary, learn the defensive mitigation, and earn points + cashable intel.',
      },
    ],
    quickCmd: { label: 'Run wifi-scan', cmd: 'wifi-scan' },
  },
  {
    id: 'broker',
    title: 'How to Sell Intel & Earn Cash',
    summary: 'Street Broker payouts, rarity tiers & bonus multipliers',
    accent: '#34f5a8',
    icon: Briefcase,
    steps: [
      {
        label: 'Where Cash Comes From',
        detail:
          'You earn starting cash ($150), first-time mission clear bonuses, and sellable intel dossiers whenever you audit devices on the city grid.',
      },
      {
        label: 'Intel Rarity & Selling',
        detail:
          'Open the Broker tab to view unsold dossiers ranked Common, Uncommon, Rare, or Classified. Sell items individually or tap "Sell All" to cash out everything at once.',
      },
      {
        label: 'Boosting Your Payouts',
        detail:
          'Matching hardware upgrades (Wi-Fi adapter, BLE sniffer, 5G SDR, Smart-Home IoT Auditor) and disguises increase Broker payouts automatically—the percentage bonus is shown on every dossier.',
      },
    ],
    quickCmd: { label: 'Run broker', cmd: 'broker' },
    tabLink: { label: 'Open Broker', tab: 'broker' },
  },
  {
    id: 'shop',
    title: 'How to Buy Upgrades, Tickets & Rides',
    summary: 'Personal mobility, transit packs & RF/IoT gear',
    accent: '#4cd8ff',
    icon: ShoppingBag,
    steps: [
      {
        label: 'Personal Rides',
        detail:
          'Save up for the Bicycle ($180) or E-Scooter ($420) to eliminate per-trip walking delays and stop spending cash on short hops.',
      },
      {
        label: 'Transit Ticket Packs',
        detail:
          'Single bus/train tickets and bulk packs are cheaper than paying cash fares per ride. Check your remaining ticket icons anytime in the top wallet strip.',
      },
      {
        label: 'Hardware Upgrades',
        detail:
          'Install RF, BLE, cellular, and Smart-Home IoT auditing hardware to unlock higher Broker intel payouts and specialized scan insights.',
      },
    ],
    quickCmd: { label: 'Run shop', cmd: 'shop' },
    tabLink: { label: 'Open Shop', tab: 'shop' },
  },
  {
    id: 'disguises',
    title: 'How to Use Clothing & Disguises',
    summary: 'Change your look, raise stealth & unlock city perks',
    accent: '#c48bff',
    icon: Shirt,
    steps: [
      {
        label: 'Changing Your Appearance',
        detail:
          'Tap your avatar portrait in the wallet strip (or open the Style tab) to buy and equip 6 outfits. Your jacket, headgear, glasses, and accent ring update immediately on the live city map.',
      },
      {
        label: 'Stealth & Passive Perks',
        detail:
          'Each disguise displays a Stealth % bar and passive perk—such as lower bus/train/taxi costs or higher payouts from the Street Intel Broker.',
      },
    ],
    tabLink: { label: 'Open Style', tab: 'style' },
  },
  {
    id: 'commands',
    title: 'Open-World Command Cheat Sheet',
    summary: 'Tap any command below to run it straight in the terminal',
    accent: '#f2b84b',
    icon: Navigation,
    steps: [
      { label: 'wifi-scan / bt-scan / cell-scan / iot-scan', detail: 'Sweep each network layer around Neo-Veridia Metro.' },
      { label: 'city audit <ip>', detail: 'Audit a simulated device when you are inside its district.' },
      { label: 'travel <district> <mode> (or go)', detail: 'Move between districts via walk, bike, scooter, bus, train, or taxi.' },
      { label: 'wallet / broker / shop', detail: 'Inspect cash & tickets, list/sell intel, or browse upgrades.' },
      { label: 'buy <item-id> / wear <disguise-id>', detail: 'Purchase gear, tickets, or rides and equip owned disguises from the shell.' },
    ],
  },
];

const QUICK_COMMANDS = [
  'wifi-scan',
  'bt-scan',
  'cell-scan',
  'iot-scan',
  'wallet',
  'broker',
  'shop',
];

export const CityGuidePanel: React.FC<CityGuidePanelProps> = ({
  progress,
  onNavigateTab,
  onRunCommand,
}) => {
  const [openId, setOpenId] = useState<string>('map-nav');
  const [query, setQuery] = useState('');

  const checklist = useMemo(() => {
    const movedDistrict = progress.currentDistrictId !== 'transit';
    const auditedAny = progress.auditedCityDeviceIds.length > 0;
    const soldAny = progress.soldIntelIds.length > 0;
    const upgraded =
      progress.ownedVehicles.length > 0 ||
      progress.ownedHardware.length > 0 ||
      progress.ownedDisguises.length > 1;

    return [
      {
        id: 'scan',
        title: 'Run your first city signal sweep',
        hint: 'Scan Wi-Fi, BLE, 4G/5G, or Smart-Home IoT nodes nearby.',
        done: progress.commandsRunTotal > 0,
        cta: 'wifi-scan',
        onAction: () => onRunCommand('wifi-scan'),
      },
      {
        id: 'travel',
        title: 'Travel to another district',
        hint: 'Tap any map block, pick Walk / Ticket / Taxi, and move there.',
        done: movedDistrict,
        cta: 'Open Map',
        onAction: () => onNavigateTab('map'),
      },
      {
        id: 'audit',
        title: 'Audit a device for cashable intel',
        hint: 'Pick a target inside your current block and tap Audit in Terminal.',
        done: auditedAny,
        cta: 'iot-scan',
        onAction: () => onRunCommand('iot-scan'),
      },
      {
        id: 'broker',
        title: 'Cash out at the Street Broker',
        hint: 'Sell collected intel dossiers for cash to fund transit and upgrades.',
        done: soldAny,
        cta: 'Open Broker',
        onAction: () => onNavigateTab('broker'),
      },
      {
        id: 'upgrade',
        title: 'Buy a ride, upgrade, or disguise',
        hint: 'Grab a Bicycle, IoT Auditor, ticket pack, or new outfit.',
        done: upgraded,
        cta: 'Open Shop',
        onAction: () => onNavigateTab('shop'),
      },
    ];
  }, [progress, onNavigateTab, onRunCommand]);

  const completedCount = checklist.filter((c) => c.done).length;

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HOW_TO_SECTIONS;
    return HOW_TO_SECTIONS.filter(
      (sec) =>
        sec.title.toLowerCase().includes(q) ||
        sec.summary.toLowerCase().includes(q) ||
        sec.steps.some(
          (st) =>
            st.label.toLowerCase().includes(q) ||
            st.detail.toLowerCase().includes(q)
        )
    );
  }, [query]);

  return (
    <div className="space-y-4">
      {/* Intro Hero Card */}
      <div className="p-3 rounded-lg bg-[#09141b] border border-[#224252] space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-[#e6f5ef] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#34f5a8] shrink-0" aria-hidden="true" />
              Neo-Veridia Open-World Tutorial
            </h3>
            <p className="text-[11px] text-[#8ea6a0] mt-0.5 leading-relaxed">
              Learn how to read the city grid, travel across districts, scan 440 Wi-Fi / 4G / 5G / BLE / IoT devices, sell intel, and upgrade your gear.
            </p>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#10261e] border border-[#245944] text-[10px] font-semibold text-[#34f5a8] tabular-nums shrink-0">
            {completedCount}/{checklist.length}
          </span>
        </div>

        {/* Thin progress bar */}
        <div className="h-1.5 w-full rounded-full bg-[#132129] overflow-hidden">
          <div
            className="h-full bg-[#34f5a8] transition-all"
            style={{ width: `${Math.round((completedCount / checklist.length) * 100)}%` }}
          />
        </div>
      </div>

      {/* Interactive Quick-Start Walkthrough */}
      <div className="space-y-1.5">
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#34f5a8]">
          Quick-Start Walkthrough
        </h4>
        <div className="space-y-1.5">
          {checklist.map((step, idx) => (
            <div
              key={step.id}
              className={`p-2.5 rounded-md border flex items-center justify-between gap-2 ${
                step.done
                  ? 'bg-[#0b1b16] border-[#214f3d]'
                  : 'bg-[#091015] border-[#1c2e38]'
              }`}
            >
              <div className="flex items-start gap-2 min-w-0">
                {step.done ? (
                  <CheckCircle2 className="w-4 h-4 text-[#34f5a8] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <span className="w-4 h-4 rounded-full border border-[#3a5966] text-[10px] font-semibold text-[#8ea6a0] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                )}
                <div className="min-w-0">
                  <div
                    className={`text-[11px] font-semibold leading-snug ${
                      step.done ? 'text-[#89f5c8]' : 'text-[#e6f5ef]'
                    }`}
                  >
                    {step.title}
                  </div>
                  <div className="text-[10px] text-[#7d9891] leading-snug mt-0.5">
                    {step.hint}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={step.onAction}
                className="px-2 py-1 text-[10px] font-medium rounded bg-[#112028] text-[#4cd8ff] border border-[#264b5c] hover:border-[#34f5a8] hover:text-[#34f5a8] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {step.cta}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* How-To Navigation Sections Search */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#f2b84b]">
            How-To Sections ({filteredSections.length})
          </h4>
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[10px] text-[#4cd8ff] hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-[#5d746e] absolute left-2.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <label htmlFor="city-guide-search" className="sr-only">
            Search open-world guide
          </label>
          <input
            id="city-guide-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search how to travel, scan IoT, sell intel..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#080e12] text-[#e6f5ef] border border-[#22353d] rounded focus:border-[#34f5a8] focus:outline-none"
          />
        </div>

        {/* Accordion List */}
        <div className="space-y-1.5">
          {filteredSections.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#7d9891]">
              No how-to sections match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredSections.map((sec) => {
              const Icon = sec.icon;
              const isOpen = Boolean(query.trim()) || openId === sec.id;
              return (
                <div
                  key={sec.id}
                  className={`rounded-md border overflow-hidden transition-colors ${
                    isOpen
                      ? 'bg-[#0a1319] border-[#2c4b59]'
                      : 'bg-[#080e13] border-[#1a2932] hover:border-[#2a4350]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId((prev) => (prev === sec.id ? '' : sec.id))}
                    className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-6 h-6 rounded flex items-center justify-center shrink-0 bg-[#0d1a22] border border-[#213a46]"
                        style={{ color: sec.accent }}
                      >
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-display text-xs font-semibold text-[#e6f5ef] truncate">
                          {sec.title}
                        </div>
                        <div className="text-[10px] text-[#7d9891] truncate">
                          {sec.summary}
                        </div>
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-[#34f5a8] shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#5d746e] shrink-0" aria-hidden="true" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-3 pb-3 pt-1 border-t border-[#182933] space-y-2.5">
                      <ul className="space-y-2">
                        {sec.steps.map((st, sIdx) => (
                          <li key={sIdx} className="text-[11px] leading-relaxed">
                            <span className="font-semibold text-[#d8e7e2]">{st.label}:</span>{' '}
                            <span className="text-[#9cb5b0]">{st.detail}</span>
                          </li>
                        ))}
                      </ul>

                      {(sec.quickCmd || sec.tabLink) && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {sec.quickCmd && (
                            <button
                              type="button"
                              onClick={() => onRunCommand(sec.quickCmd!.cmd)}
                              className="px-2.5 py-1 text-[10px] font-medium rounded bg-[#0f241c] text-[#34f5a8] border border-[#255c46] hover:bg-[#16362a] cursor-pointer"
                            >
                              {sec.quickCmd.label}
                            </button>
                          )}
                          {sec.tabLink && (
                            <button
                              type="button"
                              onClick={() => onNavigateTab(sec.tabLink!.tab)}
                              className="px-2.5 py-1 text-[10px] font-medium rounded bg-[#101e26] text-[#4cd8ff] border border-[#274c5e] hover:border-[#4cd8ff] cursor-pointer"
                            >
                              {sec.tabLink.label} →
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* One-Tap Command Strip */}
      <div className="p-2.5 rounded-md bg-[#080e13] border border-[#1a2932] space-y-1.5">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#7d9891]">
          Tap to Run in Terminal
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => onRunCommand(cmd)}
              className="px-2 py-1 text-[10px] font-mono-term rounded bg-[#101b22] text-[#e6f5ef] border border-[#243d48] hover:border-[#34f5a8] hover:text-[#34f5a8] cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
