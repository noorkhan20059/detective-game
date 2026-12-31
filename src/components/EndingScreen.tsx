import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useGame } from '../lib/GameContext';
import { ENDINGS_META } from '../lib/gameData';

export function EndingScreen() {
  const { state, startNewGame, returnToTitle } = useGame();
  const evaluation = state.lastEvaluation;

  if (!evaluation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0D12] p-8 text-center text-[#F5F5F5]">
        <div>
          <p className="text-lg">No verdict recorded yet.</p>
          <button
            type="button"
            onClick={returnToTitle}
            className="mt-4 h-11 rounded-md bg-[#C9A45C] px-6 text-sm font-semibold text-[#0B0D12]"
          >
            Return to Title
          </button>
        </div>
      </div>
    );
  }

  const meta = ENDINGS_META[evaluation.endingId];
  const accentHex =
    meta.accent === 'gold'
      ? '#C9A45C'
      : meta.accent === 'emerald'
        ? '#4CAF83'
        : meta.accent === 'crimson'
          ? '#C94C4C'
          : '#A1A8B3';

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0B0D12] text-[#F5F5F5]">
      {/* Unique Ending Artwork SVG */}
      <div className="pointer-events-none absolute inset-0 opacity-35">
        <svg viewBox="0 0 1440 900" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="endAura" cx="50%" cy="22%" r="60%">
              <stop offset="0%" stopColor={accentHex} stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0B0D12" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#endAura)" />
          <circle cx="720" cy="190" r="240" fill="none" stroke={accentHex} strokeOpacity="0.22" strokeWidth="1" />
          <circle cx="720" cy="190" r="360" fill="none" stroke={accentHex} strokeOpacity="0.12" strokeWidth="1" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto max-w-4xl px-6 py-12 md:py-16"
      >
        <div className="border-b border-white/10 pb-8 text-center">
          <p className="font-mono text-xs tracking-wide" style={{ color: accentHex }}>
            {evaluation.rating}
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#F5F5F5] md:text-5xl">
            {evaluation.endingTitle}
          </h1>
          <p className="mt-3 font-display text-xl italic text-[#A1A8B3]">
            {evaluation.endingSubtitle}
          </p>
          <p className="mt-5 font-mono text-2xl font-medium tabular-nums" style={{ color: accentHex }}>
            Investigation Score: {evaluation.score} / {evaluation.maxScore}
          </p>
        </div>

        {/* Narrative Epilogue */}
        <section className="mt-8 space-y-4 text-[16px] leading-relaxed text-[#F5F5F5]/90">
          {evaluation.narrative.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </section>

        {/* Verdict Breakdown */}
        <section className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: 'Culprit Identified', ok: evaluation.correctCulprit },
            { label: 'Motive Verified', ok: evaluation.correctMotive },
            { label: 'Method Verified', ok: evaluation.correctMethod },
            { label: 'Timeline Verified', ok: evaluation.correctTimeline },
          ].map((row) => (
            <div key={row.label} className="rounded-lg border border-white/10 bg-[#151922] p-4">
              <p className="text-xs text-[#A1A8B3]">{row.label}</p>
              <p
                className={`mt-2 inline-flex items-center gap-1.5 text-sm font-semibold ${
                  row.ok ? 'text-[#4CAF83]' : 'text-[#C94C4C]'
                }`}
              >
                {row.ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                {row.ok ? 'Correct' : 'Incorrect'}
              </p>
            </div>
          ))}
        </section>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-white/10 bg-[#151922] p-5">
            <h2 className="text-lg font-semibold text-[#F5F5F5]">Consequences of Your Decisions</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#A1A8B3]">
              {evaluation.keyChoicesImpact.map((line, i) => (
                <li key={i}>• {line}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#151922] p-5">
            <h2 className="text-lg font-semibold text-[#F5F5F5]">Case Gaps &amp; Assumptions</h2>
            {evaluation.incorrectAssumptions.length === 0 &&
            evaluation.missedCriticalEvidence.length === 0 &&
            evaluation.destroyedEvidence.length === 0 ? (
              <p className="mt-3 text-sm text-[#4CAF83]">
                No critical gaps recorded. Your investigation held firm from first clue to gavel.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm text-[#A1A8B3]">
                {evaluation.incorrectAssumptions.map((line, i) => (
                  <li key={`a_${i}`} className="text-[#E37A7A]">
                    • {line}
                  </li>
                ))}
                {evaluation.destroyedEvidence.map((name, i) => (
                  <li key={`d_${i}`} className="text-[#C9A45C]">
                    • Lost due to decision: {name}
                  </li>
                ))}
                {evaluation.missedCriticalEvidence.slice(0, 4).map((name, i) => (
                  <li key={`m_${i}`}>• Missed critical clue: {name}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 border-t border-white/10 pt-8">
          <button
            type="button"
            onClick={startNewGame}
            className="h-12 rounded-md bg-[#C9A45C] px-8 text-sm font-semibold text-[#0B0D12] transition-colors hover:bg-[#DFBE7B]"
          >
            Replay Case
          </button>
          <button
            type="button"
            onClick={returnToTitle}
            className="h-12 rounded-md border border-white/20 bg-[#151922] px-7 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#C9A45C]/55"
          >
            Return to Main Menu
          </button>
        </div>
      </motion.main>
    </div>
  );
}
