import React from 'react';
import { NetworkHost, ShellMode } from '../engine/types';

interface NetworkTopologySvgProps {
  hosts: NetworkHost[];
  discoveredHosts: string[];
  mode: ShellMode;
  sandboxMode: boolean;
}

export const NetworkTopologySvg: React.FC<NetworkTopologySvgProps> = ({
  hosts,
  discoveredHosts,
  mode,
  sandboxMode,
}) => {
  const height = Math.max(146, 82 + hosts.length * 54);
  const midY = height / 2;
  const opAccent = mode === 'nethunter' ? '#f2b84b' : '#34f5a8';
  const opBg = mode === 'nethunter' ? '#1c160b' : '#0b221a';

  return (
    <div className="bg-[#070d12] border border-[#1f3440] rounded-lg overflow-hidden">
      <div className="px-3 py-2 bg-[#0a1319] border-b border-[#192b35] flex items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: opAccent }}
            aria-hidden="true"
          />
          <span className="font-medium text-[#d8e7e2] truncate">
            {sandboxMode ? 'Isolated Sandbox Subnet' : 'Active Lab Topology'}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded bg-[#0f1d26] border border-[#213a47] text-[10px] font-mono-term text-[#8ea6a0] tabular-nums shrink-0">
          {discoveredHosts.length}/{hosts.length} mapped
        </span>
      </div>

      <div className="p-2.5">
        <svg
          viewBox={`0 0 340 ${height}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Network topology diagram"
        >
          <defs>
            <linearGradient id="topo-bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#09131a" />
              <stop offset="100%" stopColor="#060c10" />
            </linearGradient>
            <pattern id="topo-dots" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="8" cy="8" r="0.8" fill="#1e3846" opacity="0.65" />
            </pattern>
            <linearGradient id="topo-op-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={opBg} />
              <stop offset="100%" stopColor="#091116" />
            </linearGradient>
          </defs>

          {/* Background surface + subtle dot matrix */}
          <rect width="340" height={height} fill="url(#topo-bg-grad)" rx="6" />
          <rect width="340" height={height} fill="url(#topo-dots)" rx="6" />

          {/* Subnet guide rail */}
          <line
            x1="176"
            y1="20"
            x2="176"
            y2={height - 20}
            stroke="#162833"
            strokeWidth="1"
            strokeDasharray="3 5"
          />

          {/* Smooth Bezier Links */}
          {hosts.map((host, i) => {
            const hy =
              hosts.length === 1
                ? midY
                : 42 + (i * (height - 84)) / Math.max(1, hosts.length - 1);
            const found = discoveredHosts.includes(host.ip);
            const pathD = `M 122 ${midY} C 156 ${midY}, 156 ${hy}, 188 ${hy}`;
            return (
              <g key={`link-${host.ip}`}>
                {found && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#34f5a8"
                    strokeWidth="5"
                    opacity="0.14"
                    strokeLinecap="round"
                  />
                )}
                <path
                  d={pathD}
                  fill="none"
                  stroke={found ? '#34f5a8' : '#2a414d'}
                  strokeWidth={found ? 1.9 : 1.2}
                  strokeDasharray={found ? '8 5' : '4 4'}
                  className={found ? 'map-route-march' : undefined}
                  strokeLinecap="round"
                />
                {/* Link terminal dots */}
                <circle cx="122" cy={midY} r="2.8" fill={opAccent} />
                <circle
                  cx="188"
                  cy={hy}
                  r="3"
                  fill={found ? '#34f5a8' : '#324d5b'}
                  stroke="#070d12"
                  strokeWidth="1"
                />
              </g>
            );
          })}

          {/* Operator Node (Android Termux / NetHunter) */}
          <g transform={`translate(12, ${midY - 30})`}>
            {/* Subtle outer halo */}
            <rect
              x="-3"
              y="-3"
              width="116"
              height="66"
              rx="10"
              fill={opAccent}
              opacity="0.08"
            />
            <rect
              width="110"
              height="60"
              rx="8"
              fill="url(#topo-op-grad)"
              stroke={opAccent}
              strokeWidth="1.7"
            />
            {/* Top accent bar */}
            <path
              d="M 8 1.5 L 102 1.5"
              stroke={opAccent}
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Tiny terminal icon */}
            <rect
              x="10"
              y="12"
              width="14"
              height="12"
              rx="2.5"
              fill="#070d12"
              stroke={opAccent}
              strokeWidth="1.1"
            />
            <path
              d="M 13.5 16 L 16.5 18 L 13.5 20"
              fill="none"
              stroke={opAccent}
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="17.8" y1="20" x2="21" y2="20" stroke={opAccent} strokeWidth="1.1" strokeLinecap="round" />

            <text
              x="30"
              y="21.5"
              fill={opAccent}
              fontSize="9.3"
              fontWeight="700"
              fontFamily="Chakra Petch, sans-serif"
              letterSpacing="0.5"
            >
              {mode === 'nethunter' ? 'NETHUNTER' : 'TERMUX $'}
            </text>
            <text
              x="10"
              y="39"
              fill="#e6f5ef"
              fontSize="10"
              fontWeight="600"
              fontFamily="IBM Plex Mono, monospace"
            >
              10.10.0.42
            </text>
            <text
              x="10"
              y="51"
              fill="#7c9aa3"
              fontSize="8"
              fontFamily="IBM Plex Mono, monospace"
            >
              {mode === 'nethunter' ? 'PRoot rootless #' : 'local operator'}
            </text>
          </g>

          {/* Target Host Cards */}
          {hosts.map((host, i) => {
            const hy =
              hosts.length === 1
                ? midY
                : 42 + (i * (height - 84)) / Math.max(1, hosts.length - 1);
            const found = discoveredHosts.includes(host.ip);
            const portList = host.ports.map((p) => p.port).slice(0, 3);
            const extraPorts = Math.max(0, host.ports.length - portList.length);

            return (
              <g key={host.ip} transform={`translate(188, ${hy - 25})`}>
                {found && (
                  <rect
                    x="-2.5"
                    y="-2.5"
                    width="145"
                    height="55"
                    rx="9.5"
                    fill="#34f5a8"
                    opacity="0.07"
                  />
                )}
                <rect
                  width="140"
                  height="50"
                  rx="8"
                  fill={found ? '#0c201b' : '#0b1318'}
                  stroke={found ? '#34f5a8' : '#243a47'}
                  strokeWidth={found ? 1.5 : 1.2}
                />
                {/* Tiny server stack icon */}
                <g transform="translate(10, 11)">
                  <rect
                    width="12"
                    height="5.5"
                    rx="1.2"
                    fill="#070d12"
                    stroke={found ? '#34f5a8' : '#4a6775'}
                    strokeWidth="0.9"
                  />
                  <rect
                    y="7.5"
                    width="12"
                    height="5.5"
                    rx="1.2"
                    fill="#070d12"
                    stroke={found ? '#34f5a8' : '#4a6775'}
                    strokeWidth="0.9"
                  />
                  <circle cx="9.2" cy="2.7" r="0.8" fill={found ? '#34f5a8' : '#587482'} />
                  <circle cx="9.2" cy="10.2" r="0.8" fill={found ? '#4cd8ff' : '#587482'} />
                </g>

                {/* Status LED */}
                <circle
                  cx="127"
                  cy="14"
                  r="3"
                  fill={found ? '#34f5a8' : '#3a505c'}
                />

                <text
                  x="27"
                  y="20"
                  fill={found ? '#e6f5ef' : '#95aeb8'}
                  fontSize="10.2"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {host.ip}
                </text>

                {found ? (
                  <g transform="translate(10, 30)">
                    {portList.map((port, pIdx) => (
                      <g key={port} transform={`translate(${pIdx * 34}, 0)`}>
                        <rect
                          width="30"
                          height="13"
                          rx="3"
                          fill="#103026"
                          stroke="#266952"
                          strokeWidth="0.8"
                        />
                        <text
                          x="15"
                          y="9.5"
                          textAnchor="middle"
                          fill="#47f5b0"
                          fontSize="7.6"
                          fontWeight="600"
                          fontFamily="IBM Plex Mono, monospace"
                        >
                          {port}
                        </text>
                      </g>
                    ))}
                    {extraPorts > 0 && (
                      <text
                        x={portList.length * 34 + 3}
                        y="9.5"
                        fill="#8ea6a0"
                        fontSize="7.5"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        +{extraPorts}
                      </text>
                    )}
                  </g>
                ) : (
                  <text
                    x="10"
                    y="40"
                    fill="#5c7985"
                    fontSize="8.3"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    Unscanned · run nmap
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
