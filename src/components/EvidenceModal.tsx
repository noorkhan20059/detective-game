import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Link2, X } from 'lucide-react';
import { useGame } from '../lib/GameContext';
import { getEvidenceById, getSuspectById } from '../lib/gameData';
import { EvidenceIcon } from './EvidenceIcon';

export function EvidenceModal() {
  const {
    state,
    activeEvidenceModalId,
    setActiveEvidenceModalId,
    toggleReviewedEvidence,
    connectEvidence,
    navigate,
  } = useGame();
  const [linkTarget, setLinkTarget] = useState('');

  const item = activeEvidenceModalId ? getEvidenceById(activeEvidenceModalId) : undefined;
  const isReviewed = item ? state.reviewedEvidence.includes(item.id) : false;

  const otherDiscovered = state.discoveredEvidence
    .filter((id) => id !== activeEvidenceModalId)
    .map((id) => getEvidenceById(id))
    .filter(Boolean);

  const existingConnections = item
    ? state.evidenceConnections
        .filter((c) => c.from === item.id || c.to === item.id)
        .map((c) => getEvidenceById(c.from === item.id ? c.to : c.from))
        .filter(Boolean)
    : [];

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="evidence-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D12]/80 p-4 backdrop-blur-sm"
          onClick={() => setActiveEvidenceModalId(null)}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="evidence-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#C9A45C]/35 bg-[#151922] p-6 text-[#F5F5F5] shadow-2xl md:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-[#C9A45C]/35 bg-[#1C2330] text-[#C9A45C]">
                  <EvidenceIcon icon={item.icon} className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-mono text-xs text-[#A1A8B3] tabular-nums">
                    {item.code} · {item.category} · Chapter {item.chapter}
                  </p>
                  <h2 id="evidence-modal-title" className="mt-1 text-2xl font-semibold text-[#F5F5F5]">
                    {item.name}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveEvidenceModalId(null)}
                aria-label="Close evidence details"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-[#A1A8B3] transition-colors hover:bg-white/5 hover:text-[#F5F5F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 text-sm text-[#A1A8B3] sm:grid-cols-3">
              <div>
                <span className="block text-xs text-[#A1A8B3]/70">Location Found</span>
                <span className="mt-0.5 block text-[#F5F5F5]">{item.locationName}</span>
              </div>
              <div>
                <span className="block text-xs text-[#A1A8B3]/70">Priority</span>
                <span
                  className={`mt-0.5 block font-medium ${
                    item.importance === 'Critical'
                      ? 'text-[#C9A45C]'
                      : item.importance === 'High'
                        ? 'text-[#F5F5F5]'
                        : 'text-[#A1A8B3]'
                  }`}
                >
                  {item.importance}
                </span>
              </div>
              <div>
                <span className="block text-xs text-[#A1A8B3]/70">Review Status</span>
                <span className={`mt-0.5 block ${isReviewed ? 'text-[#4CAF83]' : 'text-[#A1A8B3]'}`}>
                  {isReviewed ? 'Reviewed' : 'Unreviewed'}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <h3 className="font-sans text-xs font-semibold tracking-wide text-[#C9A45C]">
                  Field Observation
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#F5F5F5]/95">
                  {item.description}
                </p>
              </div>
              <div className="border-t border-white/10 pt-4">
                <h3 className="font-sans text-xs font-semibold tracking-wide text-[#C9A45C]">
                  Forensic Analysis
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#A1A8B3]">
                  {item.detailedAnalysis}
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-white/10 pt-4">
              <p className="text-xs font-semibold tracking-wide text-[#A1A8B3]">Related Suspects</p>
              <div className="mt-2 flex flex-wrap gap-3 text-sm text-[#F5F5F5]">
                {item.relatedSuspects.map((sid) => {
                  const s = getSuspectById(sid);
                  if (!s) return null;
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => {
                        setActiveEvidenceModalId(null);
                        navigate('SUSPECTS');
                      }}
                      className="underline decoration-[#C9A45C]/50 underline-offset-4 transition-colors hover:text-[#C9A45C]"
                    >
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 border-t border-white/10 pt-4">
              <p className="text-xs font-semibold tracking-wide text-[#A1A8B3]">
                Connect Related Evidence
              </p>
              {existingConnections.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-[#4CAF83]">
                  {existingConnections.map((rel) =>
                    rel ? (
                      <span key={rel.id} className="inline-flex items-center gap-1">
                        <Link2 className="h-3.5 w-3.5" />
                        {rel.name}
                      </span>
                    ) : null
                  )}
                </div>
              )}
              {otherDiscovered.length > 0 && (
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <select
                    value={linkTarget}
                    onChange={(e) => setLinkTarget(e.target.value)}
                    aria-label="Select evidence to connect"
                    className="h-11 flex-1 rounded-md border border-white/15 bg-[#0B0D12] px-3 text-sm text-[#F5F5F5]"
                  >
                    <option value="">Choose another clue to link…</option>
                    {otherDiscovered.map((other) =>
                      other ? (
                        <option key={other.id} value={other.id}>
                          {other.code} · {other.name}
                        </option>
                      ) : null
                    )}
                  </select>
                  <button
                    type="button"
                    disabled={!linkTarget}
                    onClick={() => {
                      if (linkTarget) {
                        connectEvidence(item.id, linkTarget);
                        setLinkTarget('');
                      }
                    }}
                    className="h-11 shrink-0 rounded-md border border-[#C9A45C]/50 bg-[#1C2330] px-4 text-sm font-medium text-[#C9A45C] transition-colors hover:bg-[#C9A45C] hover:text-[#0B0D12] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Link Clue
                  </button>
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => toggleReviewedEvidence(item.id)}
                className={`inline-flex h-11 items-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors ${
                  isReviewed
                    ? 'border-[#4CAF83]/50 bg-[#4CAF83]/15 text-[#4CAF83]'
                    : 'border-white/15 bg-[#1C2330] text-[#F5F5F5] hover:border-[#C9A45C]/50'
                }`}
              >
                <Check className="h-4 w-4" />
                {isReviewed ? 'Reviewed' : 'Mark as Reviewed'}
              </button>
              <button
                type="button"
                onClick={() => setActiveEvidenceModalId(null)}
                className="h-11 rounded-md bg-[#C9A45C] px-5 text-sm font-semibold text-[#0B0D12] transition-colors hover:bg-[#DFBE7B]"
              >
                Return to Case
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
