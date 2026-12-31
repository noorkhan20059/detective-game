import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useGame } from '../lib/GameContext';
import { SUSPECTS, getEvidenceById } from '../lib/gameData';
import type { NotebookEntry } from '../lib/types';

type NotebookTab = 'notes' | 'suspects' | 'evidence' | 'contradictions';

export function DetectiveNotebook() {
  const {
    state,
    addNotebookEntry,
    updateNotebookEntry,
    deleteNotebookEntry,
    setActiveEvidenceModalId,
  } = useGame();

  const [tab, setTab] = useState<NotebookTab>('notes');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<NotebookEntry['category']>('Note');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    if (editingId) {
      updateNotebookEntry(editingId, { title: title.trim(), content: content.trim(), category });
      setEditingId(null);
    } else {
      addNotebookEntry({ title: title.trim(), content: content.trim(), category });
    }
    setTitle('');
    setContent('');
    setCategory('Note');
  };

  const startEdit = (entry: NotebookEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setCategory(entry.category);
    setTab('notes');
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-5">
        <p className="font-mono text-xs text-[#C9A45C]">Personal Dossier</p>
        <h1 className="mt-1 text-3xl font-semibold text-[#F5F5F5]">Detective Notebook</h1>
        <p className="mt-1.5 text-sm text-[#A1A8B3]">
          Record theories, review suspect profiles, track evidence, and verify contradictions.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'notes', label: `Investigation Notes (${state.notebookEntries.length})` },
            { id: 'suspects', label: 'Suspect Profiles' },
            { id: 'evidence', label: `Evidence Records (${state.discoveredEvidence.length})` },
            { id: 'contradictions', label: `Contradictions (${state.contradictionsFound.length})` },
          ] as Array<{ id: NotebookTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`h-10 rounded-md border px-4 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'border-[#C9A45C] bg-[#C9A45C] text-[#0B0D12]'
                : 'border-white/10 bg-[#151922] text-[#A1A8B3] hover:text-[#F5F5F5]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'notes' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-lg border border-white/10 bg-[#151922] p-5 xl:col-span-2"
          >
            <h2 className="text-lg font-semibold text-[#F5F5F5]">
              {editingId ? 'Edit Entry' : 'New Notebook Entry'}
            </h2>
            <div>
              <label htmlFor="note-title" className="block text-xs text-[#A1A8B3]">
                Heading
              </label>
              <input
                id="note-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Time gap in west corridor"
                className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#0B0D12] px-3 text-sm text-[#F5F5F5] placeholder:text-[#A1A8B3]/50"
              />
            </div>
            <div>
              <label htmlFor="note-cat" className="block text-xs text-[#A1A8B3]">
                Entry Type
              </label>
              <select
                id="note-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as NotebookEntry['category'])}
                className="mt-1 h-11 w-full rounded-md border border-white/15 bg-[#0B0D12] px-3 text-sm text-[#F5F5F5]"
              >
                <option value="Note">Investigation Note</option>
                <option value="Theory">Personal Theory</option>
                <option value="Contradiction">Contradiction</option>
              </select>
            </div>
            <div>
              <label htmlFor="note-body" className="block text-xs text-[#A1A8B3]">
                Details
              </label>
              <textarea
                id="note-body"
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write observations, suspicions, or alibi discrepancies…"
                className="mt-1 w-full rounded-md border border-white/15 bg-[#0B0D12] p-3 text-sm text-[#F5F5F5] placeholder:text-[#A1A8B3]/50"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-[#C9A45C] px-4 text-sm font-semibold text-[#0B0D12] hover:bg-[#DFBE7B]"
              >
                <Plus className="h-4 w-4" />
                {editingId ? 'Save Changes' : 'Add Entry'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setTitle('');
                    setContent('');
                  }}
                  className="h-11 rounded-md border border-white/15 px-4 text-sm text-[#A1A8B3] hover:text-[#F5F5F5]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3 xl:col-span-3">
            {state.notebookEntries.length === 0 ? (
              <div className="rounded-lg border border-white/10 bg-[#151922] p-8 text-center text-sm text-[#A1A8B3]">
                Your notebook is empty. Add your first deduction or observation.
              </div>
            ) : (
              state.notebookEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-lg border border-white/10 bg-[#151922] p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs text-[#C9A45C]">
                        {entry.category} · {new Date(entry.updatedAt).toLocaleDateString()}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-[#F5F5F5]">{entry.title}</h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(entry)}
                        aria-label={`Edit ${entry.title}`}
                        className="flex h-9 w-9 items-center justify-center rounded-md text-[#A1A8B3] hover:bg-white/5 hover:text-[#F5F5F5]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteNotebookEntry(entry.id)}
                        aria-label={`Delete ${entry.title}`}
                        className="flex h-9 w-9 items-center justify-center rounded-md text-[#A1A8B3] hover:bg-[#C94C4C]/15 hover:text-[#C94C4C]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#A1A8B3]">
                    {entry.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'suspects' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {SUSPECTS.map((s) => (
            <div key={s.id} className="rounded-lg border border-white/10 bg-[#151922] p-5">
              <p className="font-mono text-xs text-[#C9A45C]">{s.role}</p>
              <h3 className="mt-1 text-xl font-semibold text-[#F5F5F5]">{s.name}</h3>
              <p className="mt-2 text-sm text-[#A1A8B3]">{s.background}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-3 text-xs">
                <div>
                  <span className="text-[#A1A8B3]">Trust</span>
                  <p className="mt-0.5 font-mono text-sm text-[#4CAF83] tabular-nums">
                    {state.suspectTrust[s.id]}%
                  </p>
                </div>
                <div>
                  <span className="text-[#A1A8B3]">Suspicion</span>
                  <p className="mt-0.5 font-mono text-sm text-[#C94C4C] tabular-nums">
                    {state.suspicionScores[s.id]}%
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'evidence' && (
        <div className="divide-y divide-white/10 rounded-lg border border-white/10 bg-[#151922]">
          {state.discoveredEvidence.length === 0 ? (
            <p className="p-6 text-sm text-[#A1A8B3]">No evidence recorded yet.</p>
          ) : (
            state.discoveredEvidence.map((id) => {
              const ev = getEvidenceById(id);
              if (!ev) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveEvidenceModalId(id)}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-white/5"
                >
                  <div>
                    <p className="text-sm font-medium text-[#F5F5F5]">
                      {ev.code} · {ev.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#A1A8B3]">{ev.description}</p>
                  </div>
                  <span className="shrink-0 text-xs text-[#C9A45C]">{ev.locationName}</span>
                </button>
              );
            })
          )}
        </div>
      )}

      {tab === 'contradictions' && (
        <div className="space-y-3">
          {state.contradictionsFound.length === 0 ? (
            <div className="rounded-lg border border-white/10 bg-[#151922] p-6 text-sm text-[#A1A8B3]">
              No contradictions caught yet. Present physical or digital evidence during suspect
              interviews to expose inconsistencies.
            </div>
          ) : (
            state.contradictionsFound.map((text, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-[#C94C4C]/35 bg-[#151922] p-4 text-sm text-[#F5F5F5]"
              >
                <p className="font-mono text-xs text-[#E37A7A]">Contradiction {idx + 1}</p>
                <p className="mt-1 leading-relaxed">{text}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
