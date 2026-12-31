import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio';
import { getLocationById } from './gameData';
import {
  applyDialogueChoiceInState,
  collectEvidenceInState,
  createInitialGameState,
  evaluateDeduction,
} from './gameEngine';
import {
  deleteSave,
  loadGame,
  loadSaveSlots,
  loadSettings,
  resetGame,
  saveGame,
  saveSettings,
} from './storage';
import type {
  DeductionSubmission,
  DialogueChoice,
  GameSettings,
  GameState,
  LocationId,
  NotebookEntry,
  SaveSlotMeta,
  ScreenView,
  SuspectId,
} from './types';

export interface ToastNotice {
  id: string;
  title: string;
  detail?: string;
  tone: 'gold' | 'success' | 'danger' | 'neutral';
}

interface GameContextValue {
  state: GameState;
  settings: GameSettings;
  hasAutosave: boolean;
  saveSlots: SaveSlotMeta[];
  toasts: ToastNotice[];
  saveIndicator: string | null;
  activeEvidenceModalId: string | null;
  setActiveEvidenceModalId: (id: string | null) => void;
  navigate: (screen: ScreenView) => void;
  startNewGame: () => void;
  continueGame: () => void;
  loadFromSlot: (slotId: string) => void;
  saveToSlot: (label: string, slotId?: string) => void;
  removeSaveSlot: (slotId: string) => void;
  importStateDirectly: (imported: GameState) => void;
  dismissIntro: () => void;
  changeLocation: (locationId: LocationId) => void;
  collectEvidence: (
    evidenceId: string,
    extra?: { unlocksLocation?: LocationId; setsFlag?: string }
  ) => void;
  toggleReviewedEvidence: (evidenceId: string) => void;
  connectEvidence: (fromId: string, toId: string) => void;
  removeEvidenceConnection: (fromId: string, toId: string) => void;
  chooseDialogue: (suspectId: SuspectId, choice: DialogueChoice) => void;
  addNotebookEntry: (entry: Omit<NotebookEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNotebookEntry: (id: string, patch: Partial<Pick<NotebookEntry, 'title' | 'content' | 'category'>>) => void;
  deleteNotebookEntry: (id: string) => void;
  submitDeduction: (submission: DeductionSubmission) => void;
  updateSettings: (patch: Partial<GameSettings>) => void;
  pushToast: (title: string, detail?: string, tone?: ToastNotice['tone']) => void;
  dismissToast: (id: string) => void;
  refreshSlots: () => void;
  returnToTitle: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [state, setState] = useState<GameState>(() => {
    const existing = loadGame('autosave');
    if (existing) {
      return { ...existing, currentScreen: 'TITLE' };
    }
    return createInitialGameState();
  });
  const [hasAutosave, setHasAutosave] = useState<boolean>(() => Boolean(loadGame('autosave')));
  const [saveSlots, setSaveSlots] = useState<SaveSlotMeta[]>(() => loadSaveSlots());
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [saveIndicator, setSaveIndicator] = useState<string | null>(null);
  const [activeEvidenceModalId, setActiveEvidenceModalId] = useState<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    soundEngine.configure(settings.soundEnabled, settings.ambienceVolume, settings.sfxVolume);
  }, [settings]);

  // Elapsed case timer while actively investigating
  useEffect(() => {
    if (state.currentScreen === 'TITLE' || state.currentScreen === 'ENDING') return;
    const timer = window.setInterval(() => {
      setState((prev) => ({ ...prev, elapsedSeconds: prev.elapsedSeconds + 1 }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.currentScreen]);

  const flashSave = useCallback((label = 'Progress saved') => {
    setSaveIndicator(label);
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => setSaveIndicator(null), 2200);
  }, []);

  const persistState = useCallback(
    (next: GameState) => {
      if (!next.caseStarted) return;
      const locName = getLocationById(next.currentLocation)?.name ?? 'Blackwood Estate';
      const ok = saveGame(next, 'autosave', 'Autosave', locName);
      if (ok) {
        setHasAutosave(true);
        flashSave('Autosaved');
      }
    },
    [flashSave]
  );

  const pushToast = useCallback(
    (title: string, detail?: string, tone: ToastNotice['tone'] = 'gold') => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshSlots = useCallback(() => {
    setSaveSlots(loadSaveSlots());
    setHasAutosave(Boolean(loadGame('autosave')));
  }, []);

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const navigate = useCallback((screen: ScreenView) => {
    soundEngine.playClick();
    setState((prev) => {
      const next = { ...prev, currentScreen: screen };
      if (next.caseStarted && screen !== 'TITLE') {
        saveGame(next, 'autosave', 'Autosave', getLocationById(next.currentLocation)?.name ?? 'Blackwood Estate');
      }
      return next;
    });
  }, []);

  const startNewGame = useCallback(() => {
    soundEngine.startAmbience();
    soundEngine.playDoorUnlock();
    resetGame();
    const fresh: GameState = {
      ...createInitialGameState(),
      caseStarted: true,
      introDismissed: false,
      currentScreen: 'DASHBOARD',
    };
    setState(fresh);
    persistState(fresh);
    pushToast('New Investigation Opened', 'The Blackwood Murder begins.', 'gold');
  }, [persistState, pushToast]);

  const continueGame = useCallback(() => {
    soundEngine.startAmbience();
    soundEngine.playClick();
    const loaded = loadGame('autosave');
    if (loaded) {
      const next: GameState = {
        ...loaded,
        caseStarted: true,
        currentScreen: loaded.currentEnding ? 'ENDING' : 'DASHBOARD',
      };
      setState(next);
      pushToast('Case Restored', `Resumed Chapter ${next.currentChapter}.`, 'neutral');
    } else {
      startNewGame();
    }
  }, [pushToast, startNewGame]);

  const loadFromSlot = useCallback(
    (slotId: string) => {
      soundEngine.startAmbience();
      soundEngine.playClick();
      const loaded = loadGame(slotId);
      if (loaded) {
        const next: GameState = {
          ...loaded,
          caseStarted: true,
          currentScreen: loaded.currentEnding ? 'ENDING' : 'DASHBOARD',
        };
        setState(next);
        persistState(next);
        pushToast('Save Loaded', `Chapter ${next.currentChapter} restored.`, 'success');
      } else {
        pushToast('Could Not Load Save', 'This save file appears corrupted or missing.', 'danger');
      }
    },
    [persistState, pushToast]
  );

  const saveToSlot = useCallback(
    (label: string, slotId?: string) => {
      soundEngine.playClick();
      const id = slotId ?? `slot_${Date.now()}`;
      const locName = getLocationById(state.currentLocation)?.name ?? 'Blackwood Estate';
      const ok = saveGame(state, id, label.trim() || 'Manual Save', locName);
      if (ok) {
        setSaveSlots(loadSaveSlots());
        setHasAutosave(true);
        flashSave('Saved to slot');
        pushToast('Case Saved', label.trim() || 'Manual Save', 'success');
      } else {
        pushToast('Save Failed', 'Local storage quota may be full.', 'danger');
      }
    },
    [flashSave, pushToast, state]
  );

  const removeSaveSlot = useCallback(
    (slotId: string) => {
      soundEngine.playClick();
      deleteSave(slotId);
      refreshSlots();
      pushToast('Save Deleted', undefined, 'neutral');
    },
    [pushToast, refreshSlots]
  );

  const importStateDirectly = useCallback(
    (imported: GameState) => {
      soundEngine.playDoorUnlock();
      const next: GameState = {
        ...imported,
        caseStarted: true,
        currentScreen: imported.currentEnding ? 'ENDING' : 'DASHBOARD',
      };
      setState(next);
      persistState(next);
      refreshSlots();
      pushToast('Save Imported', `Loaded Chapter ${next.currentChapter}.`, 'success');
    },
    [persistState, pushToast, refreshSlots]
  );

  const dismissIntro = useCallback(() => {
    soundEngine.playClick();
    setState((prev) => {
      const next = { ...prev, introDismissed: true };
      persistState(next);
      return next;
    });
  }, [persistState]);

  const changeLocation = useCallback(
    (locationId: LocationId) => {
      setState((prev) => {
        if (!prev.unlockedLocations.includes(locationId)) {
          soundEngine.playClick();
          pushToast('Room Locked', getLocationById(locationId)?.unlockHint, 'neutral');
          return prev;
        }
        soundEngine.playFootstep();
        const next: GameState = {
          ...prev,
          currentLocation: locationId,
          currentScreen: 'INVESTIGATION',
        };
        persistState(next);
        return next;
      });
    },
    [persistState, pushToast]
  );

  const collectEvidence = useCallback(
    (evidenceId: string, extra?: { unlocksLocation?: LocationId; setsFlag?: string }) => {
      setState((prev) => {
        if (prev.discoveredEvidence.includes(evidenceId)) {
          setActiveEvidenceModalId(evidenceId);
          return prev;
        }
        const next = collectEvidenceInState(prev, evidenceId, extra);
        soundEngine.playEvidenceFound();
        const added = next.recentDiscoveries[0];
        if (added) {
          pushToast(added.title, added.detail, 'gold');
        }
        if (extra?.unlocksLocation && !prev.unlockedLocations.includes(extra.unlocksLocation)) {
          soundEngine.playDoorUnlock();
        }
        persistState(next);
        setActiveEvidenceModalId(evidenceId);
        return next;
      });
    },
    [persistState, pushToast]
  );

  const toggleReviewedEvidence = useCallback(
    (evidenceId: string) => {
      soundEngine.playClick();
      setState((prev) => {
        const reviewed = prev.reviewedEvidence.includes(evidenceId)
          ? prev.reviewedEvidence.filter((id) => id !== evidenceId)
          : [...prev.reviewedEvidence, evidenceId];
        const next = { ...prev, reviewedEvidence: reviewed };
        persistState(next);
        return next;
      });
    },
    [persistState]
  );

  const connectEvidence = useCallback(
    (fromId: string, toId: string) => {
      if (fromId === toId) return;
      soundEngine.playClick();
      setState((prev) => {
        const exists = prev.evidenceConnections.some(
          (c) => (c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId)
        );
        if (exists) return prev;
        const next = {
          ...prev,
          evidenceConnections: [...prev.evidenceConnections, { from: fromId, to: toId }],
        };
        persistState(next);
        pushToast('Connection Logged', 'Linked clues saved to your dossier.', 'success');
        return next;
      });
    },
    [persistState, pushToast]
  );

  const removeEvidenceConnection = useCallback(
    (fromId: string, toId: string) => {
      soundEngine.playClick();
      setState((prev) => {
        const next = {
          ...prev,
          evidenceConnections: prev.evidenceConnections.filter(
            (c) => !((c.from === fromId && c.to === toId) || (c.from === toId && c.to === fromId))
          ),
        };
        persistState(next);
        return next;
      });
    },
    [persistState]
  );

  const chooseDialogue = useCallback(
    (suspectId: SuspectId, choice: DialogueChoice) => {
      setState((prev) => {
        const next = applyDialogueChoiceInState(prev, suspectId, choice);
        if (choice.contradictionText) {
          soundEngine.playContradiction();
          pushToast('Contradiction Detected', choice.contradictionText, 'danger');
        } else if (choice.unlocksLocation && !prev.unlockedLocations.includes(choice.unlocksLocation)) {
          soundEngine.playDoorUnlock();
          pushToast(
            'New Room Unlocked',
            getLocationById(choice.unlocksLocation)?.name ?? 'New location',
            'gold'
          );
        } else if (choice.destroysEvidenceId) {
          soundEngine.playContradiction();
          pushToast('Investigation Altered', 'A critical record has been compromised.', 'danger');
        } else {
          soundEngine.playClick();
        }
        persistState(next);
        return next;
      });
    },
    [persistState, pushToast]
  );

  const addNotebookEntry = useCallback(
    (entry: Omit<NotebookEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
      soundEngine.playClick();
      const stamp = new Date().toISOString();
      const created: NotebookEntry = {
        ...entry,
        id: `note_${Date.now()}`,
        createdAt: stamp,
        updatedAt: stamp,
      };
      setState((prev) => {
        const next = { ...prev, notebookEntries: [created, ...prev.notebookEntries] };
        persistState(next);
        return next;
      });
      pushToast('Note Added', entry.title, 'success');
    },
    [persistState, pushToast]
  );

  const updateNotebookEntry = useCallback(
    (id: string, patch: Partial<Pick<NotebookEntry, 'title' | 'content' | 'category'>>) => {
      soundEngine.playClick();
      setState((prev) => {
        const next = {
          ...prev,
          notebookEntries: prev.notebookEntries.map((n) =>
            n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
          ),
        };
        persistState(next);
        return next;
      });
      pushToast('Note Updated', undefined, 'neutral');
    },
    [persistState, pushToast]
  );

  const deleteNotebookEntry = useCallback(
    (id: string) => {
      soundEngine.playClick();
      setState((prev) => {
        const next = {
          ...prev,
          notebookEntries: prev.notebookEntries.filter((n) => n.id !== id),
        };
        persistState(next);
        return next;
      });
      pushToast('Note Removed', undefined, 'neutral');
    },
    [persistState, pushToast]
  );

  const submitDeduction = useCallback(
    (submission: DeductionSubmission) => {
      setState((prev) => {
        const evaluation = evaluateDeduction(prev, submission);
        const positive =
          evaluation.endingId === 'hidden_truth' ||
          evaluation.endingId === 'perfect_detective' ||
          evaluation.endingId === 'justice_served';
        soundEngine.playEndingChord(positive);
        const next: GameState = {
          ...prev,
          currentEnding: evaluation.endingId,
          lastEvaluation: evaluation,
          currentScreen: 'ENDING',
        };
        persistState(next);
        return next;
      });
    },
    [persistState]
  );

  const returnToTitle = useCallback(() => {
    soundEngine.playClick();
    setState((prev) => ({ ...prev, currentScreen: 'TITLE' }));
  }, []);

  return (
    <GameContext.Provider
      value={{
        state,
        settings,
        hasAutosave,
        saveSlots,
        toasts,
        saveIndicator,
        activeEvidenceModalId,
        setActiveEvidenceModalId,
        navigate,
        startNewGame,
        continueGame,
        loadFromSlot,
        saveToSlot,
        removeSaveSlot,
        importStateDirectly,
        dismissIntro,
        changeLocation,
        collectEvidence,
        toggleReviewedEvidence,
        connectEvidence,
        removeEvidenceConnection,
        chooseDialogue,
        addNotebookEntry,
        updateNotebookEntry,
        deleteNotebookEntry,
        submitDeduction,
        updateSettings,
        pushToast,
        dismissToast,
        refreshSlots,
        returnToTitle,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
