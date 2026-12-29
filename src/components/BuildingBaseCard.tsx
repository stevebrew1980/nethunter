import React from 'react';
import {
  Building2,
  CheckCircle2,
  Coffee,
  Navigation,
  Radio,
  ShieldCheck,
  ShoppingCart,
  Terminal,
  Wifi,
} from 'lucide-react';
import {
  BUILDING_CATEGORY_META,
  CityBuilding,
  getBuildingBaseActions,
  getNearbyDevicesForBuilding,
} from '../engine/cityBuildings';
import { CITY_DISTRICTS, SIGNAL_META } from '../engine/cityWorld';
import { CityDevice } from '../engine/types';

interface BuildingBaseCardProps {
  building: CityBuilding;
  isActiveBase: boolean;
  isPlayerInDistrict: boolean;
  auditedDeviceIds: Set<string>;
  onSetActiveBase: (building: CityBuilding) => void;
  onTravelToDistrict: (districtId: string) => void;
  onRunCommand: (command: string) => void;
  onSelectDevice: (device: CityDevice) => void;
}

function CategoryIcon({ category }: { category: CityBuilding['category'] }) {
  if (category === 'cafe' || category === 'diner') {
    return <Coffee className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
  if (category === 'supermarket' || category === 'mall' || category === 'pharmacy') {
    return <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
  return <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />;
}

export const BuildingBaseCard: React.FC<BuildingBaseCardProps> = ({
  building,
  isActiveBase,
  isPlayerInDistrict,
  auditedDeviceIds,
  onSetActiveBase,
  onTravelToDistrict,
  onRunCommand,
  onSelectDevice,
}) => {
  const district = CITY_DISTRICTS.find((d) => d.id === building.districtId);
  const catMeta = BUILDING_CATEGORY_META[building.category];
  const actions = getBuildingBaseActions(building);
  const nearby = getNearbyDevicesForBuilding(building, 4);

  return (
    <div
      className={`p-3 rounded-lg border space-y-2.5 ${
        isActiveBase
          ? 'bg-[#0b1916] border-[#2d7055]'
          : 'bg-[#091116] border-[#243d46]'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#8ea6a0]">
            <span style={{ color: building.accentColor }} className="font-semibold">
              {catMeta.label}
            </span>
            <span aria-hidden="true">·</span>
            <span>{district?.shortName ?? building.districtId}</span>
            <span aria-hidden="true">·</span>
            <span>{building.openingHours}</span>
          </div>
          <h3 className="font-display text-sm font-semibold text-[#e6f5ef] mt-0.5 flex items-center gap-1.5">
            <span style={{ color: building.accentColor }}>
              <CategoryIcon category={building.category} />
            </span>
            <span className="truncate">{building.name}</span>
          </h3>
        </div>
        {isActiveBase ? (
          <span className="flex items-center gap-1 text-[10px] font-semibold text-[#34f5a8] shrink-0 whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            Active Base
          </span>
        ) : (
          <span className="text-[10px] text-[#7d9891] shrink-0 tabular-nums whitespace-nowrap">
            +{building.stealthBonusPct}% cover
          </span>
        )}
      </div>

      {/* Public Access Cover Story & Wi-Fi */}
      <div className="space-y-1 text-[11px] text-[#a9c2bb] leading-relaxed">
        <p>{building.publicAccessNote}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[#8ea6a0] pt-0.5">
          <span className="flex items-center gap-1 text-[#34f5a8]">
            <Wifi className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span className="font-mono-term">{building.wifiSsid}</span>
          </span>
          <span className="flex items-center gap-1 text-[#4cd8ff]">
            <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Cover: +{building.stealthBonusPct}% stealth</span>
          </span>
        </div>
      </div>

      {/* Primary Base Controls */}
      <div className="flex flex-wrap gap-1.5">
        {!isActiveBase && (
          <button
            type="button"
            onClick={() => onSetActiveBase(building)}
            className="px-3 py-1.5 text-xs font-semibold rounded bg-[#34f5a8] text-[#070b0e] hover:bg-[#5df7ba] transition-colors cursor-pointer whitespace-nowrap"
          >
            Set as Recon Base
          </button>
        )}
        {!isPlayerInDistrict && (
          <button
            type="button"
            onClick={() => onTravelToDistrict(building.districtId)}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded bg-[#1f1a0d] text-[#f2b84b] border border-[#5c481c] hover:border-[#f2b84b] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Navigation className="w-3 h-3" aria-hidden="true" />
            Plot Route
          </button>
        )}
      </div>

      {/* Recon & Hacking Actions launched from this base */}
      <div className="space-y-1.5 pt-1 border-t border-[#1c2f38]">
        <div className="text-[10px] font-medium text-[#7d9891]">
          Launch recon from {building.name}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {actions.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => onRunCommand(act.command)}
              title={act.description}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                act.tone === 'audit'
                  ? 'bg-[#10261e] text-[#34f5a8] border-[#245944] hover:border-[#34f5a8]'
                  : act.tone === 'wifi'
                  ? 'bg-[#0e2029] text-[#4cd8ff] border-[#244e63] hover:border-[#4cd8ff]'
                  : act.tone === 'iot'
                  ? 'bg-[#241313] text-[#ff8b7a] border-[#5c2c2e] hover:border-[#ff8b7a]'
                  : 'bg-[#111920] text-[#d8e7e2] border-[#243942] hover:border-[#f2b84b] hover:text-[#f2b84b]'
              }`}
            >
              <Terminal className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{act.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Nearby Devices Reachable From This Building */}
      <div className="space-y-1 pt-1 border-t border-[#1c2f38]">
        <div className="text-[10px] font-medium text-[#7d9891] flex items-center gap-1">
          <Radio className="w-3 h-3 text-[#4cd8ff]" aria-hidden="true" />
          <span>Nearby targets in range ({nearby.length})</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
          {nearby.map((dev) => {
            const done = auditedDeviceIds.has(dev.id);
            return (
              <button
                key={dev.id}
                type="button"
                onClick={() => onSelectDevice(dev)}
                className="text-left px-2 py-1.5 rounded bg-[#070e12] border border-[#1a2c34] hover:border-[#34f5a8] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <span className="font-mono-term text-[#e6f5ef] truncate">{dev.ip}</span>
                  <span
                    className="shrink-0 font-medium"
                    style={{ color: done ? '#34f5a8' : SIGNAL_META[dev.signal].color }}
                  >
                    {done ? 'Done' : SIGNAL_META[dev.signal].shortLabel}
                  </span>
                </div>
                <div className="text-[9px] text-[#7d9891] truncate">{dev.name}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
