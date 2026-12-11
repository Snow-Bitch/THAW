import {
  ChevronRight,
  Clock,
  Lock,
  MessageSquare,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {
  formatCurrency,
  getNpcsAtLocation,
  getRoomActionLockReason,
  getTimeSlot,
  getUrgentObligation,
} from '../engine/gameEngine';
import type {GameState, GameWorld, RoomAction} from '../engine/types';

interface LocationHubViewProps {
  state: GameState;
  world: GameWorld;
  onOpenMap: () => void;
  onSelectSubLocation: (subLocationId: string | null) => void;
  onPerformAction: (action: RoomAction) => void;
  onTalkNpc: (npcId: string) => void;
  onDismissToast: () => void;
}

export function LocationHubView({
  state,
  world,
  onOpenMap,
  onSelectSubLocation,
  onPerformAction,
  onTalkNpc,
  onDismissToast,
}: LocationHubViewProps) {
  const location = world.locations[state.currentLocationId];
  if (!location) return null;

  const district = world.districts[location.districtId];
  const timeSlot = getTimeSlot(state);
  const npcsHere = getNpcsAtLocation(state, location.id, world);

  const activeSub =
    location.subLocations.find((s) => s.id === state.selectedSubLocationId) ??
    null;
  const obligation = getUrgentObligation(state);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top District Breadcrumb & Location Header (Second Skin style) */}
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenMap}
              className="pressable inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] text-xs font-medium text-[var(--accent-primary)] cursor-pointer"
            >
              <span>{district?.name ?? 'Downtown'}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <motion.button
              data-motion="true"
              type="button"
              onClick={onOpenMap}
              whileHover={{scale: 1.02}}
              whileTap={{scale: 0.96}}
              className="inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-[8px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] text-xs font-semibold cursor-pointer hover:opacity-90 shadow-sm"
            >
              Travel · City Map
            </motion.button>
          </div>

          <span className="text-xs text-[var(--text-muted)] tabular-nums">
            Day {state.day} · {timeSlot} · {location.name}
          </span>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
              {location.name}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-2xl">
              {location.description}
            </p>
          </div>
        </div>

        {obligation && (
          <div
            className={`p-3.5 rounded-[10px] text-sm text-[var(--text-primary)] border ${
              obligation.hard
                ? 'bg-[var(--accent-danger)]/10 border-[var(--accent-danger)]/40'
                : 'bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/35'
            }`}
          >
            <strong
              className={
                obligation.hard
                  ? 'text-[var(--accent-danger)]'
                  : 'text-[var(--accent-primary)]'
              }
            >
              {obligation.hard ? 'Right now:' : 'Reminder:'}
            </strong>{' '}
            {obligation.message}
            {obligation.allowLocationId &&
              state.currentLocationId !== obligation.allowLocationId && (
                <>
                  {' '}
                  <button
                    type="button"
                    onClick={onOpenMap}
                    className="font-semibold text-[var(--accent-primary)] underline underline-offset-2 cursor-pointer"
                  >
                    Open Travel · City Map
                  </button>
                </>
              )}
          </div>
        )}

        {/* NPCs Present Here Bar */}
        {npcsHere.length > 0 && (
          <div className="pt-2 flex flex-wrap gap-2">
            {npcsHere.map(({npc, statusText}) => (
              <motion.button
              data-motion="true"
                key={npc.id}
                type="button"
                onClick={() => onTalkNpc(npc.id)}
                whileHover={{y: -1.5, scale: 1.01}}
                whileTap={{scale: 0.97}}
                className="group px-3 py-2 rounded-[10px] bg-[var(--bg-card)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] hover:border-[var(--accent-tertiary)]/50 flex items-center gap-2.5 text-left cursor-pointer"
              >
                <span
                  className="w-7 h-7 rounded-[7px] flex items-center justify-center text-xs font-bold text-[#0a0a0f] shrink-0"
                  style={{backgroundColor: npc.accentColor}}
                >
                  {npc.initial}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                    <span>{npc.name} is here</span>
                    <MessageSquare
                      className="w-3 h-3 text-[var(--accent-tertiary)] opacity-80 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate max-w-[260px]">
                    {statusText}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </header>

      {/* Subtle Activity Feedback Banner */}
      <AnimatePresence mode="wait">
        {state.lastActivity && (
          <motion.div
            key={`${state.lastActivity.title}-${state.lastActivity.body}`}
            initial={{opacity: 0, y: -6}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -6}}
            transition={{duration: 0.18}}
            className="px-4 py-3 rounded-[10px] bg-[var(--bg-card)] border border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
          >
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-semibold text-[var(--accent-primary)]">
                {state.lastActivity.title}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {state.lastActivity.body}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {state.lastActivity.changes.map((ch, idx) => (
                <span
                  key={`${ch.label}-${idx}`}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold tabular-nums ${
                    ch.tone === 'positive'
                      ? 'bg-[var(--accent-tertiary)]/15 text-[var(--accent-tertiary)]'
                      : ch.tone === 'negative'
                        ? 'bg-[var(--accent-danger)]/15 text-[var(--accent-danger)]'
                        : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)]'
                  }`}
                >
                  {ch.label} {ch.delta}
                </span>
              ))}
              <button
                type="button"
                onClick={onDismissToast}
                aria-label="Dismiss status notice"
                className="pressable ml-1 px-2 py-0.5 rounded text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                ×
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Room / Sub-Location Card Grid */}
      <section aria-label={`${location.name} rooms`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {location.subLocations.map((sub) => {
          const isAvailable = sub.isAvailable ? sub.isAvailable(state, world) : true;
          const isSelected = activeSub?.id === sub.id;
          const hasEvent = sub.hasEventBadge ? sub.hasEventBadge(state, world) : false;
          const roomNpcs = npcsHere.filter((n) => n.subLocationId === sub.id);

          return (
            <motion.button
              data-motion="true"
              key={sub.id}
              type="button"
              disabled={!isAvailable}
              onClick={() => onSelectSubLocation(isSelected ? null : sub.id)}
              whileHover={isAvailable ? {y: -2} : undefined}
              whileTap={isAvailable ? {scale: 0.98} : undefined}
              transition={{duration: 0.14}}
              className={`group text-left p-4 rounded-[12px] border flex flex-col gap-2 min-h-[108px] ${
                !isAvailable
                  ? 'bg-[var(--bg-card)]/50 border-[var(--border-subtle)] opacity-60 cursor-not-allowed'
                  : isSelected
                    ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)] shadow-[0_0_20px_rgba(212,165,255,0.14)] cursor-pointer'
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] hover:border-[var(--border-default)] cursor-pointer'
              }`}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <span className="text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                  {sub.name}
                </span>
                <div className="flex flex-wrap items-center justify-end gap-1 shrink-0">
                  {hasEvent && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-[var(--accent-secondary)] text-white inline-flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
                      EVENT
                    </span>
                  )}
                  {!isAvailable && (
                    <Lock className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  )}
                </div>
              </div>

              <div className="mt-2 space-y-2 w-full">
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {!isAvailable && sub.lockedSubtitle ? sub.lockedSubtitle : sub.subtitle}
                </p>

                {roomNpcs.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {roomNpcs.map(({npc}) => (
                      <span
                        key={npc.id}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-[var(--accent-tertiary)]/15 text-[var(--accent-tertiary)]"
                      >
                        <Users className="w-3 h-3" aria-hidden="true" />
                        {npc.name.split(' ')[0]} is here
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.button>
          );
        })}
      </section>

      {/* Selected Room Action Panel */}
      <AnimatePresence mode="wait">
        {activeSub && (
          <motion.section
            key={activeSub.id}
            initial={{opacity: 0, y: 8}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: 6}}
            transition={{duration: 0.18}}
            aria-label={`${activeSub.name} actions`}
            className="p-5 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-default)] space-y-4"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                  {activeSub.name}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {activeSub.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectSubLocation(null)}
                className="pressable px-2.5 py-1 rounded-[6px] bg-[var(--bg-tertiary)] hover:bg-[var(--bg-elevated)] text-xs text-[var(--text-secondary)] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeSub.actions
                .filter((act) => (act.condition ? act.condition(state, world) : true))
                .map((act) => {
                  const lockReason = getRoomActionLockReason(state, act, world);
                  const disabled = lockReason !== null;

                  return (
                    <motion.button
              data-motion="true"
                      key={act.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => onPerformAction(act)}
                      whileHover={!disabled ? {y: -1.5, scale: 1.005} : undefined}
                      whileTap={!disabled ? {scale: 0.98} : undefined}
                      transition={{duration: 0.13}}
                      className={`text-left p-3.5 rounded-[10px] border flex flex-col justify-between gap-2 ${
                        disabled
                          ? 'bg-[var(--bg-tertiary)]/50 border-[var(--border-subtle)] opacity-60 cursor-not-allowed'
                          : 'bg-[var(--bg-tertiary)] border-[var(--border-default)] hover:bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)]/60 cursor-pointer'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-[var(--text-primary)]">
                          {act.label}
                        </div>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {act.subtitle}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] tabular-nums">
                        {act.energyCost ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--bg-card)] text-[var(--accent-warning)]">
                            <Zap className="w-3 h-3" aria-hidden="true" />
                            -{act.energyCost} Energy
                          </span>
                        ) : null}
                        {act.cashCost ? (
                          <span className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] text-[var(--accent-tertiary)]">
                            {formatCurrency(act.cashCost)}
                          </span>
                        ) : null}
                        {act.timeAdvance ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--bg-card)] text-[var(--text-secondary)]">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            +{act.timeAdvance} Slot
                          </span>
                        ) : null}
                        {lockReason && (
                          <span className="inline-flex items-center gap-1 text-[var(--accent-danger)] font-medium">
                            <Lock className="w-3 h-3" aria-hidden="true" />
                            {lockReason}
                          </span>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
