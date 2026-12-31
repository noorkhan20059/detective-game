import { useState } from 'react';
import type { InvestigationLocation } from '../lib/types';

interface RoomSceneBackdropProps {
  location: InvestigationLocation;
}

export function RoomSceneBackdrop({ location }: RoomSceneBackdropProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (location.image && !imgFailed) {
    return (
      <div className="absolute inset-0 overflow-hidden bg-[#0B0D12]">
        <img
          src={location.image}
          alt={location.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12]/80 via-transparent to-[#0B0D12]/45" />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0B0D12]">
      {location.themeVariant === 'living' && <LivingRoomArt />}
      {location.themeVariant === 'kitchen' && <KitchenArt />}
      {location.themeVariant === 'library' && <LibraryArt />}
      {location.themeVariant === 'garden' && <GardenArt />}
      {location.themeVariant === 'basement' && <BasementArt />}
      {location.themeVariant === 'security' && <SecurityArt />}
      {location.themeVariant === 'study' && <FallbackStudyArt />}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12]/75 via-transparent to-[#0B0D12]/40 pointer-events-none" />
    </div>
  );
}

function LivingRoomArt() {
  return (
    <svg viewBox="0 0 1200 675" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="fireGlow" cx="24%" cy="68%" r="42%">
          <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#6D4325" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0B0D12" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wallLR" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#121620" />
          <stop offset="100%" stopColor="#0C0E14" />
        </linearGradient>
      </defs>
      <rect width="1200" height="675" fill="url(#wallLR)" />
      {/* Wainscot paneling */}
      <g stroke="#242C3D" strokeWidth="2" fill="none">
        <rect x="60" y="60" width="1080" height="440" opacity="0.55" />
        <line x1="0" y1="490" x2="1200" y2="490" />
      </g>
      {/* Left tall drapes */}
      <path d="M0 0 H105 L85 490 H0 Z" fill="#181D28" />
      <path d="M40 0 V490" stroke="#0B0D12" strokeWidth="6" opacity="0.6" />
      {/* Marble Fireplace */}
      <rect x="150" y="250" width="270" height="245" fill="#1B212E" stroke="#313B50" strokeWidth="2" />
      <rect x="135" y="235" width="300" height="24" fill="#252D3E" />
      <rect x="195" y="330" width="180" height="165" fill="#0B0D12" />
      {/* Subtle fireplace embers */}
      <ellipse cx="285" cy="465" rx="68" ry="18" fill="#C94C4C" opacity="0.35" />
      <path d="M245 462 Q265 405 280 442 Q295 390 315 445 Q325 420 330 462 Z" fill="#C9A45C" opacity="0.55" />
      <rect width="1200" height="675" fill="url(#fireGlow)" />
      {/* Framed portrait above mantel */}
      <rect x="225" y="95" width="120" height="115" fill="#151922" stroke="#C9A45C" strokeOpacity="0.45" strokeWidth="4" />
      <circle cx="285" cy="142" r="22" fill="#2A3244" />
      <path d="M252 195 Q285 158 318 195" fill="#2A3244" />
      {/* Arched rainy window center */}
      <path d="M510 430 V165 A85 85 0 0 1 680 165 V430 Z" fill="#0F1826" stroke="#2D384D" strokeWidth="4" />
      <line x1="595" y1="80" x2="595" y2="430" stroke="#242E42" strokeWidth="3" />
      <line x1="510" y1="240" x2="680" y2="240" stroke="#242E42" strokeWidth="3" />
      <line x1="510" y1="335" x2="680" y2="335" stroke="#242E42" strokeWidth="3" />
      {/* Grand Piano right */}
      <path d="M760 360 L1080 340 L1115 405 L775 420 Z" fill="#12161E" stroke="#364156" strokeWidth="2" />
      <rect x="785" y="420" width="18" height="125" fill="#0F131A" />
      <rect x="1045" y="405" width="18" height="135" fill="#0F131A" />
      <rect x="850" y="295" width="52" height="64" transform="rotate(-6 876 327)" fill="#1C2330" stroke="#C9A45C" strokeWidth="3" strokeOpacity="0.7" />
      {/* Floor perspective */}
      <polygon points="0,490 1200,490 1200,675 0,675" fill="#10131B" />
      <ellipse cx="600" cy="590" rx="340" ry="52" fill="#2A1C1E" opacity="0.5" stroke="#C9A45C" strokeOpacity="0.18" />
    </svg>
  );
}

function KitchenArt() {
  return (
    <svg viewBox="0 0 1200 675" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="kitchenLamp" cx="52%" cy="18%" r="60%">
          <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0B0D12" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="675" fill="#10141D" />
      {/* Stone tiles */}
      <g stroke="#1C2330" strokeWidth="1.5" opacity="0.7">
        {[120, 190, 260, 330, 400].map((y) => (
          <line key={y} x1="0" y1={y} x2="1200" y2={y} />
        ))}
        {[150, 300, 450, 600, 750, 900, 1050].map((x) => (
          <line key={x} x1={x} y1="60" x2={x} y2="470" />
        ))}
      </g>
      {/* Hanging brass lamp */}
      <line x1="600" y1="0" x2="600" y2="115" stroke="#3E4759" strokeWidth="3" />
      <path d="M545 135 Q600 95 655 135 Z" fill="#C9A45C" opacity="0.85" />
      {/* Left Pantry shelving & hollow flour canister */}
      <rect x="110" y="130" width="380" height="16" fill="#232B3A" />
      <rect x="110" y="255" width="380" height="16" fill="#232B3A" />
      <rect x="110" y="380" width="400" height="115" fill="#171C27" stroke="#2D3648" strokeWidth="2" />
      {/* Flour canister highlighted area */}
      <rect x="372" y="315" width="66" height="65" rx="6" fill="#2A3346" stroke="#C9A45C" strokeOpacity="0.65" strokeWidth="2" />
      <rect x="366" y="305" width="78" height="12" rx="3" fill="#3D485F" />
      {/* Copper pots hanging */}
      {[180, 250, 320].map((x) => (
        <g key={x}>
          <line x1={x} y1="146" x2={x} y2="188" stroke="#6E788C" strokeWidth="2" />
          <ellipse cx={x} cy="212" rx="22" ry="26" fill="#6E4E34" opacity="0.65" stroke="#C9A45C" strokeOpacity="0.4" />
        </g>
      ))}
      {/* Center oak prep table with service logbook */}
      <rect x="520" y="405" width="430" height="32" fill="#241D1B" stroke="#3E322D" />
      <rect x="550" y="437" width="24" height="175" fill="#1A1514" />
      <rect x="895" y="437" width="24" height="175" fill="#1A1514" />
      <rect x="740" y="392" width="110" height="16" transform="rotate(-2 795 400)" fill="#E3D6B8" opacity="0.82" />
      {/* Cast iron range right */}
      <rect x="980" y="295" width="180" height="200" fill="#11141C" stroke="#2D3648" strokeWidth="2" />
      <rect x="1008" y="365" width="124" height="90" fill="#0B0D12" stroke="#3E495F" />
      {/* Checkered stone floor */}
      <rect x="0" y="495" width="1200" height="180" fill="#0C0F16" />
      <rect width="1200" height="675" fill="url(#kitchenLamp)" />
    </svg>
  );
}

function LibraryArt() {
  return (
    <svg viewBox="0 0 1200 675" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="libGlow" cx="72%" cy="62%" r="48%">
          <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#0B0D12" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="675" fill="#0D1018" />
      {/* Tall Bookcase wall */}
      <rect x="60" y="45" width="540" height="465" fill="#151923" stroke="#2E3648" strokeWidth="3" />
      {[125, 215, 305, 395].map((y, row) => (
        <g key={y}>
          <rect x="75" y={y} width="510" height="12" fill="#252020" />
          {Array.from({ length: 18 }).map((_, i) => {
            const x = 86 + i * 27;
            const h = 48 + ((i * 13 + row * 7) % 24);
            const isAtlas = row === 1 && i === 9;
            return (
              <rect
                key={i}
                x={x}
                y={y - h}
                width={isAtlas ? 26 : 19}
                height={h}
                fill={isAtlas ? '#7C5A2C' : i % 3 === 0 ? '#242C3D' : i % 3 === 1 ? '#2E2326' : '#1E2A28'}
                stroke={isAtlas ? '#C9A45C' : '#0B0D12'}
                strokeWidth={isAtlas ? 2 : 1}
              />
            );
          })}
        </g>
      ))}
      {/* Rolling ladder */}
      <line x1="510" y1="35" x2="430" y2="520" stroke="#4D3E31" strokeWidth="8" />
      <line x1="555" y1="35" x2="475" y2="520" stroke="#4D3E31" strokeWidth="8" />
      {[120, 200, 280, 360, 440].map((y, i) => (
        <line key={y} x1={496 - i * 13} y1={y} x2={542 - i * 13} y2={y} stroke="#6E5741" strokeWidth="4" />
      ))}
      {/* Reading Alcove & Drawer Desk right */}
      <rect x="700" y="130" width="380" height="220" fill="#101826" stroke="#2B3447" strokeWidth="5" />
      <line x1="890" y1="130" x2="890" y2="350" stroke="#232D40" strokeWidth="4" />
      <rect x="735" y="425" width="310" height="125" fill="#1D191B" stroke="#362F30" strokeWidth="2" />
      <rect x="820" y="455" width="140" height="36" fill="#262022" stroke="#C9A45C" strokeOpacity="0.45" />
      <circle cx="890" cy="473" r="4" fill="#C9A45C" />
      {/* Desk lamp */}
      <path d="M775 425 L790 380" stroke="#C9A45C" strokeWidth="4" />
      <path d="M768 380 Q795 362 820 380 Z" fill="#C9A45C" opacity="0.85" />
      <rect x="0" y="510" width="1200" height="165" fill="#0B0D12" />
      <rect width="1200" height="675" fill="url(#libGlow)" />
    </svg>
  );
}

function GardenArt() {
  return (
    <svg viewBox="0 0 1200 675" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="moonFog" cx="55%" cy="18%" r="48%">
          <stop offset="0%" stopColor="#94A8C7" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0B0D12" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="675" fill="#090D14" />
      {/* Moon */}
      <circle cx="670" cy="115" r="42" fill="#E3E8F0" opacity="0.16" />
      {/* Distant Manor silhouette */}
      <path d="M720 420 V220 L800 155 L880 220 V420 Z" fill="#10151F" />
      <rect x="786" y="255" width="28" height="44" fill="#C9A45C" opacity="0.7" />
      {/* Hedges */}
      <path d="M0 440 Q120 340 240 420 Q360 320 500 410 Q640 330 780 430 L1200 400 V540 H0 Z" fill="#0E161B" />
      {/* Wrought iron conservatory gate left */}
      <g stroke="#293242" strokeWidth="5" fill="none">
        <rect x="240" y="250" width="220" height="230" />
        {[280, 320, 360, 400, 420].map((x) => (
          <line key={x} x1={x} y1="250" x2={x} y2="480" />
        ))}
        <path d="M240 250 Q350 185 460 250" />
      </g>
      {/* Snagged silk ribbon accent */}
      <path d="M358 388 Q372 396 364 415" stroke="#8C3B4B" strokeWidth="6" fill="none" />
      {/* Rain streaks */}
      <g stroke="#8CA0BD" strokeOpacity="0.14" strokeWidth="1.5">
        {Array.from({ length: 28 }).map((_, i) => (
          <line key={i} x1={i * 45} y1={(i * 67) % 300} x2={i * 45 - 24} y2={(i * 67) % 300 + 160} />
        ))}
      </g>
      {/* Wet gravel path */}
      <polygon points="350,475 880,475 1200,675 0,675" fill="#131720" />
      {/* East drainpipe glint */}
      <rect x="820" y="220" width="14" height="275" fill="#1E2532" />
      <circle cx="842" cy="492" r="8" fill="#C9A45C" opacity="0.7" />
      <rect width="1200" height="675" fill="url(#moonFog)" />
    </svg>
  );
}

function BasementArt() {
  return (
    <svg viewBox="0 0 1200 675" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="cellarGlow" cx="50%" cy="35%" r="55%">
          <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0B0D12" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="675" fill="#0B0D12" />
      {/* Stone Archway */}
      <path d="M120 675 V260 A480 220 0 0 1 1080 260 V675" fill="#141822" stroke="#262D3D" strokeWidth="6" />
      <path d="M220 675 V290 A380 180 0 0 1 980 290 V675" fill="#10131C" stroke="#232A38" strokeWidth="3" />
      {/* Apothecary Cabinet left */}
      <rect x="200" y="250" width="220" height="210" fill="#191F2B" stroke="#313B4F" strokeWidth="3" />
      <line x1="310" y1="250" x2="310" y2="460" stroke="#2C3548" strokeWidth="2" />
      {[310, 365, 415].map((y) => (
        <line key={y} x1="200" y1={y} x2="420" y2={y} stroke="#2C3548" strokeWidth="2" />
      ))}
      <rect x="260" y="330" width="16" height="32" rx="3" fill="#C9A45C" opacity="0.65" />
      {/* Cellar safe center */}
      <rect x="520" y="245" width="150" height="150" rx="6" fill="#1D2433" stroke="#465169" strokeWidth="3" />
      <circle cx="595" cy="320" r="24" fill="#11151E" stroke="#C9A45C" strokeWidth="2" strokeOpacity="0.65" />
      {/* Hollowed Wine crates right */}
      <rect x="740" y="380" width="220" height="110" fill="#231D1B" stroke="#3E322D" strokeWidth="2" />
      <rect x="760" y="300" width="180" height="80" fill="#1F1917" stroke="#3E322D" strokeWidth="2" />
      <line x1="760" y1="340" x2="940" y2="340" stroke="#332824" strokeWidth="2" />
      <rect x="0" y="490" width="1200" height="185" fill="#0D1017" />
      <rect width="1200" height="675" fill="url(#cellarGlow)" />
    </svg>
  );
}

function SecurityArt() {
  return (
    <svg viewBox="0 0 1200 675" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="crtGlow" cx="45%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#4CAF83" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0B0D12" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="675" fill="#0A0D13" />
      {/* Monitor bank */}
      {[180, 440, 700].map((x, i) => (
        <g key={x}>
          <rect x={x} y="150" width="220" height="165" rx="8" fill="#131924" stroke="#2D384B" strokeWidth="3" />
          <rect x={x + 14} y="164" width="192" height="137" fill={i === 1 ? '#11221D' : '#0E141D'} />
          <line x1={x + 14} y1="210" x2={x + 206} y2="210" stroke="#4CAF83" strokeOpacity="0.16" />
          <line x1={x + 14} y1="255" x2={x + 206} y2="255" stroke="#4CAF83" strokeOpacity="0.12" />
        </g>
      ))}
      {/* Console desk */}
      <rect x="120" y="395" width="960" height="190" fill="#151922" stroke="#2A3346" strokeWidth="2" />
      {/* Tape deck reels */}
      <rect x="290" y="325" width="220" height="90" rx="4" fill="#1D2432" stroke="#46526A" strokeWidth="2" />
      <circle cx="350" cy="368" r="24" fill="#0B0D12" stroke="#C9A45C" strokeWidth="2" strokeOpacity="0.7" />
      <circle cx="450" cy="368" r="24" fill="#0B0D12" stroke="#C9A45C" strokeWidth="2" strokeOpacity="0.7" />
      {/* Landline printer tray right */}
      <rect x="745" y="355" width="185" height="65" rx="4" fill="#1D2432" stroke="#3E495F" strokeWidth="2" />
      <rect x="780" y="388" width="115" height="44" fill="#DCD6C8" opacity="0.78" />
      <rect width="1200" height="675" fill="url(#crtGlow)" />
    </svg>
  );
}

function FallbackStudyArt() {
  return (
    <svg viewBox="0 0 1200 675" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="1200" height="675" fill="#0E1118" />
      <rect x="350" y="350" width="500" height="170" fill="#211A18" stroke="#C9A45C" strokeOpacity="0.3" />
    </svg>
  );
}
