import { useEffect } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { SESSION_DURATIONS } from '../../constants/practiceConfig';

export function StartPracticeModal({ payload, onClose }) {
  useEffect(() => {
    if (!payload) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [payload, onClose]);

  if (!payload) return null;

  const durationLabel =
    SESSION_DURATIONS.find((d) => d.value === payload.durationMinutes)?.fullLabel ||
    `${payload.durationMinutes} minutes`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="start-practice-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-[3px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="animate-panel-in relative z-10 w-full max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--success-text)]" aria-hidden="true" />
            <h2
              id="start-practice-modal-title"
              className="text-sm font-semibold text-[var(--text-primary)]"
            >
              Practice Configuration Saved
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="flex items-start gap-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-3 text-xs leading-relaxed text-[var(--accent-text)]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
            <p>
              The live practice room will be implemented in the next development
              phase. Your selected configuration has been validated and saved so
              it is ready to pass into your future session.
            </p>
          </div>

          <dl className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] text-xs">
            <div className="flex items-center justify-between gap-4 px-3.5 py-2.5">
              <dt className="text-[var(--text-muted)]">Topic</dt>
              <dd className="text-right font-medium text-[var(--text-primary)]">
                {payload.topic}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-3.5 py-2.5">
              <dt className="text-[var(--text-muted)]">Duration</dt>
              <dd className="font-medium text-[var(--text-primary)] tabular-nums">
                {durationLabel}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-3.5 py-2.5">
              <dt className="text-[var(--text-muted)]">Language</dt>
              <dd className="font-medium text-[var(--text-primary)]">{payload.language}</dd>
            </div>
            <div className="px-3.5 py-2.5">
              <dt className="mb-1.5 text-[var(--text-muted)]">
                Selected Monitoring Modules ({payload.selectedModules.length})
              </dt>
              <dd className="flex flex-wrap gap-1.5">
                {payload.selectedModules.map((mod) => (
                  <span
                    key={mod.id}
                    className="rounded border border-[var(--border-strong)] bg-[var(--surface-hover)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
                  >
                    {mod.label.replace(' Monitoring', '')}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex justify-end border-t border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="btn-cta-glow rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8]"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
