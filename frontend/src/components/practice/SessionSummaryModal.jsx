import { CheckCircle2, RotateCcw } from 'lucide-react';
import { LiquidGlassButton } from '../LiquidGlassButton';

function formatElapsed(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function SessionSummaryModal({
  open,
  topic,
  language,
  languageLevel,
  elapsedSeconds,
  sentencesPractised,
  repeatCount,
  voiceMetrics,
  visionSignals,
  moduleFlags,
  onPracticeAgain,
  onExitToDashboard,
}) {
  if (!open) return null;

  const eyeContactRatio =
    moduleFlags?.eyeContact && visionSignals.totalFaceFrames >= 5
      ? Math.round(
          (visionSignals.eyeContactFrames / visionSignals.totalFaceFrames) * 100
        )
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-summary-title"
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-[3px]"
        aria-hidden="true"
      />

      <div className="animate-panel-in relative z-10 w-full max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] overflow-hidden">
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-6 py-4">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--success-text)]" aria-hidden="true" />
          <div>
            <h2
              id="session-summary-title"
              className="text-sm font-semibold text-[var(--text-primary)]"
            >
              Practice Session Complete
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {topic} · {language}
              {languageLevel ? ` · ${languageLevel}` : ''}
            </p>
          </div>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5">
              <p className="text-[11px] text-[var(--text-muted)]">Session Duration</p>
              <p className="mt-1 text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                {formatElapsed(elapsedSeconds)}
              </p>
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5">
              <p className="text-[11px] text-[var(--text-muted)]">Sentences Covered</p>
              <p className="mt-1 text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                {sentencesPractised}
              </p>
            </div>

            {moduleFlags?.voiceAndSpeech && (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Active Speaking</p>
                <p className="mt-1 text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                  {voiceMetrics.speakingSeconds}s
                </p>
              </div>
            )}

            {eyeContactRatio !== null ? (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Camera Gaze</p>
                <p className="mt-1 text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                  {eyeContactRatio}%
                </p>
              </div>
            ) : (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Repeats Used</p>
                <p className="mt-1 text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                  {repeatCount}
                </p>
              </div>
            )}
          </div>

          {moduleFlags?.voiceAndSpeech && voiceMetrics.speechApiSupported && (
            <dl className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] text-xs">
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-[var(--text-muted)]">Estimated speaking pace</dt>
                <dd className="font-medium text-[var(--text-primary)] tabular-nums">
                  {voiceMetrics.wpm > 0 ? `${voiceMetrics.wpm} WPM` : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-[var(--text-muted)]">Filler words detected</dt>
                <dd className="font-medium text-[var(--text-primary)] tabular-nums">
                  {voiceMetrics.fillerCount}
                </dd>
              </div>
            </dl>
          )}

          <p className="text-[11px] leading-relaxed text-[var(--text-subtle)]">
            All measurements above were calculated locally in your browser during this
            session. No video or audio was recorded or uploaded.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-3.5">
          <LiquidGlassButton
            type="button"
            variant="clear"
            useWebGL={false}
            borderRadius={8}
            onClick={onPracticeAgain}
            contentClassName="gap-1.5"
            className="px-3.5 py-2 text-xs font-medium text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Practice Again</span>
          </LiquidGlassButton>
          <LiquidGlassButton
            type="button"
            variant="primary"
            borderRadius={8}
            onClick={onExitToDashboard}
            className="px-4 py-2 text-xs font-medium text-white"
          >
            Back to Dashboard
          </LiquidGlassButton>
        </div>
      </div>
    </div>
  );
}
