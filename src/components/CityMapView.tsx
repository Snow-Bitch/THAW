import {Clock, Lock, MapPin, Navigation, Sparkles, Users} from 'lucide-react';
import {
  canTravel,
  findArrivalSceneId,
  getNpcsAtLocation,
  getUrgentObligation,
} from '../engine/gameEngine';
import type {GameState, GameWorld} from '../engine/types';

interface CityMapViewProps {
  state: GameState;
  world: GameWorld;
  onTravel: (locationId: string) => void;
  onBackToLocation: () => void;
}

export function CityMapView({
  state,
  world,
  onTravel,
  onBackToLocation,
}: CityMapViewProps) {
  const travelAllowed = canTravel(state);
  const obligation = getUrgentObligation(state);
  const districts = Object.values(world.districts).sort(
    (a, b) => a.order - b.order,
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
            City Map & Districts
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Move between Lower Harbor, Harborfront, and the Canal District.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToLocation}
          className="min-h-[36px] px-3.5 rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] text-xs font-medium cursor-pointer"
        >
          Back to {world.locations[state.currentLocationId]?.name}
        </button>
      </header>

      {!travelAllowed && (
        <div className="p-3.5 rounded-[10px] bg-[var(--accent-warning)]/12 border border-[var(--accent-warning)]/40 text-xs text-[var(--accent-warning)] font-medium">
          Finish your active dialogue scene before travelling across town.
        </div>
      )}

      <div className="space-y-6">
        {districts.map((dist) => {
          const locs = Object.values(world.locations).filter(
            (l) => l.districtId === dist.id,
          );
          if (locs.length === 0) return null;

          return (
            <section key={dist.id} className="space-y-3">
              <div>
                <h2 className="text-base font-semibold text-[var(--accent-primary)]">
                  {dist.name}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">{dist.tagline}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {locs.map((loc) => {
                  const unlocked = state.unlockedLocationIds.includes(loc.id);
                  const isHere = state.currentLocationId === loc.id;
                  const hardRail =
                    obligation?.hard === true &&
                    obligation.allowLocationId != null &&
                    loc.id !== obligation.allowLocationId;
                  const hardNoTravel =
                    obligation?.hard === true && !obligation.allowLocationId;
                  const canGoHere =
                    travelAllowed &&
                    unlocked &&
                    !isHere &&
                    !hardRail &&
                    !hardNoTravel;
                  const npcsHere = unlocked
                    ? getNpcsAtLocation(state, loc.id, world)
                    : [];
                  const hasArrivalEvent =
                    unlocked && findArrivalSceneId(state, loc.id, world) !== null;
                  const hasSubEvent =
                    unlocked &&
                    loc.subLocations.some((sub) =>
                      sub.hasEventBadge ? sub.hasEventBadge(state, world) : false,
                    );
                  const isRequired =
                    obligation?.allowLocationId === loc.id && !isHere;

                  return (
                    <div
                      key={loc.id}
                      className={`p-4 rounded-[12px] border flex flex-col justify-between gap-4 ${
                        isHere
                          ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                          : isRequired
                            ? 'bg-[var(--bg-card)] border-[var(--accent-danger)]'
                            : unlocked && canGoHere
                              ? 'bg-[var(--bg-card)] border-[var(--border-subtle)]'
                              : 'bg-[var(--bg-card)]/50 border-[var(--border-subtle)] opacity-65'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                              <MapPin
                                className="w-4 h-4 text-[var(--accent-primary)]"
                                aria-hidden="true"
                              />
                              <span>{loc.name}</span>
                            </div>
                            <div className="text-xs text-[var(--text-muted)]">
                              {loc.subtitle}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {(hasArrivalEvent || hasSubEvent) && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--accent-secondary)] text-white inline-flex items-center gap-1">
                                <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
                                EVENT
                              </span>
                            )}
                            {isHere && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]">
                                Current
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                          {unlocked ? loc.description : loc.unlockHint || 'Locked location.'}
                        </p>

                        {npcsHere.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {npcsHere.map(({npc}) => (
                              <span
                                key={npc.id}
                                className="px-2 py-0.5 rounded text-[11px] font-medium bg-[var(--accent-tertiary)]/15 text-[var(--accent-tertiary)] inline-flex items-center gap-1"
                              >
                                <Users className="w-3 h-3" aria-hidden="true" />
                                {npc.name.split(' ')[0]}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                        <span className="text-[11px] text-[var(--text-muted)] inline-flex items-center gap-1 tabular-nums">
                          {unlocked ? (
                            <>
                              <Clock className="w-3 h-3" aria-hidden="true" />
                              {loc.travelTime ? `+${loc.travelTime} Time Slot` : 'Instant'}
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" aria-hidden="true" />
                              Locked
                            </>
                          )}
                        </span>

                        {unlocked && !isHere && (
                          <button
                            type="button"
                            disabled={!canGoHere}
                            aria-label={`Travel to ${loc.name}`}
                            onClick={() => onTravel(loc.id)}
                            className="min-h-[34px] px-3.5 rounded-[8px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] font-semibold text-xs inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 cursor-pointer"
                          >
                            <Navigation className="w-3 h-3" aria-hidden="true" />
                            <span>{isRequired ? 'Go now' : 'Travel'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
