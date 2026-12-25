import { AlertCircle, CheckCircle2, Cloud, Loader2, RotateCcw } from 'lucide-react';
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
  scores,
  feedback,
  saveState,
  saveError,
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

  const overallScore =
    typeof scores?.overallScore === 'number' ? scores.overallScore : null;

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

      <div className="animate-panel-in relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--surface)]">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--success-text)]" aria-hidden="true" />
            <div className="min-w-0">
              <h2
                id="session-summary-title"
                className="text-sm font-semibold text-[var(--text-primary)]"
              >
                Practice Session Complete
              </h2>
              <p className="truncate text-xs text-[var(--text-muted)]">
                {topic} · {language}
                {languageLevel ? ` · ${languageLevel}` : ''}
              </p>
            </div>
          </div>

          {overallScore !== null && (
            <div className="shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                {overallScore}%
              </p>
              <p className="text-[9px] uppercase tracking-[0.06em] text-[var(--text-subtle)]">
                Score
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4 px-6 py-5">
          {/* Save status indicator */}
          {saveState === 'saving' && (
            <div className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-[11px] text-[var(--text-muted)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-link)]" aria-hidden="true" />
              <span>Saving session to Cloud Firestore...</span>
            </div>
          )}
          {saveState === 'saved' && (
            <div className="flex items-center gap-2 rounded-lg border border-[var(--success-border)]/50 bg-[var(--success-bg)]/40 px-3 py-2 text-[11px] text-[var(--success-text)]">
              <Cloud className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Session saved to your account.</span>
            </div>
          )}
          {saveState === 'local' && saveError && (
            <div
              className="flex items-start gap-2 rounded-lg border border-[var(--warning-border)]/60 bg-[var(--warning-bg)]/40 px-3 py-2 text-[11px] text-[var(--warning-text)]"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Saved locally on this device. {saveError}</span>
            </div>
          )}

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

          {feedback && (
            <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-3.5 text-xs">
              <p className="font-medium text-[var(--text-primary)]">
                Session Feedback
              </p>
              <p className="text-[var(--text-muted)] leading-relaxed">
                {feedback.summary}
              </p>
              {Array.isArray(feedback.highlights) && feedback.highlights.length > 0 && (
                <ul className="space-y-1 pt-1 text-[11px] text-[var(--success-text)]">
                  {feedback.highlights.slice(0, 2).map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              )}
              {Array.isArray(feedback.improvements) && feedback.improvements.length > 0 && (
                <ul className="space-y-1 pt-0.5 text-[11px] text-[var(--text-body)]">
                  {feedback.improvements.slice(0, 2).map((item) => (
                    <li key={item}>→ {item}</li>
                  ))}
                </ul>
              )}
            </div>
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
