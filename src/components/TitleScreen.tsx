import {useEffect, useState} from 'react';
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
  const [panel, setPanel] = useState<'main' | 'disclaimer'>('main');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (panel !== 'main') return;
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        if (latestSave) onContinueLatest();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [latestSave, onContinueLatest, panel]);

  return (
    <main className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[var(--bg-primary)] text-[var(--text-primary)]">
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

      <div className="relative z-10 flex-1 flex items-center px-6 py-10">
        <div className="w-full max-w-6xl mx-auto">
          {panel === 'main' ? (
            <div className="max-w-xl space-y-8">
              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-primary)] font-semibold">
                  Lower Harbor · Life Sim
                </p>
                <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-[var(--text-primary)]">
                  Velvet Ledger
                </h1>
                <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                  Andrew has a tiny apartment, a pizza job, and a week that is about to stop being ordinary.
                  What comes after is adult, messy, and not always kind.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setPanel('disclaimer')}
                  className="min-h-[44px] px-5 rounded-[10px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] text-sm font-semibold cursor-pointer hover:opacity-90"
                >
                  New Game
                </button>
                {latestSave && (
                  <button
                    type="button"
                    onClick={onContinueLatest}
                    className="min-h-[44px] px-5 rounded-[10px] bg-[var(--bg-card)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] text-sm font-semibold cursor-pointer"
                  >
                    Continue
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenLoad}
                  className="min-h-[44px] px-5 rounded-[10px] bg-[var(--bg-card)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] text-sm font-medium cursor-pointer"
                >
                  Load Game
                </button>
              </div>

              <p className="text-[11px] text-[var(--text-muted)] max-w-md leading-relaxed">
                Includes sexual content, coercion themes, debt pressure, and identity play.
                Intended for adults only.
              </p>
            </div>
          ) : (
            <div className="max-w-lg rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-default)] p-6 sm:p-8 space-y-5 shadow-xl">
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[var(--accent-secondary)]">
                  Content notice
                </p>
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  This is an adults-only game
                </h2>
              </div>
              <div className="space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                <p>
                  <strong className="text-[var(--text-primary)]">Velvet Ledger</strong> is
                  fiction for adults. It includes explicit sexual content, feminization,
                  power imbalance, crime, and situations that can feel uncomfortable on
                  purpose.
                </p>
                <p>
                  Nothing here is a guide to real life. Characters who pressure or exploit
                  others are not role models. If that kind of material is not for you,
                  this is a good place to stop.
                </p>
                <p className="text-[var(--text-primary)] font-medium">
                  You must be 18 or older to continue.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={onStartNew}
                  className="min-h-[44px] px-5 rounded-[10px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] text-sm font-semibold cursor-pointer hover:opacity-90"
                >
                  I am 18 or older — start
                </button>
                <button
                  type="button"
                  onClick={() => setPanel('main')}
                  className="min-h-[44px] px-5 rounded-[10px] bg-[var(--bg-tertiary)] border border-[var(--border-subtle)] text-sm font-medium cursor-pointer hover:bg-[var(--bg-elevated)]"
                >
                  Go back
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="relative z-10 px-6 pb-6 text-[11px] text-[var(--text-muted)]">
        Local saves stay in this browser. No account required.
      </div>
    </main>
  );
}
