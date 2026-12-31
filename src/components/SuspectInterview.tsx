import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { useGame } from '../lib/GameContext';
import { SUSPECTS, getSuspectById } from '../lib/gameData';
import { getAvailableDialogueChoices } from '../lib/gameEngine';
import type { SuspectId } from '../lib/types';
import { SuspectPortrait } from './SuspectPortrait';

function TypewriterText({ text, speed }: { text: string; speed: 'instant' | 'fast' | 'cinematic' }) {
  const [displayed, setDisplayed] = useState(speed === 'instant' ? text : '');

  useEffect(() => {
    if (speed === 'instant') {
      setDisplayed(text);
      return;
    }
    setDisplayed('');
    const step = speed === 'fast' ? 3 : 1;
    let index = 0;
    const interval = window.setInterval(() => {
      index += step;
      if (index >= text.length) {
        setDisplayed(text);
        window.clearInterval(interval);
      } else {
        setDisplayed(text.slice(0, index));
      }
    }, 18);
    return () => window.clearInterval(interval);
  }, [speed, text]);

  return <span>{displayed}</span>;
}

export function SuspectInterview() {
  const { state, settings, chooseDialogue } = useGame();
  const [selectedId, setSelectedId] = useState<SuspectId>('eleanor');

  const suspect = getSuspectById(selectedId) ?? SUSPECTS[0];
  const trust = state.suspectTrust[suspect.id] ?? suspect.initialTrust;
  const suspicion = state.suspicionScores[suspect.id] ?? suspect.initialSuspicion;
  const currentNodeId = state.suspectNodeIds[suspect.id] ?? suspect.entryNodeId;
  const activeNode = suspect.nodes[currentNodeId] ?? suspect.nodes[suspect.entryNodeId];

  const choices = useMemo(
    () => getAvailableDialogueChoices(state, activeNode.choices),
    [activeNode.choices, state]
  );

  const history = useMemo(
    () => state.dialogueHistory.filter((entry) => entry.suspectId === suspect.id),
    [state.dialogueHistory, suspect.id]
  );

  const latestResponse = history.length > 0 ? history[history.length - 1] : null;

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-5">
        <p className="font-mono text-xs text-[#C9A45C]">Interrogation &amp; Interviews</p>
        <h1 className="mt-1 text-3xl font-semibold text-[#F5F5F5]">Suspects of Blackwood</h1>
        <p className="mt-1.5 text-sm text-[#A1A8B3]">
          Question each figure, present evidence to catch contradictions, and weigh how pressure
          changes trust.
        </p>
      </div>

      {/* Suspect Selector Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {SUSPECTS.map((person) => {
          const active = person.id === selectedId;
          const interviewed = state.interviewedSuspects.includes(person.id);
          return (
            <button
              key={person.id}
              type="button"
              onClick={() => setSelectedId(person.id)}
              className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-colors ${
                active
                  ? 'border-[#C9A45C] bg-[#1C2330]'
                  : 'border-white/10 bg-[#151922] hover:border-[#C9A45C]/45'
              }`}
            >
              <SuspectPortrait suspect={person} className="aspect-[3/4] w-full" />
              <div className="p-3">
                <p className="truncate text-sm font-semibold text-[#F5F5F5]">{person.name}</p>
                <p className="mt-0.5 truncate text-xs text-[#A1A8B3]">
                  {person.role} · {interviewed ? 'Spoken' : 'New'}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Suspect Workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Profile Column */}
        <div className="space-y-5 rounded-lg border border-white/10 bg-[#151922] p-5">
          <SuspectPortrait suspect={suspect} className="aspect-[4/5] w-full rounded-md" />
          <div>
            <p className="font-mono text-xs text-[#C9A45C]">{suspect.role} · Age {suspect.age}</p>
            <h2 className="mt-1 text-2xl font-semibold text-[#F5F5F5]">{suspect.name}</h2>
          </div>

          <div className="space-y-3 border-y border-white/10 py-4 text-xs">
            <div>
              <div className="mb-1 flex justify-between text-[#A1A8B3]">
                <span>Trust Level</span>
                <span className="font-mono text-[#4CAF83] tabular-nums">{trust}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-[#4CAF83] transition-all duration-300"
                  style={{ width: `${trust}%` }}
                />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-[#A1A8B3]">
                <span>Suspicion Level</span>
                <span className="font-mono text-[#C94C4C] tabular-nums">{suspicion}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-[#C94C4C] transition-all duration-300"
                  style={{ width: `${suspicion}%` }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <span className="block text-xs text-[#A1A8B3]">Known Motive</span>
              <p className="mt-0.5 text-[#F5F5F5]">{suspect.knownMotive}</p>
            </div>
            <div>
              <span className="block text-xs text-[#A1A8B3]">Stated Alibi</span>
              <p className="mt-0.5 text-[#A1A8B3]">{suspect.alibi}</p>
            </div>
            <div>
              <span className="block text-xs text-[#A1A8B3]">Temperament</span>
              <p className="mt-0.5 text-[#A1A8B3]">{suspect.personality}</p>
            </div>
          </div>
        </div>

        {/* Dialogue Stage */}
        <div className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#151922] p-6 xl:col-span-2">
          <div className="space-y-6">
            <div>
              <p className="font-mono text-xs text-[#C9A45C]">
                {latestResponse ? latestResponse.speaker : activeNode.speaker}
              </p>
              <motion.blockquote
                key={latestResponse?.id ?? activeNode.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-2 font-display text-xl leading-relaxed text-[#F5F5F5] md:text-2xl"
              >
                “
                <TypewriterText
                  text={latestResponse ? latestResponse.text : activeNode.text}
                  speed={settings.reducedMotion ? 'instant' : settings.typewriterSpeed}
                />
                ”
              </motion.blockquote>
            </div>

            {/* Dialogue Choices */}
            <div className="space-y-2.5 border-t border-white/10 pt-5">
              <p className="text-xs font-medium text-[#A1A8B3]">Choose your next response</p>
              {choices.map((choice) => {
                const toneColor =
                  choice.tone === 'Evidence'
                    ? 'text-[#C9A45C]'
                    : choice.tone === 'Decision'
                      ? 'text-[#E37A7A]'
                      : choice.tone === 'Empathy'
                        ? 'text-[#4CAF83]'
                        : 'text-[#A1A8B3]';
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={!choice.available}
                    onClick={() => chooseDialogue(suspect.id, choice)}
                    className={`flex min-h-[48px] w-full items-center justify-between gap-4 rounded-md border px-4 py-3 text-left text-sm transition-colors ${
                      choice.available
                        ? 'border-white/15 bg-[#1C2330] text-[#F5F5F5] hover:border-[#C9A45C] hover:bg-[#232C3D]'
                        : 'cursor-not-allowed border-white/5 bg-[#0F1219] text-[#A1A8B3]/45'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {!choice.available && <Lock className="h-3.5 w-3.5 shrink-0" />}
                      <span>{choice.label}</span>
                    </span>
                    <span className={`shrink-0 font-mono text-[11px] ${choice.available ? toneColor : 'text-[#A1A8B3]/45'}`}>
                      {choice.available ? choice.tone : choice.lockedReason}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interview Transcript */}
          {history.length > 0 && (
            <div className="mt-8 border-t border-white/10 pt-5">
              <h3 className="font-sans text-xs font-semibold tracking-wide text-[#A1A8B3]">
                Interview Transcript
              </h3>
              <div className="mt-3 max-h-56 space-y-3 overflow-y-auto pr-2">
                {history.slice(-8).map((line) => (
                  <div key={line.id} className="text-sm">
                    <span
                      className={`font-mono text-xs ${
                        line.speaker === 'You' ? 'text-[#C9A45C]' : 'text-[#A1A8B3]'
                      }`}
                    >
                      {line.speaker} · {line.timestamp}
                    </span>
                    <p className="mt-0.5 text-[#F5F5F5]/85">{line.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
