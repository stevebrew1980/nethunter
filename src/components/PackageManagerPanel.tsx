import React, { useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { PACKAGES } from '../engine/data';

interface PackageManagerPanelProps {
  installedPackages: Set<string>;
  onRunCommand: (cmd: string) => void;
}

export const PackageManagerPanel: React.FC<PackageManagerPanelProps> = ({
  installedPackages,
  onRunCommand,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'installed' | 'available'>('all');

  const filtered = PACKAGES.filter((pkg) => {
    const installed = installedPackages.has(pkg.id);
    if (filter === 'installed' && !installed) return false;
    if (filter === 'available' && installed) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      pkg.name.toLowerCase().includes(q) ||
      pkg.description.toLowerCase().includes(q) ||
      pkg.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#e6f5ef]">Package Manager</h2>
          <p className="text-[11px] text-[#7d9891]">
            {installedPackages.size}/{PACKAGES.length} installed · Synced with pkg / apt
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRunCommand('pkg update')}
          className="px-2.5 py-1.5 text-[11px] bg-[#10181f] text-[#34f5a8] border border-[#244038] rounded hover:bg-[#132520] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          pkg update
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-[#5d746e] absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <label htmlFor="pkg-search-input" className="sr-only">Search packages</label>
        <input
          id="pkg-search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search nmap, sqlmap, aircrack-ng..."
          className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#080d11] text-[#e6f5ef] border border-[#22353d] rounded focus:border-[#34f5a8] focus:outline-none"
        />
      </div>

      {/* Filter buttons */}
      <div className="flex items-center gap-1 p-1 bg-[#0a1014] border border-[#1a2930] rounded-md">
        {(['all', 'installed', 'available'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`flex-1 py-1 text-[11px] capitalize rounded transition-colors cursor-pointer ${
              filter === tab
                ? 'bg-[#17262e] text-[#34f5a8] font-medium'
                : 'text-[#8ea6a0] hover:text-[#d8e7e2]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Package rows */}
      <div className="space-y-2">
        {filtered.map((pkg) => {
          const isInstalled = installedPackages.has(pkg.id);
          const isCore = pkg.id === 'coreutils' || pkg.id === 'bash';
          return (
            <div
              key={pkg.id}
              className="p-2.5 rounded-md bg-[#0a1115] border border-[#1d2d35] flex items-start justify-between gap-3"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="font-semibold text-[#e6f5ef]">{pkg.name}</span>
                  <span className="text-[11px] text-[#6c857e] tabular-nums">{pkg.version}</span>
                  <span className="text-[11px] text-[#5d746e]">· {pkg.size}</span>
                  {pkg.requiresNetHunter && (
                    <span className="text-[11px] text-[#f2b84b]">· Rootless NH</span>
                  )}
                </div>
                <p className="text-[11px] text-[#8ea6a0] leading-snug">{pkg.description}</p>
                <p className="text-[11px] text-[#4cd8ff]/80 truncate">{pkg.commandHint}</p>
              </div>

              {isInstalled ? (
                <button
                  type="button"
                  disabled={isCore}
                  onClick={() => onRunCommand(`pkg remove ${pkg.id}`)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] rounded border whitespace-nowrap shrink-0 ${
                    isCore
                      ? 'text-[#5d746e] border-[#1a2930] cursor-not-allowed'
                      : 'text-[#8ea6a0] border-[#263840] hover:text-[#ff6f7b] hover:border-[#5e2930] cursor-pointer'
                  }`}
                >
                  {isCore ? 'Core' : <><Trash2 className="w-3 h-3" aria-hidden="true" /> Remove</>}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onRunCommand(`pkg install ${pkg.id}`)}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] bg-[#10261e] text-[#34f5a8] border border-[#245944] rounded hover:bg-[#16362a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3 h-3" aria-hidden="true" />
                  Install
                </button>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-xs text-[#6c857e] py-4 text-center">No matching packages.</p>
        )}
      </div>
    </div>
  );
};
