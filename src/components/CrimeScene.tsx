import { motion } from 'framer-motion';
import { Check, Lock, Search } from 'lucide-react';
import { useGame } from '../lib/GameContext';
import { LOCATIONS, getEvidenceById, getLocationById } from '../lib/gameData';
import { isEvidenceAvailable } from '../lib/gameEngine';
import { RoomSceneBackdrop } from './RoomSceneBackdrop';

export function CrimeScene() {
  const {
    state,
    settings,
    changeLocation,
    collectEvidence,
    setActiveEvidenceModalId,
  } = useGame();

  const location = getLocationById(state.currentLocation) ?? LOCATIONS[0];

  const roomHotspots = location.hotspots.map((hs) => {
    const item = getEvidenceById(hs.evidenceId);
    const collected = state.discoveredEvidence.includes(hs.evidenceId);
    const destroyed =
      state.destroyedEvidence.includes(hs.evidenceId) ||
      Boolean(item?.destroyedByFlag && state.flags[item.destroyedByFlag]);
    const available = isEvidenceAvailable(
      state,
      hs.evidenceId,
      hs.requiresFlag,
      hs.requiresEvidence
    );
    return { hotspot: hs, item, collected, destroyed, available };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs text-[#C9A45C]">{location.subtitle}</p>
          <h1 className="mt-1 text-3xl font-semibold text-[#F5F5F5]">{location.name}</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#A1A8B3]">{location.description}</p>
        </div>
        <p className="shrink-0 font-mono text-xs text-[#A1A8B3] tabular-nums">
          {roomHotspots.filter((h) => h.collected).length}/{roomHotspots.filter((h) => h.available || h.collected).length} clues logged here
        </p>
      </div>

      {/* Location Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {LOCATIONS.map((loc) => {
          const unlocked = state.unlockedLocations.includes(loc.id);
          const active = loc.id === location.id;
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => changeLocation(loc.id)}
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-md border px-3.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'border-[#C9A45C] bg-[#C9A45C] text-[#0B0D12]'
                  : unlocked
                    ? 'border-white/15 bg-[#151922] text-[#F5F5F5] hover:border-[#C9A45C]/50'
                    : 'border-white/10 bg-[#0F1219] text-[#A1A8B3]/55 hover:border-white/20'
              }`}
            >
              {!unlocked && <Lock className="h-3.5 w-3.5" />}
              <span>{loc.name}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Crime Scene Stage */}
      <motion.div
        key={location.id}
        initial={{ opacity: 0.25, scale: 0.995 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-white/15 bg-[#0B0D12] shadow-2xl"
      >
        <RoomSceneBackdrop location={location} />

        {/* Atmosphere subtitle inside bottom edge */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#0B0D12]/90 via-[#0B0D12]/40 to-transparent px-4 py-3 md:px-6">
          <p className="font-display text-sm italic text-[#F5F5F5]/85">{location.atmosphere}</p>
        </div>

        {/* Interactive Hotspots */}
        {roomHotspots.map(({ hotspot, collected, destroyed, available }) => {
          if (!available && !collected && !destroyed) return null;

          return (
            <button
              key={hotspot.id}
              type="button"
              onClick={() => {
                if (destroyed) {
                  return;
                }
                if (collected) {
                  setActiveEvidenceModalId(hotspot.evidenceId);
                } else {
                  collectEvidence(hotspot.evidenceId, {
                    unlocksLocation: hotspot.unlocksLocation,
                    setsFlag: hotspot.setsFlag,
                  });
                }
              }}
              disabled={destroyed}
              style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
              aria-label={
                destroyed
                  ? `${hotspot.label} (destroyed)`
                  : collected
                    ? `Inspect ${hotspot.label}`
                    : `Investigate ${hotspot.label}`
              }
              className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 focus-visible:outline-[#C9A45C] ${
                destroyed ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
              }`}
            >
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-lg transition-transform duration-150 group-hover:scale-110 ${
                  destroyed
                    ? 'border-[#C94C4C]/70 bg-[#0B0D12]/80 text-[#C94C4C]'
                    : collected
                      ? 'border-[#4CAF83] bg-[#0B0D12]/80 text-[#4CAF83]'
                      : 'border-[#C9A45C] bg-[#0B0D12]/80 text-[#C9A45C]'
                }`}
              >
                {destroyed ? (
                  <Lock className="h-4 w-4" />
                ) : collected ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </span>

              {settings.showHotspotLabels && (
                <span
                  className={`rounded-md bg-[#0B0D12]/90 px-2.5 py-1 text-xs font-medium whitespace-nowrap border ${
                    destroyed
                      ? 'border-[#C94C4C]/40 text-[#E37A7A]'
                      : collected
                        ? 'border-[#4CAF83]/40 text-[#4CAF83]'
                        : 'border-[#C9A45C]/45 text-[#F5F5F5]'
                  }`}
                >
                  {destroyed ? `${hotspot.label} (Lost)` : hotspot.label}
                </span>
              )}
            </button>
          );
        })}
      </motion.div>

      {/* Accessible Text List of Objects in This Room */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-[#F5F5F5]">Points of Interest</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {roomHotspots.map(({ hotspot, item, collected, destroyed, available }) => {
            if (!available && !collected && !destroyed) {
              return (
                <div
                  key={hotspot.id}
                  className="rounded-lg border border-dashed border-white/10 bg-[#151922]/50 p-4 text-sm text-[#A1A8B3]/70"
                >
                  <p className="font-medium">Concealed Lead</p>
                  <p className="mt-0.5 text-xs">
                    Requires additional clues or suspect trust to reveal inside this room.
                  </p>
                </div>
              );
            }
            return (
              <button
                key={hotspot.id}
                type="button"
                disabled={destroyed}
                onClick={() => {
                  if (collected) setActiveEvidenceModalId(hotspot.evidenceId);
                  else
                    collectEvidence(hotspot.evidenceId, {
                      unlocksLocation: hotspot.unlocksLocation,
                      setsFlag: hotspot.setsFlag,
                    });
                }}
                className={`flex items-start justify-between gap-4 rounded-lg border p-4 text-left transition-colors ${
                  destroyed
                    ? 'cursor-not-allowed border-[#C94C4C]/30 bg-[#151922]/60 text-[#A1A8B3]'
                    : collected
                      ? 'border-[#4CAF83]/30 bg-[#151922] hover:border-[#4CAF83]/60'
                      : 'border-white/10 bg-[#151922] hover:border-[#C9A45C]/55'
                }`}
              >
                <div>
                  <p className="text-sm font-medium text-[#F5F5F5]">{hotspot.label}</p>
                  <p className="mt-0.5 text-xs text-[#A1A8B3]">
                    {destroyed
                      ? 'This evidence was compromised or destroyed following an earlier decision.'
                      : collected
                        ? item?.description
                        : hotspot.hint}
                  </p>
                </div>
                <span
                  className={`shrink-0 font-mono text-xs ${
                    destroyed
                      ? 'text-[#C94C4C]'
                      : collected
                        ? 'text-[#4CAF83]'
                        : 'text-[#C9A45C]'
                  }`}
                >
                  {destroyed ? 'Lost' : collected ? 'Inspect' : 'Examine'}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
