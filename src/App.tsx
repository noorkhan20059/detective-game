/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CrimeScene } from './components/CrimeScene';
import { DetectiveDashboard } from './components/DetectiveDashboard';
import { DetectiveNotebook } from './components/DetectiveNotebook';
import { EndingScreen } from './components/EndingScreen';
import { EvidenceCollection } from './components/EvidenceCollection';
import { EvidenceModal } from './components/EvidenceModal';
import { FinalDeduction } from './components/FinalDeduction';
import { GameSidebar } from './components/GameSidebar';
import { InvestigationTimeline } from './components/InvestigationTimeline';
import { MainMenu } from './components/MainMenu';
import { SettingsView } from './components/SettingsView';
import { SuspectInterview } from './components/SuspectInterview';
import { ToastStack } from './components/ToastStack';
import { GameProvider, useGame } from './lib/GameContext';

function GameShell() {
  const { state, settings, activeEvidenceModalId, setActiveEvidenceModalId, returnToTitle, navigate } =
    useGame();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeEvidenceModalId) {
        setActiveEvidenceModalId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEvidenceModalId, setActiveEvidenceModalId]);

  if (state.currentScreen === 'TITLE') {
    return (
      <MotionConfig reducedMotion={settings.reducedMotion ? 'always' : 'user'}>
        <MainMenu />
        <ToastStack />
      </MotionConfig>
    );
  }

  if (state.currentScreen === 'ENDING') {
    return (
      <MotionConfig reducedMotion={settings.reducedMotion ? 'always' : 'user'}>
        <EndingScreen />
        <ToastStack />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion={settings.reducedMotion ? 'always' : 'user'}>
      <div className="flex min-h-screen w-full bg-[#0B0D12] text-[#F5F5F5]">
        <GameSidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Compact mobile header (strictly minimal for 15% sticky budget) */}
          <header className="flex h-12 items-center justify-between border-b border-white/10 bg-[#0F1219] px-4 lg:hidden">
            <button
              type="button"
              onClick={returnToTitle}
              className="font-display text-base font-semibold text-[#F5F5F5] whitespace-nowrap"
            >
              The Last Detective
            </button>
            <div className="flex items-center gap-3 text-xs text-[#A1A8B3]">
              <button
                type="button"
                onClick={() => navigate('NOTEBOOK')}
                className={state.currentScreen === 'NOTEBOOK' ? 'text-[#C9A45C]' : 'hover:text-[#F5F5F5]'}
              >
                Notes
              </button>
              <button
                type="button"
                onClick={() => navigate('TIMELINE')}
                className={state.currentScreen === 'TIMELINE' ? 'text-[#C9A45C]' : 'hover:text-[#F5F5F5]'}
              >
                Timeline
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 md:px-8 md:py-10 lg:pb-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={state.currentScreen}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                {state.currentScreen === 'DASHBOARD' && <DetectiveDashboard />}
                {state.currentScreen === 'INVESTIGATION' && <CrimeScene />}
                {state.currentScreen === 'EVIDENCE' && <EvidenceCollection />}
                {state.currentScreen === 'SUSPECTS' && <SuspectInterview />}
                {state.currentScreen === 'NOTEBOOK' && <DetectiveNotebook />}
                {state.currentScreen === 'TIMELINE' && <InvestigationTimeline />}
                {state.currentScreen === 'DEDUCTION' && <FinalDeduction />}
                {state.currentScreen === 'SETTINGS' && <SettingsView />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        <EvidenceModal />
        <ToastStack />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <GameProvider>
      <GameShell />
    </GameProvider>
  );
}
