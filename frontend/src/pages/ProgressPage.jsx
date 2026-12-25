import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  CalendarClock,
  Clock,
  Eye,
  Loader2,
  Menu,
  Mic,
  Play,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';
import { LiquidGlassButton } from '../components/LiquidGlassButton';
import { ThemeToggleButton } from '../components/ThemeToggleButton';
import { Sidebar } from '../components/dashboard/Sidebar';
import { ProfileDrawer } from '../components/dashboard/ProfileDrawer';
import { getDisplayFirstName } from '../utils/validation';
import {
  computePracticeStats,
  mergePracticeSessions,
  readPracticeHistory,
} from '../utils/practiceHistory';
import {
  getFirestoreErrorMessage,
  getUserPracticeSessions,
} from '../lib/firestore';

function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="dashboard-card rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-muted)]">{label}</span>
        <Icon className="h-3.5 w-3.5 text-[var(--text-subtle)]" aria-hidden="true" />
      </div>
      <p className="mt-2 text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">{value}</p>
      <p className="mt-0.5 text-[11px] text-[var(--text-subtle)]">{hint}</p>
    </div>
  );
}

function ProgressBar({ label, value, note, color = 'bg-[var(--accent-link)]' }) {
  const safe = Math.max(0, Math.min(100, Math.round(value || 0)));
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-[var(--text-primary)]">{label}</span>
        <span className="tabular-nums text-[var(--text-muted)]">{safe}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-hover)]">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${safe}%` }} />
      </div>
      {note && <p className="mt-1 text-[11px] text-[var(--text-subtle)]">{note}</p>}
    </div>
  );
}

export function ProgressPage() {
  const { user, logout, updateDisplayName, resendVerificationEmail } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');

      const localSessions = readPracticeHistory(user?.uid);
      if (active) setHistory(localSessions);

      if (!user?.uid) {
        if (active) setLoading(false);
        return;
      }

      try {
        const cloudSessions = await getUserPracticeSessions(user.uid, 100);
        if (!active) return;
        setHistory(mergePracticeSessions(cloudSessions, localSessions));
      } catch (err) {
        if (active) {
          setError(getFirestoreErrorMessage(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [user?.uid]);

  const stats = useMemo(() => computePracticeStats(history), [history]);
  const studentName = getDisplayFirstName(user?.displayName, user?.email);

  const recent = history.slice(0, 8);
  const avgSpeaking = recent.length ? Math.round(recent.reduce((a, s) => a + (Number(s.speakingSeconds) || 0), 0) / recent.length) : 0;
  const avgSentences = recent.length ? (recent.reduce((a, s) => a + (Number(s.sentencesPractised) || 0), 0) / recent.length).toFixed(1) : '0.0';
  const gazeValues = recent.map((s) => s.eyeContactPercent).filter((v) => typeof v === 'number');
  const avgGaze = gazeValues.length ? Math.round(gazeValues.reduce((a, b) => a + b, 0) / gazeValues.length) : null;
  const wpmValues = recent.map((s) => s.wpm).filter((v) => typeof v === 'number' && v > 0);
  const avgWpm = wpmValues.length ? Math.round(wpmValues.reduce((a, b) => a + b, 0) / wpmValues.length) : null;

  const consistency = Math.min(100, (stats.totalSessions / 10) * 100);
  const speakingScore = Math.min(100, (avgSpeaking / 120) * 100);
  const gazeScore = avgGaze ?? 0;

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/auth', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="bolvex-ambient-bg min-h-screen">
      <Sidebar
        user={user}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenProfile={() => setProfileOpen(true)}
        onLogout={handleLogout}
        loggingOut={loggingOut}
      />

      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 backdrop-blur-sm lg:hidden">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setMobileMenuOpen(true)} aria-label="Open navigation menu" className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-colors">
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <BrandLogo size="xs" compact />
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-body)]">Progress</span>
          <ThemeToggleButton className="h-8 w-8" />
        </div>
      </header>

      <main className="lg:pl-60">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8 space-y-6">
          <header className="animate-fade-up flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--accent-link)]">Workspace</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">My Progress</h1>
              <p className="mt-1 text-sm text-[var(--text-muted)]">Track your speaking practice growth, {studentName}.</p>
            </div>
            <LiquidGlassButton type="button" variant="primary" borderRadius={8} onClick={() => navigate('/start-practice')} contentClassName="gap-1.5" className="px-4 py-2 text-xs font-medium text-white">
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Practice</span>
            </LiquidGlassButton>
          </header>

          {error && (
            <div
              className="flex items-start gap-2 rounded-lg border border-[var(--warning-border)]/60 bg-[var(--warning-bg)]/40 px-4 py-2.5 text-xs text-[var(--warning-text)]"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4 animate-fade-up stagger-1">
            <StatCard icon={TrendingUp} label="Overall Progress" value={loading && history.length === 0 ? '—' : stats.overallProgress !== null ? `${stats.overallProgress}%` : '—'} hint={stats.totalSessions ? 'Based on recent sessions' : 'Complete a session to start'} />
            <StatCard icon={BarChart3} label="Sessions Completed" value={loading && history.length === 0 ? '—' : String(stats.totalSessions)} hint="Total practice sessions" />
            <StatCard icon={Clock} label="Practice Time" value={loading && history.length === 0 ? '—' : stats.totalPracticeMinutes < 60 ? `${stats.totalPracticeMinutes} min` : `${Math.floor(stats.totalPracticeMinutes / 60)}h ${stats.totalPracticeMinutes % 60}m`} hint="Cumulative duration" />
            <StatCard icon={CalendarClock} label="Last Practice" value={stats.lastPracticeDate ? new Date(stats.lastPracticeDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'} hint={stats.lastPracticeDate ? 'Keep the streak going' : 'No sessions yet'} />
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            <section className="lg:col-span-7 dashboard-card rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 animate-fade-up stagger-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">Skill Signals</h2>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">Calculated from your recent Cloud Firestore sessions.</p>
                </div>
                {loading && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-link)]" aria-label="Loading progress" />
                )}
              </div>
              <div className="mt-5 space-y-4">
                <ProgressBar label="Practice Consistency" value={consistency} note={`${stats.totalSessions} of 10 sessions milestone`} />
                <ProgressBar label="Speaking Activity" value={speakingScore} note={recent.length ? `Avg ${avgSpeaking}s active speaking per recent session` : 'No speaking data yet'} color="bg-[var(--success-text)]" />
                <ProgressBar label="Camera Gaze" value={gazeScore} note={avgGaze === null ? 'Available when eye-contact monitoring is enabled' : `Avg ${avgGaze}% looking toward camera`} color="bg-[#8b5cf6]" />
              </div>
            </section>

            <section className="lg:col-span-5 dashboard-card rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 animate-fade-up stagger-3">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recent Averages</h2>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">Based on your last {Math.min(8, history.length) || 0} sessions.</p>
              <dl className="mt-4 divide-y divide-[var(--border-subtle)] text-sm">
                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-[var(--text-muted)]"><Mic className="h-3.5 w-3.5" aria-hidden="true" />Avg speaking pace</dt>
                  <dd className="font-medium text-[var(--text-primary)] tabular-nums">{avgWpm ? `${avgWpm} WPM` : '—'}</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-[var(--text-muted)]"><BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />Avg sentences/session</dt>
                  <dd className="font-medium text-[var(--text-primary)] tabular-nums">{avgSentences}</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-[var(--text-muted)]"><Eye className="h-3.5 w-3.5" aria-hidden="true" />Avg camera gaze</dt>
                  <dd className="font-medium text-[var(--text-primary)] tabular-nums">{avgGaze === null ? '—' : `${avgGaze}%`}</dd>
                </div>
              </dl>

              {!loading && history.length === 0 && (
                <div className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-3 text-[11px] text-[var(--text-muted)]">
                  Your progress will appear here after you complete a practice session.
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <ProfileDrawer
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        onSaveName={async (name) => { await updateDisplayName(name); }}
        onResendVerification={resendVerificationEmail}
      />
    </div>
  );
}
