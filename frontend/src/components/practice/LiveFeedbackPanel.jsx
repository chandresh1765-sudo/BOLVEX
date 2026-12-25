import {
  AlertCircle,
  Camera,
  Eye,
  Mic,
  PersonStanding,
  ScanFace,
  Smile,
} from 'lucide-react';
import { MONITORING_MODULES } from '../../constants/practiceConfig';

const MODULE_ICONS = {
  eyeContact: Eye,
  lipMovement: Smile,
  facialExpression: ScanFace,
  bodyLanguage: PersonStanding,
  voiceAndSpeech: Mic,
};

function getBadgeClasses(status) {
  switch (status) {
    case 'good':
      return {
        dot: 'bg-[var(--success-text)]',
        text: 'text-[var(--success-text)]',
        border: 'border-[var(--success-border)]/50 bg-[var(--success-bg)]/30',
      };
    case 'warning':
      return {
        dot: 'bg-[var(--warning-icon)]',
        text: 'text-[var(--warning-strong)]',
        border: 'border-[var(--warning-border)]/50 bg-[var(--warning-bg)]/30',
      };
    case 'not_detected':
    case 'neutral':
      return {
        dot: 'bg-[var(--accent-link)]',
        text: 'text-[var(--text-body)]',
        border: 'border-[var(--border-subtle)] bg-[var(--surface)]',
      };
    case 'idle':
    default:
      return {
        dot: 'bg-[var(--text-subtle)]',
        text: 'text-[var(--text-muted)]',
        border: 'border-[var(--border-subtle)] bg-[var(--surface-muted)]',
      };
  }
}

export function LiveFeedbackPanel({
  moduleFlags,
  visionSignals,
  visionModelState,
  visionModelError,
  voiceMetrics,
  sessionPhase,
  cameraActive,
}) {
  const activeModules = MONITORING_MODULES.filter((m) => Boolean(moduleFlags?.[m.id]));
  const disabledCount = MONITORING_MODULES.length - activeModules.length;
  const voiceModule = activeModules.find((m) => m.id === 'voiceAndSpeech');
  const otherModules = activeModules.filter((m) => m.id !== 'voiceAndSpeech');

  const bodyLabel = visionSignals?.bodyLanguage?.label || '';
  const captureNote = !cameraActive
    ? 'Face, shoulders & gestures (when camera is on)'
    : bodyLabel.includes('Step back') || bodyLabel.includes('not visible')
      ? 'Face only — step back to show shoulders & gestures'
      : bodyLabel.includes('gestures visible')
        ? 'Face, shoulders & hand gestures'
        : 'Face & upper body · step back for full body';

  function resolveVisionSignal(moduleId) {
    if (sessionPhase === 'ready') {
      return { status: 'idle', label: 'Starts when session begins' };
    }
    if (!cameraActive) {
      return { status: 'idle', label: 'Camera off' };
    }
    if (visionModelState === 'loading') {
      return { status: 'idle', label: 'Loading on-device model...' };
    }
    if (visionModelState === 'error') {
      return { status: 'idle', label: 'Model unavailable' };
    }
    return visionSignals[moduleId] || { status: 'idle', label: 'Analysing...' };
  }

  return (
    <aside
      aria-labelledby="live-feedback-heading"
      className="dashboard-card rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3 py-2">
        <h2
          id="live-feedback-heading"
          className="text-[11px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]"
        >
          Live Feedback
        </h2>
        <span className="rounded border border-[var(--border-strong)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-body)] tabular-nums">
          {activeModules.length} active
        </span>
      </div>

      {visionModelError && (
        <div className="flex items-start gap-2 border-b border-[var(--warning-border)]/50 bg-[var(--warning-bg)]/35 px-3 py-2 text-[11px] leading-relaxed text-[var(--warning-text)]">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--warning-icon)]" aria-hidden="true" />
          <span>{visionModelError}</span>
        </div>
      )}

      <div className="space-y-1.5 p-2.5">
        {voiceModule && (
          <div
            className={`rounded-lg border p-2.5 transition-colors duration-200 ${
              getBadgeClasses(
                sessionPhase === 'ready'
                  ? 'idle'
                  : voiceMetrics.isSpeaking
                    ? 'good'
                    : voiceMetrics.statusLabel === 'Long pause detected'
                      ? 'warning'
                      : 'neutral'
              ).border
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[11px] font-medium text-[var(--text-primary)]">
                <Mic className="h-3.5 w-3.5 text-[var(--accent-link)]" aria-hidden="true" />
                Voice &amp; Speech
              </span>
              <span
                className={`h-2 w-2 rounded-full ${
                  getBadgeClasses(
                    sessionPhase === 'ready'
                      ? 'idle'
                      : voiceMetrics.isSpeaking
                        ? 'good'
                        : voiceMetrics.statusLabel === 'Long pause detected'
                          ? 'warning'
                          : 'neutral'
                  ).dot
                }`}
                aria-hidden="true"
              />
            </div>

            <p
              className={`mt-1 text-[11px] font-medium ${
                getBadgeClasses(
                  sessionPhase === 'ready'
                    ? 'idle'
                    : voiceMetrics.isSpeaking
                      ? 'good'
                      : voiceMetrics.statusLabel === 'Long pause detected'
                        ? 'warning'
                        : 'neutral'
                ).text
              }`}
            >
              {sessionPhase === 'ready' ? 'Starts when session begins' : voiceMetrics.statusLabel}
            </p>

            {/* Real-time microphone level meter */}
            <div className="mt-2">
              <div className="mb-1 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                <span>Mic level</span>
                <span className="tabular-nums">{voiceMetrics.level}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-hover)]">
                <div
                  className={`h-full rounded-full transition-all duration-100 ${
                    voiceMetrics.isSpeaking ? 'bg-[var(--success-text)]' : 'bg-[#3B82F6]'
                  }`}
                  style={{ width: `${voiceMetrics.level}%` }}
                />
              </div>
            </div>

            {/* Real measured voice stats */}
            <div className="mt-2 grid grid-cols-3 gap-1 border-t border-[var(--border-subtle)]/80 pt-2 text-center">
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                  {voiceMetrics.speakingSeconds}s
                </p>
                <p className="text-[10px] text-[var(--text-subtle)]">Speaking</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                  {voiceMetrics.speechApiSupported
                    ? voiceMetrics.wpm > 0
                      ? voiceMetrics.wpm
                      : '—'
                    : 'N/A'}
                </p>
                <p className="text-[10px] text-[var(--text-subtle)]">WPM</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                  {voiceMetrics.speechApiSupported ? voiceMetrics.fillerCount : 'N/A'}
                </p>
                <p className="text-[10px] text-[var(--text-subtle)]">Fillers</p>
              </div>
            </div>

            {voiceMetrics.transcriptSnippet && (
              <p className="mt-2 truncate rounded border border-[var(--border-subtle)] bg-[var(--surface)] px-2 py-1 text-[10px] italic text-[var(--text-muted)]">
                &ldquo;{voiceMetrics.transcriptSnippet}&rdquo;
              </p>
            )}
          </div>
        )}

        {/* Compact grid on bottom (small screens), single column on right sidebar */}
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
          {otherModules.map((mod) => {
            const Icon = MODULE_ICONS[mod.id] || Eye;
            const signal = resolveVisionSignal(mod.id);
            const style = getBadgeClasses(signal.status);

            return (
              <div
                key={mod.id}
                className={`rounded-lg border p-2 transition-colors duration-200 ${style.border}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-primary)]">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
                    <span className="truncate">{mod.label.replace(' Monitoring', '')}</span>
                  </span>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`}
                    aria-hidden="true"
                  />
                </div>
                <p className={`mt-1 truncate text-[10px] font-medium ${style.text}`}>
                  {signal.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-[10px] leading-relaxed text-[var(--text-subtle)]">
        <p className="flex items-start gap-1.5">
          <Camera className="mt-0.5 h-3 w-3 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
          <span>
            <span className="font-medium text-[var(--text-muted)]">Camera capture:</span>{' '}
            {captureNote}
          </span>
        </p>
        <p className="mt-1 pl-[18px]">
          Language &amp; speech feedback uses your mic; eye contact, expression &amp; body language use the camera.
        </p>
      </div>

      {disabledCount > 0 && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-1.5 text-[10px] text-[var(--text-subtle)]">
          {disabledCount} monitoring {disabledCount === 1 ? 'module' : 'modules'} turned off in your dashboard setup.
        </div>
      )}
    </aside>
  );
}
