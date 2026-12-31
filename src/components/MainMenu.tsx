import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX, X } from 'lucide-react';
import { HERO_IMAGE } from '../lib/gameData';
import { useGame } from '../lib/GameContext';
import { SaveManager } from './SaveManager';

type MenuModal = 'load' | 'howto' | 'settings' | 'credits' | null;

export function MainMenu() {
  const { hasAutosave, settings, startNewGame, continueGame, updateSettings } = useGame();
  const [modal, setModal] = useState<MenuModal>(null);
  const [heroError, setHeroError] = useState(false);

  // Enter / Space starts or continues the game when no modal is open
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modal) {
        if (e.key === 'Escape') setModal(null);
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        if (hasAutosave) continueGame();
        else startNewGame();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [continueGame, hasAutosave, modal, startNewGame]);

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0B0D12] text-[#F5F5F5]">
      {/* Live-world atmospheric backdrop */}
      {!heroError ? (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={HERO_IMAGE}
            alt="Blackwood Estate at midnight in falling rain"
            referrerPolicy="no-referrer"
            onError={() => setHeroError(true)}
            className="animate-subtle-pan h-full w-full object-cover object-center opacity-85"
          />
          {/* Drifting fog layers */}
          <div className="animate-fog-a absolute inset-0 bg-[radial-gradient(ellipse_at_25%_75%,rgba(161,168,179,0.22),transparent_60%)]" />
          <div className="animate-fog-b absolute inset-0 bg-[radial-gradient(ellipse_at_75%_65%,rgba(201,164,92,0.14),transparent_55%)]" />
          {/* Measured contrast scrim over left half for crisp text readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D12]/95 via-[#0B0D12]/72 to-[#0B0D12]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-transparent to-[#0B0D12]/50" />
        </div>
      ) : (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0B0D12] via-[#151922] to-[#0B0D12]" />
      )}

      {/* Subtle film grain */}
      <div className="film-grain pointer-events-none absolute inset-0 opacity-30" />

      {/* Top minimal utility bar — audio toggle only */}
      <div className="relative z-10 flex items-center justify-between px-6 py-5 md:px-12">
        <span className="font-mono text-xs tracking-wide text-[#A1A8B3]">
          Blackwood Estate · Case File 01
        </span>
        <button
          type="button"
          onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
          aria-label={settings.soundEnabled ? 'Mute sound' : 'Enable sound'}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-white/10 bg-[#0B0D12]/60 px-3.5 text-xs text-[#A1A8B3] backdrop-blur-sm transition-colors hover:border-[#C9A45C]/45 hover:text-[#F5F5F5]"
        >
          {settings.soundEnabled ? <Volume2 className="h-4 w-4 text-[#C9A45C]" /> : <VolumeX className="h-4 w-4" />}
          <span>{settings.soundEnabled ? 'Sound On' : 'Muted'}</span>
        </button>
      </div>

      {/* Main Title Lockup over calm left negative space */}
      <div className="relative z-10 flex flex-1 items-center px-6 py-8 md:px-12 lg:px-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-xl"
        >
          {/* Bespoke inline SVG crest lockup */}
          <div className="mb-5 flex items-center gap-4">
            <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <circle cx="24" cy="24" r="21" stroke="#C9A45C" strokeWidth="1.2" strokeOpacity="0.65" />
              <circle cx="21" cy="21" r="9" stroke="#C9A45C" strokeWidth="1.8" />
              <line x1="27.5" y1="27.5" x2="35" y2="35" stroke="#C9A45C" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="21" cy="21" r="2.2" fill="#C9A45C" />
            </svg>
            <div className="h-px w-16 bg-gradient-to-r from-[#C9A45C]/70 to-transparent" />
          </div>

          <h1
            className="font-display font-semibold tracking-tight text-[#F5F5F5]"
            style={{ fontSize: 'clamp(2.75rem, 6vw, 4.75rem)', lineHeight: 1.03 }}
          >
            The Last Detective
          </h1>

          <p className="mt-4 max-w-md font-display text-xl italic text-[#C9A45C]/90">
            Every Clue Has a Secret.
          </p>

          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#A1A8B3]">
            Richard Blackwood lies dead inside his locked study. Question five suspects, uncover
            hidden passages, and remember: every choice rewrites what survives until dawn.
          </p>

          {/* Primary Actions */}
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            {hasAutosave ? (
              <>
                <button
                  type="button"
                  onClick={continueGame}
                  className="h-12 rounded-md bg-[#C9A45C] px-7 text-sm font-semibold text-[#0B0D12] transition-all hover:bg-[#DFBE7B] whitespace-nowrap shrink-0"
                >
                  Continue Game
                </button>
                <button
                  type="button"
                  onClick={startNewGame}
                  className="h-12 rounded-md border border-white/20 bg-[#0B0D12]/65 px-6 text-sm font-medium text-[#F5F5F5] backdrop-blur-sm transition-colors hover:border-[#C9A45C]/60 whitespace-nowrap shrink-0"
                >
                  New Game
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={startNewGame}
                className="h-12 rounded-md bg-[#C9A45C] px-8 text-sm font-semibold text-[#0B0D12] transition-all hover:bg-[#DFBE7B] whitespace-nowrap shrink-0"
              >
                New Game
              </button>
            )}
          </div>

          {/* Secondary Menu Links */}
          <nav
            aria-label="Main menu"
            className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-5 text-sm text-[#A1A8B3]"
          >
            <button
              type="button"
              onClick={() => setModal('load')}
              className="transition-colors hover:text-[#C9A45C] whitespace-nowrap shrink-0"
            >
              Load Game
            </button>
            <button
              type="button"
              onClick={() => setModal('howto')}
              className="transition-colors hover:text-[#C9A45C] whitespace-nowrap shrink-0"
            >
              How to Play
            </button>
            <button
              type="button"
              onClick={() => setModal('settings')}
              className="transition-colors hover:text-[#C9A45C] whitespace-nowrap shrink-0"
            >
              Settings
            </button>
            <button
              type="button"
              onClick={() => setModal('credits')}
              className="transition-colors hover:text-[#C9A45C] whitespace-nowrap shrink-0"
            >
              Credits
            </button>
          </nav>
        </motion.div>
      </div>

      {/* Single flat control-hint line */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4 text-xs text-[#A1A8B3]/75 md:px-12">
        <span>Click hotspots to inspect · Enter to start · Esc closes panels · Progress saves locally</span>
      </div>

      {/* Menu Modals */}
      <AnimatePresence>
        {modal && (
          <motion.div
            key="menu-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModal(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D12]/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-lg border border-[#C9A45C]/30 bg-[#151922] p-6 shadow-2xl md:p-8"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h2 className="text-2xl font-semibold text-[#F5F5F5]">
                  {modal === 'load' && 'Load Investigation'}
                  {modal === 'howto' && 'How to Play'}
                  {modal === 'settings' && 'Settings'}
                  {modal === 'credits' && 'Credits'}
                </h2>
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  aria-label="Close modal"
                  className="flex h-10 w-10 items-center justify-center rounded-md text-[#A1A8B3] hover:bg-white/5 hover:text-[#F5F5F5]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5">
                {modal === 'load' && <SaveManager compact onLoaded={() => setModal(null)} />}

                {modal === 'howto' && (
                  <div className="space-y-4 text-[15px] leading-relaxed text-[#A1A8B3]">
                    <p>
                      <strong className="text-[#F5F5F5]">1. Explore Seven Rooms:</strong> Start in
                      Richard Blackwood’s Study and inspect glowing markers to collect physical,
                      document, and digital clues. Locked rooms open through keys or suspect trust.
                    </p>
                    <p>
                      <strong className="text-[#F5F5F5]">2. Question Five Suspects:</strong> Your
                      choices affect trust and suspicion. Presenting discovered evidence catches
                      contradictions—while warning the wrong person can cause proof to vanish.
                    </p>
                    <p>
                      <strong className="text-[#F5F5F5]">3. Connect &amp; Record:</strong> Review
                      clues inside the Evidence Dossier, link related items, compare statements on
                      the Timeline, and record theories in your Notebook.
                    </p>
                    <p>
                      <strong className="text-[#F5F5F5]">4. Solve the Case:</strong> Open the Final
                      Deduction screen to accuse the murderer, motive, method, and timeline. Five
                      unique endings await—including a hidden conspiracy.
                    </p>
                  </div>
                )}

                {modal === 'settings' && (
                  <div className="space-y-5 text-sm">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-medium text-[#F5F5F5]">Sound &amp; Ambience</p>
                        <p className="text-xs text-[#A1A8B3]">Rain atmosphere and clue chimes</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                        className={`h-10 rounded-md border px-4 text-xs font-semibold transition-colors ${
                          settings.soundEnabled
                            ? 'border-[#C9A45C] bg-[#C9A45C] text-[#0B0D12]'
                            : 'border-white/20 bg-[#1C2330] text-[#A1A8B3]'
                        }`}
                      >
                        {settings.soundEnabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>

                    <div>
                      <div className="mb-1.5 flex justify-between text-xs text-[#A1A8B3]">
                        <span>Ambience Volume</span>
                        <span className="tabular-nums">{Math.round(settings.ambienceVolume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={settings.ambienceVolume}
                        onChange={(e) => updateSettings({ ambienceVolume: Number(e.target.value) })}
                        className="w-full accent-[#C9A45C]"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex justify-between text-xs text-[#A1A8B3]">
                        <span>Effects Volume</span>
                        <span className="tabular-nums">{Math.round(settings.sfxVolume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={settings.sfxVolume}
                        onChange={(e) => updateSettings({ sfxVolume: Number(e.target.value) })}
                        className="w-full accent-[#C9A45C]"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                      <div>
                        <p className="font-medium text-[#F5F5F5]">Hotspot Labels</p>
                        <p className="text-xs text-[#A1A8B3]">Display object names over scenes</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSettings({ showHotspotLabels: !settings.showHotspotLabels })}
                        className={`h-10 rounded-md border px-4 text-xs font-semibold transition-colors ${
                          settings.showHotspotLabels
                            ? 'border-[#C9A45C] bg-[#C9A45C] text-[#0B0D12]'
                            : 'border-white/20 bg-[#1C2330] text-[#A1A8B3]'
                        }`}
                      >
                        {settings.showHotspotLabels ? 'Shown' : 'Hidden'}
                      </button>
                    </div>
                  </div>
                )}

                {modal === 'credits' && (
                  <div className="space-y-4 text-[15px] leading-relaxed text-[#A1A8B3]">
                    <p className="text-[#F5F5F5] font-display text-lg">The Last Detective</p>
                    <p>
                      An interactive neo-noir murder mystery set at Blackwood Estate. Designed around
                      branching decisions, persistent local saves, contradiction discovery, and five
                      distinct case endings.
                    </p>
                    <p className="border-t border-white/10 pt-4 text-xs">
                      Audio synthesized in real time using the Web Audio API. Typography set in
                      Playfair Display, Plus Jakarta Sans, and IBM Plex Mono.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
