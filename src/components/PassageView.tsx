import {useState, FormEvent} from 'react';
import {ChevronRight, Lock} from 'lucide-react';
import type {Choice, RenderedPassage} from '../engine/types';

interface PassageViewProps {
  passage: RenderedPassage;
  lastChanges: string[];
  onSelectChoice: (choice: Choice) => void;
  onSubmitTextInput?: (field: string, value: string, nextPassageId: string) => void;
}

export function PassageView({
  passage,
  lastChanges,
  onSelectChoice,
  onSubmitTextInput,
}: PassageViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [lastImgSrc, setLastImgSrc] = useState<string | undefined>(passage.sceneImage);
  const [inputValue, setInputValue] = useState('');

  if (passage.sceneImage !== lastImgSrc) {
    setLastImgSrc(passage.sceneImage);
    setImgFailed(false);
  }

  let availableCounter = 0;

  const handleInputSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!passage.inputPrompt || !onSubmitTextInput) return;
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onSubmitTextInput(
      passage.inputPrompt.field,
      trimmed,
      passage.inputPrompt.nextPassageId,
    );
    setInputValue('');
  };

  return (
    <article
      className="w-full max-w-[68ch] mx-auto"
      data-passage-id={passage.id}
    >
      {/* Optional Scene Visual */}
      {passage.sceneImage && !imgFailed && (
        <figure className="mb-6 overflow-hidden rounded border border-[#D6D6D6] dark:border-[#333333] bg-[#EAEAEA] dark:bg-[#1A1A1A]">
          <div className="relative aspect-[16/6] w-full">
            <img
              src={passage.sceneImage}
              alt={passage.location || passage.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </figure>
      )}

      {/* Passage Header */}
      <header className="mb-6 pb-4 border-b border-[#DCDCDC] dark:border-[#2E2E2E]">
        {passage.location && (
          <p className="text-xs font-medium tracking-wide uppercase text-[#5E5E5E] dark:text-[#9E9E9E] mb-1.5">
            {passage.location}
          </p>
        )}
        <h1
          className="font-display text-3xl sm:text-4xl font-semibold text-[#111111] dark:text-[#F2F2F2] leading-tight"
          style={{textWrap: 'balance'}}
        >
          {passage.title}
        </h1>
      </header>

      {/* Passage Prose */}
      <div className="space-y-4 font-serif text-[17px] leading-[1.72] text-[#222222] dark:text-[#E5E5E5]">
        {passage.paragraphs.map((para, idx) => (
          <p key={`${passage.id}-p-${idx}`}>{para}</p>
        ))}
      </div>

      {/* Subtle Stat/Inventory Feedback */}
      {lastChanges.length > 0 && (
        <div
          aria-live="polite"
          className="mt-6 pt-3.5 border-t border-[#E5E5E5] dark:border-[#2A2A2A] text-xs text-[#2457B3] dark:text-[#78A6F5]"
        >
          {lastChanges.join(' · ')}
        </div>
      )}

      {/* Diegetic Text Input (e.g. player naming) */}
      {passage.inputPrompt && (
        <form
          onSubmit={handleInputSubmit}
          className="mt-7 pt-5 border-t border-[#DCDCDC] dark:border-[#2E2E2E]"
        >
          <label
            htmlFor="passage-text-input"
            className="block text-sm font-medium text-[#5E5E5E] dark:text-[#9E9E9E] mb-2"
          >
            {passage.inputPrompt.placeholder || 'Enter your response…'}
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="passage-text-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={passage.inputPrompt.placeholder || '…'}
              autoComplete="given-name"
              autoFocus
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded border border-[#D4D4D4] dark:border-[#333333] bg-white dark:bg-[#191919] text-[#111111] dark:text-[#F2F2F2] font-sans text-[15px] focus:outline-none focus:ring-2 focus:ring-[#2457B3] dark:focus:ring-[#6897E8] focus:border-transparent"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="min-h-[44px] px-5 py-2.5 rounded bg-[#2457B3] dark:bg-[#3B6FD4] hover:bg-[#1A3F8A] dark:hover:bg-[#4A7DE0] disabled:opacity-40 disabled:cursor-not-allowed text-white font-sans text-[15px] font-medium transition-colors"
            >
              {passage.inputPrompt.buttonLabel || 'Confirm'}
            </button>
          </div>
        </form>
      )}

      {/* SugarCube-Style Choice Links */}
      <section aria-label="Story Choices" className="mt-7 pt-5 border-t border-[#DCDCDC] dark:border-[#2E2E2E]">
        <div className="space-y-2.5">
          {passage.choices.map((item) => {
            if (item.available) {
              availableCounter += 1;
              const num = availableCounter;
              return (
                <button
                  key={item.choice.id}
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSelectChoice(item.choice);
                  }}
                  className="group w-full text-left min-h-[44px] px-4 py-3 bg-white dark:bg-[#191919] hover:bg-[#F2F6FC] dark:hover:bg-[#212631] border border-[#D4D4D4] dark:border-[#333333] hover:border-[#2457B3] dark:hover:border-[#6897E8] rounded flex items-baseline gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2457B3] dark:focus-visible:outline-[#6897E8]"
                >
                  <ChevronRight
                    className="w-4 h-4 text-[#2457B3] dark:text-[#78A6F5] shrink-0 translate-y-0.5"
                    aria-hidden="true"
                  />
                  <span className="font-sans text-xs font-semibold text-[#5E5E5E] dark:text-[#9E9E9E] tabular-nums shrink-0">
                    {num}.
                  </span>
                  <span className="font-sans text-[15px] font-medium leading-snug text-[#1E50A8] dark:text-[#78A6F5] group-hover:underline underline-offset-2">
                    {item.choice.label}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={item.choice.id}
                type="button"
                disabled
                className="w-full text-left min-h-[44px] px-4 py-3 bg-[#F3F3F3] dark:bg-[#151515] border border-[#E0E0E0] dark:border-[#282828] rounded flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4 opacity-65 cursor-not-allowed"
              >
                <span className="flex items-baseline gap-2.5">
                  <Lock className="w-3.5 h-3.5 text-[#777777] dark:text-[#888888] shrink-0 translate-y-0.5" aria-hidden="true" />
                  <span className="font-sans text-[14px] leading-snug text-[#666666] dark:text-[#999999]">
                    {item.choice.label}
                  </span>
                </span>
                {item.lockedReason && (
                  <span className="font-sans text-xs text-[#8A5A19] dark:text-[#D4A056] shrink-0 sm:text-right pl-6 sm:pl-0">
                    {item.lockedReason}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </article>
  );
}
