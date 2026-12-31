import { useState } from 'react';
import { Scale } from 'lucide-react';
import { useGame } from '../lib/GameContext';
import {
  METHOD_OPTIONS,
  MOTIVE_OPTIONS,
  SUSPECTS,
  TIMELINE_OPTIONS,
  getEvidenceById,
} from '../lib/gameData';
import type { SuspectId } from '../lib/types';

export function FinalDeduction() {
  const { state, submitDeduction, navigate } = useGame();
  const [suspectId, setSuspectId] = useState<SuspectId | ''>('');
  const [motiveId, setMotiveId] = useState('');
  const [methodId, setMethodId] = useState('');
  const [timelineOrderCorrect, setTimelineOrderCorrect] = useState('');
  const [evidenceIds, setEvidenceIds] = useState<string[]>([]);
  const [exposeConspiracy, setExposeConspiracy] = useState(false);

  const toggleEvidence = (id: string) => {
    setEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(0, 5)
    );
  };

  const canSubmit = Boolean(suspectId && motiveId && methodId && timelineOrderCorrect);

  return (
    <div className="space-y-8">
      <div className="border-b border-white/10 pb-5">
        <p className="font-mono text-xs text-[#C9A45C]">Final Case Evaluation</p>
        <h1 className="mt-1 text-3xl font-semibold text-[#F5F5F5]">Final Accusation</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#A1A8B3]">
          Present your theory before dawn. Your outcome is judged strictly against the actual clues
          and testimony you uncovered inside Blackwood Estate.
        </p>
      </div>

      {/* Step 1: Suspect */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#F5F5F5]">1. Name the Murderer</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SUSPECTS.map((s) => {
            const active = suspectId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSuspectId(s.id)}
                className={`rounded-lg border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#F5F5F5]'
                    : 'border-white/10 bg-[#151922] text-[#A1A8B3] hover:border-[#C9A45C]/45'
                }`}
              >
                <p className="text-sm font-semibold text-[#F5F5F5]">{s.name}</p>
                <p className="mt-0.5 text-xs">{s.role}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Motive */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#F5F5F5]">2. Establish the Motive</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {MOTIVE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMotiveId(opt.id)}
              className={`min-h-[52px] rounded-lg border p-4 text-left text-sm transition-colors ${
                motiveId === opt.id
                  ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#F5F5F5]'
                  : 'border-white/10 bg-[#151922] text-[#A1A8B3] hover:border-[#C9A45C]/45'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Step 3: Method */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#F5F5F5]">3. Identify the Method</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {METHOD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMethodId(opt.id)}
              className={`min-h-[52px] rounded-lg border p-4 text-left text-sm transition-colors ${
                methodId === opt.id
                  ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#F5F5F5]'
                  : 'border-white/10 bg-[#151922] text-[#A1A8B3] hover:border-[#C9A45C]/45'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Step 4: Timeline */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#F5F5F5]">4. Reconstruct the Timeline</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {TIMELINE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTimelineOrderCorrect(opt.id)}
              className={`min-h-[52px] rounded-lg border p-4 text-left text-sm transition-colors ${
                timelineOrderCorrect === opt.id
                  ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#F5F5F5]'
                  : 'border-white/10 bg-[#151922] text-[#A1A8B3] hover:border-[#C9A45C]/45'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Step 5: Supporting Evidence */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-xl font-semibold text-[#F5F5F5]">
            5. Attach Supporting Evidence (Up to 5)
          </h2>
          <span className="font-mono text-xs text-[#A1A8B3] tabular-nums">
            {evidenceIds.length}/5 selected
          </span>
        </div>

        {state.discoveredEvidence.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-[#151922] p-5 text-sm text-[#A1A8B3]">
            You have not collected any evidence yet.{' '}
            <button
              type="button"
              onClick={() => navigate('INVESTIGATION')}
              className="text-[#C9A45C] underline"
            >
              Return to Blackwood Estate
            </button>
            .
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {state.discoveredEvidence.map((id) => {
              const ev = getEvidenceById(id);
              if (!ev) return null;
              const checked = evidenceIds.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleEvidence(id)}
                  className={`flex items-center justify-between gap-3 rounded-md border px-4 py-3 text-left text-sm transition-colors ${
                    checked
                      ? 'border-[#4CAF83] bg-[#4CAF83]/15 text-[#F5F5F5]'
                      : 'border-white/10 bg-[#151922] text-[#A1A8B3] hover:border-[#C9A45C]/40'
                  }`}
                >
                  <span className="truncate">{ev.name}</span>
                  <span className="shrink-0 font-mono text-xs tabular-nums">{ev.code}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Optional Conspiracy Accusation */}
      <section className="rounded-lg border border-[#C9A45C]/30 bg-[#151922] p-5">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={exposeConspiracy}
            onChange={(e) => setExposeConspiracy(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#C9A45C]"
          />
          <div>
            <p className="text-sm font-semibold text-[#C9A45C]">
              Accuse Detective Marcus of participating in a cover-up conspiracy
            </p>
            <p className="mt-0.5 text-xs text-[#A1A8B3]">
              Only succeeds if you secured both digital proofs linking Marcus directly to the killer.
            </p>
          </div>
        </label>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
        <button
          type="button"
          onClick={() => navigate('DASHBOARD')}
          className="h-12 rounded-md border border-white/15 px-6 text-sm text-[#A1A8B3] hover:text-[#F5F5F5]"
        >
          Continue Investigating
        </button>
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() =>
            submitDeduction({
              suspectId,
              motiveId,
              methodId,
              evidenceIds,
              timelineOrderCorrect,
              exposeConspiracy,
            })
          }
          className="inline-flex h-12 items-center gap-2 rounded-md bg-[#C9A45C] px-7 text-sm font-semibold text-[#0B0D12] transition-colors hover:bg-[#DFBE7B] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Scale className="h-4 w-4" />
          Deliver Final Verdict
        </button>
      </div>
    </div>
  );
}
