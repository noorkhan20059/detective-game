import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpen, Clock, FolderSearch, Scale, Users } from 'lucide-react';
import { useGame } from '../lib/GameContext';
import { LOCATIONS, SUSPECTS, getLocationById } from '../lib/gameData';
import { calculateProgress } from '../lib/gameEngine';

export function DetectiveDashboard() {
  const { state, navigate, changeLocation, dismissIntro } = useGame();
  const progress = calculateProgress(state);
  const currentLoc = getLocationById(state.currentLocation);

  const minutes = Math.floor(state.elapsedSeconds / 60);
  const seconds = state.elapsedSeconds % 60;
  const elapsedLabel = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="space-y-8">
      {/* One-time case intro briefing */}
      <AnimatePresence>
        {!state.introDismissed && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-lg border border-[#C9A45C]/40 bg-[#151922] p-6 md:p-7"
          >
            <p className="font-mono text-xs text-[#C9A45C]">Case Briefing · Blackwood Estate</p>
            <h2 className="mt-2 text-2xl font-semibold text-[#F5F5F5]">
              Midnight in the Private Study
            </h2>
            <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#A1A8B3]">
              At 11:45 PM, storm rain flooded the drive of Blackwood Estate. Inside the east study,
              wealthy financier Richard Blackwood lay dead beside a cracked pocket watch stopped at
              11:22 PM. Five people remain inside the manor. Warning the wrong suspect early may
              destroy key evidence—choose your words with care.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  dismissIntro();
                  changeLocation('study');
                }}
                className="inline-flex h-11 items-center gap-2 rounded-md bg-[#C9A45C] px-5 text-sm font-semibold text-[#0B0D12] transition-colors hover:bg-[#DFBE7B]"
              >
                Enter the Study
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={dismissIntro}
                className="h-11 rounded-md border border-white/15 bg-[#1C2330] px-5 text-sm text-[#F5F5F5] transition-colors hover:border-[#C9A45C]/40"
              >
                Dismiss Briefing
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs text-[#A1A8B3]">
            {state.detectiveName} · Chapter {state.currentChapter} · Elapsed {elapsedLabel}
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-[#F5F5F5] md:text-4xl">
            The Blackwood Murder
          </h1>
          <p className="mt-2 text-sm text-[#A1A8B3]">
            Active location: <span className="text-[#F5F5F5]">{currentLoc?.name}</span> · Case
            status: <span className="text-[#C9A45C]">{state.currentEnding ? 'Closed' : 'Open Investigation'}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('INVESTIGATION')}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-[#C9A45C] px-6 text-sm font-semibold text-[#0B0D12] transition-colors hover:bg-[#DFBE7B] whitespace-nowrap"
        >
          Continue Investigation
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Key Metrics Strip */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-white/10 bg-[#151922] p-5">
          <p className="text-xs text-[#A1A8B3]">Investigation Progress</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#C9A45C] tabular-nums">
            {progress.percent}%
          </p>
        </div>
        <div className="rounded-lg border border-white/10 bg-[#151922] p-5">
          <p className="text-xs text-[#A1A8B3]">Clues Discovered</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#F5F5F5] tabular-nums">
            {progress.evidenceFound}
            <span className="text-lg text-[#A1A8B3]">/{progress.totalEvidence}</span>
          </p>
        </div>
        <div className="rounded-lg border border-white/10 bg-[#151922] p-5">
          <p className="text-xs text-[#A1A8B3]">Suspects Interviewed</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#F5F5F5] tabular-nums">
            {progress.interviewsDone}
            <span className="text-lg text-[#A1A8B3]">/{progress.totalSuspects}</span>
          </p>
        </div>
        <div className="rounded-lg border border-white/10 bg-[#151922] p-5">
          <p className="text-xs text-[#A1A8B3]">Contradictions Caught</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#F5F5F5] tabular-nums">
            {state.contradictionsFound.length}
          </p>
        </div>
      </div>

      {/* Two-column workspace */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-3">
        {/* Recent Discoveries + Consequences */}
        <div className="space-y-8 xl:col-span-2">
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-[#F5F5F5]">Recent Discoveries</h2>
              <button
                type="button"
                onClick={() => navigate('TIMELINE')}
                className="text-xs text-[#C9A45C] hover:underline"
              >
                Open Timeline
              </button>
            </div>
            <div className="divide-y divide-white/10 rounded-lg border border-white/10 bg-[#151922]">
              {state.recentDiscoveries.slice(0, 6).map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-4 p-4">
                  <div>
                    <p className="text-sm font-medium text-[#F5F5F5]">{item.title}</p>
                    <p className="mt-0.5 text-xs text-[#A1A8B3]">{item.detail}</p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-[#A1A8B3] tabular-nums">
                    {item.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-semibold text-[#F5F5F5]">Key Decisions &amp; Consequences</h2>
            {state.decisionLogs.length === 0 ? (
              <div className="rounded-lg border border-white/10 bg-[#151922] p-6 text-sm text-[#A1A8B3]">
                No major branching decisions logged yet. Interview suspects and press contradictions
                carefully—every decision alters available clues and endings.
              </div>
            ) : (
              <div className="divide-y divide-white/10 rounded-lg border border-[#C9A45C]/30 bg-[#151922]">
                {state.decisionLogs.map((log) => (
                  <div key={log.key} className="p-4">
                    <p className="text-sm font-semibold text-[#C9A45C]">{log.title}</p>
                    <p className="mt-1 text-sm text-[#A1A8B3]">{log.outcome}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Quick Navigation */}
        <div className="space-y-6">
          <section className="rounded-lg border border-white/10 bg-[#151922] p-5">
            <h2 className="text-lg font-semibold text-[#F5F5F5]">Investigation Wing</h2>
            <div className="mt-4 divide-y divide-white/10">
              {LOCATIONS.map((loc) => {
                const unlocked = state.unlockedLocations.includes(loc.id);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => changeLocation(loc.id)}
                    className="flex w-full items-center justify-between py-3 text-left text-sm transition-colors hover:text-[#C9A45C]"
                  >
                    <span className={unlocked ? 'text-[#F5F5F5]' : 'text-[#A1A8B3]/55'}>
                      {loc.name}
                    </span>
                    <span className="font-mono text-xs text-[#A1A8B3]">
                      {unlocked ? 'Open' : 'Locked'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-lg border border-white/10 bg-[#151922] p-5">
            <h2 className="text-lg font-semibold text-[#F5F5F5]">Desk Shortcuts</h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigate('INVESTIGATION')}
                className="flex h-12 items-center gap-2 rounded-md border border-white/10 bg-[#1C2330] px-3 text-xs font-medium text-[#F5F5F5] hover:border-[#C9A45C]/45"
              >
                <FolderSearch className="h-4 w-4 text-[#C9A45C]" />
                Scenes
              </button>
              <button
                type="button"
                onClick={() => navigate('EVIDENCE')}
                className="flex h-12 items-center gap-2 rounded-md border border-white/10 bg-[#1C2330] px-3 text-xs font-medium text-[#F5F5F5] hover:border-[#C9A45C]/45"
              >
                <BookOpen className="h-4 w-4 text-[#C9A45C]" />
                Evidence
              </button>
              <button
                type="button"
                onClick={() => navigate('SUSPECTS')}
                className="flex h-12 items-center gap-2 rounded-md border border-white/10 bg-[#1C2330] px-3 text-xs font-medium text-[#F5F5F5] hover:border-[#C9A45C]/45"
              >
                <Users className="h-4 w-4 text-[#C9A45C]" />
                {SUSPECTS.length} Suspects
              </button>
              <button
                type="button"
                onClick={() => navigate('TIMELINE')}
                className="flex h-12 items-center gap-2 rounded-md border border-white/10 bg-[#1C2330] px-3 text-xs font-medium text-[#F5F5F5] hover:border-[#C9A45C]/45"
              >
                <Clock className="h-4 w-4 text-[#C9A45C]" />
                Timeline
              </button>
            </div>
            <button
              type="button"
              onClick={() => navigate('DEDUCTION')}
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#C9A45C]/50 bg-[#1C2330] text-sm font-medium text-[#C9A45C] transition-colors hover:bg-[#C9A45C] hover:text-[#0B0D12]"
            >
              <Scale className="h-4 w-4" />
              Make Final Accusation
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
