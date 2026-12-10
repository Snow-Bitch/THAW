import {CheckCircle2, Circle, Lock, MapPin, Shield, Sparkles} from 'lucide-react';
import {
  canPromoteRank,
  computeDerivedMetrics,
  formatCurrency,
  getNextRank,
  getNpcsAtLocation,
} from '../engine/gameEngine';
import type {GameState, GameWorld} from '../engine/types';

interface StoriesViewProps {
  state: GameState;
  world: GameWorld;
  onJumpToMap: () => void;
  onPromote: () => void;
}

export function StoriesView({
  state,
  world,
  onJumpToMap,
  onPromote,
}: StoriesViewProps) {
  const derived = computeDerivedMetrics(state, world);
  const currentRank = world.ranks[state.rank];
  const nextRank = getNextRank(state, world);
  const eligible = canPromoteRank(state, world);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
          Stories & Progression
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Active investigations, rank requirements inside The Velvet Ledger, and character leads.
        </p>
      </header>

      {/* Salon Rank Ladder Summary */}
      <section className="p-5 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-default)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Current Standing: {currentRank.title}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {currentRank.description}
              </p>
            </div>
          </div>

          {nextRank && eligible && (
            <button
              type="button"
              onClick={onPromote}
              className="min-h-[36px] px-4 rounded-[8px] bg-[var(--accent-tertiary)] text-white dark:text-[#0a0a0f] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Promote to {nextRank.title}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {Object.values(world.ranks)
            .sort((a, b) => a.order - b.order)
            .map((r) => {
              const isCurrent = r.id === state.rank;
              const isPassed = r.order < currentRank.order;
              return (
                <div
                  key={r.id}
                  className={`p-3 rounded-[10px] border text-xs space-y-1 ${
                    isCurrent
                      ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                      : isPassed
                        ? 'bg-[var(--bg-tertiary)]/70 border-[var(--accent-tertiary)]/40'
                        : 'bg-[var(--bg-tertiary)]/40 border-[var(--border-subtle)] opacity-75'
                  }`}
                >
                  <div className="font-semibold text-[var(--text-primary)]">
                    {r.order + 1}. {r.title}
                  </div>
                  <div className="text-[11px] text-[var(--accent-tertiary)] tabular-nums">
                    {r.shiftPay > 0
                      ? `${formatCurrency(r.shiftPay)} debt / $${r.cashTips} tips`
                      : 'No salary'}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)] tabular-nums">
                    Pres {r.minFem} · Skill {r.minSkill} · Susp ≤{r.maxSuspicion}%
                  </div>
                </div>
              );
            })}
        </div>

        {nextRank && (
          <div className="text-xs text-[var(--text-secondary)] tabular-nums pt-1">
            Next promotion ({nextRank.title}): Presentation{' '}
            <span className="font-semibold text-[var(--accent-primary)]">
              {derived.presentation}/{nextRank.minFem}
            </span>{' '}
            · Skill{' '}
            <span className="font-semibold text-[var(--accent-primary)]">
              {state.stats.skill}/{nextRank.minSkill}
            </span>{' '}
            · Effective Suspicion{' '}
            <span className="font-semibold text-[var(--accent-primary)]">
              {derived.effectiveSuspicion}% (max {nextRank.maxSuspicion}%)
            </span>
          </div>
        )}
      </section>

      {/* Story Arcs */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {world.storyArcs.map((arc) => (
          <div
            key={arc.id}
            className="p-5 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4"
          >
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {arc.title}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">{arc.subtitle}</p>
            </div>

            <div className="space-y-3">
              {arc.steps.map((step) => {
                const done = step.isCompleted(state);
                const avail = step.isAvailable(state);
                const locName = step.triggerLocationId
                  ? world.locations[step.triggerLocationId]?.name
                  : null;

                return (
                  <div
                    key={step.id}
                    className={`p-3 rounded-[10px] border flex items-start gap-3 ${
                      done
                        ? 'bg-[var(--bg-tertiary)]/50 border-[var(--accent-tertiary)]/30'
                        : avail
                          ? 'bg-[var(--bg-tertiary)] border-[var(--border-default)]'
                          : 'bg-[var(--bg-tertiary)]/30 border-[var(--border-subtle)] opacity-55'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {done ? (
                        <CheckCircle2
                          className="w-4 h-4 text-[var(--accent-tertiary)]"
                          aria-hidden="true"
                        />
                      ) : avail ? (
                        <Circle
                          className="w-4 h-4 text-[var(--accent-primary)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Lock
                          className="w-4 h-4 text-[var(--text-muted)]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-sm font-medium text-[var(--text-primary)]">
                        {step.title}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {step.description}
                      </p>
                      {locName && avail && !done && (
                        <button
                          type="button"
                          onClick={onJumpToMap}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                        >
                          <MapPin className="w-3 h-3" aria-hidden="true" />
                          <span>Go to {locName}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {/* Character Schedules Directory */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Key Contacts & Schedules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.values(world.npcs).map((npc) => {
            const whereNow = Object.values(world.locations).find((loc) =>
              getNpcsAtLocation(state, loc.id, world).some(
                (entry) => entry.npc.id === npc.id,
              ),
            );
            const trust = state.npcTrust[npc.id] ?? 0;

            return (
              <div
                key={npc.id}
                className="p-4 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-8 h-8 rounded-[8px] flex items-center justify-center text-xs font-bold text-[#0a0a0f]"
                      style={{backgroundColor: npc.accentColor}}
                    >
                      {npc.initial}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {npc.name}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {npc.role}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-[var(--accent-primary)]">
                    Trust {trust}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {npc.bio}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[10px]">
                  {npc.scheduleSummary.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded bg-[var(--bg-tertiary)] text-[var(--text-secondary)]"
                    >
                      {s}
                    </span>
                  ))}
                  {whereNow && (
                    <span className="px-2 py-0.5 rounded bg-[var(--accent-tertiary)]/15 text-[var(--accent-tertiary)] font-semibold">
                      Now: {whereNow.name}
                    </span>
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
