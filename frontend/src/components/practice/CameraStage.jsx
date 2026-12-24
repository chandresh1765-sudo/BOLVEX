import { useState } from 'react';
import {
  AlertCircle,
  Camera,
  CameraOff,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  Scan,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { getInitials } from '../../utils/validation';
import { LiquidGlassButton } from '../LiquidGlassButton';

export function CameraStage({
  media,
  sessionPhase, // 'ready' | 'active' | 'paused' | 'ended'
  onBeginSession,
  onRetryMedia,
  onContinueAudioOnly,
  onTogglePause,
  onFinishSession,
  visionModelState,
  user,
  selectedCount,
  durationMinutes,
}) {
  const [showGuide, setShowGuide] = useState(true);
  const initials = getInitials(user?.displayName, user?.email);

  const isStreaming = media.status === 'active' || media.status === 'audio_only';
  const showLiveVideo =
    media.status === 'active' && media.hasVideoTrack && media.cameraEnabled;

  return (
    <section
      aria-label="Live camera preview"
      className="dashboard-card overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-black"
    >
      {/* 16:9 Stage */}
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--surface)]">
        {/* Video element kept mounted so ref binding never drops the stream */}
        <video
          ref={media.bindVideoElement}
          autoPlay
          playsInline
          muted
          className={`h-full w-full -scale-x-100 object-cover transition-opacity duration-300 ${
            showLiveVideo ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Framing guide overlay for eye contact & body posture */}
        {showLiveVideo && showGuide && sessionPhase !== 'ended' && (
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            {/* Subtle corner framing brackets */}
            <div className="relative h-[78%] w-[64%] max-w-[540px]">
              <span className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-white/35 rounded-tl-md" />
              <span className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-white/35 rounded-tr-md" />
              <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-white/35 rounded-bl-md" />
              <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-white/35 rounded-br-md" />
              {/* Eye-line subtle tick */}
              <div className="absolute left-1/2 top-[28%] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#3B82F6]/65" />
            </div>
          </div>
        )}

        {/* Top status strip while streaming */}
        {isStreaming && sessionPhase !== 'ready' && (
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 bg-gradient-to-b from-black/80 via-black/30 to-transparent px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)]/90 px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] backdrop-blur-sm">
                <span
                  className={`h-2 w-2 rounded-full ${
                    sessionPhase === 'paused'
                      ? 'bg-[var(--warning-icon)]'
                      : 'bg-[var(--success-text)] animate-pulse'
                  }`}
                  aria-hidden="true"
                />
                {sessionPhase === 'paused' ? 'Paused' : 'Live session'}
              </span>

              {visionModelState === 'loading' && (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)]/90 px-2.5 py-1 text-[11px] text-[var(--text-body)] backdrop-blur-sm">
                  <Loader2 className="h-3 w-3 animate-spin text-[var(--accent-link)]" aria-hidden="true" />
                  Loading vision analysis...
                </span>
              )}
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 text-[11px] text-[var(--text-body)] backdrop-blur-sm">
              <ShieldCheck className="h-3 w-3 text-[var(--accent-link)]" aria-hidden="true" />
              Local only · Not recorded
            </span>
          </div>
        )}

        {/* Camera off / audio-only state */}
        {isStreaming && !showLiveVideo && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--surface)] px-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-lg font-semibold text-[var(--accent-text)]">
              {initials}
            </span>
            <p className="mt-4 text-sm font-medium text-[var(--text-primary)]">
              {media.status === 'audio_only'
                ? 'Audio-only practice mode'
                : 'Camera is turned off'}
            </p>
            <p className="mt-1 max-w-sm text-xs text-[var(--text-muted)]">
              {media.status === 'audio_only'
                ? 'Voice & speech monitoring remains active using your microphone.'
                : 'Turn your camera back on below to resume visual monitoring.'}
            </p>
          </div>
        )}

        {/* Pre-session consent overlay — camera requested ONLY after explicit click */}
        {sessionPhase === 'ready' && media.status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 px-6 text-center">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--accent-link)]">
              <Camera className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              Ready to begin your practice session
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
              Your camera and microphone will be used locally for live feedback
              across <span className="text-[var(--text-secondary)] font-medium">{selectedCount} selected {selectedCount === 1 ? 'skill' : 'skills'}</span> ({durationMinutes} min).
              Nothing is recorded or uploaded.
            </p>
            <LiquidGlassButton
              type="button"
              variant="primary"
              borderRadius={10}
              onClick={onBeginSession}
              className="mt-6 px-5 py-2.5 text-sm font-medium text-white"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>Enable Camera &amp; Begin</span>
            </LiquidGlassButton>
          </div>
        )}

        {/* Requesting permission state */}
        {media.status === 'requesting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 px-6 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-[var(--accent-link)]" aria-hidden="true" />
            <p className="mt-4 text-sm font-medium text-[var(--text-primary)]">
              Waiting for camera &amp; microphone permission...
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Click &ldquo;Allow&rdquo; in your browser prompt to start the preview.
            </p>
          </div>
        )}

        {/* Permission / hardware error fallback */}
        {media.status === 'error' && media.error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 px-6 text-center">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--danger-border)]/60 bg-[var(--danger-bg)]/60 text-[var(--danger-strong)]">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {media.error.title}
            </h2>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[var(--text-muted)]">
              {media.error.message}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <LiquidGlassButton
                type="button"
                variant="primary"
                borderRadius={8}
                onClick={onRetryMedia}
                className="px-4 py-2 text-xs font-medium text-white"
              >
                Retry camera access
              </LiquidGlassButton>
              <LiquidGlassButton
                type="button"
                variant="clear"
                useWebGL={false}
                borderRadius={8}
                onClick={onContinueAudioOnly}
                className="px-4 py-2 text-xs font-medium text-[var(--text-primary)]"
              >
                Try microphone only
              </LiquidGlassButton>
            </div>
          </div>
        )}
      </div>

      {/* Inline non-blocking notice if video failed and fell back to audio */}
      {media.status === 'audio_only' && media.error?.code === 'video_missing' && (
        <div className="flex items-center gap-2 border-t border-[var(--warning-border)]/50 bg-[var(--warning-bg)]/40 px-4 py-2 text-xs text-[var(--warning-text)]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[var(--warning-icon)]" aria-hidden="true" />
          <span>{media.error.title}. {media.error.message}</span>
        </div>
      )}

      {/* Control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <LiquidGlassButton
            type="button"
            variant={media.cameraEnabled ? 'clear' : 'danger'}
            useWebGL={false}
            borderRadius={8}
            onClick={media.toggleCamera}
            disabled={!media.hasVideoTrack}
            aria-label={media.cameraEnabled ? 'Turn camera off' : 'Turn camera on'}
            contentClassName="gap-1.5"
            className="px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
          >
            {media.cameraEnabled ? (
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <CameraOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {media.cameraEnabled ? 'Camera On' : 'Camera Off'}
            </span>
          </LiquidGlassButton>

          <LiquidGlassButton
            type="button"
            variant={media.micEnabled ? 'clear' : 'danger'}
            useWebGL={false}
            borderRadius={8}
            onClick={media.toggleMic}
            disabled={!media.hasAudioTrack}
            aria-label={media.micEnabled ? 'Mute microphone' : 'Unmute microphone'}
            contentClassName="gap-1.5"
            className="px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
          >
            {media.micEnabled ? (
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {media.micEnabled ? 'Mic On' : 'Mic Off'}
            </span>
          </LiquidGlassButton>

          <LiquidGlassButton
            type="button"
            variant={showGuide && showLiveVideo ? 'primary' : 'clear'}
            useWebGL={false}
            borderRadius={8}
            onClick={() => setShowGuide((prev) => !prev)}
            disabled={!showLiveVideo}
            aria-label={showGuide ? 'Hide framing guide' : 'Show framing guide'}
            title="Toggle framing guide"
            contentClassName="gap-1.5"
            className="px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
          >
            <Scan className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Guide</span>
          </LiquidGlassButton>
        </div>

        <div className="flex items-center gap-2">
          {(sessionPhase === 'active' || sessionPhase === 'paused') && (
            <>
              <LiquidGlassButton
                type="button"
                variant="clear"
                useWebGL={false}
                borderRadius={8}
                onClick={onTogglePause}
                contentClassName="gap-1.5"
                className="px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
              >
                {sessionPhase === 'paused' ? (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                )}
              </LiquidGlassButton>

              <LiquidGlassButton
                type="button"
                variant="danger"
                borderRadius={8}
                onClick={onFinishSession}
                contentClassName="gap-1.5"
                className="px-3 py-2 text-xs font-medium text-white"
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>End Session</span>
              </LiquidGlassButton>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
