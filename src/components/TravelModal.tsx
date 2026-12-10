import {Lock, MapPin, Navigation, X} from 'lucide-react';
import {
  getAvailableNpcsAtLocation,
  getAvailableScenesAtLocation,
} from '../engine/engine';
import type {PlayerState, WorldConfig} from '../engine/types';

interface TravelModalProps {
  isOpen: boolean;
  inScene: boolean;
  state: PlayerState;
  world: WorldConfig;
  onClose: () => void;
  onTravel: (locationId: string) => void;
}

export function TravelModal({
  isOpen,
  inScene,
  state,
  world,
  onClose,
  onTravel,
}: TravelModalProps) {
  if (!isOpen) return null;

  const locations = Object.values(world.locations ?? {});
  const currentLoc = world.locations?.[state.currentLocationId];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="travel-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
    >
      <div className="w-full max-w-xl max-h-[88vh] bg-[#FAFAFA] dark:bg-[#161616] text-[#1A1A1A] dark:text-[#EEEEEE] border border-[#C8C8C8] dark:border-[#383838] rounded-xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[#F0F0F0] dark:bg-[#1E1E1E] border-b border-[#D8D8D8] dark:border-[#2E2E2E] flex items-start justify-between gap-4 shrink-0">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#5E5E5E] dark:text-[#9E9E9E] tabular-nums">
              Day {state.day} · {state.shift} · {currentLoc?.name ?? state.currentLocationId}
            </p>
            <h2 id="travel-modal-title" className="font-display text-2xl font-semibold mt-0.5">
              City Navigation
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close City Navigation"
            className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded border border-[#CCCCCC] dark:border-[#3A3A3A] bg-white dark:bg-[#252525] hover:bg-[#E7E7E7] dark:hover:bg-[#323232] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Active Scene Restriction Banner */}
        {inScene && (
          <div
            role="status"
            className="px-5 py-3 bg-[#F6EFE2] dark:bg-[#292114] border-b border-[#E3D3B4] dark:border-[#4B3A1E] flex items-center gap-2.5 text-xs text-[#7D4F12] dark:text-[#E2B571] shrink-0"
          >
            <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              You are currently in an active scene. Finish the scene before travelling to another location.
            </span>
          </div>
        )}

        {/* Location List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#E2E2E2] dark:divide-[#2A2A2A]">
          {locations.map((loc) => {
            const isCurrent = state.currentLocationId === loc.id;
            const isUnlocked = (state.unlockedLocations ?? []).includes(loc.id);
            const npcsThere = isUnlocked
              ? getAvailableNpcsAtLocation(state, loc.id, world)
              : [];
            const availableScenes = isUnlocked
              ? getAvailableScenesAtLocation(state, loc.id, world, true)
              : [];

            const canGo = !inScene && isUnlocked && !isCurrent;

            return (
              <div
                key={loc.id}
                className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isCurrent ? 'bg-[#F0F4FC] dark:bg-[#1B222E]' : ''
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-[#111111] dark:text-[#F4F4F4] inline-flex items-center gap-1.5">
                      <MapPin
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isCurrent
                            ? 'text-[#2457B3] dark:text-[#78A6F5]'
                            : 'text-[#666666] dark:text-[#999999]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{loc.name}</span>
                    </h3>
                    <span className="text-[11px] text-[#666666] dark:text-[#9A9A9A]">
                      {loc.district}
                    </span>
                  </div>

                  <p className="text-xs text-[#444444] dark:text-[#BDBDBD] leading-relaxed">
                    {isUnlocked ? loc.description : loc.unlockHint ?? 'Location locked.'}
                  </p>

                  {isUnlocked && (npcsThere.length > 0 || availableScenes.length > 0) && (
                    <p className="text-[11px] text-[#5E5E5E] dark:text-[#9E9E9E] pt-0.5">
                      {npcsThere.length > 0 && (
                        <span>
                          Here now: {npcsThere.map((entry) => entry.npc.name).join(', ')}
                        </span>
                      )}
                      {npcsThere.length > 0 && availableScenes.length > 0 && (
                        <span aria-hidden="true"> · </span>
                      )}
                      {availableScenes.length > 0 && (
                        <span className="text-[#2457B3] dark:text-[#78A6F5] font-medium">
                          {availableScenes.length === 1
                            ? `Scene: ${availableScenes[0].title}`
                            : `${availableScenes.length} scenes available`}
                        </span>
                      )}
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  {isCurrent ? (
                    <button
                      type="button"
                      disabled
                      className="min-h-[36px] min-w-[92px] px-3.5 py-1.5 rounded border border-[#B8CBEB] dark:border-[#395586] bg-white/70 dark:bg-[#222B3B] text-xs font-semibold text-[#2457B3] dark:text-[#78A6F5] cursor-default"
                    >
                      Current
                    </button>
                  ) : !isUnlocked ? (
                    <button
                      type="button"
                      disabled
                      aria-label={`${loc.name} locked`}
                      className="min-h-[36px] min-w-[92px] px-3.5 py-1.5 rounded border border-[#DCDCDC] dark:border-[#2E2E2E] bg-[#EEEEEE] dark:bg-[#1E1E1E] text-xs font-medium text-[#777777] dark:text-[#7A7A7A] inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
                    >
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      <span>Locked</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canGo}
                      onClick={() => {
                        onTravel(loc.id);
                        onClose();
                      }}
                      aria-label={`Travel to ${loc.name}`}
                      className="min-h-[36px] min-w-[92px] px-3.5 py-1.5 rounded bg-[#2457B3] hover:bg-[#1D4896] dark:bg-[#4F7FD4] dark:hover:bg-[#6190E3] disabled:bg-[#CCCCCC] dark:disabled:bg-[#2A2A2A] disabled:text-[#666666] dark:disabled:text-[#777777] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Navigation className="w-3 h-3" aria-hidden="true" />
                      <span>{inScene ? 'In Scene' : 'Travel'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
