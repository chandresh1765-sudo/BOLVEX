import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { BrandLogo } from '../components/BrandLogo';
import { LiquidGlassButton } from '../components/LiquidGlassButton';
import { ThemeToggleButton } from '../components/ThemeToggleButton';
import { Sidebar } from '../components/dashboard/Sidebar';
import { PerformanceOverview } from '../components/dashboard/PerformanceOverview';
import { PracticeModulesCard } from '../components/dashboard/PracticeModulesCard';
import { PracticePreferencesCard } from '../components/dashboard/PracticePreferencesCard';
import { DeviceReadinessCard } from '../components/dashboard/DeviceReadinessCard';
import { ProfileDrawer } from '../components/dashboard/ProfileDrawer';
import {
  DEFAULT_PRACTICE_CONFIG,
  STORAGE_KEYS,
  buildPracticeSessionPayload,
  getEnabledModules,
  sanitizePracticeConfig,
  validatePracticeConfig,
} from '../constants/practiceConfig';
import { getDisplayFirstName } from '../utils/validation';

function readCachedConfig(uid) {
  if (!uid) return null;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_KEYS.preferencesPrefix}${uid}`);
    if (!raw) return null;
    return sanitizePracticeConfig(JSON.parse(raw));
  } catch {
    return null;
  }
}

function writeCachedConfig(uid, config) {
  if (!uid) return;
  try {
    window.localStorage.setItem(
      `${STORAGE_KEYS.preferencesPrefix}${uid}`,
      JSON.stringify(config)
    );
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function DashboardPage() {
  const { user, logout, getIdToken, updateDisplayName, resendVerificationEmail } = useAuth();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [stats, setStats] = useState({
    totalSessions: 0,
    totalPracticeMinutes: 0,
    lastPracticeDate: null,
    overallProgress: null,
  });
  const [statsLoading, setStatsLoading] = useState(true);

  const [practiceConfig, setPracticeConfig] = useState(() => {
    return readCachedConfig(user?.uid) || DEFAULT_PRACTICE_CONFIG;
  });

  const [moduleWarning, setModuleWarning] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved'

  const saveTimerRef = useRef(null);
  const hasHydratedRef = useRef(false);

  // Fetch student-specific overview & saved preferences from backend (if running)
  useEffect(() => {
    let active = true;
    hasHydratedRef.current = false;

    async function hydrate() {
      setStatsLoading(true);
      const cached = readCachedConfig(user?.uid);
      if (cached && active) {
        setPracticeConfig(cached);
      }

      try {
        const token = await getIdToken();
        if (!token || !active) return;

        const data = await api.getStudentOverview(token);
        if (!active) return;

        if (data?.performance) {
          setStats({
            totalSessions: Number(data.performance.totalSessions) || 0,
            totalPracticeMinutes: Number(data.performance.totalPracticeMinutes) || 0,
            lastPracticeDate: data.performance.lastPracticeDate || null,
            overallProgress:
              typeof data.performance.overallProgress === 'number'
                ? data.performance.overallProgress
                : null,
          });
        }

        if (data?.practiceConfig) {
          const sanitized = sanitizePracticeConfig(data.practiceConfig);
          setPracticeConfig(sanitized);
          writeCachedConfig(user?.uid, sanitized);
        }
      } catch {
        // Backend API is optional when running frontend standalone with Firebase Auth.
        // Keep honest empty stats and user-scoped cached preferences.
      } finally {
        if (active) {
          setStatsLoading(false);
          hasHydratedRef.current = true;
        }
      }
    }

    hydrate();

    return () => {
      active = false;
    };
  }, [user?.uid, getIdToken]);

  const persistConfig = useCallback(
    async (nextConfig) => {
      if (!user?.uid) return;
      writeCachedConfig(user.uid, nextConfig);
      setSaveStatus('saving');

      try {
        const token = await getIdToken();
        if (token) {
          await api.savePreferences(token, nextConfig);
        }
      } catch {
        // Still persisted per-UID locally when backend isn't reachable
      } finally {
        setSaveStatus('saved');
      }
    },
    [user?.uid, getIdToken]
  );

  // Debounced auto-save when configuration changes after initial load
  useEffect(() => {
    if (!hasHydratedRef.current) return undefined;

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(() => {
      persistConfig(practiceConfig);
    }, 350);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [practiceConfig, persistConfig]);

  const handleToggleModule = (moduleId, nextValue) => {
    if (!nextValue) {
      const currentEnabled = getEnabledModules(practiceConfig.modules);
      if (currentEnabled.length <= 1 && practiceConfig.modules[moduleId]) {
        setModuleWarning(
          'At least one monitoring feature must stay enabled for your practice session.'
        );
        return;
      }
    }

    setModuleWarning('');
    setFormErrors((prev) => ({ ...prev, modules: '' }));
    setPracticeConfig((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        [moduleId]: nextValue,
      },
    }));
  };

  const handleTopicChange = (topic) => {
    setFormErrors((prev) => ({ ...prev, topic: '', customTopic: '' }));
    setPracticeConfig((prev) => ({
      ...prev,
      topic,
    }));
  };

  const handleCustomTopicChange = (customTopic) => {
    setFormErrors((prev) => ({ ...prev, customTopic: '' }));
    setPracticeConfig((prev) => ({
      ...prev,
      customTopic,
    }));
  };

  const handleDurationChange = (durationMinutes) => {
    setPracticeConfig((prev) => ({
      ...prev,
      durationMinutes,
    }));
  };

  const handleLanguageChange = (language) => {
    setPracticeConfig((prev) => ({
      ...prev,
      language,
    }));
  };

  const handleLanguageLevelChange = (languageLevel) => {
    setPracticeConfig((prev) => ({
      ...prev,
      languageLevel,
    }));
  };

  const handleStartPractice = async () => {
    const validation = validatePracticeConfig(practiceConfig);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      if (validation.errors.modules) {
        setModuleWarning(validation.errors.modules);
      }
      return;
    }

    setFormErrors({});
    setModuleWarning('');

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    await persistConfig(practiceConfig);

    const payload = buildPracticeSessionPayload(practiceConfig);
    navigate('/start-practice', { state: { sessionConfig: payload } });
  };

  const handleSaveProfileName = async (newName) => {
    await updateDisplayName(newName);
    try {
      const token = await getIdToken();
      if (token) {
        await api.updateProfile(token, { fullName: newName });
      }
    } catch {
      // Firebase profile update already succeeded
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/auth', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const studentName = getDisplayFirstName(user?.displayName, user?.email);
  const enabledCount = getEnabledModules(practiceConfig.modules).length;
  const summaryTopic =
    practiceConfig.topic === 'Custom Topic'
      ? practiceConfig.customTopic.trim() || 'Custom Topic'
      : practiceConfig.topic;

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

      {/* Mobile / Tablet Top Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 backdrop-blur-sm lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <BrandLogo size="xs" compact />
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-body)]">
            Dashboard
          </span>
          <ThemeToggleButton className="h-8 w-8" />
        </div>
      </header>

      {/* Main Content */}
      <main className="lg:pl-60">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8 space-y-6">
          {/* Welcome Header */}
          <header className="animate-fade-up flex flex-col gap-1 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                Welcome back, {studentName}
              </h1>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Ready to improve your communication skills today?
              </p>
            </div>
            <p className="text-xs font-medium text-[var(--text-subtle)]">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </p>
          </header>

          {/* Performance Overview */}
          <PerformanceOverview stats={stats} loading={statsLoading} />

          {/* Practice Configuration Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Left: Five Monitoring Modules */}
            <div className="lg:col-span-7">
              <PracticeModulesCard
                modules={practiceConfig.modules}
                onToggle={handleToggleModule}
                validationMessage={moduleWarning || formErrors.modules}
                saveStatus={saveStatus}
              />
            </div>

            {/* Right: Preferences, Readiness, CTA */}
            <div className="lg:col-span-5 space-y-5">
              <PracticePreferencesCard
                topic={practiceConfig.topic}
                customTopic={practiceConfig.customTopic}
                durationMinutes={practiceConfig.durationMinutes}
                language={practiceConfig.language}
                languageLevel={practiceConfig.languageLevel}
                onTopicChange={handleTopicChange}
                onCustomTopicChange={handleCustomTopicChange}
                onDurationChange={handleDurationChange}
                onLanguageChange={handleLanguageChange}
                onLanguageLevelChange={handleLanguageLevelChange}
                customTopicError={formErrors.customTopic}
              />

              <DeviceReadinessCard />
            </div>

            {/* Full-width Start Practice Action Card */}
            <div className="animate-fade-up stagger-4 dashboard-card lg:col-span-12 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Next Session Summary
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[var(--text-body)]">
                    <span className="font-medium text-[var(--text-primary)]">
                      {enabledCount} {enabledCount === 1 ? 'skill' : 'skills'}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-[var(--border-hover)]" aria-hidden="true" />
                    <span className="truncate">{summaryTopic}</span>
                    <span className="h-1 w-1 rounded-full bg-[var(--border-hover)]" aria-hidden="true" />
                    <span className="tabular-nums">{practiceConfig.durationMinutes} min</span>
                    <span className="h-1 w-1 rounded-full bg-[var(--border-hover)]" aria-hidden="true" />
                    <span>{practiceConfig.language}</span>
                    <span className="h-1 w-1 rounded-full bg-[var(--border-hover)]" aria-hidden="true" />
                    <span>{practiceConfig.languageLevel}</span>
                  </div>
                </div>

                <LiquidGlassButton
                  type="button"
                  variant="primary"
                  borderRadius={10}
                  onClick={handleStartPractice}
                  className="w-full shrink-0 px-6 py-3 text-sm font-medium text-white sm:w-auto sm:min-w-[200px]"
                  contentClassName="justify-center"
                >
                  <span>Start Practice</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </LiquidGlassButton>
              </div>
            </div>
          </div>
        </div>
      </main>

      <ProfileDrawer
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        onSaveName={handleSaveProfileName}
        onResendVerification={resendVerificationEmail}
      />
    </div>
  );
}
