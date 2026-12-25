import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Clock, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';
import { LiquidGlassButton } from '../components/LiquidGlassButton';
import { ThemeToggleButton } from '../components/ThemeToggleButton';
import { CameraStage } from '../components/practice/CameraStage';
import { LiveFeedbackPanel } from '../components/practice/LiveFeedbackPanel';
import { SessionSummaryModal } from '../components/practice/SessionSummaryModal';
import { usePracticeMedia } from '../hooks/usePracticeMedia';
import { useVoiceSpeechAnalyzer } from '../hooks/useVoiceSpeechAnalyzer';
import { useVisionAnalyzer } from '../hooks/useVisionAnalyzer';
import { getEnabledModules } from '../constants/practiceConfig';
import { getPracticeSentences } from '../constants/practicePrompts';
import { isSentenceSpokenCorrectly } from '../utils/sentenceMatch';
import { resolveSessionConfig } from '../utils/sessionConfig';
import { appendPracticeSession } from '../utils/practiceHistory';
import {
  buildSessionFeedback,
  computeSessionScores,
} from '../utils/sessionFeedback';
import {
  getFirestoreErrorMessage,
  savePracticeSession,
} from '../lib/firestore';

function formatTimer(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const SENTENCE_TIME_LIMIT_SECONDS = 30;

function PracticeRoomContent({ sessionConfig, autoStart, onRestartRoom }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const moduleFlags = sessionConfig.moduleFlags;
  const enabledModules = useMemo(
    () => getEnabledModules(moduleFlags),
    [moduleFlags]
  );

  const sentences = useMemo(
    () =>
      getPracticeSentences(
        sessionConfig.topicCategory,
        sessionConfig.topic,
        sessionConfig.language,
        sessionConfig.languageLevel
      ),
    [
      sessionConfig.topicCategory,
      sessionConfig.topic,
      sessionConfig.language,
      sessionConfig.languageLevel,
    ]
  );

  const totalDurationSeconds = sessionConfig.durationMinutes * 60;

  const [sessionPhase, setSessionPhase] = useState('ready'); // 'ready' | 'active' | 'ended'
  const [remainingSeconds, setRemainingSeconds] = useState(totalDurationSeconds);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [maxSentenceReached, setMaxSentenceReached] = useState(0);
  const [sentenceCompleted, setSentenceCompleted] = useState(false);
  const [sentenceTimeLeft, setSentenceTimeLeft] = useState(SENTENCE_TIME_LIMIT_SECONDS);
  const [repeatCount, setRepeatCount] = useState(0);
  const [completedSummary, setCompletedSummary] = useState(null);
  const [saveState, setSaveState] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'local'
  const [saveError, setSaveError] = useState('');
  const sessionSavedRef = useRef(false);

  // Media stream — requested ONLY when student clicks "Enable Camera & Begin"
  const media = usePracticeMedia({
    needVideo: true,
    needAudio: true,
  });

  const isRunning = sessionPhase === 'active';
  const cameraActive =
    isRunning &&
    media.status === 'active' &&
    media.hasVideoTrack &&
    media.cameraEnabled;

  // Real-time audio & speech analyzer (speech-to-text also powers sentence progression)
  const voiceMetrics = useVoiceSpeechAnalyzer({
    enabled: true,
    stream: media.stream,
    micEnabled: media.micEnabled,
    active: isRunning,
    language: sessionConfig.language,
    sentenceKey: currentSentenceIndex,
  });

  // Real-time on-device vision analyzer (MediaPipe FaceLandmarker + PoseLandmarker)
  const { modelState: visionModelState, modelError: visionModelError, signals: visionSignals } =
    useVisionAnalyzer({
      videoElRef: media.videoElRef,
      cameraActive,
      modules: moduleFlags,
    });

  const finishSession = useCallback(() => {
    if (sessionSavedRef.current) return;
    sessionSavedRef.current = true;

    media.stopStream();
    setSessionPhase('ended');

    const elapsed = Math.max(0, totalDurationSeconds - remainingSeconds);
    const eyeContactPercent =
      moduleFlags.eyeContact && visionSignals.totalFaceFrames >= 5
        ? Math.round((visionSignals.eyeContactFrames / visionSignals.totalFaceFrames) * 100)
        : null;

    const baseEntry = {
      completedAt: new Date().toISOString(),
      topic: sessionConfig.topic,
      topicCategory: sessionConfig.topicCategory,
      language: sessionConfig.language,
      languageLevel: sessionConfig.languageLevel,
      plannedMinutes: sessionConfig.durationMinutes,
      elapsedSeconds: elapsed,
      sentencesPractised: maxSentenceReached + 1,
      repeatCount,
      speakingSeconds: Number(voiceMetrics.speakingSeconds) || 0,
      wpm: Number(voiceMetrics.wpm) || 0,
      fillerCount: Number(voiceMetrics.fillerCount) || 0,
      eyeContactPercent,
      speechApiSupported: Boolean(voiceMetrics.speechApiSupported),
      enabledModules: enabledModules.map((m) => m.id),
    };

    const scores = computeSessionScores(baseEntry);
    const feedback = buildSessionFeedback(baseEntry, scores);
    const fullEntry = { ...baseEntry, scores, feedback };

    setCompletedSummary(fullEntry);

    if (!user?.uid) {
      setSaveState('local');
      return;
    }

    setSaveState('saving');
    setSaveError('');

    savePracticeSession(user.uid, fullEntry)
      .then((savedDoc) => {
        appendPracticeSession(user.uid, savedDoc);
        setSaveState('saved');
      })
      .catch((error) => {
        appendPracticeSession(user.uid, {
          ...fullEntry,
          id: `local_${Date.now()}`,
        });
        setSaveState('local');
        setSaveError(getFirestoreErrorMessage(error));
      });
  }, [
    media,
    totalDurationSeconds,
    remainingSeconds,
    moduleFlags.eyeContact,
    visionSignals.totalFaceFrames,
    visionSignals.eyeContactFrames,
    user?.uid,
    sessionConfig.topic,
    sessionConfig.topicCategory,
    sessionConfig.language,
    sessionConfig.languageLevel,
    sessionConfig.durationMinutes,
    maxSentenceReached,
    repeatCount,
    voiceMetrics.speakingSeconds,
    voiceMetrics.wpm,
    voiceMetrics.fillerCount,
    voiceMetrics.speechApiSupported,
    enabledModules,
  ]);

  // Session countdown timer
  useEffect(() => {
    if (sessionPhase !== 'active') return undefined;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [sessionPhase]);

  useEffect(() => {
    if (sessionPhase === 'active' && remainingSeconds === 0) {
      finishSession();
    }
  }, [sessionPhase, remainingSeconds, finishSession]);

  const handleBeginSession = useCallback(async ({ audioOnly = false } = {}) => {
    const ok = await media.startMedia({ audioOnly });
    if (ok) {
      setSessionPhase('active');
    }
  }, [media]);

  // Arriving from the Start Practice page requests camera/mic immediately
  const autoStartTriggeredRef = useRef(false);
  useEffect(() => {
    if (!autoStart || autoStartTriggeredRef.current) return;
    autoStartTriggeredRef.current = true;
    handleBeginSession();
  }, [autoStart, handleBeginSession]);

  const handleExit = () => {
    media.stopStream();
    navigate('/dashboard', { replace: true });
  };

  const activeSentence =
    sentences.length > 0
      ? sentences[currentSentenceIndex % sentences.length]
      : '';

  // Verify live speech-to-text against the displayed sentence. Only a complete,
  // accurate reading marks the sentence as done (with a brief hold to avoid
  // reacting to unstable interim recognition).
  useEffect(() => {
    if (
      !isRunning ||
      !media.stream ||
      !media.micEnabled ||
      sentenceCompleted ||
      !voiceMetrics.speechApiSupported
    ) {
      return undefined;
    }

    if (!activeSentence || !isSentenceSpokenCorrectly(activeSentence, voiceMetrics.liveTranscript)) {
      return undefined;
    }

    const holdTimer = setTimeout(() => {
      if (isSentenceSpokenCorrectly(activeSentence, voiceMetrics.liveTranscript)) {
        setSentenceCompleted(true);
      }
    }, 250);

    return () => clearTimeout(holdTimer);
  }, [
    isRunning,
    media.stream,
    media.micEnabled,
    sentenceCompleted,
    voiceMetrics.speechApiSupported,
    voiceMetrics.liveTranscript,
    activeSentence,
  ]);

  // Per-sentence countdown: auto-move on when time runs out (or keep success path)
  useEffect(() => {
    if (!isRunning || sentenceCompleted) return undefined;

    setSentenceTimeLeft(SENTENCE_TIME_LIMIT_SECONDS);
    const timer = setInterval(() => {
      setSentenceTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, sentenceCompleted, currentSentenceIndex]);

  // Subtle success beat, then automatically show the next sentence (no limit)
  useEffect(() => {
    if (!sentenceCompleted) return undefined;

    const nextTimer = setTimeout(() => {
      setCurrentSentenceIndex((prev) => {
        const next = prev + 1;
        setMaxSentenceReached((max) => Math.max(max, next));
        return next;
      });
      setSentenceCompleted(false);
    }, 700);

    return () => clearTimeout(nextTimer);
  }, [sentenceCompleted]);

  // If the timer hits zero without a successful match, move to the next sentence
  useEffect(() => {
    if (!isRunning || sentenceCompleted || sentenceTimeLeft !== 0) return;
    const skipTimer = setTimeout(() => {
      setCurrentSentenceIndex((prev) => {
        const next = prev + 1;
        setMaxSentenceReached((max) => Math.max(max, next));
        return next;
      });
      setSentenceCompleted(false);
      setSentenceTimeLeft(SENTENCE_TIME_LIMIT_SECONDS);
    }, 250);
    return () => clearTimeout(skipTimer);
  }, [isRunning, sentenceCompleted, sentenceTimeLeft]);

  const elapsedSeconds = totalDurationSeconds - remainingSeconds;
  const timerWarning = sessionPhase === 'active' && remainingSeconds <= 15;

  return (
    <div className="bolvex-ambient-bg min-h-screen flex flex-col">
      {/* Practice Room Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <BrandLogo size="sm" compactOnMobile />
            <div className="hidden h-6 w-px bg-[var(--surface-hover)] sm:block" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                Practice Session
              </p>
              <p className="truncate text-[11px] text-[var(--text-muted)]">
                {sessionConfig.topic} · {sessionConfig.language} · {sessionConfig.languageLevel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggleButton className="h-8 w-8" />
            {/* Session Timer */}
            <div
              aria-label="Session timer"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold tabular-nums transition-colors ${
                timerWarning
                  ? 'border-[var(--danger-border)]/70 bg-[var(--danger-bg)]/50 text-[var(--danger-text)]'
                  : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)]'
              }`}
            >
              <Clock className="h-3.5 w-3.5 text-[var(--accent-link)]" aria-hidden="true" />
              <span>{formatTimer(remainingSeconds)}</span>
            </div>

            <LiquidGlassButton
              type="button"
              variant="clear"
              useWebGL={false}
              borderRadius={8}
              onClick={handleExit}
              className="px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              contentClassName="gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Exit Session</span>
            </LiquidGlassButton>
          </div>
        </div>
      </header>

      {/* Main Distraction-Free Practice Layout */}
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-3 py-3 sm:px-5 lg:px-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
          {/* Main focus: large live camera preview filling the screen */}
          <div className="order-1 lg:col-span-9 xl:col-span-10 animate-fade-up">
            <CameraStage
              media={media}
              sessionPhase={sessionPhase}
              onBeginSession={() => handleBeginSession({ audioOnly: false })}
              onRetryMedia={() => handleBeginSession({ audioOnly: false })}
              onContinueAudioOnly={() => handleBeginSession({ audioOnly: true })}
              visionModelState={visionModelState}
              user={user}
              selectedCount={enabledModules.length}
              durationMinutes={sessionConfig.durationMinutes}
              sentence={activeSentence}
              sentenceIndex={currentSentenceIndex}
              sentenceCompleted={sentenceCompleted}
              language={sessionConfig.language}
              speechSupported={voiceMetrics.speechApiSupported}
              sentenceTimeLeft={sentenceTimeLeft}
              sentenceTimeLimit={SENTENCE_TIME_LIMIT_SECONDS}
            />
          </div>

          {/* Compact live feedback: right on desktop, bottom on smaller screens */}
          <div className="order-2 lg:col-span-3 xl:col-span-2 animate-fade-up stagger-1 lg:sticky lg:top-20">
            <LiveFeedbackPanel
              moduleFlags={moduleFlags}
              visionSignals={visionSignals}
              visionModelState={visionModelState}
              visionModelError={visionModelError}
              voiceMetrics={voiceMetrics}
              sessionPhase={sessionPhase}
              cameraActive={cameraActive}
            />
          </div>
        </div>
      </main>

      <SessionSummaryModal
        open={sessionPhase === 'ended'}
        topic={sessionConfig.topic}
        language={sessionConfig.language}
        languageLevel={sessionConfig.languageLevel}
        elapsedSeconds={elapsedSeconds}
        sentencesPractised={maxSentenceReached + 1}
        repeatCount={repeatCount}
        voiceMetrics={voiceMetrics}
        visionSignals={visionSignals}
        moduleFlags={moduleFlags}
        scores={completedSummary?.scores || null}
        feedback={completedSummary?.feedback || null}
        saveState={saveState}
        saveError={saveError}
        onPracticeAgain={onRestartRoom}
        onExitToDashboard={handleExit}
      />
    </div>
  );
}

export function PracticeRoomPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [sessionAttempt, setSessionAttempt] = useState(0);

  const sessionConfig = useMemo(
    () => resolveSessionConfig(location.state, user?.uid),
    [location.state, user?.uid]
  );

  return (
    <PracticeRoomContent
      key={sessionAttempt}
      sessionConfig={sessionConfig}
      autoStart={Boolean(location.state?.autoStart)}
      onRestartRoom={() => setSessionAttempt((n) => n + 1)}
    />
  );
}
