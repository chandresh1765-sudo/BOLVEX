import { Fragment, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Clock,
  History,
  Loader2,
  Menu,
  Play,
  Target,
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
  formatDurationSeconds,
  formatHistoryDate,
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

export function PracticeHistoryPage() {
  const { user, logout, updateDisplayName, resendVerificationEmail } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);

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
          <span className="rounded border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-body)]">History</span>
          <ThemeToggleButton className="h-8 w-8" />
        </div>
      </header>

      <main className="lg:pl-60">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8 space-y-6">
          <header className="animate-fade-up flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--accent-link)]">Workspace</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">Practice History</h1>
              <p className="mt-1 text-sm text-[var(--text-muted)]">Review your completed practice sessions, {studentName}.</p>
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

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3 animate-fade-up stagger-1">
            <StatCard icon={History} label="Total Sessions" value={loading && history.length === 0 ? '—' : String(stats.totalSessions)} hint={stats.totalSessions ? 'Synced with your account' : 'No sessions yet'} />
            <StatCard icon={Clock} label="Total Practice Time" value={loading && history.length === 0 ? '—' : stats.totalPracticeMinutes < 60 ? `${stats.totalPracticeMinutes} min` : `${Math.floor(stats.totalPracticeMinutes / 60)}h ${stats.totalPracticeMinutes % 60}m`} hint="Cumulative duration" />
            <StatCard icon={CalendarClock} label="Last Practice" value={stats.lastPracticeDate ? new Date(stats.lastPracticeDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'} hint={stats.lastPracticeDate ? 'Most recent session' : 'Start your first session'} />
          </section>

          <section className="dashboard-card rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] overflow-hidden animate-fade-up stagger-2">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-3.5">
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Session Log</h2>
                <p className="text-[11px] text-[var(--text-muted)]">Saved to Cloud Firestore for your account.</p>
              </div>
              <div className="flex items-center gap-2">
                {loading && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-link)]" aria-label="Loading sessions" />
                )}
                <span className="rounded border border-[var(--border-strong)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-body)] tabular-nums">{history.length}</span>
              </div>
            </div>

            {loading && history.length === 0 ? (
              <div className="flex items-center justify-center gap-2 px-6 py-12 text-xs text-[var(--text-muted)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-link)]" aria-hidden="true" />
                <span>Loading your practice history...</span>
              </div>
            ) : history.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--accent-link)]">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-sm font-medium text-[var(--text-primary)]">No practice history yet</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Complete a practice session and it will appear here automatically.</p>
                <div className="mt-4 flex justify-center">
                  <LiquidGlassButton type="button" variant="primary" borderRadius={8} onClick={() => navigate('/start-practice')} className="px-4 py-2 text-xs font-medium text-white">Start Practice</LiquidGlassButton>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead className="bg-[var(--surface-muted)] text-[11px] uppercase tracking-[0.04em] text-[var(--text-subtle)]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Topic</th>
                      <th className="px-4 py-3 font-medium">Duration</th>
                      <th className="px-4 py-3 font-medium">Speaking</th>
                      <th className="px-4 py-3 font-medium">Gaze</th>
                      <th className="px-4 py-3 font-medium">Score</th>
                      <th className="px-4 py-3 font-medium text-right">Feedback</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {history.map((s) => {
                      const hasFeedback = Boolean(s.feedback);
                      const isExpanded = expandedId === s.id;
                      const score =
                        typeof s?.scores?.overallScore === 'number'
                          ? `${s.scores.overallScore}%`
                          : '—';

                      return (
                        <Fragment key={s.id}>
                          <tr className="hover:bg-[var(--surface-elevated)]/60 transition-colors">
                            <td className="px-4 py-3 text-[var(--text-body)] whitespace-nowrap">{formatHistoryDate(s.completedAt)}</td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-[var(--text-primary)] truncate max-w-[220px]">{s.topic || 'Practice Session'}</p>
                              <p className="text-[10px] text-[var(--text-subtle)]">
                                {s.language || '—'}
                                {s.languageLevel ? ` · ${s.languageLevel}` : ''}
                                {s.plannedMinutes ? ` · ${s.plannedMinutes} min` : ''}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-[var(--text-primary)] tabular-nums whitespace-nowrap">{formatDurationSeconds(s.elapsedSeconds)}</td>
                            <td className="px-4 py-3 text-[var(--text-body)] tabular-nums whitespace-nowrap">
                              {Number(s.speakingSeconds) || 0}s
                              {s.wpm ? <span className="text-[var(--text-subtle)]"> · {s.wpm} WPM</span> : ''}
                            </td>
                            <td className="px-4 py-3 text-[var(--text-body)] tabular-nums whitespace-nowrap">{typeof s.eyeContactPercent === 'number' ? `${s.eyeContactPercent}%` : '—'}</td>
                            <td className="px-4 py-3 font-medium text-[var(--text-primary)] tabular-nums whitespace-nowrap">{score}</td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              {hasFeedback ? (
                                <button
                                  type="button"
                                  onClick={() => setExpandedId(isExpanded ? null : s.id)}
                                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-link)] hover:underline"
                                >
                                  <span>{isExpanded ? 'Hide' : 'View'}</span>
                                  {isExpanded ? (
                                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                                  ) : (
                                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                                  )}
                                </button>
                              ) : (
                                <span className="text-[var(--text-subtle)]">—</span>
                              )}
                            </td>
                          </tr>
                          {isExpanded && hasFeedback && (
                            <tr className="bg-[var(--surface-muted)]/60">
                              <td colSpan={7} className="px-5 py-3.5 text-xs space-y-1.5">
                                <p className="text-[var(--text-primary)] font-medium">
                                  {s.feedback.summary}
                                </p>
                                {Array.isArray(s.feedback.highlights) && s.feedback.highlights.length > 0 && (
                                  <ul className="space-y-0.5 text-[11px] text-[var(--success-text)]">
                                    {s.feedback.highlights.map((item) => (
                                      <li key={item}>• {item}</li>
                                    ))}
                                  </ul>
                                )}
                                {Array.isArray(s.feedback.improvements) && s.feedback.improvements.length > 0 && (
                                  <ul className="space-y-0.5 text-[11px] text-[var(--text-body)]">
                                    {s.feedback.improvements.map((item) => (
                                      <li key={item}>→ {item}</li>
                                    ))}
                                  </ul>
                                )}
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>

      <ProfileDrawer
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        onSaveName={async (name) => {
          await updateDisplayName(name);
        }}
        onResendVerification={resendVerificationEmail}
      />
    </div>
  );
}
