import {
  BookOpen,
  Clock,
  Fingerprint,
  FolderSearch,
  Home,
  LayoutDashboard,
  Scale,
  Settings,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGame } from '../lib/GameContext';
import { calculateProgress } from '../lib/gameEngine';
import type { ScreenView } from '../lib/types';

interface NavItem {
  id: ScreenView;
  label: string;
  mobileLabel: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'DASHBOARD', label: 'Dashboard', mobileLabel: 'Desk', icon: LayoutDashboard },
  { id: 'INVESTIGATION', label: 'Crime Scene', mobileLabel: 'Rooms', icon: FolderSearch },
  { id: 'EVIDENCE', label: 'Evidence', mobileLabel: 'Clues', icon: Fingerprint },
  { id: 'SUSPECTS', label: 'Suspects', mobileLabel: 'People', icon: Users },
  { id: 'NOTEBOOK', label: 'Notebook', mobileLabel: 'Notes', icon: BookOpen },
  { id: 'TIMELINE', label: 'Timeline', mobileLabel: 'Time', icon: Clock },
  { id: 'DEDUCTION', label: 'Final Accusation', mobileLabel: 'Accuse', icon: Scale },
  { id: 'SETTINGS', label: 'Settings', mobileLabel: 'Saves', icon: Settings },
];

export function GameSidebar() {
  const { state, settings, saveIndicator, navigate, updateSettings, returnToTitle } = useGame();
  const progress = calculateProgress(state);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-white/10 bg-[#0F1219] p-5 lg:flex lg:sticky lg:top-0">
        <div>
          <button
            type="button"
            onClick={returnToTitle}
            className="flex w-full items-center gap-3 pb-6 text-left transition-opacity hover:opacity-85"
          >
            <svg width="28" height="28" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <circle cx="24" cy="24" r="21" stroke="#C9A45C" strokeWidth="1.5" strokeOpacity="0.65" />
              <circle cx="21" cy="21" r="8.5" stroke="#C9A45C" strokeWidth="2" />
              <line x1="27" y1="27" x2="34" y2="34" stroke="#C9A45C" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <span className="font-display text-lg font-semibold tracking-tight text-[#F5F5F5] whitespace-nowrap shrink-0">
              The Last Detective
            </span>
          </button>

          <div className="mb-5 border-y border-white/10 py-3">
            <p className="font-mono text-xs text-[#A1A8B3] tabular-nums">
              Chapter {state.currentChapter} · {progress.percent}% solved
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-[#C9A45C] transition-all duration-300"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          </div>

          <nav aria-label="Investigation sections" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = state.currentScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`flex h-11 w-full items-center justify-between rounded-md px-3 text-sm transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1C2330] font-semibold text-[#C9A45C]'
                      : 'text-[#A1A8B3] hover:bg-white/5 hover:text-[#F5F5F5]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'EVIDENCE' && (
                    <span className="font-mono text-xs tabular-nums text-[#A1A8B3]">
                      {progress.evidenceFound}/{progress.totalEvidence}
                    </span>
                  )}
                  {item.id === 'SUSPECTS' && (
                    <span className="font-mono text-xs tabular-nums text-[#A1A8B3]">
                      {progress.interviewsDone}/{progress.totalSuspects}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/10 pt-4">
          {saveIndicator && (
            <p className="px-1 font-mono text-xs text-[#4CAF83]">{saveIndicator}</p>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              aria-label={settings.soundEnabled ? 'Mute sound' : 'Unmute sound'}
              className="flex h-10 flex-1 items-center justify-center gap-2 rounded-md border border-white/10 bg-[#151922] text-xs text-[#A1A8B3] transition-colors hover:border-[#C9A45C]/40 hover:text-[#F5F5F5]"
            >
              {settings.soundEnabled ? <Volume2 className="h-4 w-4 text-[#C9A45C]" /> : <VolumeX className="h-4 w-4" />}
              <span>{settings.soundEnabled ? 'Audio' : 'Muted'}</span>
            </button>
            <button
              type="button"
              onClick={returnToTitle}
              aria-label="Return to main menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/10 bg-[#151922] text-[#A1A8B3] transition-colors hover:border-[#C9A45C]/40 hover:text-[#F5F5F5]"
            >
              <Home className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Bottom Navigation (<= 64px height, respects 15% cap) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center justify-around border-t border-white/10 bg-[#0F1219]/95 px-1 backdrop-blur-md lg:hidden"
      >
        {[NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[2], NAV_ITEMS[3], NAV_ITEMS[6], NAV_ITEMS[7]].map(
          (item) => {
            const Icon = item.icon;
            const active = state.currentScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`flex h-12 min-w-[48px] flex-col items-center justify-center gap-0.5 rounded-md px-1.5 text-[11px] transition-colors ${
                  active ? 'text-[#C9A45C]' : 'text-[#A1A8B3]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="whitespace-nowrap">{item.mobileLabel}</span>
              </button>
            );
          }
        )}
      </nav>
    </>
  );
}
