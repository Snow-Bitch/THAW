import {useEffect} from 'react';
import {Moon, Sun} from 'lucide-react';
import type {SaveSlotData} from '../engine/types';

interface TitleScreenProps {
  theme: 'light' | 'dark';
  latestSave: SaveSlotData | null;
  onToggleTheme: () => void;
  onStartNew: () => void;
  onContinueLatest: () => void;
  onOpenLoadModal: () => void;
}

export function TitleScreen({
  theme,
  latestSave,
  onToggleTheme,
  onStartNew,
  onContinueLatest,
  onOpenLoadModal,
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
    <main className="min-h-screen w-full bg-[#FAFAFA] dark:bg-[#111111] text-[#1A1A1A] dark:text-[#EEEEEE] flex flex-col justify-between">
      {/* Top Bar with Theme Toggle */}
      <div className="w-full max-w-4xl mx-auto px-6 pt-6 flex justify-end">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="min-h-[38px] px-3.5 py-1.5 bg-white dark:bg-[#1C1C1C] hover:bg-[#EFEFEF] dark:hover:bg-[#282828] border border-[#D4D4D4] dark:border-[#353535] rounded text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[#78A6F5]" aria-hidden="true" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[#2457B3]" aria-hidden="true" />
              <span>Dark Mode</span>
            </>
          )}
        </button>
      </div>

      {/* Centered SugarCube-Inspired Story Cover */}
      <section className="w-full max-w-xl mx-auto px-6 py-12 my-auto">
        <div className="p-8 sm:p-10 bg-white dark:bg-[#181818] border border-[#D8D8D8] dark:border-[#303030] rounded-md">
          {/* SugarCube-style geometric emblem */}
          <svg
            viewBox="0 0 40 28"
            className="w-10 h-7 mb-5 text-[#2457B3] dark:text-[#78A6F5]"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="2"
              y="3"
              width="36"
              height="22"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path d="M12 3V25" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.6" />
            <circle cx="25" cy="14" r="4" stroke="currentColor" strokeWidth="1.5" />
          </svg>

          <h1
            className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#111111] dark:text-[#F5F5F5]"
            style={{textWrap: 'balance'}}
          >
            Velvet Ledger
          </h1>

          <p className="mt-3 font-serif text-base sm:text-[17px] text-[#4A4A4A] dark:text-[#C2C2C2] leading-relaxed">
            A co-signed debt, a missing parent, and an undercover climb through the
            ranks of a rival’s women-only casino.
          </p>

          <div className="mt-7 pt-6 border-t border-[#E5E5E5] dark:border-[#2C2C2C] flex flex-wrap items-center gap-3">
            {latestSave ? (
              <>
                <button
                  type="button"
                  data-start="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onContinueLatest();
                  }}
                  className="min-h-[42px] px-5 py-2 bg-[#2457B3] hover:bg-[#1D4896] dark:bg-[#4F7FD4] dark:hover:bg-[#6190E3] text-white font-sans text-sm font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Continue Story
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onStartNew();
                  }}
                  className="min-h-[42px] px-4 py-2 bg-[#F4F4F4] dark:bg-[#232323] hover:bg-[#E7E7E7] dark:hover:bg-[#2E2E2E] text-[#1A1A1A] dark:text-[#EEEEEE] border border-[#D0D0D0] dark:border-[#3A3A3A] font-sans text-sm font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  New Story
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
                className="min-h-[42px] px-6 py-2 bg-[#2457B3] hover:bg-[#1D4896] dark:bg-[#4F7FD4] dark:hover:bg-[#6190E3] text-white font-sans text-sm font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Begin Story
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenLoadModal();
              }}
              className="min-h-[42px] px-4 py-2 bg-transparent hover:bg-[#EFEFEF] dark:hover:bg-[#232323] text-[#2457B3] dark:text-[#78A6F5] border border-[#D0D0D0] dark:border-[#3A3A3A] font-sans text-sm font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Load Save
            </button>
          </div>

          {latestSave && (
            <p className="mt-4 text-xs text-[#666666] dark:text-[#9A9A9A] tabular-nums">
              Latest save: {latestSave.passageTitle} · Day {latestSave.day} · {latestSave.shift} · $
              {latestSave.debt.toLocaleString('en-US')}
            </p>
          )}
        </div>
      </section>

      <footer className="w-full max-w-4xl mx-auto px-6 pb-6 text-center">
        <p className="text-xs text-[#6E6E6E] dark:text-[#8A8A8A]">
          Enter or Space to Begin · Number Keys 1–4 for Choices
        </p>
      </footer>
    </main>
  );
}
