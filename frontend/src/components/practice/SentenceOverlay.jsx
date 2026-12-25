import { CheckCircle2, Mic, MicOff } from 'lucide-react';

export function SentenceOverlay({
  sentence,
  currentIndex,
  language,
  completed,
  active,
  micEnabled,
  speechSupported,
}) {
  if (!sentence) return null;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-3 pb-3 sm:px-5 sm:pb-4">
      <div
        aria-live="polite"
        className={`w-full max-w-3xl rounded-xl border px-4 py-3 text-center shadow-xl backdrop-blur-md transition-colors duration-300 sm:px-5 sm:py-3.5 ${
          completed || allDone
            ? 'border-[var(--success-border)]/70 bg-black/70'
            : 'border-white/15 bg-black/65'
        }`}
      >
        {/* Sentence number + status (no fixed limit) */}
        <div className="mb-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] font-medium text-white/75">
          <span className="tabular-nums">
            Sentence <span className="font-semibold text-white">{currentIndex + 1}</span>
          </span>
          <span aria-hidden="true" className="text-white/40">·</span>
          <span>{language}</span>

          {completed && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--success-border)]/60 bg-[var(--success-bg)]/60 px-2 py-0.5 text-[10px] font-semibold text-[var(--success-text)]">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Nice work — next sentence
            </span>
          )}

          {!completed && active && (
            <span className="inline-flex items-center gap-1 text-white/65">
              {micEnabled ? (
                <Mic className="h-3 w-3 text-[var(--success-text)]" aria-hidden="true" />
              ) : (
                <MicOff className="h-3 w-3 text-[var(--danger-text)]" aria-hidden="true" />
              )}
              {!speechSupported
                ? 'Speech recognition unavailable in this browser'
                : !micEnabled
                  ? 'Unmute microphone to continue'
                  : 'Read aloud to continue'}
            </span>
          )}
        </div>

        {/* Spoken prompt */}
        <p
          key={`${currentIndex}-${sentence}`}
          className={`animate-panel-in text-base font-medium leading-snug tracking-[-0.01em] sm:text-xl md:text-[26px] ${
            completed ? 'text-[var(--success-text)]' : 'text-white'
          }`}
        >
          &ldquo;{sentence}&rdquo;
        </p>
      </div>
    </div>
  );
}
