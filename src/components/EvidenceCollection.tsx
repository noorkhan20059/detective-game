import { useMemo, useState } from 'react';
import { Check, Link2, Search, Trash2 } from 'lucide-react';
import { useGame } from '../lib/GameContext';
import { EVIDENCE_ITEMS, getEvidenceById } from '../lib/gameData';
import type { EvidenceCategory } from '../lib/types';
import { EvidenceIcon } from './EvidenceIcon';

const CATEGORIES: Array<'All' | EvidenceCategory> = [
  'All',
  'Physical Evidence',
  'Documents',
  'Digital Evidence',
  'Witness Statements',
  'Hidden Evidence',
];

type SortKey = 'newest' | 'priority' | 'name' | 'location';

const PRIORITY_RANK: Record<string, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Lead: 3,
};

export function EvidenceCollection() {
  const {
    state,
    setActiveEvidenceModalId,
    removeEvidenceConnection,
    navigate,
  } = useGame();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | EvidenceCategory>('All');
  const [sortBy, setSortBy] = useState<SortKey>('priority');

  const discoveredItems = useMemo(() => {
    const items = state.discoveredEvidence
      .map((id) => getEvidenceById(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    const filtered = items.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.locationName.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority') return (PRIORITY_RANK[a.importance] ?? 9) - (PRIORITY_RANK[b.importance] ?? 9);
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'location') return a.locationName.localeCompare(b.locationName);
      return state.discoveredEvidence.indexOf(b.id) - state.discoveredEvidence.indexOf(a.id);
    });
  }, [category, query, sortBy, state.discoveredEvidence]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs text-[#C9A45C]">Evidence Dossier</p>
          <h1 className="mt-1 text-3xl font-semibold text-[#F5F5F5]">Collected Evidence</h1>
          <p className="mt-1.5 text-sm text-[#A1A8B3]">
            Inspect forensic findings, mark records reviewed, and link related clues.
          </p>
        </div>
        <p className="font-mono text-xs text-[#A1A8B3] tabular-nums">
          {state.discoveredEvidence.length} of {EVIDENCE_ITEMS.length} logged
          {state.destroyedEvidence.length > 0 && ` · ${state.destroyedEvidence.length} lost`}
        </p>
      </div>

      {/* Search & Sort Row */}
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A1A8B3]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clues by name, room, or code…"
            className="h-11 w-full rounded-md border border-white/15 bg-[#151922] pr-4 pl-10 text-sm text-[#F5F5F5] placeholder:text-[#A1A8B3]/60"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortKey)}
          aria-label="Sort evidence"
          className="h-11 rounded-md border border-white/15 bg-[#151922] px-3.5 text-sm text-[#F5F5F5]"
        >
          <option value="priority">Sort: Priority</option>
          <option value="newest">Sort: Recently Found</option>
          <option value="name">Sort: Name</option>
          <option value="location">Sort: Location</option>
        </select>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`h-10 shrink-0 rounded-md border px-3.5 text-xs font-medium transition-colors whitespace-nowrap ${
              category === cat
                ? 'border-[#C9A45C] bg-[#C9A45C] text-[#0B0D12]'
                : 'border-white/10 bg-[#151922] text-[#A1A8B3] hover:text-[#F5F5F5]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Evidence Grid */}
      {discoveredItems.length === 0 ? (
        <div className="rounded-lg border border-white/10 bg-[#151922] p-10 text-center">
          <p className="font-display text-xl text-[#F5F5F5]">No matching clues found</p>
          <p className="mt-2 text-sm text-[#A1A8B3]">
            {state.discoveredEvidence.length === 0
              ? 'Explore Blackwood Estate rooms to uncover physical, document, and digital evidence.'
              : 'Try clearing your search or selecting All categories.'}
          </p>
          {state.discoveredEvidence.length === 0 && (
            <button
              type="button"
              onClick={() => navigate('INVESTIGATION')}
              className="mt-5 h-11 rounded-md bg-[#C9A45C] px-6 text-sm font-semibold text-[#0B0D12] hover:bg-[#DFBE7B]"
            >
              Inspect Crime Scenes
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {discoveredItems.map((item) => {
            const reviewed = state.reviewedEvidence.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveEvidenceModalId(item.id)}
                className="flex flex-col items-start rounded-lg border border-white/10 bg-[#151922] p-5 text-left transition-colors hover:border-[#C9A45C]/55 hover:bg-[#1C2330]"
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#C9A45C]/30 bg-[#0B0D12] text-[#C9A45C]">
                    <EvidenceIcon icon={item.icon} className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs text-[#A1A8B3] tabular-nums">
                    {item.code}
                  </span>
                </div>
                <p className="mt-4 text-xs text-[#A1A8B3]">
                  {item.category} · {item.locationName}
                </p>
                <h2 className="mt-1 text-lg font-semibold text-[#F5F5F5]">{item.name}</h2>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#A1A8B3]">
                  {item.description}
                </p>
                <div className="mt-4 flex w-full items-center justify-between border-t border-white/10 pt-3 text-xs">
                  <span className={item.importance === 'Critical' ? 'text-[#C9A45C] font-medium' : 'text-[#A1A8B3]'}>
                    {item.importance} Priority
                  </span>
                  {reviewed ? (
                    <span className="inline-flex items-center gap-1 text-[#4CAF83]">
                      <Check className="h-3.5 w-3.5" />
                      Reviewed
                    </span>
                  ) : (
                    <span className="text-[#A1A8B3]">Open analysis</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Linked Connections */}
      {state.evidenceConnections.length > 0 && (
        <section className="border-t border-white/10 pt-6">
          <h2 className="mb-3 text-lg font-semibold text-[#F5F5F5]">Mapped Clue Connections</h2>
          <div className="divide-y divide-white/10 rounded-lg border border-white/10 bg-[#151922]">
            {state.evidenceConnections.map((conn) => {
              const from = getEvidenceById(conn.from);
              const to = getEvidenceById(conn.to);
              if (!from || !to) return null;
              return (
                <div
                  key={`${conn.from}_${conn.to}`}
                  className="flex items-center justify-between gap-4 p-4 text-sm"
                >
                  <div className="flex items-center gap-2.5 text-[#F5F5F5]">
                    <Link2 className="h-4 w-4 shrink-0 text-[#4CAF83]" />
                    <span>{from.name}</span>
                    <span className="text-[#A1A8B3]">↔</span>
                    <span>{to.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEvidenceConnection(conn.from, conn.to)}
                    aria-label="Remove connection"
                    className="flex h-9 w-9 items-center justify-center rounded-md text-[#A1A8B3] hover:bg-[#C94C4C]/15 hover:text-[#C94C4C]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
