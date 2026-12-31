import { useRef, useState } from 'react';
import { Download, Save, Trash2, Upload } from 'lucide-react';
import { useGame } from '../lib/GameContext';
import { exportSave, importSave } from '../lib/storage';

interface SaveManagerProps {
  compact?: boolean;
  onLoaded?: () => void;
}

export function SaveManager({ compact = false, onLoaded }: SaveManagerProps) {
  const {
    state,
    saveSlots,
    hasAutosave,
    loadFromSlot,
    saveToSlot,
    removeSaveSlot,
    importStateDirectly,
    pushToast,
  } = useGame();
  const [slotLabel, setSlotLabel] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    const json = exportSave(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `the-last-detective-ch${state.currentChapter}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    pushToast('Save Exported', 'Case JSON downloaded.', 'success');
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = importSave(text);
      if (result.ok) {
        importStateDirectly(result.state);
        onLoaded?.();
      } else {
        pushToast('Import Failed', result.error, 'danger');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      {!compact && state.caseStarted && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={slotLabel}
            onChange={(e) => setSlotLabel(e.target.value)}
            placeholder="Label this save (e.g. Before confronting Victor)"
            className="h-11 flex-1 rounded-md border border-white/15 bg-[#0B0D12] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#A1A8B3]/60"
          />
          <button
            type="button"
            onClick={() => {
              saveToSlot(slotLabel || `Chapter ${state.currentChapter} Save`);
              setSlotLabel('');
            }}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-[#C9A45C] px-5 text-sm font-semibold text-[#0B0D12] transition-colors hover:bg-[#DFBE7B]"
          >
            <Save className="h-4 w-4" />
            Save Slot
          </button>
        </div>
      )}

      <div className="divide-y divide-white/10 rounded-lg border border-white/10 bg-[#151922]">
        {hasAutosave && (
          <div className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div>
              <p className="text-sm font-medium text-[#F5F5F5]">Latest Autosave</p>
              <p className="mt-0.5 font-mono text-xs text-[#A1A8B3] tabular-nums">
                Saved locally · Browser storage
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                loadFromSlot('autosave');
                onLoaded?.();
              }}
              className="h-10 rounded-md border border-[#C9A45C]/45 bg-[#1C2330] px-4 text-xs font-semibold text-[#C9A45C] transition-colors hover:bg-[#C9A45C] hover:text-[#0B0D12]"
            >
              Load
            </button>
          </div>
        )}

        {saveSlots.length === 0 ? (
          <div className="p-6 text-center text-sm text-[#A1A8B3]">
            {hasAutosave
              ? 'No manual save slots created yet.'
              : 'No saved investigations found on this browser.'}
          </div>
        ) : (
          saveSlots.map((slot) => (
            <div key={slot.slotId} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="text-sm font-medium text-[#F5F5F5]">{slot.label}</p>
                <p className="mt-0.5 font-mono text-xs text-[#A1A8B3] tabular-nums">
                  Ch. {slot.chapter} · {slot.locationName} · {slot.evidenceCount} clues ·{' '}
                  {new Date(slot.savedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    loadFromSlot(slot.slotId);
                    onLoaded?.();
                  }}
                  className="h-10 rounded-md border border-[#C9A45C]/45 bg-[#1C2330] px-4 text-xs font-semibold text-[#C9A45C] transition-colors hover:bg-[#C9A45C] hover:text-[#0B0D12]"
                >
                  Load
                </button>
                <button
                  type="button"
                  onClick={() => removeSaveSlot(slot.slotId)}
                  aria-label={`Delete ${slot.label}`}
                  className="flex h-10 w-10 items-center justify-center rounded-md text-[#A1A8B3] transition-colors hover:bg-[#C94C4C]/15 hover:text-[#C94C4C]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {state.caseStarted && (
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-white/15 bg-[#1C2330] px-4 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#C9A45C]/50"
          >
            <Download className="h-4 w-4" />
            Export Save JSON
          </button>
        )}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-white/15 bg-[#1C2330] px-4 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#C9A45C]/50"
        >
          <Upload className="h-4 w-4" />
          Import Save JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            handleImportFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>
    </div>
  );
}
