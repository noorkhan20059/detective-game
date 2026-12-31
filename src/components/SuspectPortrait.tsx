import { useState } from 'react';
import type { SuspectProfile } from '../lib/types';

interface SuspectPortraitProps {
  suspect: SuspectProfile;
  className?: string;
}

export function SuspectPortrait({ suspect, className = '' }: SuspectPortraitProps) {
  const [failed, setFailed] = useState(false);

  if (suspect.portrait && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#151922] ${className}`}>
        <img
          src={suspect.portrait}
          alt={suspect.name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D12]/65 via-transparent to-transparent" />
      </div>
    );
  }

  // Stylized noir portrait fallback (used for Detective Marcus & load error resilience)
  return (
    <div
      className={`relative flex items-end justify-center overflow-hidden bg-gradient-to-b from-[#1A202D] via-[#131722] to-[#0B0D12] ${className}`}
    >
      <svg
        viewBox="0 0 300 400"
        className="h-full w-full"
        preserveAspectRatio="xMidYMax meet"
        aria-label={suspect.name}
      >
        <defs>
          <radialGradient id={`rim_${suspect.id}`} cx="72%" cy="32%" r="55%">
            <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#0B0D12" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="300" height="400" fill={`url(#rim_${suspect.id})`} />
        {/* Trenchcoat shoulders */}
        <path
          d="M35 400 C40 315 88 265 150 265 C212 265 260 315 265 400 Z"
          fill="#0E121B"
          stroke="#C9A45C"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        {/* Collar & lapel */}
        <path d="M118 268 L150 342 L182 268 L166 248 L134 248 Z" fill="#181F2D" />
        <path d="M143 292 L150 355 L157 292 Z" fill="#2B3447" />
        {/* Head */}
        <ellipse cx="150" cy="186" rx="44" ry="56" fill="#151923" stroke="#C9A45C" strokeOpacity="0.24" strokeWidth="1.2" />
        {/* Fedora brim & crown */}
        <path d="M78 158 Q150 132 222 158 Q150 170 78 158 Z" fill="#0B0D12" stroke="#C9A45C" strokeOpacity="0.35" strokeWidth="1.2" />
        <path d="M106 150 L118 98 Q150 86 182 98 L194 150 Z" fill="#11151E" />
        {/* Badge glint */}
        <rect x="176" y="318" width="16" height="20" rx="3" fill="#C9A45C" opacity="0.55" />
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B0D12] to-transparent" />
    </div>
  );
}
