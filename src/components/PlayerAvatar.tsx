import React from 'react';
import { DisguiseDef } from '../engine/types';

interface PlayerAvatarProps {
  disguise: DisguiseDef;
  size?: number;
  className?: string;
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  disguise,
  size = 40,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label={`${disguise.name} avatar`}
    >
      {/* Background plate */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="12"
        fill="#0b1116"
        stroke={disguise.accentColor}
        strokeWidth="2"
      />

      {/* Torso / Jacket */}
      <path
        d="M12 60 C12 45, 20 39, 32 39 C44 39, 52 45, 52 60 Z"
        fill={disguise.jacketColor}
        stroke={disguise.accentColor}
        strokeWidth="1.5"
      />

      {/* Collar / Trim */}
      {disguise.id === 'outfit-suit' ? (
        <>
          <polygon points="27,40 32,52 37,40" fill="#e6f5ef" />
          <polygon points="31,42 32,54 33,42" fill={disguise.accentColor} />
        </>
      ) : disguise.id === 'outfit-courier' ? (
        <>
          <line x1="22" y1="42" x2="22" y2="59" stroke="#f2b84b" strokeWidth="3" opacity="0.9" />
          <line x1="42" y1="42" x2="42" y2="59" stroke="#f2b84b" strokeWidth="3" opacity="0.9" />
        </>
      ) : disguise.id === 'outfit-tech' ? (
        <rect x="35" y="45" width="9" height="11" rx="2" fill="#0a161c" stroke={disguise.accentColor} strokeWidth="1.2" />
      ) : disguise.id === 'outfit-medic' ? (
        <path d="M32 45 v10 M27 50 h10" stroke={disguise.accentColor} strokeWidth="2.4" strokeLinecap="round" />
      ) : (
        <path
          d="M24 41 Q32 47 40 41"
          fill="none"
          stroke={disguise.accentColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}

      {/* Back hood silhouette */}
      {disguise.hatStyle === 'hood' && (
        <path
          d="M17 31 C17 16, 23 11, 32 11 C41 11, 47 16, 47 31 L44 37 L20 37 Z"
          fill={disguise.jacketColor}
          stroke={disguise.accentColor}
          strokeWidth="1.4"
        />
      )}

      {/* Head */}
      <circle cx="32" cy="26" r="10.5" fill={disguise.skinTone} />

      {/* Hat / Headgear */}
      {disguise.hatStyle === 'cap' && (
        <>
          <path d="M21 23 C21 15, 43 15, 43 23 Z" fill={disguise.jacketColor} stroke={disguise.accentColor} strokeWidth="1.3" />
          <rect x="20" y="21" width="26" height="3.5" rx="1.5" fill={disguise.accentColor} />
        </>
      )}
      {disguise.hatStyle === 'visor' && (
        <>
          <path d="M22 22 C22 15, 42 15, 42 22 Z" fill={disguise.jacketColor} />
          <rect x="21" y="22" width="22" height="3" rx="1.5" fill={disguise.accentColor} />
        </>
      )}
      {disguise.hatStyle === 'fedora' && (
        <>
          <path d="M23 20 L25 11 L39 11 L41 20 Z" fill="#181c26" stroke={disguise.accentColor} strokeWidth="1" />
          <rect x="17" y="19" width="30" height="3.5" rx="1.5" fill="#181c26" />
          <line x1="23" y1="18" x2="41" y2="18" stroke={disguise.accentColor} strokeWidth="1.6" />
        </>
      )}
      {disguise.hatStyle === 'stealth' && (
        <>
          <path d="M18 28 C18 14, 24 10, 32 10 C40 10, 46 14, 46 28 L42 24 L22 24 Z" fill="#11121a" stroke={disguise.accentColor} strokeWidth="1.3" />
          <rect x="23" y="24" width="18" height="4.5" rx="2" fill={disguise.accentColor} opacity="0.88" />
        </>
      )}
      {disguise.hatStyle === 'none' && (
        <path d="M22 23 C22 15, 42 15, 42 22 C37 18, 27 18, 22 23 Z" fill="#1e242b" />
      )}

      {/* Glasses / Shades */}
      {disguise.glasses && disguise.hatStyle !== 'stealth' && (
        <g>
          <rect x="23.5" y="24" width="7.2" height="4.2" rx="1.2" fill="#070b0e" stroke={disguise.accentColor} strokeWidth="0.9" />
          <rect x="33.3" y="24" width="7.2" height="4.2" rx="1.2" fill="#070b0e" stroke={disguise.accentColor} strokeWidth="0.9" />
          <line x1="30.7" y1="26" x2="33.3" y2="26" stroke={disguise.accentColor} strokeWidth="1" />
        </g>
      )}
    </svg>
  );
};
