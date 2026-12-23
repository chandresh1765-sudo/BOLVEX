import {
  AlertCircle,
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
        dot: 'bg-[#22C55E]',
        text: 'text-[#4ADE80]',
        border: 'border-[#166534]/50 bg-[#052E16]/30',
      };
    case 'warning':
      return {
        dot: 'bg-[#F59E0B]',
        text: 'text-[#FCD34D]',
        border: 'border-[#92400E]/50 bg-[#451A03]/30',
      };
    case 'not_detected':
    case 'neutral':
      return {
        dot: 'bg-[#60A5FA]',
        text: 'text-[#D4D4D8]',
        border: 'border-[#1F1F1F] bg-[#0A0A0A]',
      };
    case 'idle':
    default:
      return {
        dot: 'bg-[#64748B]',
        text: 'text-[#A1A1AA]',
        border: 'border-[#1F1F1F] bg-[#050505]',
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

  function resolveVisionSignal(moduleId) {
    if (sessionPhase === 'ready') {
      return { status: 'idle', label: 'Starts when session begins' };
    }
    if (sessionPhase === 'paused') {
      return { status: 'idle', label: 'Paused' };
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
      className="dashboard-card rounded-xl border border-[#1F1F1F] bg-[#0A0A0A] overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#1F1F1F] px-5 py-3.5">
        <h2
          id="live-feedback-heading"
          className="text-sm font-semibold tracking-[-0.01em] text-[#FAFAFA]"
        >
          Live Feedback
        </h2>
        <span className="rounded border border-[#2A2A2A] bg-[#0A0A0A] px-2 py-0.5 text-[11px] font-medium text-[#D4D4D8] tabular-nums">
          {activeModules.length} active
        </span>
      </div>

      {visionModelError && (
        <div className="flex items-start gap-2 border-b border-[#92400E]/50 bg-[#451A03]/35 px-4 py-2.5 text-[11px] leading-relaxed text-[#FDE68A]">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24]" aria-hidden="true" />
          <span>{visionModelError}</span>
        </div>
      )}

      <div className="space-y-3 p-4">
        {activeModules.map((mod) => {
          const Icon = MODULE_ICONS[mod.id] || Eye;

          if (mod.id === 'voiceAndSpeech') {
            const voiceStatus =
              sessionPhase === 'ready'
                ? 'idle'
                : sessionPhase === 'paused'
                  ? 'idle'
                  : voiceMetrics.isSpeaking
                    ? 'good'
                    : voiceMetrics.statusLabel === 'Long pause detected'
                      ? 'warning'
                      : 'neutral';
            const style = getBadgeClasses(voiceStatus);

            return (
              <div
                key={mod.id}
                className={`rounded-lg border p-3.5 transition-colors duration-200 ${style.border}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
                    <Icon className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                    Voice &amp; Speech
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${style.dot}`}
                    aria-hidden="true"
                  />
                </div>

                <p className={`mt-2 text-xs font-medium ${style.text}`}>
                  {sessionPhase === 'ready'
                    ? 'Starts when session begins'
                    : voiceMetrics.statusLabel}
                </p>

                {/* Real-time microphone level meter */}
                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between text-[10px] text-[#A1A1AA]">
                    <span>Mic level</span>
                    <span className="tabular-nums">{voiceMetrics.level}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#171717]">
                    <div
                      className={`h-full rounded-full transition-all duration-100 ${
                        voiceMetrics.isSpeaking ? 'bg-[#22C55E]' : 'bg-[#3B82F6]'
                      }`}
                      style={{ width: `${voiceMetrics.level}%` }}
                    />
                  </div>
                </div>

                {/* Real measured voice stats */}
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#1F1F1F]/80 pt-2.5 text-center">
                  <div>
                    <p className="text-xs font-semibold text-[#FAFAFA] tabular-nums">
                      {voiceMetrics.speakingSeconds}s
                    </p>
                    <p className="text-[10px] text-[#71717A]">Speaking</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#FAFAFA] tabular-nums">
                      {voiceMetrics.speechApiSupported
                        ? voiceMetrics.wpm > 0
                          ? voiceMetrics.wpm
                          : '—'
                        : 'N/A'}
                    </p>
                    <p className="text-[10px] text-[#71717A]">WPM</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#FAFAFA] tabular-nums">
                      {voiceMetrics.speechApiSupported
                        ? voiceMetrics.fillerCount
                        : 'N/A'}
                    </p>
                    <p className="text-[10px] text-[#71717A]">Fillers</p>
                  </div>
                </div>

                {voiceMetrics.transcriptSnippet && (
                  <p className="mt-2.5 truncate rounded border border-[#1F1F1F] bg-[#0A0A0A] px-2.5 py-1.5 text-[11px] italic text-[#A1A1AA]">
                    &ldquo;{voiceMetrics.transcriptSnippet}&rdquo;
                  </p>
                )}
              </div>
            );
          }

          const signal = resolveVisionSignal(mod.id);
          const style = getBadgeClasses(signal.status);

          return (
            <div
              key={mod.id}
              className={`rounded-lg border p-3.5 transition-colors duration-200 ${style.border}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
                  <Icon className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                  {mod.label.replace(' Monitoring', '')}
                </span>
                <span
                  className={`h-2 w-2 rounded-full ${style.dot}`}
                  aria-hidden="true"
                />
              </div>
              <p className={`mt-1.5 text-xs font-medium ${style.text}`}>
                {signal.label}
              </p>
            </div>
          );
        })}
      </div>

      {disabledCount > 0 && (
        <div className="border-t border-[#1F1F1F] bg-[#050505] px-5 py-2.5 text-[11px] text-[#71717A]">
          {disabledCount} monitoring {disabledCount === 1 ? 'module' : 'modules'} turned off in your dashboard setup.
        </div>
      )}
    </aside>
  );
}
