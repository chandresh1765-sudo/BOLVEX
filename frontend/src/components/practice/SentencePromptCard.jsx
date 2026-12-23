import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { LiquidGlassButton } from '../LiquidGlassButton';

export function SentencePromptCard({
  sentences,
  currentIndex,
  language,
  onPrev,
  onNext,
  onRepeat,
}) {
  const [repeatPulse, setRepeatPulse] = useState(false);

  const total = sentences.length;
  const currentSentence = sentences[currentIndex] || '';
  const progressPercent = total > 0 ? Math.round(((currentIndex + 1) / total) * 100) : 0;

  const handleRepeatClick = () => {
    setRepeatPulse(true);
    onRepeat();
    setTimeout(() => setRepeatPulse(false), 450);
  };

  return (
    <section
      aria-labelledby="sentence-prompt-heading"
      className="dashboard-card overflow-hidden rounded-xl border border-[#1F1F1F] bg-[#0A0A0A]"
    >
      {/* Header + Progress bar */}
      <div className="border-b border-[#1F1F1F] px-5 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h2
              id="sentence-prompt-heading"
              className="text-xs font-semibold uppercase tracking-[0.06em] text-[#A1A1AA]"
            >
              Read Aloud
            </h2>
            <span className="rounded border border-[#2A2A2A] bg-[#0A0A0A] px-2 py-0.5 text-[11px] font-medium text-[#D4D4D8]">
              {language}
            </span>
          </div>

          <span className="text-xs font-medium text-[#A1A1AA] tabular-nums">
            Sentence <span className="text-[#FAFAFA]">{currentIndex + 1}</span> of {total}
          </span>
        </div>

        <div
          className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#171717]"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Sentence progress"
        >
          <div
            className="h-full rounded-full bg-[#3B82F6] transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Active Sentence Display */}
      <div
        className={`flex min-h-[128px] items-center px-5 py-6 sm:px-7 transition-colors duration-300 ${
          repeatPulse ? 'bg-[#111111]' : 'bg-transparent'
        }`}
      >
        <p
          key={`${currentIndex}-${language}`}
          className="animate-panel-in text-lg sm:text-[22px] font-medium leading-[1.55] tracking-[-0.01em] text-[#FAFAFA]"
        >
          &ldquo;{currentSentence}&rdquo;
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#1F1F1F] bg-[#050505] px-5 py-3.5 sm:px-6">
        <LiquidGlassButton
          type="button"
          variant="clear"
          useWebGL={false}
          borderRadius={8}
          onClick={onPrev}
          disabled={currentIndex === 0}
          contentClassName="gap-1.5"
          className="px-3.5 py-2 text-xs font-medium text-[#FAFAFA]"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Previous</span>
        </LiquidGlassButton>

        <LiquidGlassButton
          type="button"
          variant="clear"
          useWebGL={false}
          borderRadius={8}
          onClick={handleRepeatClick}
          contentClassName="gap-1.5"
          className="px-3.5 py-2 text-xs font-medium text-[#FAFAFA]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Repeat Sentence</span>
        </LiquidGlassButton>

        <LiquidGlassButton
          type="button"
          variant="primary"
          borderRadius={8}
          onClick={onNext}
          disabled={currentIndex >= total - 1}
          contentClassName="gap-1.5"
          className="px-4 py-2 text-xs font-medium text-white"
        >
          <span>Next Sentence</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </LiquidGlassButton>
      </div>
    </section>
  );
}
