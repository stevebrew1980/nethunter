import React, { useMemo, useState } from 'react';
import {
  Bike,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  Car,
  Check,
  CheckCircle2,
  Cpu,
  DollarSign,
  Footprints,
  MapPin,
  Navigation,
  Radio,
  Search,
  ShieldAlert,
  Shirt,
  ShoppingBag,
  Terminal,
  Ticket,
  TrainFront,
  X,
  Zap,
} from 'lucide-react';
import {
  BUILDING_CATEGORY_META,
  CITY_BUILDINGS,
  CityBuilding,
  findBuildingById,
  getBuildingsByDistrict,
} from '../engine/cityBuildings';
import {
  calculateIntelPayout,
  createIntelFromDevice,
  DISGUISES,
  getDisguiseById,
  getTravelQuote,
  HARDWARE_UPGRADES,
  TICKET_SHOP,
  TRAVEL_MODE_META,
  VEHICLE_SHOP,
} from '../engine/cityEconomy';
import {
  CITY_DEVICES,
  CITY_DISTRICTS,
  DEVICE_TYPE_META,
  filterCityDevices,
  getCityStats,
  SIGNAL_META,
} from '../engine/cityWorld';
import {
  CityDevice,
  CityDeviceType,
  CityDistrict,
  PlayerProgress,
  SignalLayer,
  TravelMode,
} from '../engine/types';
import { BuildingBaseCard } from './BuildingBaseCard';
import { City3DExplorerModal } from './City3DExplorerModal';
import { City3DViewport } from './City3DViewport';
import { CityGuidePanel } from './CityGuidePanel';
import { PlayerAvatar } from './PlayerAvatar';

interface CityMapPanelProps {
  selectedDeviceId: string | null;
  progress: PlayerProgress;
  onSelectDevice: (device: CityDevice) => void;
  onRunCommand: (cmd: string) => void;
  onTravel: (districtId: string, mode: TravelMode) => void;
  onBuyItem: (itemId: string) => void;
  onEquipDisguise: (disguiseId: string) => void;
  onSellIntel: (target: string) => void;
  onMainMenu?: () => void;
}

type CitySubTab = 'map' | 'broker' | 'shop' | 'style' | 'guide';

const GUIDE_TIP_STORAGE_KEY = 'rootshell_city_guide_dismissed_v1';
const ACTIVE_BASE_STORAGE_KEY = 'rootshell_active_base_v1';

const BUILDING_BLOCKS: Record<string, { x: number; y: number; w: number; h: number }[]> = {
  financial: [
    { x: 132, y: 92, w: 46, h: 48 },
    { x: 192, y: 92, w: 50, h: 36 },
    { x: 256, y: 92, w: 42, h: 60 },
    { x: 132, y: 158, w: 60, h: 44 },
    { x: 206, y: 146, w: 38, h: 56 },
    { x: 256, y: 168, w: 42, h: 82 },
    { x: 132, y: 214, w: 110, h: 38 },
  ],
  hospital: [
    { x: 356, y: 92, w: 72, h: 64 },
    { x: 444, y: 92, w: 68, h: 48 },
    { x: 356, y: 170, w: 52, h: 82 },
    { x: 424, y: 156, w: 88, h: 42 },
    { x: 424, y: 212, w: 88, h: 40 },
  ],
  market: [
    { x: 572, y: 94, w: 36, h: 34 },
    { x: 618, y: 94, w: 48, h: 34 },
    { x: 678, y: 94, w: 50, h: 34 },
    { x: 572, y: 142, w: 74, h: 46 },
    { x: 658, y: 142, w: 70, h: 46 },
    { x: 572, y: 202, w: 48, h: 48 },
    { x: 632, y: 202, w: 96, h: 48 },
  ],
  university: [
    { x: 786, y: 92, w: 66, h: 44 },
    { x: 866, y: 92, w: 80, h: 52 },
    { x: 786, y: 150, w: 58, h: 98 },
    { x: 858, y: 160, w: 88, h: 88 },
  ],
  residential: [
    { x: 132, y: 378, w: 34, h: 30 },
    { x: 178, y: 378, w: 34, h: 30 },
    { x: 224, y: 378, w: 34, h: 30 },
    { x: 268, y: 378, w: 30, h: 30 },
    { x: 132, y: 424, w: 54, h: 52 },
    { x: 198, y: 424, w: 100, h: 52 },
    { x: 132, y: 492, w: 72, h: 48 },
    { x: 218, y: 492, w: 80, h: 48 },
  ],
  foundry: [
    { x: 356, y: 378, w: 76, h: 74 },
    { x: 446, y: 378, w: 68, h: 58 },
    { x: 356, y: 468, w: 60, h: 72 },
    { x: 432, y: 452, w: 82, h: 88 },
  ],
  transit: [
    { x: 572, y: 380, w: 156, h: 58 },
    { x: 572, y: 454, w: 68, h: 86 },
    { x: 656, y: 454, w: 72, h: 86 },
  ],
  telecom: [
    { x: 786, y: 378, w: 64, h: 64 },
    { x: 868, y: 378, w: 76, h: 56 },
    { x: 786, y: 458, w: 158, h: 82 },
  ],
};

function TravelIcon({ mode, className = 'w-3.5 h-3.5' }: { mode: TravelMode; className?: string }) {
  switch (mode) {
    case 'walk':
      return <Footprints className={className} aria-hidden="true" />;
    case 'bike':
      return <Bike className={className} aria-hidden="true" />;
    case 'scooter':
      return <Zap className={className} aria-hidden="true" />;
    case 'bus':
      return <Bus className={className} aria-hidden="true" />;
    case 'train':
      return <TrainFront className={className} aria-hidden="true" />;
    case 'taxi':
      return <Car className={className} aria-hidden="true" />;
  }
}

export const CityMapPanel: React.FC<CityMapPanelProps> = ({
  selectedDeviceId,
  progress,
  onSelectDevice,
  onRunCommand,
  onTravel,
  onBuyItem,
  onEquipDisguise,
  onSellIntel,
  onMainMenu,
}) => {
  const [subTab, setSubTab] = useState<CitySubTab>('map');
  const [showGuideTip, setShowGuideTip] = useState<boolean>(() => {
    try {
      return localStorage.getItem(GUIDE_TIP_STORAGE_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [signalFilter, setSignalFilter] = useState<SignalLayer | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<CityDeviceType | 'all'>('all');
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [targetDistrictId, setTargetDistrictId] = useState<string>(progress.currentDistrictId);
  const [search, setSearch] = useState('');
  const [showCount, setShowCount] = useState(10);
  const [mapRenderMode, setMapRenderMode] = useState<'3d' | '2d'>('3d');
  const [explorerOpen, setExplorerOpen] = useState<boolean>(() => {
    try {
      return new URLSearchParams(window.location.search).get('city3d') === '1';
    } catch {
      return false;
    }
  });
  const [activeBaseId, setActiveBaseId] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_BASE_STORAGE_KEY);
      if (saved && findBuildingById(saved)) return saved;
    } catch {
      // ignore storage errors
    }
    return 'trn-track-cafe';
  });
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);

  const handleSetActiveBase = (building: CityBuilding) => {
    setActiveBaseId(building.id);
    setSelectedBuildingId(building.id);
    setDistrictFilter(building.districtId);
    setTargetDistrictId(building.districtId);
    try {
      localStorage.setItem(ACTIVE_BASE_STORAGE_KEY, building.id);
    } catch {
      // ignore storage errors
    }
  };

  const handleSelectBuilding = (building: CityBuilding) => {
    setSelectedBuildingId(building.id);
    setDistrictFilter(building.districtId);
    setTargetDistrictId(building.districtId);
    const anchor = CITY_DEVICES.find((d) => d.ip === building.anchorIp);
    if (anchor) {
      onSelectDevice(anchor);
    }
  };

  const handleSelectDistrict3D = (districtId: string) => {
    if (districtId === 'all') {
      setDistrictFilter('all');
      setSelectedBuildingId(null);
      return;
    }
    setDistrictFilter(districtId);
    setTargetDistrictId(districtId);
    setSelectedBuildingId(null);
    setShowCount(10);
  };

  const dismissGuideTip = () => {
    setShowGuideTip(false);
    try {
      localStorage.setItem(GUIDE_TIP_STORAGE_KEY, '1');
    } catch {
      // Ignore storage quota errors on restricted WebViews
    }
  };

  const stats = useMemo(() => getCityStats(CITY_DEVICES), []);
  const currentDistrict = useMemo(
    () => CITY_DISTRICTS.find((d) => d.id === progress.currentDistrictId) ?? CITY_DISTRICTS[0],
    [progress.currentDistrictId]
  );
  const equippedDisguise = useMemo(
    () => getDisguiseById(progress.equippedDisguiseId),
    [progress.equippedDisguiseId]
  );

  const filtered = useMemo(
    () =>
      filterCityDevices({
        signal: signalFilter,
        deviceType: typeFilter,
        districtId: districtFilter,
        query: search,
      }),
    [signalFilter, typeFilter, districtFilter, search]
  );

  const selectedDevice = useMemo(
    () =>
      CITY_DEVICES.find((d) => d.id === selectedDeviceId) ??
      filtered[0] ??
      CITY_DEVICES[0],
    [selectedDeviceId, filtered]
  );

  const auditedSet = useMemo(() => new Set(progress.auditedCityDeviceIds), [progress.auditedCityDeviceIds]);

  const brokerTotal = useMemo(
    () =>
      progress.intelInventory.reduce(
        (sum, item) =>
          sum + calculateIntelPayout(item, progress.ownedHardware, progress.equippedDisguiseId).total,
        0
      ),
    [progress.intelInventory, progress.ownedHardware, progress.equippedDisguiseId]
  );

  const travelDestDistrict: CityDistrict = useMemo(() => {
    if (targetDistrictId && targetDistrictId !== progress.currentDistrictId) {
      return CITY_DISTRICTS.find((d) => d.id === targetDistrictId) ?? currentDistrict;
    }
    if (selectedDevice && selectedDevice.districtId !== progress.currentDistrictId) {
      return CITY_DISTRICTS.find((d) => d.id === selectedDevice.districtId) ?? currentDistrict;
    }
    return currentDistrict;
  }, [targetDistrictId, progress.currentDistrictId, selectedDevice, currentDistrict]);

  const handleDistrictClick = (d: CityDistrict) => {
    setDistrictFilter((prev) => (prev === d.id ? 'all' : d.id));
    setTargetDistrictId(d.id);
    setShowCount(10);
  };

  const selectedIntelPreview = useMemo(() => {
    if (!selectedDevice) return null;
    const sample = createIntelFromDevice(selectedDevice);
    return calculateIntelPayout(sample, progress.ownedHardware, progress.equippedDisguiseId);
  }, [selectedDevice, progress.ownedHardware, progress.equippedDisguiseId]);

  const selectedBuilding = useMemo(
    () => findBuildingById(selectedBuildingId) ?? findBuildingById(activeBaseId),
    [selectedBuildingId, activeBaseId]
  );

  const activeBase = useMemo(() => findBuildingById(activeBaseId), [activeBaseId]);

  const focusDistrictBuildings = useMemo(() => {
    const id = districtFilter !== 'all' ? districtFilter : progress.currentDistrictId;
    return getBuildingsByDistrict(id);
  }, [districtFilter, progress.currentDistrictId]);

  const isDeviceInCurrentDistrict = selectedDevice?.districtId === progress.currentDistrictId;
  const travelModes: TravelMode[] = ['walk', 'bike', 'bus', 'train', 'taxi', 'scooter'];

  return (
    <div className="space-y-3">
      {/* Compact Player Wallet / Location / Avatar Strip */}
      <div className="flex items-center justify-between gap-2 p-2 rounded-md bg-[#081014] border border-[#1d2e36]">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setSubTab('style')}
            title="Change clothing & disguise"
            className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
          >
            <PlayerAvatar disguise={equippedDisguise} size={36} />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#e6f5ef] truncate">
              <MapPin className="w-3 h-3 text-[#34f5a8] shrink-0" aria-hidden="true" />
              <span className="truncate">{currentDistrict.shortName}</span>
            </div>
            <div className="text-[10px] text-[#7d9891] truncate">
              {equippedDisguise.name}
              {activeBase ? ` · Base: ${activeBase.name}` : ` · ${progress.ownedVehicles.length > 0 ? progress.ownedVehicles.join(', ') : 'On foot'}`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-[11px] tabular-nums">
          <span
            className="flex items-center gap-0.5 font-semibold text-[#34f5a8]"
            title="Available cash"
          >
            <DollarSign className="w-3 h-3" aria-hidden="true" />
            {progress.cash.toLocaleString()}
          </span>
          <span className="text-[#f2b84b] flex items-center gap-0.5" title="Bus tickets">
            <Bus className="w-3 h-3" aria-hidden="true" />
            {progress.tickets.bus}
          </span>
          <span className="text-[#7da6ff] flex items-center gap-0.5" title="Train tickets">
            <TrainFront className="w-3 h-3" aria-hidden="true" />
            {progress.tickets.train}
          </span>
        </div>
      </div>

      {/* Sub-navigation: Map / Broker / Shop / Style / Guide */}
      <div className="grid grid-cols-5 gap-1 bg-[#080d11] p-1 rounded-md border border-[#1a2930]">
        {[
          { id: 'map', label: 'Map', icon: Navigation },
          {
            id: 'broker',
            label: progress.intelInventory.length > 0 ? `Broker (${progress.intelInventory.length})` : 'Broker',
            icon: Briefcase,
          },
          { id: 'shop', label: 'Shop', icon: ShoppingBag },
          { id: 'style', label: 'Style', icon: Shirt },
          { id: 'guide', label: 'Guide', icon: BookOpen },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as CitySubTab)}
              className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 py-1.5 px-0.5 sm:px-1 text-[10px] sm:text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#132620] text-[#34f5a8] border border-[#245944]'
                  : 'text-[#8ea6a0] border border-transparent hover:text-[#e6f5ef]'
              }`}
            >
              <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= MAP TAB ================= */}
      {subTab === 'map' && (
        <div className="space-y-3">
          {/* Dismissible First-Time Open-World Tutorial Banner */}
          {showGuideTip && (
            <div className="px-2.5 py-2 rounded-md bg-[#0a1820] border border-[#235269] flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-3.5 h-3.5 text-[#4cd8ff] shrink-0" aria-hidden="true" />
                <span className="text-[#c8e0e8] leading-snug">
                  New to Neo-Veridia? Learn how to navigate, travel, scan IoT &amp; sell intel.
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setSubTab('guide')}
                  className="px-2 py-1 text-[10px] font-semibold rounded bg-[#14303d] text-[#4cd8ff] border border-[#2c6680] hover:border-[#34f5a8] hover:text-[#34f5a8] whitespace-nowrap cursor-pointer"
                >
                  Open Guide
                </button>
                <button
                  type="button"
                  onClick={dismissGuideTip}
                  aria-label="Dismiss tutorial banner"
                  className="p-1 text-[#6c8a96] hover:text-[#e6f5ef] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
          {/* Quick RF Scan Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-[#7d9891] tabular-nums">
              {stats.total} devices · {progress.auditedCityDeviceIds.length} audited
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onRunCommand('wifi-scan')}
                className="px-2 py-1 text-[10px] bg-[#0e1f19] text-[#34f5a8] border border-[#1f4f3c] rounded hover:bg-[#143025] cursor-pointer"
              >
                wifi-scan
              </button>
              <button
                type="button"
                onClick={() => onRunCommand('bt-scan')}
                className="px-2 py-1 text-[10px] bg-[#1c160b] text-[#f2b84b] border border-[#59441b] rounded hover:bg-[#2a2110] cursor-pointer"
              >
                bt-scan
              </button>
              <button
                type="button"
                onClick={() => onRunCommand('cell-scan')}
                className="px-2 py-1 text-[10px] bg-[#11192a] text-[#7da6ff] border border-[#2a4270] rounded hover:bg-[#18243d] cursor-pointer"
              >
                cell-scan
              </button>
              <button
                type="button"
                onClick={() => onRunCommand('iot-scan')}
                className="px-2 py-1 text-[10px] bg-[#241214] text-[#ff7d6b] border border-[#5c2c2e] rounded hover:bg-[#33191b] cursor-pointer"
              >
                iot-scan
              </button>
            </div>
          </div>

          {/* Signal Layer Filter Buttons */}
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => {
                setSignalFilter('all');
                setShowCount(10);
              }}
              className={`px-2 py-1 text-[10px] rounded border transition-colors cursor-pointer ${
                signalFilter === 'all'
                  ? 'bg-[#17262e] text-[#e6f5ef] border-[#34f5a8]'
                  : 'bg-[#0a1014] text-[#8ea6a0] border-[#1d2d35] hover:text-[#e6f5ef]'
              }`}
            >
              All ({stats.total})
            </button>
            {(Object.keys(SIGNAL_META) as SignalLayer[]).map((layer) => {
              const meta = SIGNAL_META[layer];
              const active = signalFilter === layer;
              return (
                <button
                  key={layer}
                  type="button"
                  onClick={() => {
                    setSignalFilter(layer);
                    setShowCount(10);
                  }}
                  className={`px-2 py-1 text-[10px] rounded border transition-colors flex items-center gap-1 cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[#152229] text-[#e6f5ef] border-[#34f5a8]'
                      : 'bg-[#0a1014] text-[#8ea6a0] border-[#1d2d35] hover:text-[#e6f5ef]'
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: meta.color }}
                    aria-hidden="true"
                  />
                  <span>{meta.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* 3D / 2D Map View Mode Toggle + City Zoom Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-0.5 rounded bg-[#080f14] border border-[#1d2e38]">
                <button
                  type="button"
                  onClick={() => setMapRenderMode('3d')}
                  className={`px-2.5 py-1 text-[10px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    mapRenderMode === '3d'
                      ? 'bg-[#122b23] text-[#34f5a8]'
                      : 'text-[#8ea6a0] hover:text-[#e6f5ef]'
                  }`}
                >
                  3D Cities
                </button>
                <button
                  type="button"
                  onClick={() => setMapRenderMode('2d')}
                  className={`px-2.5 py-1 text-[10px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    mapRenderMode === '2d'
                      ? 'bg-[#142530] text-[#4cd8ff]'
                      : 'text-[#8ea6a0] hover:text-[#e6f5ef]'
                  }`}
                >
                  2D Map
                </button>
              </div>
              <span className="text-[10px] text-[#7d9891] tabular-nums">
                {CITY_BUILDINGS.length} selectable bases
              </span>
            </div>

            {/* Quick City Zoom Selector */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => handleSelectDistrict3D('all')}
                className={`px-2 py-1 text-[10px] font-medium rounded border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  districtFilter === 'all'
                    ? 'bg-[#132922] text-[#34f5a8] border-[#2e7356]'
                    : 'bg-[#091015] text-[#8ea6a0] border-[#1c2e38] hover:text-[#e6f5ef]'
                }`}
              >
                All Metro
              </button>
              {CITY_DISTRICTS.map((d) => {
                const active = districtFilter === d.id;
                const isHere = progress.currentDistrictId === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => handleSelectDistrict3D(d.id)}
                    className={`px-2 py-1 text-[10px] font-medium rounded border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#1f1a0d] text-[#f2b84b] border-[#6b531f]'
                        : isHere
                        ? 'bg-[#0c1d18] text-[#34f5a8] border-[#1f4d3b]'
                        : 'bg-[#091015] text-[#8ea6a0] border-[#1c2e38] hover:text-[#e6f5ef]'
                    }`}
                  >
                    {d.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive 3D City Viewport */}
          {mapRenderMode === '3d' && (
            <div className="space-y-2.5">
              {!explorerOpen ? (
                <City3DViewport
                  focusedDistrictId={districtFilter === 'all' ? null : districtFilter}
                  playerDistrictId={progress.currentDistrictId}
                  selectedBuildingId={selectedBuildingId}
                  activeBaseId={activeBaseId}
                  onSelectDistrict={handleSelectDistrict3D}
                  onSelectBuilding={handleSelectBuilding}
                  onExpand={() => setExplorerOpen(true)}
                  onFallbackTo2D={() => setMapRenderMode('2d')}
                  showGestureHint={false}
                  className="h-[290px] sm:h-[340px]"
                />
              ) : (
                <div className="h-[290px] sm:h-[340px] rounded-lg bg-[#07131e] border border-[#24404d] flex items-center justify-center text-xs text-[#8ea6a0]">
                  3D City Explorer active fullscreen…
                </div>
              )}

              {/* District Publicly Accessible Buildings Quick Strip */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-[#8ea6a0]">
                  <span className="flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-[#4cd8ff]" aria-hidden="true" />
                    Public buildings in{' '}
                    <strong className="text-[#e6f5ef]">
                      {CITY_DISTRICTS.find(
                        (d) => d.id === (districtFilter !== 'all' ? districtFilter : progress.currentDistrictId)
                      )?.shortName ?? 'Neo-Veridia'}
                    </strong>
                  </span>
                  <span className="text-[#7d9891]">Tap to inspect &amp; zoom</span>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                  {focusDistrictBuildings.map((b) => {
                    const isSel = selectedBuildingId === b.id;
                    const isBase = activeBaseId === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => handleSelectBuilding(b)}
                        className={`px-2 py-1 text-[10px] rounded border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          isSel
                            ? 'bg-[#162833] text-[#e6f5ef] border-[#f2b84b]'
                            : isBase
                            ? 'bg-[#0e241d] text-[#34f5a8] border-[#29684e]'
                            : 'bg-[#091116] text-[#9cb5ae] border-[#1c2e38] hover:border-[#4cd8ff] hover:text-[#e6f5ef]'
                        }`}
                      >
                        {BUILDING_CATEGORY_META[b.category].shortLabel} · {b.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Modernized Top-Down Open-World City Vector Map (2D Fallback / Alternate) */}
          <div className={`bg-[#070f15] border border-[#24404d] rounded-lg overflow-hidden shadow-lg ${mapRenderMode === '2d' ? 'block' : 'hidden'}`}>
            <svg
              viewBox="0 0 1000 610"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Neo-Veridia Metro modern city street map with 8 districts, transit rail, harbor, landmarks, and 440 devices"
            >
              <defs>
                {/* Coastal water gradient */}
                <linearGradient id="bay-water-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#051824" />
                  <stop offset="65%" stopColor="#0a2d40" />
                  <stop offset="100%" stopColor="#12455c" />
                </linearGradient>
                {/* Subtle asphalt gradient */}
                <linearGradient id="city-asphalt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0c141b" />
                  <stop offset="50%" stopColor="#101922" />
                  <stop offset="100%" stopColor="#0b1319" />
                </linearGradient>
                {/* Parkway road sheen */}
                <linearGradient id="parkway-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#1f2b36" />
                  <stop offset="50%" stopColor="#18222b" />
                  <stop offset="100%" stopColor="#1f2b36" />
                </linearGradient>
                {/* Architectural rooftop highlight */}
                <linearGradient id="roof-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#354857" />
                  <stop offset="100%" stopColor="#23303a" />
                </linearGradient>
                {/* Park lawn gradient */}
                <linearGradient id="park-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#163526" />
                  <stop offset="100%" stopColor="#0f251b" />
                </linearGradient>
                {/* Subtle wave texture */}
                <pattern id="water-ripples" width="48" height="26" patternUnits="userSpaceOnUse">
                  <path
                    d="M 4 13 Q 16 8, 28 13 T 48 13"
                    fill="none"
                    stroke="#1e556e"
                    strokeWidth="1.1"
                    opacity="0.45"
                  />
                </pattern>
                {/* Subtle street grid blueprint dot texture */}
                <pattern id="city-micro-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <circle cx="12" cy="12" r="0.65" fill="#233745" opacity="0.5" />
                </pattern>
              </defs>

              {/* Asphalt road base with subtle depth */}
              <rect width="1000" height="610" fill="url(#city-asphalt-grad)" />
              <rect x="92" width="908" height="610" fill="url(#city-micro-grid)" />

              {/* Veridia Bay Waterfront (West edge) */}
              <path
                d="M 0 0 L 82 0 L 92 120 L 86 270 L 96 420 L 80 610 L 0 610 Z"
                fill="url(#bay-water-grad)"
              />
              <path
                d="M 0 0 L 82 0 L 92 120 L 86 270 L 96 420 L 80 610 L 0 610 Z"
                fill="url(#water-ripples)"
              />
              {/* Bathymetry coastal depth contour */}
              <path
                d="M 68 0 L 78 122 L 72 272 L 82 422 L 66 610"
                fill="none"
                stroke="#22708f"
                strokeWidth="1.2"
                strokeDasharray="6 6"
                opacity="0.5"
              />
              {/* Coastal boardwalk promenade & seawall */}
              <path
                d="M 86 0 L 96 120 L 90 270 L 100 420 L 84 610"
                fill="none"
                stroke="#1c2a33"
                strokeWidth="10"
              />
              <path
                d="M 84 0 L 94 120 L 88 270 L 98 420 L 82 610"
                fill="none"
                stroke="#4a6f82"
                strokeWidth="3.5"
              />
              <path
                d="M 81 0 L 91 120 L 85 270 L 95 420 L 79 610"
                fill="none"
                stroke="#3db6d9"
                strokeWidth="1.2"
                opacity="0.55"
              />

              {/* Harbor Piers + Moored Ferry Silhouettes */}
              <g>
                <rect x="38" y="132" width="52" height="14" rx="2" fill="#2c3e49" stroke="#486373" strokeWidth="0.9" />
                <rect x="44" y="206" width="46" height="12" rx="2" fill="#2c3e49" stroke="#486373" strokeWidth="0.9" />
                <rect x="38" y="452" width="54" height="14" rx="2" fill="#2c3e49" stroke="#486373" strokeWidth="0.9" />
                {/* Pier bollards */}
                {[44, 58, 72].map((bx) => (
                  <circle key={`b1-${bx}`} cx={bx} cy="139" r="1.4" fill="#f2b84b" opacity="0.7" />
                ))}
                {/* Moored vessel near Pier 1 */}
                <path d="M 16 116 L 34 116 L 38 122 L 34 128 L 16 128 Z" fill="#183847" stroke="#458ca8" strokeWidth="1" />
                <rect x="20" y="119" width="9" height="6" rx="1" fill="#28586e" />
                {/* Moored vessel near Pier 3 */}
                <path d="M 18 470 L 36 470 L 40 476 L 36 482 L 18 482 Z" fill="#1c3542" stroke="#4a8096" strokeWidth="1" />
              </g>
              <text
                x="30"
                y="344"
                fill="#6bb3cf"
                fontSize="13.5"
                fontWeight="700"
                letterSpacing="3.8"
                fontFamily="Chakra Petch, sans-serif"
                transform="rotate(-90 30 344)"
                opacity="0.88"
              >
                VERIDIA BAY
              </text>

              {/* Major Avenues & Highways */}
              {/* Grand Metro Parkway (East-West Expressway) */}
              <rect x="92" y="272" width="908" height="58" fill="#121a21" />
              <rect x="92" y="275" width="908" height="52" fill="url(#parkway-grad)" />
              <line x1="94" y1="276" x2="998" y2="276" stroke="#364a59" strokeWidth="1.2" />
              <line x1="94" y1="326" x2="998" y2="326" stroke="#364a59" strokeWidth="1.2" />
              {/* Double amber highway median */}
              <line x1="96" y1="299.5" x2="995" y2="299.5" stroke="#b3872e" strokeWidth="1.2" opacity="0.65" />
              <line x1="96" y1="302.5" x2="995" y2="302.5" stroke="#b3872e" strokeWidth="1.2" opacity="0.65" />

              {/* North Perimeter Road */}
              <rect x="92" y="10" width="908" height="32" fill="#162029" />
              <line x1="96" y1="26" x2="995" y2="26" stroke="#3d5261" strokeWidth="1.2" strokeDasharray="12 14" />

              {/* South Ring Road */}
              <rect x="86" y="564" width="914" height="36" fill="#162029" />
              <line x1="96" y1="582" x2="995" y2="582" stroke="#3d5261" strokeWidth="1.4" strokeDasharray="14 14" />

              {/* Cross-town North-South Avenues */}
              {[316, 532, 746].map((ax) => (
                <g key={ax}>
                  <rect x={ax} y="10" width="22" height="590" fill="#1a242e" />
                  <line
                    x1={ax + 11}
                    y1="44"
                    x2={ax + 11}
                    y2="562"
                    stroke="#3f5463"
                    strokeWidth="1.1"
                    strokeDasharray="9 11"
                  />
                  {/* Modern Zebra Crosswalks at Grand Parkway intersections */}
                  {[277, 282, 287, 315, 320, 325].map((cy) => (
                    <line
                      key={`xw-${ax}-${cy}`}
                      x1={ax + 3}
                      y1={cy}
                      x2={ax + 19}
                      y2={cy}
                      stroke="#556d7d"
                      strokeWidth="1.4"
                      opacity="0.65"
                    />
                  ))}
                </g>
              ))}

              {/* Subtle Parkway Highway Shield */}
              <g transform="translate(106, 290)">
                <rect width="38" height="22" rx="4" fill="#0d2236" stroke="#4c9bff" strokeWidth="1.2" />
                <text
                  x="19"
                  y="14.5"
                  textAnchor="middle"
                  fill="#90c2ff"
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  M-09
                </text>
              </g>

              {/* Glowing Modern Metro Rail Loop */}
              <g>
                {/* Rail halo under-stroke */}
                <rect
                  x="215"
                  y="289"
                  width="651"
                  height="22"
                  rx="11"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="7"
                  opacity="0.16"
                />
                <rect
                  x="215"
                  y="289"
                  width="651"
                  height="22"
                  rx="11"
                  fill="none"
                  stroke="#5ba2ff"
                  strokeWidth="2.4"
                  strokeDasharray="7 5"
                />
                {/* Feeder spurs to stations */}
                <line x1="215" y1="268" x2="215" y2="289" stroke="#5ba2ff" strokeWidth="2.4" strokeDasharray="4 3" />
                <line x1="650" y1="268" x2="650" y2="289" stroke="#5ba2ff" strokeWidth="2.4" strokeDasharray="4 3" />
                <line x1="435" y1="311" x2="435" y2="336" stroke="#5ba2ff" strokeWidth="2.4" strokeDasharray="4 3" />
                <line x1="650" y1="311" x2="650" y2="336" stroke="#5ba2ff" strokeWidth="2.4" strokeDasharray="4 3" />
                <line x1="866" y1="311" x2="866" y2="336" stroke="#5ba2ff" strokeWidth="2.4" strokeDasharray="4 3" />
                {/* Glowing station junction nodes */}
                {[
                  [215, 289],
                  [650, 289],
                  [435, 311],
                  [650, 311],
                  [866, 311],
                ].map(([sx, sy], idx) => (
                  <g key={`st-${idx}`}>
                    <circle cx={sx} cy={sy} r="5" fill="#091524" stroke="#7ab7ff" strokeWidth="1.6" />
                    <circle cx={sx} cy={sy} r="2" fill="#e6f5ef" />
                  </g>
                ))}
              </g>

              {/* City Blocks, 2.5D Buildings & District Landmarks */}
              {CITY_DISTRICTS.map((d) => {
                const isHere = d.id === progress.currentDistrictId;
                const isFiltered = districtFilter === d.id;
                const isDest = travelDestDistrict.id === d.id && d.id !== progress.currentDistrictId;
                const buildings = BUILDING_BLOCKS[d.id] ?? [];

                return (
                  <g
                    key={d.id}
                    className="cursor-pointer"
                    onClick={() => handleDistrictClick(d)}
                  >
                    {/* Active / Destination outer glow ring */}
                    {(isHere || isDest || isFiltered) && (
                      <rect
                        x={d.rectX - 6}
                        y={d.rectY - 6}
                        width={d.rectW + 12}
                        height={d.rectH + 12}
                        rx="13"
                        fill="none"
                        stroke={isHere ? '#34f5a8' : isDest ? '#f2b84b' : '#4cd8ff'}
                        strokeWidth="2"
                        opacity="0.32"
                      />
                    )}
                    {/* Sidewalk outer rim */}
                    <rect
                      x={d.rectX - 3}
                      y={d.rectY - 3}
                      width={d.rectW + 6}
                      height={d.rectH + 6}
                      rx="11"
                      fill="#202e38"
                    />
                    {/* District parcel ground */}
                    <rect
                      x={d.rectX}
                      y={d.rectY}
                      width={d.rectW}
                      height={d.rectH}
                      rx="8"
                      fill={d.blockTone}
                      stroke={
                        isHere
                          ? '#34f5a8'
                          : isDest
                          ? '#f2b84b'
                          : isFiltered
                          ? '#4cd8ff'
                          : '#314754'
                      }
                      strokeWidth={isHere || isDest ? 2.2 : isFiltered ? 1.8 : 1.1}
                    />

                    {/* Lush Park & Campus Greenspace */}
                    {(d.id === 'university' || d.id === 'residential') && (
                      <g>
                        <rect
                          x={d.rectX + 9}
                          y={d.rectY + 40}
                          width={d.rectW - 18}
                          height={d.rectH - 49}
                          rx="6"
                          fill="url(#park-grad)"
                          opacity="0.82"
                        />
                        {/* Curved campus/park footpath */}
                        <path
                          d={`M ${d.rectX + 18} ${d.rectY + d.rectH - 18} Q ${d.rectX + d.rectW / 2} ${d.rectY + 120}, ${d.rectX + d.rectW - 18} ${d.rectY + 56}`}
                          fill="none"
                          stroke="#29523d"
                          strokeWidth="3"
                          strokeLinecap="round"
                          opacity="0.65"
                        />
                        {/* Tree canopies */}
                        {[
                          [d.rectX + 26, d.rectY + 62],
                          [d.rectX + d.rectW - 24, d.rectY + 180],
                          [d.rectX + 34, d.rectY + d.rectH - 26],
                        ].map(([tx, ty], ti) => (
                          <circle key={`tr-${d.id}-${ti}`} cx={tx} cy={ty} r="7" fill="#1e5438" stroke="#2d7a51" strokeWidth="1" opacity="0.7" />
                        ))}
                      </g>
                    )}

                    {/* 2.5D Extruded Building Rooftops */}
                    {buildings.map((b, idx) => (
                      <g key={idx}>
                        {/* Offset ground shadow */}
                        <rect
                          x={b.x + 3.5}
                          y={b.y + 4.5}
                          width={b.w}
                          height={b.h}
                          rx="3"
                          fill="#050a0e"
                          opacity="0.58"
                        />
                        {/* Building body extrusion */}
                        <rect
                          x={b.x + 1.2}
                          y={b.y + 2}
                          width={b.w}
                          height={b.h}
                          rx="3"
                          fill="#18222a"
                        />
                        {/* Highlighted rooftop plane */}
                        <rect
                          x={b.x}
                          y={b.y}
                          width={b.w}
                          height={b.h}
                          rx="3"
                          fill="url(#roof-grad)"
                          stroke="#486070"
                          strokeWidth="0.9"
                          opacity="0.92"
                        />
                        {/* Subtle skylight / HVAC detail on larger buildings */}
                        {b.w >= 54 && b.h >= 42 && (
                          <rect
                            x={b.x + 8}
                            y={b.y + 8}
                            width={Math.min(20, b.w - 18)}
                            height={Math.min(12, b.h - 20)}
                            rx="1.5"
                            fill="#19252e"
                            stroke="#415868"
                            strokeWidth="0.7"
                            opacity="0.7"
                          />
                        )}
                      </g>
                    ))}

                    {/* Hospital Helipad Landmark */}
                    {d.id === 'hospital' && (
                      <g transform="translate(392, 124)">
                        <circle cx="0" cy="0" r="14" fill="#132630" stroke="#4cd8ff" strokeWidth="1.2" opacity="0.8" />
                        <text x="0" y="4.5" textAnchor="middle" fill="#4cd8ff" fontSize="11" fontWeight="700" fontFamily="Chakra Petch, sans-serif">
                          H
                        </text>
                      </g>
                    )}

                    {/* Telecom Solar / Dish Pad Landmark */}
                    {d.id === 'telecom' && (
                      <g transform="translate(818, 410)">
                        <circle cx="0" cy="0" r="14" fill="none" stroke="#c48bff" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
                        <circle cx="0" cy="0" r="8" fill="#1d1830" stroke="#c48bff" strokeWidth="1.2" opacity="0.85" />
                      </g>
                    )}

                    {/* Modern Circular Rail Station Badge */}
                    {d.hasRailStation && (
                      <g>
                        <circle
                          cx={d.rectX + d.rectW - 20}
                          cy={d.rectY + 20}
                          r="10"
                          fill="#0e2a4d"
                          stroke="#6bb0ff"
                          strokeWidth="1.4"
                        />
                        <text
                          x={d.rectX + d.rectW - 20}
                          y={d.rectY + 23.5}
                          textAnchor="middle"
                          fill="#d8ebff"
                          fontSize="9.5"
                          fontWeight="700"
                          fontFamily="Chakra Petch, sans-serif"
                        >
                          M
                        </text>
                      </g>
                    )}

                    {/* Modern Frosted Pill District Header */}
                    <rect
                      x={d.rectX + 8}
                      y={d.rectY + 6}
                      width={d.hasRailStation ? d.rectW - 44 : d.rectW - 16}
                      height="30"
                      rx="6"
                      fill="#070e13"
                      stroke={isHere ? '#256b50' : isDest ? '#6e541f' : '#253844'}
                      strokeWidth="0.9"
                      opacity="0.95"
                    />
                    <circle
                      cx={d.rectX + 18}
                      cy={d.rectY + 21}
                      r="3"
                      fill={isHere ? '#34f5a8' : isDest ? '#f2b84b' : '#4cd8ff'}
                    />
                    <text
                      x={d.rectX + 26}
                      y={d.rectY + 19.5}
                      fill={isHere ? '#34f5a8' : isDest ? '#f2b84b' : '#edf7f3'}
                      fontSize="11.5"
                      fontWeight="700"
                      fontFamily="Chakra Petch, sans-serif"
                    >
                      {d.shortName}
                    </text>
                    <text
                      x={d.rectX + 26}
                      y={d.rectY + 30}
                      fill="#8cb2bd"
                      fontSize="7"
                      fontWeight="600"
                      letterSpacing="1.15"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {d.zoneLabel}
                    </text>
                  </g>
                );
              })}

              {/* Animated Tactical GPS Route Line */}
              {travelDestDistrict.id !== currentDistrict.id && (
                <g pointerEvents="none">
                  {/* Soft amber corridor glow */}
                  <polyline
                    points={`${currentDistrict.centerX},${currentDistrict.centerY} ${currentDistrict.centerX},301 ${travelDestDistrict.centerX},301 ${travelDestDistrict.centerX},${travelDestDistrict.centerY}`}
                    fill="none"
                    stroke="#f2b84b"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.2"
                  />
                  {/* Marching route stroke */}
                  <polyline
                    points={`${currentDistrict.centerX},${currentDistrict.centerY} ${currentDistrict.centerX},301 ${travelDestDistrict.centerX},301 ${travelDestDistrict.centerX},${travelDestDistrict.centerY}`}
                    fill="none"
                    stroke="#ffd166"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="10 8"
                    className="map-route-march"
                  />
                  {/* Pulsing Destination Waypoint */}
                  <circle
                    cx={travelDestDistrict.centerX}
                    cy={travelDestDistrict.centerY}
                    r="16"
                    fill="none"
                    stroke="#f2b84b"
                    strokeWidth="2"
                    className="map-node-pulse"
                  />
                  <circle
                    cx={travelDestDistrict.centerX}
                    cy={travelDestDistrict.centerY}
                    r="10"
                    fill="#f2b84b"
                    opacity="0.28"
                  />
                  <circle
                    cx={travelDestDistrict.centerX}
                    cy={travelDestDistrict.centerY}
                    r="5.5"
                    fill="#ffd166"
                    stroke="#070f15"
                    strokeWidth="1.6"
                  />
                </g>
              )}

              {/* Device Signal Nodes */}
              {filtered.map((dev) => {
                const isSelected = selectedDevice?.id === dev.id;
                const isAudited = auditedSet.has(dev.id);
                const color = SIGNAL_META[dev.signal].color;
                const isSmartHome = Boolean(dev.pivotHomeNetwork);
                const r = dev.deviceType === 'tower' ? 6.2 : dev.deviceType === 'server' ? 4.6 : 3.3;

                return (
                  <g
                    key={dev.id}
                    className="cursor-pointer"
                    onClick={() => {
                      onSelectDevice(dev);
                      setTargetDistrictId(dev.districtId);
                    }}
                  >
                    {dev.deviceType === 'tower' && (
                      <>
                        <circle
                          cx={dev.x}
                          cy={dev.y}
                          r={16}
                          fill="none"
                          stroke={color}
                          strokeWidth="0.9"
                          opacity="0.25"
                        />
                        <circle
                          cx={dev.x}
                          cy={dev.y}
                          r={10.5}
                          fill="none"
                          stroke={color}
                          strokeWidth="1.1"
                          opacity="0.52"
                        />
                      </>
                    )}
                    {isSelected && (
                      <>
                        <circle
                          cx={dev.x}
                          cy={dev.y}
                          r={14}
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="1.5"
                          className="map-node-pulse"
                        />
                        <circle
                          cx={dev.x}
                          cy={dev.y}
                          r={9.5}
                          fill="none"
                          stroke="#34f5a8"
                          strokeWidth="1.8"
                        />
                      </>
                    )}
                    {isSmartHome ? (
                      <rect
                        x={dev.x - 3.6}
                        y={dev.y - 3.6}
                        width="7.2"
                        height="7.2"
                        rx="1.2"
                        transform={`rotate(45 ${dev.x} ${dev.y})`}
                        fill={isAudited ? '#34f5a8' : color}
                        stroke="#070f15"
                        strokeWidth="1"
                        opacity={isSelected ? 1 : 0.92}
                      />
                    ) : (
                      <circle
                        cx={dev.x}
                        cy={dev.y}
                        r={r}
                        fill={isAudited ? '#34f5a8' : color}
                        stroke="#070f15"
                        strokeWidth="1"
                        opacity={isSelected ? 1 : 0.92}
                      />
                    )}
                  </g>
                );
              })}

              {/* Player Live Avatar Marker (reflects equipped disguise) */}
              <g
                pointerEvents="none"
                transform={`translate(${currentDistrict.centerX - 18}, ${currentDistrict.centerY - 18})`}
              >
                <circle
                  cx="18"
                  cy="18"
                  r="26"
                  fill="none"
                  stroke={equippedDisguise.accentColor}
                  strokeWidth="1.5"
                  opacity="0.4"
                  className="map-node-pulse"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="21"
                  fill={equippedDisguise.accentColor}
                  opacity="0.18"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="17"
                  fill="#071015"
                  stroke={equippedDisguise.accentColor}
                  strokeWidth="2.4"
                />
                <circle cx="18" cy="13.5" r="5.8" fill={equippedDisguise.skinTone} />
                <path
                  d="M9 27.5 C10 20.5, 26 20.5, 27 27.5"
                  fill={equippedDisguise.jacketColor}
                  stroke={equippedDisguise.accentColor}
                  strokeWidth="1.5"
                />
              </g>

              {/* Modern Compass Rose Badge */}
              <g transform="translate(946, 301)">
                <rect x="-32" y="-20" width="64" height="40" rx="6" fill="#070f16" stroke="#2c4959" strokeWidth="1.1" opacity="0.92" />
                <path d="M 0 -13 L 4.5 -3 L 0 -5.5 L -4.5 -3 Z" fill="#34f5a8" />
                <text x="0" y="6.5" textAnchor="middle" fill="#e6f5ef" fontSize="8" fontWeight="700" fontFamily="Chakra Petch, sans-serif">
                  N · GPS
                </text>
                <text x="0" y="15.5" textAnchor="middle" fill="#7ab7ff" fontSize="7" fontFamily="IBM Plex Mono, monospace">
                  M = RAIL
                </text>
              </g>
            </svg>

            {/* Sleek Footer & Signal Key */}
            <div className="px-3 py-2 bg-[#081016] border-t border-[#1e333e] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#8ea6a0]">
              <span>
                In <strong className="text-[#34f5a8]">{currentDistrict.shortName}</strong> · tap any block for GPS
              </span>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#34f5a8]" aria-hidden="true" />
                  Audited
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rotate-45 bg-[#ff7d6b] inline-block" aria-hidden="true" />
                  IoT Pivot
                </span>
                <span className="flex items-center gap-1">
                  <Radio className="w-3 h-3 text-[#c48bff]" aria-hidden="true" />
                  {filtered.length} visible
                </span>
              </div>
            </div>
          </div>

          {/* Selected Public Building Recon Base Card */}
          {selectedBuilding && (
            <BuildingBaseCard
              building={selectedBuilding}
              isActiveBase={activeBaseId === selectedBuilding.id}
              isPlayerInDistrict={selectedBuilding.districtId === progress.currentDistrictId}
              auditedDeviceIds={auditedSet}
              onSetActiveBase={handleSetActiveBase}
              onTravelToDistrict={(distId) => {
                setTargetDistrictId(distId);
                setDistrictFilter(distId);
              }}
              onRunCommand={onRunCommand}
              onSelectDevice={(dev) => {
                onSelectDevice(dev);
                setTargetDistrictId(dev.districtId);
              }}
            />
          )}

          {/* Transit & Travel Bar (GTA-style destination picker) */}
          {travelDestDistrict.id !== progress.currentDistrictId && (
            <div className="p-2.5 rounded-md bg-[#121712] border border-[#5c481c] space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-[#f2b84b] flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  Travel to {travelDestDistrict.name}
                </span>
                <button
                  type="button"
                  onClick={() => setTargetDistrictId(progress.currentDistrictId)}
                  className="text-[10px] text-[#8ea6a0] hover:text-[#e6f5ef] cursor-pointer"
                >
                  Clear GPS
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {travelModes.map((mode) => {
                  const quote = getTravelQuote(
                    progress.currentDistrictId,
                    travelDestDistrict.id,
                    mode,
                    progress
                  );
                  const meta = TRAVEL_MODE_META[mode];
                  const costLabel =
                    mode === 'walk'
                      ? 'FREE'
                      : mode === 'bike' || mode === 'scooter'
                      ? quote.owned
                        ? 'RIDE'
                        : mode === 'bike'
                        ? '$180'
                        : '$420'
                      : quote.usesTicket && quote.hasTicket
                      ? '1 TKT'
                      : `$${quote.cashCost}`;

                  const isShopShortcut = (mode === 'bike' || mode === 'scooter') && !quote.owned;

                  return (
                    <button
                      key={mode}
                      type="button"
                      disabled={!quote.canAfford && !isShopShortcut}
                      onClick={() => {
                        if (isShopShortcut) {
                          setSubTab('shop');
                          return;
                        }
                        onTravel(travelDestDistrict.id, mode);
                      }}
                      title={quote.reason ?? `${meta.label} (${quote.etaSec}s)`}
                      className={`px-2 py-1.5 rounded border text-left transition-colors cursor-pointer ${
                        quote.canAfford
                          ? 'bg-[#0b1215] border-[#253a42] hover:border-[#34f5a8] text-[#e6f5ef]'
                          : isShopShortcut
                          ? 'bg-[#0e1114] border-dashed border-[#4e3f22] hover:border-[#f2b84b] text-[#b8c4c0]'
                          : 'bg-[#0b0e11] border-[#1f262b] text-[#5c6d73]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-medium">
                        <span className="flex items-center gap-1">
                          <TravelIcon mode={mode} className="w-3 h-3" />
                          {meta.shortLabel}
                        </span>
                        <span
                          className="tabular-nums font-semibold"
                          style={{ color: quote.canAfford ? meta.color : '#687980' }}
                        >
                          {costLabel}
                        </span>
                      </div>
                      <div className="text-[9px] text-[#7d9891] tabular-nums mt-0.5">
                        {quote.owned || (mode !== 'bike' && mode !== 'scooter')
                          ? `ETA ~${quote.etaSec}s`
                          : 'Open Shop →'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected Device Inspector */}
          {selectedDevice && (
            <div className="p-3 rounded-md bg-[#0a1216] border border-[#243d46] space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#7d9891]">
                    <span style={{ color: SIGNAL_META[selectedDevice.signal].color }} className="font-medium">
                      {SIGNAL_META[selectedDevice.signal].shortLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{DEVICE_TYPE_META[selectedDevice.deviceType].label}</span>
                    <span aria-hidden="true">·</span>
                    <span className={selectedDevice.difficulty === 'Expert' ? 'text-[#c48bff]' : selectedDevice.difficulty === 'Intermediate' ? 'text-[#f2b84b]' : 'text-[#34f5a8]'}>
                      {selectedDevice.difficulty}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-semibold text-[#e6f5ef] mt-0.5 truncate">
                    {selectedDevice.name}
                  </h3>
                  <p className="text-[11px] text-[#8ea6a0] font-mono-term">
                    {selectedDevice.ip} · {CITY_DISTRICTS.find((d) => d.id === selectedDevice.districtId)?.shortName}
                  </p>
                </div>
                {auditedSet.has(selectedDevice.id) ? (
                  <span className="flex items-center gap-1 text-[11px] text-[#34f5a8] shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Audited
                  </span>
                ) : (
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="text-[11px] font-semibold text-[#34f5a8]">
                      +${selectedIntelPreview?.total ?? 48}
                    </div>
                    <div className="text-[10px] text-[#f2b84b]">
                      +{selectedDevice.points} pts
                    </div>
                  </div>
                )}
              </div>

              <div className="p-2 rounded bg-[#0c151a] border border-[#1a2c35] space-y-1 text-[11px]">
                <div className="flex items-center gap-1.5 text-[#f2b84b] font-medium">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{selectedDevice.vulnCategory}{selectedDevice.requiresRoot ? ' (NetHunter #)' : ''}</span>
                </div>
                <p className="text-[#a4bbb4] leading-relaxed">{selectedDevice.summary}</p>
                {selectedDevice.pivotHomeNetwork && (
                  <div className="mt-1.5 p-2 rounded bg-[#18130d] border border-[#523d1e] space-y-0.5 text-[10px]">
                    <div className="font-semibold text-[#ff9f6b]">
                      Home Network Entry Point · {selectedDevice.pivotHomeNetwork.homeLabel} ({selectedDevice.pivotHomeNetwork.subnet})
                    </div>
                    <div className="text-[#d6c2a5]">
                      Adjacent home hosts: {selectedDevice.pivotHomeNetwork.internalHosts.join(' · ')}
                    </div>
                  </div>
                )}
                <p className="text-[#34f5a8] leading-relaxed">
                  <strong className="font-medium">Mitigation:</strong> {selectedDevice.mitigation}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {!isDeviceInCurrentDistrict ? (
                  <button
                    type="button"
                    onClick={() => setTargetDistrictId(selectedDevice.districtId)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#f2b84b] text-[#070b0e] font-semibold rounded hover:bg-[#ffd073] cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                    Plot Route
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRunCommand(`city audit ${selectedDevice.ip}`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#34f5a8] text-[#070b0e] font-semibold rounded hover:bg-[#5df7ba] cursor-pointer"
                  >
                    <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                    Audit in Terminal
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onRunCommand(`nmap -sV ${selectedDevice.ip}`)}
                  className="px-2.5 py-1.5 text-xs bg-[#111c22] text-[#d8e7e2] border border-[#243942] rounded hover:border-[#4cd8ff] hover:text-[#4cd8ff] cursor-pointer"
                >
                  nmap -sV
                </button>
                <button
                  type="button"
                  onClick={() => onRunCommand(`curl http://${selectedDevice.ip}/status`)}
                  className="px-2.5 py-1.5 text-xs bg-[#111c22] text-[#d8e7e2] border border-[#243942] rounded hover:border-[#34f5a8] cursor-pointer"
                >
                  curl /status
                </button>
              </div>
            </div>
          )}

          {/* Search + Type + District filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#5d746e] absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <label htmlFor="city-search" className="sr-only">Search city devices</label>
              <input
                id="city-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search IP, SSID..."
                className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#080d11] text-[#e6f5ef] border border-[#22353d] rounded focus:border-[#34f5a8] focus:outline-none"
              />
            </div>
            <select
              aria-label="Filter by device type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as CityDeviceType | 'all')}
              className="px-2 py-1.5 text-xs bg-[#080d11] text-[#d8e7e2] border border-[#22353d] rounded focus:border-[#34f5a8] focus:outline-none"
            >
              <option value="all">All types</option>
              {(Object.keys(DEVICE_TYPE_META) as CityDeviceType[]).map((t) => (
                <option key={t} value={t}>
                  {DEVICE_TYPE_META[t].label} ({stats.byType[t]})
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by district"
              value={districtFilter}
              onChange={(e) => {
                setDistrictFilter(e.target.value);
                if (e.target.value !== 'all') setTargetDistrictId(e.target.value);
              }}
              className="px-2 py-1.5 text-xs bg-[#080d11] text-[#d8e7e2] border border-[#22353d] rounded focus:border-[#34f5a8] focus:outline-none"
            >
              <option value="all">All districts ({stats.districts})</option>
              {CITY_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.shortName}
                </option>
              ))}
            </select>
          </div>

          {/* Device Directory */}
          <div className="space-y-1.5">
            {filtered.slice(0, showCount).map((dev) => {
              const isSel = selectedDevice?.id === dev.id;
              const isAudited = auditedSet.has(dev.id);
              const val = calculateIntelPayout(
                createIntelFromDevice(dev),
                progress.ownedHardware,
                progress.equippedDisguiseId
              ).total;
              return (
                <button
                  key={dev.id}
                  type="button"
                  onClick={() => {
                    onSelectDevice(dev);
                    setTargetDistrictId(dev.districtId);
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded border text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSel
                      ? 'bg-[#10211c] border-[#34f5a8]'
                      : 'bg-[#090f13] border-[#1a2930] hover:border-[#2e4b52]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-medium text-[#e6f5ef] truncate">
                      {dev.name} {dev.ssid ? `· ${dev.ssid}` : ''}
                    </div>
                    <div className="text-[11px] text-[#7d9891] truncate">
                      {dev.ip} · {CITY_DISTRICTS.find((d) => d.id === dev.districtId)?.shortName} · {dev.vulnCategory}
                    </div>
                  </div>
                  <span className={`text-[11px] tabular-nums shrink-0 ${isAudited ? 'text-[#7d9891]' : 'text-[#34f5a8] font-semibold'}`}>
                    {isAudited ? 'Audited' : `+$${val}`}
                  </span>
                </button>
              );
            })}
            {filtered.length > showCount && (
              <button
                type="button"
                onClick={() => setShowCount((c) => c + 12)}
                className="w-full py-2 text-xs text-[#4cd8ff] bg-[#0b1318] border border-[#1d2d35] rounded hover:border-[#4cd8ff] cursor-pointer"
              >
                Load more ({filtered.length - showCount} remaining)
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================= BROKER TAB ================= */}
      {subTab === 'broker' && (
        <div className="space-y-3">
          <div className="p-3 rounded-md bg-[#0c1614] border border-[#22473a] flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-[#e6f5ef]">
                Street Intel Broker
              </h3>
              <p className="text-[11px] text-[#7d9891] tabular-nums">
                Lifetime earned: ${progress.totalCashEarned.toLocaleString()} · {progress.soldIntelIds.length} sold
              </p>
            </div>
            <button
              type="button"
              disabled={progress.intelInventory.length === 0}
              onClick={() => onSellIntel('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded tabular-nums cursor-pointer ${
                progress.intelInventory.length > 0
                  ? 'bg-[#34f5a8] text-[#070b0e] hover:bg-[#5df7ba]'
                  : 'bg-[#151e22] text-[#5c736d] cursor-not-allowed'
              }`}
            >
              Sell All (${brokerTotal})
            </button>
          </div>

          {progress.intelInventory.length === 0 ? (
            <div className="p-5 text-center rounded-md bg-[#090f13] border border-[#1a2930] space-y-2">
              <Briefcase className="w-6 h-6 text-[#5d746e] mx-auto" aria-hidden="true" />
              <p className="text-xs text-[#a4bbb4]">
                No unsold intel dossiers yet.
              </p>
              <p className="text-[11px] text-[#7d9891]">
                Audit any city device in the terminal (<code className="text-[#34f5a8]">city audit &lt;ip&gt;</code>) and submit its flag to collect cashable intel, or complete campaign labs!
              </p>
              <button
                type="button"
                onClick={() => setSubTab('map')}
                className="px-3 py-1.5 text-xs bg-[#122026] text-[#4cd8ff] border border-[#295c73] rounded hover:bg-[#1a2f38] cursor-pointer"
              >
                Explore City Map
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              {progress.intelInventory.map((item) => {
                const quote = calculateIntelPayout(
                  item,
                  progress.ownedHardware,
                  progress.equippedDisguiseId
                );
                return (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-md bg-[#090f13] border border-[#1d2d35] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <span
                          className={
                            item.rarity === 'Classified'
                              ? 'text-[#c48bff] font-semibold'
                              : item.rarity === 'Rare'
                              ? 'text-[#f2b84b] font-semibold'
                              : item.rarity === 'Uncommon'
                              ? 'text-[#4cd8ff]'
                              : 'text-[#8ea6a0]'
                          }
                        >
                          {item.rarity}
                        </span>
                        <span className="text-[#e6f5ef] font-medium truncate">
                          {item.deviceName}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#7d9891] truncate">
                        {item.category} · Base ${item.baseValue}
                        {quote.bonusPct > 0 ? ` · +${quote.bonusPct}% gear/disguise` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSellIntel(item.id)}
                      className="px-2.5 py-1.5 text-[11px] font-semibold bg-[#10261e] text-[#34f5a8] border border-[#245944] rounded hover:bg-[#17362b] tabular-nums shrink-0 cursor-pointer"
                    >
                      Sell ${quote.total}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= SHOP TAB ================= */}
      {subTab === 'shop' && (
        <div className="space-y-4">
          {/* Vehicles */}
          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#34f5a8] flex items-center gap-1.5">
              <Bike className="w-3.5 h-3.5" aria-hidden="true" />
              Personal Rides
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {VEHICLE_SHOP.map((v) => {
                const owned = progress.ownedVehicles.includes(v.id);
                const canAfford = progress.cash >= v.price;
                return (
                  <div
                    key={v.id}
                    className="p-2.5 rounded-md bg-[#090f13] border border-[#1d2d35] flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="font-display text-xs font-semibold text-[#e6f5ef]">
                        {v.name}
                      </div>
                      <div className="text-[10px] text-[#4cd8ff]">{v.speedLabel}</div>
                      <p className="text-[10px] text-[#7d9891] mt-1 leading-snug">
                        {v.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={owned || !canAfford}
                      onClick={() => onBuyItem(v.id)}
                      className={`w-full py-1.5 text-[11px] font-semibold rounded tabular-nums cursor-pointer ${
                        owned
                          ? 'bg-[#10261e] text-[#34f5a8] border border-[#245944] cursor-default'
                          : canAfford
                          ? 'bg-[#34f5a8] text-[#070b0e] hover:bg-[#5df7ba]'
                          : 'bg-[#131b20] text-[#5d737a] border border-[#1f2c33] cursor-not-allowed'
                      }`}
                    >
                      {owned ? 'Owned' : `Buy $${v.price}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Transit Tickets */}
          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#f2b84b] flex items-center gap-1.5">
              <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
              Bus & Train Tickets
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {TICKET_SHOP.map((t) => {
                const canAfford = progress.cash >= t.price;
                return (
                  <div
                    key={t.id}
                    className="p-2.5 rounded-md bg-[#090f13] border border-[#1d2d35] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#e6f5ef]">{t.label}</div>
                      <div className="text-[10px] text-[#7d9891]">{t.description}</div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyItem(t.id)}
                      className={`px-2.5 py-1.5 text-[11px] font-semibold rounded tabular-nums shrink-0 cursor-pointer ${
                        canAfford
                          ? 'bg-[#f2b84b] text-[#070b0e] hover:bg-[#ffd073]'
                          : 'bg-[#131b20] text-[#5d737a] cursor-not-allowed'
                      }`}
                    >
                      ${t.price}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Hardware Upgrades */}
          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#4cd8ff] flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
              Hardware Upgrades
            </h3>
            <div className="space-y-1.5">
              {HARDWARE_UPGRADES.map((hw) => {
                const owned = progress.ownedHardware.includes(hw.id);
                const canAfford = progress.cash >= hw.price;
                return (
                  <div
                    key={hw.id}
                    className="p-2.5 rounded-md bg-[#090f13] border border-[#1d2d35] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#e6f5ef] flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: hw.accentColor }}
                        />
                        {hw.name}
                      </div>
                      <div className="text-[10px] text-[#8ea6a0] mt-0.5">{hw.description}</div>
                    </div>
                    <button
                      type="button"
                      disabled={owned || !canAfford}
                      onClick={() => onBuyItem(hw.id)}
                      className={`px-2.5 py-1.5 text-[11px] font-semibold rounded tabular-nums shrink-0 cursor-pointer ${
                        owned
                          ? 'bg-[#10261e] text-[#34f5a8] border border-[#245944] cursor-default flex items-center gap-1'
                          : canAfford
                          ? 'bg-[#162a33] text-[#4cd8ff] border border-[#295c73] hover:bg-[#1e3a47]'
                          : 'bg-[#131b20] text-[#5d737a] border border-[#1f2c33] cursor-not-allowed'
                      }`}
                    >
                      {owned ? (
                        <>
                          <Check className="w-3 h-3" aria-hidden="true" />
                          Installed
                        </>
                      ) : (
                        `$${hw.price}`
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= STYLE / DISGUISES TAB ================= */}
      {subTab === 'style' && (
        <div className="space-y-3">
          {/* Equipped Avatar Showcase */}
          <div className="p-3 rounded-md bg-[#091216] border border-[#243d46] flex items-center gap-3">
            <PlayerAvatar disguise={equippedDisguise} size={64} className="shrink-0" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#e6f5ef]">
                  {equippedDisguise.name}
                </h3>
                <span
                  className="text-[10px] font-semibold uppercase"
                  style={{ color: equippedDisguise.accentColor }}
                >
                  {equippedDisguise.roleTag}
                </span>
              </div>
              <p className="text-[11px] text-[#34f5a8]">{equippedDisguise.perkLabel}</p>
              <div className="flex items-center gap-2 text-[10px] text-[#7d9891]">
                <span>Stealth {equippedDisguise.stealthRating}%</span>
                <div className="flex-1 h-1.5 rounded-full bg-[#132026] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${equippedDisguise.stealthRating}%`,
                      backgroundColor: equippedDisguise.accentColor,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Disguise Wardrobe Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DISGUISES.map((outfit) => {
              const owned = progress.ownedDisguises.includes(outfit.id);
              const equipped = progress.equippedDisguiseId === outfit.id;
              const canAfford = progress.cash >= outfit.price;
              return (
                <div
                  key={outfit.id}
                  className={`p-2.5 rounded-md border flex flex-col justify-between gap-2 ${
                    equipped
                      ? 'bg-[#0e201a] border-[#34f5a8]'
                      : 'bg-[#090f13] border-[#1d2d35]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <PlayerAvatar disguise={outfit} size={44} className="shrink-0" />
                    <div className="min-w-0">
                      <div className="font-display text-xs font-semibold text-[#e6f5ef] truncate">
                        {outfit.name}
                      </div>
                      <div className="text-[10px] text-[#8ea6a0] leading-snug">
                        {outfit.perkLabel}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={equipped || (!owned && !canAfford)}
                    onClick={() => (owned ? onEquipDisguise(outfit.id) : onBuyItem(outfit.id))}
                    className={`w-full py-1.5 text-[11px] font-semibold rounded tabular-nums cursor-pointer ${
                      equipped
                        ? 'bg-[#133226] text-[#34f5a8] border border-[#2d7055] cursor-default'
                        : owned
                        ? 'bg-[#14222b] text-[#e6f5ef] border border-[#2d4857] hover:border-[#34f5a8]'
                        : canAfford
                        ? 'bg-[#c48bff] text-[#070b0e] hover:bg-[#d7adff]'
                        : 'bg-[#131b20] text-[#5d737a] border border-[#1f2c33] cursor-not-allowed'
                    }`}
                  >
                    {equipped ? 'Equipped' : owned ? 'Wear Disguise' : `Buy $${outfit.price}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= GUIDE / TUTORIAL TAB ================= */}
      {subTab === 'guide' && (
        <CityGuidePanel
          progress={progress}
          onNavigateTab={(tab) => setSubTab(tab)}
          onRunCommand={onRunCommand}
        />
      )}

      {/* Fullscreen 3D City Explorer Modal */}
      {explorerOpen && (
        <City3DExplorerModal
          focusedDistrictId={districtFilter === 'all' ? null : districtFilter}
          playerDistrictId={progress.currentDistrictId}
          selectedBuilding={selectedBuilding}
          cameraBuildingId={selectedBuildingId}
          activeBaseId={activeBaseId}
          onSelectDistrict={handleSelectDistrict3D}
          onSelectBuilding={handleSelectBuilding}
          onSetActiveBase={handleSetActiveBase}
          onRunCommand={onRunCommand}
          onMainMenu={onMainMenu}
          onClose={() => setExplorerOpen(false)}
        />
      )}
    </div>
  );
};
