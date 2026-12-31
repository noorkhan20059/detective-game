import type { GameSettings, GameState, SaveSlotMeta } from './types';

export const SAVE_SCHEMA_VERSION = 1;
const AUTOSAVE_KEY = 'last_detective_autosave_v1';
const SLOTS_KEY = 'last_detective_slots_v1';
const SETTINGS_KEY = 'last_detective_settings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  ambienceVolume: 0.4,
  sfxVolume: 0.65,
  reducedMotion: false,
  typewriterSpeed: 'fast',
  showHotspotLabels: true,
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateGameState(candidate: unknown): candidate is GameState {
  if (!isObject(candidate)) return false;
  return (
    typeof candidate.schemaVersion === 'number' &&
    typeof candidate.currentChapter === 'number' &&
    typeof candidate.currentLocation === 'string' &&
    Array.isArray(candidate.discoveredEvidence) &&
    Array.isArray(candidate.interviewedSuspects) &&
    Array.isArray(candidate.unlockedLocations) &&
    isObject(candidate.suspectTrust) &&
    isObject(candidate.suspicionScores) &&
    isObject(candidate.decisions) &&
    isObject(candidate.flags)
  );
}

export function saveGame(state: GameState, slotId = 'autosave', label = 'Autosave', locationName = 'Blackwood Estate'): boolean {
  try {
    const stamped: GameState = {
      ...state,
      schemaVersion: SAVE_SCHEMA_VERSION,
      lastSavedAt: new Date().toISOString(),
    };

    if (slotId === 'autosave') {
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(stamped));
      return true;
    }

    const slots = loadSaveSlots();
    const entry: SaveSlotMeta = {
      slotId,
      label,
      savedAt: stamped.lastSavedAt,
      chapter: stamped.currentChapter,
      locationName,
      evidenceCount: stamped.discoveredEvidence.length,
      ending: stamped.currentEnding,
      state: stamped,
    };

    const existingIdx = slots.findIndex((s) => s.slotId === slotId);
    if (existingIdx >= 0) {
      slots[existingIdx] = entry;
    } else {
      slots.unshift(entry);
    }

    localStorage.setItem(SLOTS_KEY, JSON.stringify(slots.slice(0, 6)));
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(stamped));
    return true;
  } catch {
    return false;
  }
}

export function loadGame(slotId = 'autosave'): GameState | null {
  try {
    if (slotId === 'autosave') {
      const raw = localStorage.getItem(AUTOSAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return validateGameState(parsed) ? parsed : null;
    }

    const slots = loadSaveSlots();
    const found = slots.find((s) => s.slotId === slotId);
    if (!found || !validateGameState(found.state)) return null;
    return found.state;
  } catch {
    return null;
  }
}

export function loadSaveSlots(): SaveSlotMeta[] {
  try {
    const raw = localStorage.getItem(SLOTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (slot): slot is SaveSlotMeta =>
        isObject(slot) &&
        typeof slot.slotId === 'string' &&
        typeof slot.label === 'string' &&
        typeof slot.savedAt === 'string' &&
        validateGameState(slot.state)
    );
  } catch {
    return [];
  }
}

export function deleteSave(slotId: string): boolean {
  try {
    if (slotId === 'autosave') {
      localStorage.removeItem(AUTOSAVE_KEY);
      return true;
    }
    const filtered = loadSaveSlots().filter((s) => s.slotId !== slotId);
    localStorage.setItem(SLOTS_KEY, JSON.stringify(filtered));
    return true;
  } catch {
    return false;
  }
}

export function resetGame(): void {
  try {
    localStorage.removeItem(AUTOSAVE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function exportSave(state: GameState): string {
  const payload = {
    app: 'The Last Detective',
    exportedAt: new Date().toISOString(),
    schemaVersion: SAVE_SCHEMA_VERSION,
    state,
  };
  return JSON.stringify(payload, null, 2);
}

export function importSave(jsonText: string): { ok: true; state: GameState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonText);
    const candidate = isObject(parsed) && 'state' in parsed ? parsed.state : parsed;
    if (!validateGameState(candidate)) {
      return { ok: false, error: 'The file does not match a valid detective case save format.' };
    }
    saveGame(candidate, 'autosave', 'Imported Save');
    return { ok: true, state: candidate };
  } catch {
    return { ok: false, error: 'Could not read save file. Please ensure it is valid JSON.' };
  }
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    if (!isObject(parsed)) return DEFAULT_SETTINGS;
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
      ambienceVolume: typeof parsed.ambienceVolume === 'number' ? Math.max(0, Math.min(1, parsed.ambienceVolume)) : DEFAULT_SETTINGS.ambienceVolume,
      sfxVolume: typeof parsed.sfxVolume === 'number' ? Math.max(0, Math.min(1, parsed.sfxVolume)) : DEFAULT_SETTINGS.sfxVolume,
      reducedMotion: typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : DEFAULT_SETTINGS.reducedMotion,
      typewriterSpeed:
        parsed.typewriterSpeed === 'instant' || parsed.typewriterSpeed === 'fast' || parsed.typewriterSpeed === 'cinematic'
          ? parsed.typewriterSpeed
          : DEFAULT_SETTINGS.typewriterSpeed,
      showHotspotLabels: typeof parsed.showHotspotLabels === 'boolean' ? parsed.showHotspotLabels : DEFAULT_SETTINGS.showHotspotLabels,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}
