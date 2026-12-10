import {useRef, useState} from 'react';
import {Download, Trash2, Upload, X} from 'lucide-react';
import {
  buildSavePayload,
  deserializeSave,
  serializeSave,
} from '../engine/engine';
import type {Passage, PlayerState, SaveSlotData, WorldConfig} from '../engine/types';

export const MANUAL_SLOT_IDS = ['slot1', 'slot2', 'slot3'] as const;

interface SaveLoadModalProps {
  isOpen: boolean;
  canSaveCurrent: boolean;
  currentState: PlayerState;
  passages: Record<string, Passage>;
  world: WorldConfig;
  slots: Array<{slotId: string; title: string; data: SaveSlotData | null}>;
  onClose: () => void;
  onSaveSlot: (slotId: string, label: string) => void;
  onLoadSlot: (data: SaveSlotData) => void;
  onDeleteSlot: (slotId: string) => void;
  onImportSave: (data: SaveSlotData) => void;
  onRestartGame: () => void;
}

export function SaveLoadModal({
  isOpen,
  canSaveCurrent,
  currentState,
  passages,
  world,
  slots,
  onClose,
  onSaveSlot,
  onLoadSlot,
  onDeleteSlot,
  onImportSave,
  onRestartGame,
}: SaveLoadModalProps) {
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleExportCurrent = () => {
    const payload = buildSavePayload(
      'export',
      'Exported Save',
      currentState,
      passages,
      world,
    );
    const json = serializeSave(payload);
    const blob = new Blob([json], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `velvet-ledger-day${currentState.day}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const text = await file.text();
    const parsed = deserializeSave(text);
    if (!parsed) {
      setImportError('Invalid save file format.');
      return;
    }
    onImportSave(parsed);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
    >
      <div className="w-full max-w-lg bg-white dark:bg-[#1B1B1B] border border-[#D0D0D0] dark:border-[#3A3A3A] rounded-md p-5 sm:p-6 text-[#1A1A1A] dark:text-[#EEEEEE] max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between pb-3.5 border-b border-[#E0E0E0] dark:border-[#303030]">
          <h2 id="save-modal-title" className="font-display text-2xl font-semibold">
            Saves
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close save menu"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded text-[#555555] dark:text-[#AAAAAA] hover:text-[#111111] dark:hover:text-white hover:bg-[#EFEFEF] dark:hover:bg-[#2C2C2C] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {slots.map(({slotId, title, data}) => (
            <div
              key={slotId}
              className="p-3.5 rounded bg-[#F6F6F6] dark:bg-[#131313] border border-[#DCDCDC] dark:border-[#2E2E2E] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#2457B3] dark:text-[#78A6F5]">
                  {title}
                </p>
                {data ? (
                  <>
                    <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#EEEEEE] truncate mt-0.5">
                      {data.passageTitle}
                    </p>
                    <p className="text-xs text-[#666666] dark:text-[#9E9E9E] tabular-nums mt-0.5">
                      Day {data.day} · {data.shift} · {data.rankTitle} · $
                      {data.debt.toLocaleString('en-US')}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-[#777777] dark:text-[#777777] mt-1">Empty slot</p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {canSaveCurrent && slotId !== 'autosave' && (
                  <button
                    type="button"
                    onClick={() => onSaveSlot(slotId, title)}
                    aria-label={`Save to ${title}`}
                    className="min-h-[34px] px-3 py-1 bg-white dark:bg-[#252525] hover:bg-[#EAEAEA] dark:hover:bg-[#323232] text-[#1A1A1A] dark:text-[#EEEEEE] border border-[#CCCCCC] dark:border-[#3D3D3D] text-xs font-medium rounded transition-colors cursor-pointer"
                  >
                    Save
                  </button>
                )}
                {data && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onLoadSlot(data);
                        onClose();
                      }}
                      aria-label={`Load ${title}`}
                      className="min-h-[34px] px-3 py-1 bg-[#2457B3] hover:bg-[#1D4896] dark:bg-[#4F7FD4] dark:hover:bg-[#6190E3] text-white text-xs font-semibold rounded transition-colors cursor-pointer"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSlot(slotId)}
                      aria-label={`Delete ${title}`}
                      className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center text-[#666666] dark:text-[#999999] hover:text-[#C23B47] dark:hover:text-[#E06C75] rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Export / Import / Restart */}
        <div className="mt-5 pt-4 border-t border-[#E0E0E0] dark:border-[#303030] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {canSaveCurrent && (
              <button
                type="button"
                onClick={handleExportCurrent}
                className="min-h-[36px] px-3 py-1.5 bg-[#F4F4F4] dark:bg-[#252525] hover:bg-[#E7E7E7] dark:hover:bg-[#323232] border border-[#D0D0D0] dark:border-[#3C3C3C] text-xs font-medium rounded inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export JSON</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[36px] px-3 py-1.5 bg-[#F4F4F4] dark:bg-[#252525] hover:bg-[#E7E7E7] dark:hover:bg-[#323232] border border-[#D0D0D0] dark:border-[#3C3C3C] text-xs font-medium rounded inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Import JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {canSaveCurrent && (
            <div>
              {confirmRestart ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmRestart(false);
                      onRestartGame();
                      onClose();
                    }}
                    className="min-h-[36px] px-3 py-1.5 bg-[#C23B47] hover:bg-[#A8313C] text-white text-xs font-semibold rounded cursor-pointer"
                  >
                    Confirm Restart
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRestart(false)}
                    className="min-h-[36px] px-2.5 py-1.5 text-xs text-[#666666] dark:text-[#AAAAAA] hover:text-[#111111] dark:hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmRestart(true)}
                  className="min-h-[36px] px-3 py-1.5 text-xs text-[#B83B47] dark:text-[#E06C75] hover:bg-[#B83B47]/10 rounded transition-colors cursor-pointer"
                >
                  Restart Story
                </button>
              )}
            </div>
          )}
        </div>

        {importError && (
          <p className="mt-3 text-xs text-[#B83B47] dark:text-[#E06C75]">{importError}</p>
        )}
      </div>
    </div>
  );
}
