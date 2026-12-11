import {useState} from 'react';
import {ArrowRight, FastForward, Lock, RotateCcw} from 'lucide-react';
import {getActiveSceneAndBeat, interpolateText} from '../engine/gameEngine';
import type {GameState, GameWorld, SceneChoice} from '../engine/types';

interface SceneStageProps {
  state: GameState;
  world: GameWorld;
  onContinue: () => void;
  onChoose: (choice: SceneChoice) => void;
  onSubmitInput: (value: string) => void;
  onSkip: () => void;
  onRestartRun: () => void;
  onOpenSaves: () => void;
  onRewindFriday?: () => void;
}

export function SceneStage({
  state,
  world,
  onContinue,
  onChoose,
  onSubmitInput,
  onSkip,
  onRestartRun,
  onOpenSaves,
  onRewindFriday,
}: SceneStageProps) {
  const [inputVal, setInputVal] = useState('');

  if (state.gameOverReason) {
    const canRewindFriday =
      state.flags.early_bad_ending === true &&
      Number(state.flags.moretti_meet_day) > 0 &&
      typeof onRewindFriday === 'function';

    return (
      <div className="max-w-2xl mx-auto my-8 p-7 rounded-[16px] bg-[var(--bg-card)] border border-[var(--accent-danger)]/50 space-y-5">
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-danger)]">
            Run Ended
          </div>
          <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
            {state.gameOverReason}
          </h1>
        </div>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          {canRewindFriday
            ? 'You can try Friday again from the morning of the deadline, start a fresh run, or load a save.'
            : 'Start a fresh run or restore one of your saved checkpoints.'}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          {canRewindFriday ? (
            <button
              type="button"
              onClick={onRewindFriday}
              className="min-h-[40px] px-5 py-2 rounded-[10px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Wake up Friday morning</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={onRestartRun}
            className="min-h-[40px] px-5 py-2 rounded-[10px] bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Start Over</span>
          </button>
          <button
            type="button"
            onClick={onOpenSaves}
            className="min-h-[40px] px-4 py-2 rounded-[10px] bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-sm font-medium cursor-pointer"
          >
            Load Save
          </button>
        </div>
      </div>
    );
  }

  const active = getActiveSceneAndBeat(state, world);
  if (!active) return null;

  const {scene, beat} = active;
  const paragraphs =
    typeof beat.paragraphs === 'function'
      ? beat.paragraphs(state, world)
      : beat.paragraphs;

  const visibleChoices = (beat.choices ?? []).filter((ch) =>
    ch.condition ? ch.condition(state, world) : true,
  );

  const canSkipLinear =
    scene.skippable !== false &&
    !beat.inputPrompt &&
    visibleChoices.length === 0;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Top Scene Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-xs font-medium text-[var(--accent-primary)]">
            {beat.locationLabel || scene.title}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {scene.title}
          </h1>
        </div>

        {canSkipLinear && (
          <button
            type="button"
            onClick={onSkip}
            className="min-h-[34px] px-3 py-1 rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <span>Skip</span>
            <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Main Dialogue / Narrative Card */}
      <article className="rounded-[16px] overflow-hidden bg-[var(--bg-card)] border border-[var(--border-default)] shadow-[var(--shadow-card)]">
        {beat.image && (
          <div className="w-full max-h-64 overflow-hidden border-b border-[var(--border-subtle)]">
            <img
              src={beat.image}
              alt={scene.title}
              className="w-full h-56 sm:h-64 object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-5">
          {/* Speaker Pill */}
          {beat.speakerName && beat.speakerName !== 'Narration' && (
            <div className="flex items-center gap-3 pb-3 border-b border-[var(--border-subtle)]">
              <div className="w-9 h-9 rounded-[9px] bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center font-semibold text-sm text-[var(--accent-primary)]">
                {beat.speakerName[0]}
              </div>
              <div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  {beat.speakerName}
                </div>
                {beat.speakerRole && (
                  <div className="text-xs text-[var(--text-muted)]">
                    {beat.speakerRole}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Narrative / Dialogue Text */}
          <div className="space-y-4 text-[15px] sm:text-base leading-relaxed text-[var(--text-primary)] max-w-[65ch]">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{interpolateText(p, state, world)}</p>
            ))}
          </div>

          {/* Interactive Prompt Form */}
          {beat.inputPrompt && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSubmitInput(inputVal);
                setInputVal('');
              }}
              className="pt-4 border-t border-[var(--border-subtle)] space-y-3"
            >
              <label
                htmlFor="scene-input-field"
                className="block text-sm font-medium text-[var(--accent-primary)]"
              >
                {beat.inputPrompt.label}
              </label>
              <div className="flex flex-wrap gap-2.5">
                <input
                  id="scene-input-field"
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder={beat.inputPrompt.placeholder}
                  autoFocus
                  className="flex-1 min-w-[200px] min-h-[42px] px-3.5 rounded-[10px] bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
                <button
                  type="submit"
                  className="min-h-[42px] px-5 rounded-[10px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] font-semibold text-sm hover:opacity-90 cursor-pointer"
                >
                  {beat.inputPrompt.buttonLabel}
                </button>
              </div>
            </form>
          )}

          {/* Branching Choices */}
          {visibleChoices.length > 0 && (
            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
              {visibleChoices.map((ch, idx) => {
                const reason = ch.lockedReason ? ch.lockedReason(state, world) : null;
                const locked = reason !== null;

                return (
                  <button
                    key={ch.id}
                    type="button"
                    disabled={locked}
                    onClick={() => onChoose(ch)}
                    className={`w-full text-left p-3.5 rounded-[10px] border transition-colors flex items-center justify-between gap-3 ${
                      locked
                        ? 'bg-[var(--bg-tertiary)]/40 border-[var(--border-subtle)] opacity-60 cursor-not-allowed'
                        : 'bg-[var(--bg-tertiary)] border-[var(--border-default)] hover:bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] cursor-pointer'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="text-sm font-medium text-[var(--text-primary)] flex items-center gap-2">
                        <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-[var(--bg-card)] text-[var(--accent-primary)]">
                          {idx + 1}
                        </span>
                        <span>{ch.label}</span>
                      </div>
                      {ch.hint && (
                        <div className="text-xs text-[var(--text-muted)] pl-7">
                          {ch.hint}
                        </div>
                      )}
                      {reason && (
                        <div className="text-xs text-[var(--accent-danger)] pl-7 inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" aria-hidden="true" />
                          <span>{reason}</span>
                        </div>
                      )}
                    </div>
                    {!locked && (
                      <ArrowRight
                        className="w-4 h-4 text-[var(--accent-primary)] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Linear Continue Button */}
          {!beat.inputPrompt && visibleChoices.length === 0 && (
            <div className="pt-4 border-t border-[var(--border-subtle)] flex justify-end">
              <button
                type="button"
                onClick={onContinue}
                className="min-h-[42px] px-5 py-2 rounded-[10px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] font-semibold text-sm inline-flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
              >
                <span>{beat.continueLabel || 'Continue'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
