import { useMemo, useState } from 'react';
import { useGame } from '../lib/GameContext';
import { getSuspectById } from '../lib/gameData';
import { getCombinedTimeline } from '../lib/gameEngine';
import type { TimelineEvent } from '../lib/types';

type FilterType = 'All' | TimelineEvent['type'];

const FILTERS: FilterType[] = [
  'All',
  'Event',
  'Suspect Statement',
  'Discovery',
  'Interview',
  'Contradiction',
  'Decision',
];

export function InvestigationTimeline() {
  const { state, setActiveEvidenceModalId } = useGame();
  const [filter, setFilter] = useState<FilterType>('All');

  const events = useMemo(() => {
    const all = getCombinedTimeline(state);
    return filter === 'All' ? all : all.filter((e) => e.type === filter);
  }, [filter, state]);

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-5">
        <p className="font-mono text-xs text-[#C9A45C]">Chronology of the Night</p>
        <h1 className="mt-1 text-3xl font-semibold text-[#F5F5F5]">Investigation Timeline</h1>
        <p className="mt-1.5 text-sm text-[#A1A8B3]">
          Compare suspect alibis against logged discoveries, caught contradictions, and your
          decisions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`h-10 rounded-md border px-3.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filter === f
                ? 'border-[#C9A45C] bg-[#C9A45C] text-[#0B0D12]'
                : 'border-white/10 bg-[#151922] text-[#A1A8B3] hover:text-[#F5F5F5]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="relative space-y-4 pl-6 md:pl-8">
        <div className="absolute top-2 bottom-2 left-2 w-px bg-white/15 md:left-3" />
        {events.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-[#151922] p-6 text-sm text-[#A1A8B3]">
            No timeline records match this filter yet.
          </div>
        ) : (
          events.map((evt) => {
            const suspect = evt.suspectId ? getSuspectById(evt.suspectId) : undefined;
            const accent =
              evt.type === 'Contradiction'
                ? 'text-[#E37A7A]'
                : evt.type === 'Decision'
                  ? 'text-[#C9A45C]'
                  : evt.type === 'Discovery'
                    ? 'text-[#4CAF83]'
                    : 'text-[#A1A8B3]';

            return (
              <div
                key={evt.id}
                className="relative rounded-lg border border-white/10 bg-[#151922] p-5"
              >
                <span
                  className={`absolute top-6 -left-[21px] h-2.5 w-2.5 rounded-full border border-[#0B0D12] md:-left-[25px] ${
                    evt.type === 'Contradiction'
                      ? 'bg-[#C94C4C]'
                      : evt.type === 'Decision'
                        ? 'bg-[#C9A45C]'
                        : evt.type === 'Discovery'
                          ? 'bg-[#4CAF83]'
                          : 'bg-[#A1A8B3]'
                  }`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#C9A45C] tabular-nums">
                    {evt.timeLabel}
                  </span>
                  <span className={`font-mono text-xs ${accent}`}>
                    {evt.type}
                    {suspect ? ` · ${suspect.name}` : ''}
                  </span>
                </div>
                <h2 className="mt-1.5 text-lg font-semibold text-[#F5F5F5]">{evt.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-[#A1A8B3]">{evt.detail}</p>
                {evt.evidenceId && state.discoveredEvidence.includes(evt.evidenceId) && (
                  <button
                    type="button"
                    onClick={() => setActiveEvidenceModalId(evt.evidenceId!)}
                    className="mt-3 text-xs font-medium text-[#C9A45C] underline underline-offset-4 hover:text-[#DFBE7B]"
                  >
                    Inspect linked evidence
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
