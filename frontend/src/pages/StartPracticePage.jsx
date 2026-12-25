import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Clock,
  Globe,
  Layers,
  Lightbulb,
  Mic,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';
import { LiquidGlassButton } from '../components/LiquidGlassButton';
import { ThemeToggleButton } from '../components/ThemeToggleButton';
import { useDeviceReadiness } from '../hooks/useDeviceReadiness';
import { resolveSessionConfig } from '../utils/sessionConfig';

function getDeviceStatus(state) {
  switch (state) {
    case 'granted':
      return {
        label: 'Allowed',
        tone: 'text-[var(--success-text)]',
        dot: 'bg-[var(--success-text)]',
      };
    case 'denied':
      return {
        label: 'Blocked in browser',
        tone: 'text-[var(--danger-strong)]',
        dot: 'bg-[var(--danger-strong)]',
      };
    case 'checking':
      return {
        label: 'Checking...',
        tone: 'text-[var(--text-muted)]',
        dot: 'bg-[var(--text-subtle)] animate-pulse',
      };
    case 'unavailable':
      return {
        label: 'Not supported',
        tone: 'text-[var(--text-muted)]',
        dot: 'bg-[var(--text-subtle)]',
      };
    default:
      return {
        label: 'Will ask when you begin',
        tone: 'text-[var(--text-body)]',
        dot: 'bg-[var(--text-subtle)]',
      };
  }
}

const QUICK_TIPS = [
  {
    title: 'Find good lighting',
    detail: 'Face a light source so your expressions and eye contact read clearly.',
  },
  {
    title: 'Keep a steady frame',
    detail: 'Sit at eye level with the camera and keep your upper body in view.',
  },
  {
    title: 'Speak at a natural pace',
    detail: 'Use the sentence prompts, pause when needed, and repeat any sentence.',
  },
];

export function StartPracticePage() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const devices = useDeviceReadiness();

  const sessionConfig = useMemo(
    () => resolveSessionConfig(location.state, user?.uid),
    [location.state, user?.uid]
  );

  const selectedModules = sessionConfig.selectedModules || [];
  const blockedDevices = ['camera', 'microphone'].filter(
    (key) => devices[key] === 'denied'
  );

  const summaryItems = [
    {
      id: 'topic',
      label: 'Practice Topic',
      value: sessionConfig.topic,
      icon: Layers,
    },
    {
      id: 'duration',
      label: 'Session Duration',
      value: `${sessionConfig.durationMinutes} min`,
      icon: Clock,
    },
    {
      id: 'language',
      label: 'Language',
      value: sessionConfig.language,
      icon: Globe,
    },
    {
      id: 'level',
      label: 'Language Level',
      value: sessionConfig.languageLevel,
      icon: Sparkles,
    },
  ];

  const deviceRows = [
    { id: 'camera', label: 'Camera access', icon: Camera },
    { id: 'microphone', label: 'Microphone access', icon: Mic },
  ];

  const handleBegin = () => {
    navigate('/practice', {
      state: { sessionConfig, autoStart: true },
    });
  };

  return (
    <div className="bolvex-ambient-bg min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <BrandLogo size="sm" compactOnMobile />
            <div className="hidden h-6 w-px bg-[var(--surface-hover)] sm:block" aria-hidden="true" />
            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
              Start Practice
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeToggleButton className="h-8 w-8" />
            <LiquidGlassButton
              type="button"
              variant="clear"
              useWebGL={false}
              borderRadius={8}
              onClick={() => navigate('/dashboard')}
              contentClassName="gap-1.5"
              className="px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Back to Dashboard</span>
            </LiquidGlassButton>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Intro */}
        <div className="animate-fade-up">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--accent-link)]">
            Pre-session setup
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl">
            Ready to begin your practice?
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]">
            Review your session settings and make sure your camera and microphone
            are ready. Your live feedback starts as soon as you begin.
          </p>
        </div>

        {/* Session overview + device readiness */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
          <section
            aria-labelledby="session-overview-heading"
            className="animate-fade-up stagger-1 dashboard-card lg:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] overflow-hidden"
          >
            <div className="border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
              <h2
                id="session-overview-heading"
                className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
              >
                Session Overview
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Confirm what this session is set up to practise.
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-3">
                {summaryItems.map(({ id, label, value, icon: Icon }) => (
                  <div
                    key={id}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5"
                  >
                    <p className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                      <Icon className="h-3.5 w-3.5 text-[var(--accent-link)]" aria-hidden="true" />
                      {label}
                    </p>
                    <p className="mt-1.5 truncate text-sm font-semibold text-[var(--text-primary)]">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <p className="mb-2.5 text-xs font-medium text-[var(--text-secondary)]">
                  Active monitoring skills ({selectedModules.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedModules.map((mod) => (
                    <span
                      key={mod.id}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-body)]"
                    >
                      <Check className="h-3 w-3 text-[var(--success-text)]" aria-hidden="true" />
                      {mod.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="device-readiness-heading"
            className="animate-fade-up stagger-2 dashboard-card lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] overflow-hidden"
          >
            <div className="border-b border-[var(--border-subtle)] px-5 py-4">
              <h2
                id="device-readiness-heading"
                className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
              >
                Device Readiness
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Permissions are only requested when you click Begin.
              </p>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] px-5">
              {deviceRows.map(({ id, label, icon: Icon }) => {
                const meta = getDeviceStatus(devices[id]);
                return (
                  <div key={id} className="flex items-center justify-between gap-3 py-3.5">
                    <span className="flex items-center gap-2.5 text-xs font-medium text-[var(--text-secondary)]">
                      <Icon className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                      {label}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${meta.tone}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
                      {meta.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {blockedDevices.length > 0 && (
              <div className="mx-5 mb-4 flex items-start gap-2 rounded-lg border border-[var(--danger-border)]/60 bg-[var(--danger-bg)]/40 px-3 py-2.5 text-[11px] leading-relaxed text-[var(--danger-text)]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <p>
                  {blockedDevices.map((d) => (d === 'camera' ? 'Camera' : 'Microphone')).join(' and ')}{' '}
                  access is blocked. Allow it in your browser address bar before beginning.
                </p>
              </div>
            )}

            <div className="flex items-start gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-3.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
              <p>Analysis runs locally on your device. Nothing is recorded or uploaded.</p>
            </div>
          </section>
        </div>

        {/* Quick tips */}
        <section
          aria-labelledby="quick-tips-heading"
          className="animate-fade-up stagger-3 dashboard-card mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] overflow-hidden"
        >
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] px-5 py-3.5">
            <Lightbulb className="h-4 w-4 text-[var(--accent-link)]" aria-hidden="true" />
            <h2
              id="quick-tips-heading"
              className="text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)]"
            >
              Quick tips for a great session
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
            {QUICK_TIPS.map((tip, index) => (
              <div key={tip.title} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[11px] font-semibold text-[var(--text-muted)]">
                  {index + 1}
                </span>
                <div>
                  <p className="text-xs font-medium text-[var(--text-primary)]">{tip.title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
                    {tip.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Primary action bar */}
        <div className="animate-fade-up stagger-4 dashboard-card mt-5 flex flex-col gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Everything is set
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              We&apos;ll ask for camera and microphone access when you begin.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <LiquidGlassButton
              type="button"
              variant="clear"
              useWebGL={false}
              borderRadius={10}
              onClick={() => navigate('/dashboard')}
              contentClassName="justify-center"
              className="w-full px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] sm:w-auto"
            >
              <span>Adjust Settings</span>
            </LiquidGlassButton>
            <LiquidGlassButton
              type="button"
              variant="primary"
              borderRadius={10}
              onClick={handleBegin}
              contentClassName="justify-center"
              className="w-full px-6 py-3 text-sm font-medium text-white sm:w-auto sm:min-w-[220px]"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>Enable Camera &amp; Begin</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LiquidGlassButton>
          </div>
        </div>
      </main>
    </div>
  );
}
