import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Home,
  Terminal,
  Wifi,
  X,
} from 'lucide-react';
import {
  BUILDING_CATEGORY_META,
  CityBuilding,
  getBuildingBaseActions,
  getBuildingsByDistrict,
} from '../engine/cityBuildings';
import { CITY_DISTRICTS } from '../engine/cityWorld';
import { City3DViewport } from './City3DViewport';

interface City3DExplorerModalProps {
  focusedDistrictId: string | null;
  playerDistrictId: string;
  selectedBuilding: CityBuilding | null;
  /** Building ID currently targeted by the 3D camera (null = overview or district zoom) */
  cameraBuildingId: string | null;
  activeBaseId: string | null;
  onSelectDistrict: (districtId: string) => void;
  onSelectBuilding: (building: CityBuilding) => void;
  onSetActiveBase: (building: CityBuilding) => void;
  onRunCommand: (command: string) => void;
  onMainMenu?: () => void;
  onClose: () => void;
}

export const City3DExplorerModal: React.FC<City3DExplorerModalProps> = ({
  focusedDistrictId,
  playerDistrictId,
  selectedBuilding,
  cameraBuildingId,
  activeBaseId,
  onSelectDistrict,
  onSelectBuilding,
  onSetActiveBase,
  onRunCommand,
  onMainMenu,
  onClose,
}) => {
  const [dockOpen, setDockOpen] = useState(true);

  // Keyboard shortcut: Escape closes explorer, H hides/shows bottom dock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key.toLowerCase() === 'h' && !(e.target instanceof HTMLInputElement)) {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const districtBuildings = useMemo(() => {
    const targetId =
      focusedDistrictId && focusedDistrictId !== 'all'
        ? focusedDistrictId
        : selectedBuilding?.districtId ?? playerDistrictId;
    return getBuildingsByDistrict(targetId);
  }, [focusedDistrictId, selectedBuilding, playerDistrictId]);

  const actions = useMemo(
    () => (selectedBuilding ? getBuildingBaseActions(selectedBuilding).slice(0, 4) : []),
    [selectedBuilding]
  );

  const activeDistrictName = useMemo(() => {
    if (!focusedDistrictId || focusedDistrictId === 'all') return 'All 8 Districts';
    return CITY_DISTRICTS.find((d) => d.id === focusedDistrictId)?.name ?? 'Neo-Veridia';
  }, [focusedDistrictId]);

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#07131e] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="3D Neo-Veridia Metro Explorer"
    >
      {/* Full-Viewport 3D Scene (center completely unobstructed) */}
      <div className="relative flex-1 min-h-0">
        <City3DViewport
          focusedDistrictId={focusedDistrictId}
          playerDistrictId={playerDistrictId}
          selectedBuildingId={cameraBuildingId}
          activeBaseId={activeBaseId}
          onSelectDistrict={onSelectDistrict}
          onSelectBuilding={onSelectBuilding}
          className="h-full w-full border-0 rounded-none"
          showToolbar={true}
          toolbarPosition="top-right"
          showGestureHint={false}
          ariaLabel="Fullscreen 3D city explorer — pinch to zoom, drag or two-finger rotate, tap buildings"
        />

        {/* Minimal Top-Center Title & Top-Right Close Button */}
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 hidden md:flex items-center gap-2 px-3 py-1.5 rounded bg-[#071018]/90 border border-[#243f4d] text-xs">
          <span className="font-display font-semibold text-[#e6f5ef]">Neo-Veridia Metro 3D</span>
          <span className="text-[#4a6978]" aria-hidden="true">·</span>
          <span className="text-[#4cd8ff]">{activeDistrictName}</span>
        </div>

        <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
          {onMainMenu && (
            <button
              type="button"
              onClick={onMainMenu}
              className="flex items-center gap-1.5 px-3 py-2 rounded bg-[#071018]/92 border border-[#2d4e5d] text-xs font-semibold text-[#e6f5ef] hover:border-[#34f5a8] hover:text-[#34f5a8] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Main Menu</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close 3D city explorer"
            className="flex items-center gap-1.5 px-3 py-2 rounded bg-[#071018]/92 border border-[#2d4e5d] text-xs font-semibold text-[#e6f5ef] hover:border-[#34f5a8] hover:text-[#34f5a8] transition-colors cursor-pointer whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Lab</span>
          </button>
        </div>

        {/* Collapsible Unified Bottom Control Dock (no backdrop-filter over WebGL) */}
        <div
          className={`fixed bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(1120px,96vw)] transition-transform duration-200 ease-out ${
            dockOpen ? 'translate-y-0' : 'translate-y-[calc(100%-34px)]'
          }`}
        >
          {/* Dock Toggle Handle */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setDockOpen((v) => !v)}
              aria-expanded={dockOpen}
              className="flex items-center gap-1.5 px-3 py-1 rounded-t-md bg-[#08121a]/95 border border-b-0 border-[#264352] text-[10px] font-semibold text-[#c8e0e8] hover:text-[#34f5a8] cursor-pointer"
            >
              {dockOpen ? (
                <>
                  <ChevronDown className="w-3 h-3" aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3 h-3" aria-hidden="true" />
                  <span>Show Controls</span>
                </>
              )}
            </button>
          </div>

          <div className="p-2 sm:p-2.5 rounded-lg rounded-t-none bg-[#08121a]/95 border border-[#264352] space-y-1.5 shadow-xl">
            {/* Row 1: City / District Zoom Selector */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => onSelectDistrict('all')}
                className={`px-2 py-1 text-[10px] sm:text-[11px] font-medium rounded whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                  !focusedDistrictId || focusedDistrictId === 'all'
                    ? 'bg-[#132922] text-[#34f5a8] border-[#2e7356]'
                    : 'bg-[#0a141c] text-[#a9c2bb] border-[#1f3440] hover:text-[#e6f5ef]'
                }`}
              >
                All Cities
              </button>
              {CITY_DISTRICTS.map((d) => {
                const active = focusedDistrictId === d.id;
                const isHere = playerDistrictId === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onSelectDistrict(d.id)}
                    className={`px-2 py-1 text-[10px] sm:text-[11px] font-medium rounded whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                      active
                        ? 'bg-[#1f1a0d] text-[#f2b84b] border-[#6b531f]'
                        : isHere
                        ? 'bg-[#0d201a] text-[#34f5a8] border-[#21523f]'
                        : 'bg-[#0a141c] text-[#a9c2bb] border-[#1f3440] hover:text-[#e6f5ef]'
                    }`}
                  >
                    {d.shortName}
                  </button>
                );
              })}
            </div>

            {/* Row 2: Selectable Publicly Accessible Buildings */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              <span className="text-[10px] text-[#7d9891] shrink-0 pr-0.5 flex items-center gap-1">
                <Building2 className="w-3 h-3 text-[#4cd8ff]" aria-hidden="true" />
                Bases:
              </span>
              {districtBuildings.map((b) => {
                const isSel = selectedBuilding?.id === b.id;
                const isBase = activeBaseId === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onSelectBuilding(b)}
                    title={`${BUILDING_CATEGORY_META[b.category].label}: ${b.name}`}
                    className={`px-2 py-1 text-[10px] rounded border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isSel
                        ? 'bg-[#162833] text-[#e6f5ef] border-[#f2b84b]'
                        : isBase
                        ? 'bg-[#0e261e] text-[#34f5a8] border-[#2d7055]'
                        : 'bg-[#0a1218] text-[#9eb6b0] border-[#1d303a] hover:border-[#4cd8ff] hover:text-[#e6f5ef]'
                    }`}
                  >
                    <span className="text-[#7d9891] mr-1">{BUILDING_CATEGORY_META[b.category].shortLabel}</span>
                    {b.name}
                  </button>
                );
              })}
            </div>

            {/* Row 3: Selected Building Recon Actions */}
            {selectedBuilding && (
              <div className="pt-2 border-t border-[#1b2f3a] flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 text-[11px]">
                  <div className="flex items-center gap-2 text-[#e6f5ef] font-semibold">
                    <span className="truncate">{selectedBuilding.name}</span>
                    <span className="text-[10px] font-normal text-[#34f5a8] flex items-center gap-1 shrink-0">
                      <Wifi className="w-3 h-3" aria-hidden="true" />
                      {selectedBuilding.wifiSsid}
                    </span>
                    <span className="text-[10px] font-normal text-[#8ea6a0] shrink-0">
                      +{selectedBuilding.stealthBonusPct}% cover
                    </span>
                  </div>
                  <p className="text-[10px] text-[#8ea6a0] truncate">
                    {selectedBuilding.publicAccessNote}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {activeBaseId === selectedBuilding.id ? (
                    <span className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-[#34f5a8]">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Active Base
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSetActiveBase(selectedBuilding)}
                      className="px-2.5 py-1.5 text-[11px] font-semibold rounded bg-[#34f5a8] text-[#070b0e] hover:bg-[#5df7ba] cursor-pointer whitespace-nowrap"
                    >
                      Set Base
                    </button>
                  )}
                  {actions.map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => {
                        onRunCommand(act.command);
                        onClose();
                      }}
                      title={act.description}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-medium rounded bg-[#102029] text-[#4cd8ff] border border-[#244e63] hover:border-[#34f5a8] hover:text-[#34f5a8] cursor-pointer whitespace-nowrap"
                    >
                      <Terminal className="w-3 h-3" aria-hidden="true" />
                      <span>{act.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
