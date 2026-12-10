import {useRef, useState} from 'react';
import {Download, Moon, RotateCcw, Save, Sun, Trash2, Upload} from 'lucide-react';
import {exportSaveJson, importSaveJson} from '../engine/gameEngine';
import type {GameState, GameWorld, SaveSlotData} from '../engine/types';

export const MANUAL_SLOT_IDS = ['slot1', 'slot2', 'slot3'];

interface SettingsSavesViewProps {
  theme: 'light' | 'dark';
  canSaveCurrent: boolean;
  currentState: GameState;
  world: GameWorld;
  slots: Array<{slotId: string; title: string; data: SaveSlotData | null}>;
  onToggleTheme: () => void;
  onSaveSlot: (slotId: string, label: string) => void;
  onLoadSlot: (data: SaveSlotData) => void;
  onDeleteSlot: (slotId: string) => void;
  onImportSave: (data: SaveSlotData) => void;
  onRestartGame: () => void;
  onReturnTitle: () => void;
}

export function SettingsSavesView({
  theme,
  canSaveCurrent,
  currentState,
  world,
  slots,
  onToggleTheme,
  onSaveSlot,
  onLoadSlot,
  onDeleteSlot,
  onImportSave,
  onRestartGame,
  onReturnTitle,
}: SettingsSavesViewProps) {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    const json = exportSaveJson(currentState, world);
    const blob = new Blob([json], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `velvet-ledger-day-${currentState.day}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Exported current save to JSON.');
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = importSaveJson(text);
    if (parsed) {
      onImportSave(parsed);
      setStatusMsg('Imported save loaded cleanly.');
    } else {
      setStatusMsg('Invalid save JSON file.');
    }
    e.target.value = '';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
          Settings & Saves
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Appearance theme, persistent checkpoints, and JSON backup management.
        </p>
      </header>

      {statusMsg && (
        <div className="px-4 py-2.5 rounded-[10px] bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/40 text-xs font-medium text-[var(--accent-primary)]">
          {statusMsg}
        </div>
      )}

      {/* Display & Run Controls */}
      <section className="p-5 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Display Theme
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Switch between Second Skin Dark Mode and Light Mode.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[38px] px-4 rounded-[8px] bg-[var(--bg-tertiary)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Switch to Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Switch to Dark Mode</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRestartGame}
            className="min-h-[38px] px-3.5 rounded-[8px] bg-[var(--bg-tertiary)] border border-[var(--border-default)] hover:border-[var(--accent-danger)] text-xs font-medium text-[var(--accent-danger)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Restart Run</span>
          </button>

          <button
            type="button"
            onClick={onReturnTitle}
            className="min-h-[38px] px-3.5 rounded-[8px] bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-xs font-medium cursor-pointer"
          >
            Title Screen
          </button>
        </div>
      </section>

      {/* Save / Load Slots */}
      <section
        id="save-load-section"
        className="p-5 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Save Slots
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Browser localStorage slots plus portable JSON file export/import.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {canSaveCurrent && (
              <button
                type="button"
                onClick={handleExport}
                className="min-h-[34px] px-3 rounded-[8px] bg-[var(--bg-tertiary)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export JSON</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="min-h-[34px] px-3 rounded-[8px] bg-[var(--bg-tertiary)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Import JSON</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              onChange={handleFileImport}
              className="hidden"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          {slots.map(({slotId, title, data}) => {
            const isAutosave = slotId === 'autosave';
            return (
              <div
                key={slotId}
                className="p-3.5 rounded-[10px] bg-[var(--bg-tertiary)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {title}
                  </div>
                  {data ? (
                    <div className="text-xs text-[var(--text-secondary)] tabular-nums">
                      Day {data.day} · {data.timeSlot} · {data.locationName} · {data.rankTitle} · Debt $
                      {data.debt.toLocaleString('en-US')}
                    </div>
                  ) : (
                    <div className="text-xs text-[var(--text-muted)]">
                      Empty slot
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {canSaveCurrent && !isAutosave && (
                    <button
                      type="button"
                      onClick={() => {
                        onSaveSlot(slotId, title);
                        setStatusMsg(`Saved to ${title}.`);
                      }}
                      className="min-h-[32px] px-3 rounded-[6px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Save className="w-3 h-3" aria-hidden="true" />
                      <span>Save</span>
                    </button>
                  )}
                  {data && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onLoadSlot(data);
                          setStatusMsg(`Loaded ${title}.`);
                        }}
                        className="min-h-[32px] px-3 rounded-[6px] bg-[var(--bg-card)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] text-xs font-medium cursor-pointer"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteSlot(slotId);
                          setStatusMsg(`Cleared ${title}.`);
                        }}
                        aria-label={`Delete ${title}`}
                        className="min-h-[32px] px-2 rounded-[6px] bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--accent-danger)] hover:border-[var(--accent-danger)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
