import { useGame } from '../lib/GameContext';
import { SaveManager } from './SaveManager';

export function SettingsView() {
  const { settings, updateSettings, startNewGame } = useGame();

  return (
    <div className="space-y-8">
      <div className="border-b border-white/10 pb-5">
        <p className="font-mono text-xs text-[#C9A45C]">Preferences &amp; Persistence</p>
        <h1 className="mt-1 text-3xl font-semibold text-[#F5F5F5]">Settings &amp; Save Files</h1>
        <p className="mt-1.5 text-sm text-[#A1A8B3]">
          All progress is stored locally in your browser. Manage slots, audio, and accessibility
          below.
        </p>
      </div>

      <section className="space-y-5 rounded-lg border border-white/10 bg-[#151922] p-6">
        <h2 className="text-xl font-semibold text-[#F5F5F5]">Audio &amp; Interface</h2>

        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-sm font-medium text-[#F5F5F5]">Sound Effects &amp; Ambience</p>
            <p className="text-xs text-[#A1A8B3]">Enable procedural rain ambience and clue chimes</p>
          </div>
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`h-10 rounded-md border px-4 text-xs font-semibold ${
              settings.soundEnabled
                ? 'border-[#C9A45C] bg-[#C9A45C] text-[#0B0D12]'
                : 'border-white/15 bg-[#1C2330] text-[#A1A8B3]'
            }`}
          >
            {settings.soundEnabled ? 'Enabled' : 'Muted'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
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
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 md:grid-cols-3">
          <div className="flex items-center justify-between gap-2 md:flex-col md:items-start">
            <span className="text-sm text-[#F5F5F5]">Dialogue Speed</span>
            <select
              value={settings.typewriterSpeed}
              onChange={(e) =>
                updateSettings({
                  typewriterSpeed: e.target.value as typeof settings.typewriterSpeed,
                })
              }
              aria-label="Dialogue typewriter speed"
              className="h-10 w-full rounded-md border border-white/15 bg-[#0B0D12] px-3 text-sm text-[#F5F5F5]"
            >
              <option value="instant">Instant</option>
              <option value="fast">Fast</option>
              <option value="cinematic">Cinematic</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 md:flex-col md:items-start">
            <span className="text-sm text-[#F5F5F5]">Crime Scene Labels</span>
            <button
              type="button"
              onClick={() => updateSettings({ showHotspotLabels: !settings.showHotspotLabels })}
              className={`h-10 w-full rounded-md border text-xs font-semibold ${
                settings.showHotspotLabels
                  ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#C9A45C]'
                  : 'border-white/15 bg-[#1C2330] text-[#A1A8B3]'
              }`}
            >
              {settings.showHotspotLabels ? 'Shown' : 'Hidden'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 md:flex-col md:items-start">
            <span className="text-sm text-[#F5F5F5]">Reduced Motion</span>
            <button
              type="button"
              onClick={() => updateSettings({ reducedMotion: !settings.reducedMotion })}
              className={`h-10 w-full rounded-md border text-xs font-semibold ${
                settings.reducedMotion
                  ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#C9A45C]'
                  : 'border-white/15 bg-[#1C2330] text-[#A1A8B3]'
              }`}
            >
              {settings.reducedMotion ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[#F5F5F5]">Saved Investigations</h2>
        <SaveManager />
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#C94C4C]/35 bg-[#151922] p-5">
        <div>
          <p className="text-sm font-semibold text-[#E37A7A]">Restart Investigation</p>
          <p className="text-xs text-[#A1A8B3]">
            Resets the current autosave and opens a fresh case at Blackwood Estate.
          </p>
        </div>
        <button
          type="button"
          onClick={startNewGame}
          className="h-10 rounded-md border border-[#C94C4C]/55 bg-[#C94C4C]/15 px-5 text-xs font-semibold text-[#E37A7A] transition-colors hover:bg-[#C94C4C] hover:text-[#F5F5F5]"
        >
          Start Fresh Case
        </button>
      </section>
    </div>
  );
}
