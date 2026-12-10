import {useEffect} from 'react';
import {Moon, Sun} from 'lucide-react';
import type {SaveSlotData} from '../engine/types';

interface TitleScreenProps {
  theme: 'light' | 'dark';
  latestSave: SaveSlotData | null;
  onToggleTheme: () => void;
  onStartNew: () => void;
  onContinueLatest: () => void;
  onOpenLoad: () => void;
}

export function TitleScreen({
  theme,
  latestSave,
  onToggleTheme,
  onStartNew,
  onContinueLatest,
  onOpenLoad,
}: TitleScreenProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        if (latestSave) onContinueLatest();
        else onStartNew();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [latestSave, onContinueLatest, onStartNew]);

  return (
    <main className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Atmospheric Backdrop with Negative-Space Scrim */}
      <img
        src="/src/assets/images/velvet_ledger_title_bg_1796929151339.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-30 dark:opacity-45 pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[var(--bg-primary)] via-[var(--bg-primary)]/90 to-[var(--bg-primary)]/50 pointer-events-none"
      />

      {/* Top Corner Theme Switch */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 pt-6 flex justify-end">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--bg-card)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Dark Mode</span>
            </>
          )}
        </button>
      </div>

      {/* Left-Third Focused Title Composition */}
      <section className="relative z-10 w-full max-w-6xl mx-auto px-6 py-12 my-auto">
        <div className="max-w-lg rounded-[16px] p-7 sm:p-9 bg-[var(--bg-card)]/95 border border-[var(--border-default)] shadow-[var(--shadow-card)]">
          {/* Bespoke SVG Crest */}
          <svg
            viewBox="0 0 44 30"
            className="w-11 h-7 mb-5 text-[var(--accent-primary)]"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="2"
              y="3"
              width="40"
              height="24"
              rx="4"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path d="M14 3V27" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" />
            <circle cx="28" cy="15" r="4.5" stroke="#ff6b9d" strokeWidth="1.6" />
          </svg>

          <h1
            className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)]"
            style={{textWrap: 'balance'}}
          >
            Velvet Ledger
          </h1>

          <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            A co-signed half-million note, daily harbor schedules, and an undercover climb
            through the ranks of a private women’s salon.
          </p>

          <div className="mt-7 pt-6 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3">
            {latestSave ? (
              <>
                <button
                  type="button"
                  data-start="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onContinueLatest();
                  }}
                  className="min-h-[42px] px-5 py-2 rounded-[10px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] font-semibold text-sm hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Continue Game
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onStartNew();
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-[10px] bg-[var(--bg-tertiary)] hover:bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[var(--text-primary)] font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  New Game
                </button>
              </>
            ) : (
              <button
                type="button"
                data-start="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onStartNew();
                }}
                className="min-h-[42px] px-6 py-2 rounded-[10px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] font-semibold text-sm hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Game
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenLoad();
              }}
              className="min-h-[42px] px-4 py-2 rounded-[10px] bg-transparent hover:bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-[var(--accent-primary)] font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Load Save
            </button>
          </div>

          {latestSave && (
            <p className="mt-4 text-xs text-[var(--text-muted)] tabular-nums">
              Latest: {latestSave.locationName} · Day {latestSave.day} · {latestSave.timeSlot} · $
              {latestSave.debt.toLocaleString('en-US')} owed
            </p>
          )}
        </div>
      </section>

      <footer className="relative z-10 w-full max-w-6xl mx-auto px-6 pb-5">
        <p className="text-xs text-[var(--text-muted)]">
          Enter or Space to Start · Keys 1–9 for Choices · Esc for Settings
        </p>
      </footer>
    </main>
  );
}
