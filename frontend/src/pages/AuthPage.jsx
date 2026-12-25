import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { LiquidGlassButton } from '../components/LiquidGlassButton';
import { ThemeToggleButton } from '../components/ThemeToggleButton';
import { useAuth } from '../context/AuthContext';
import { getFirebaseErrorMessage } from '../lib/firebase';
import {
  getPasswordRequirements,
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validateSignUpPassword,
} from '../utils/validation';

function GoogleMark() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

const INPUT_BASE =
  'w-full rounded-lg border bg-[var(--surface)] px-4 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] transition-all duration-150 focus:outline-none focus:ring-2';

function inputBorderClasses(hasError) {
  return hasError
    ? 'border-[var(--danger-strong)] focus:border-[var(--danger-strong)] focus:ring-[var(--danger-strong)]/20'
    : 'border-[var(--border-control)] hover:border-[var(--border-hover)] focus:border-[#3B82F6] focus:ring-[#2563EB]/25';
}

export function AuthPage() {
  const {
    user,
    loading,
    isFirebaseConfigured,
    isGoogleAuthEnabled,
    missingFirebaseVars,
    invalidFirebaseVars,
    signIn,
    signUp,
    signInWithGoogle,
    resetPassword,
  } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  const cardRef = useRef(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || typeof window === 'undefined') return undefined;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const PROXIMITY_PX = 260;

    const resetCard = () => {
      card.style.setProperty('--proximity', '0');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Shortest distance from pointer to the card rectangle (0 when inside)
      const dx = Math.max(rect.left - e.clientX, 0, e.clientX - rect.right);
      const dy = Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom);
      const dist = Math.hypot(dx, dy);

      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);

      if (dist > PROXIMITY_PX) {
        resetCard();
        return;
      }

      const proximity = Math.max(0, Math.min(1, 1 - dist / PROXIMITY_PX));
      card.style.setProperty('--proximity', proximity.toFixed(3));

      if (!prefersReduced) {
        // Gentle micro-tilt only when inside/very close to the card
        const inside = dist === 0;
        const normX = Math.max(-1, Math.min(1, (x / Math.max(rect.width, 1)) * 2 - 1));
        const normY = Math.max(-1, Math.min(1, (y / Math.max(rect.height, 1)) * 2 - 1));
        const tiltStrength = inside ? 2.4 : proximity * 1.4;
        card.style.setProperty('--rx', `${(-normY * tiltStrength).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${(normX * tiltStrength).toFixed(2)}deg`);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', resetCard);
    window.addEventListener('blur', resetCard);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', resetCard);
      window.removeEventListener('blur', resetCard);
    };
  }, []);

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setFormError('');
    setFormSuccess('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!isFirebaseConfigured) {
      setFormError(
        'Authentication is not configured yet. Add the required Firebase environment variables in frontend/.env.'
      );
      return;
    }

    const errors = {};
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;

    if (mode === 'login') {
      if (!password) errors.password = 'Password is required.';
    } else if (mode === 'signup') {
      const nameErr = validateFullName(fullName);
      if (nameErr) errors.fullName = nameErr;

      const pwdErr = validateSignUpPassword(password);
      if (pwdErr) errors.password = pwdErr;

      const confirmErr = validateConfirmPassword(password, confirmPassword);
      if (confirmErr) errors.confirmPassword = confirmErr;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await signIn(email, password);
        navigate('/dashboard', { replace: true });
      } else if (mode === 'signup') {
        await signUp(fullName, email, password);
        navigate('/dashboard', { replace: true });
      } else if (mode === 'forgot') {
        await resetPassword(email);
        setFormSuccess(
          `Password reset instructions have been sent to ${email.trim()}. Check your inbox and spam folder.`
        );
      }
    } catch (error) {
      setFormError(getFirebaseErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    console.log('[BOLVEX Auth] Continue with Google button clicked', {
      isFirebaseConfigured,
      isGoogleAuthEnabled,
      busy,
      googleSubmitting,
      submitting,
    });
    setFormError('');
    setFormSuccess('');
    setGoogleSubmitting(true);
    try {
      await signInWithGoogle();
      console.log('[BOLVEX Auth] Redirecting to /dashboard');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      console.error('[BOLVEX Auth] Google sign-in error:', {
        code: error?.code || 'unknown',
        message: error?.message || 'No error message',
      });
      setFormError(getFirebaseErrorMessage(error));
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const passwordReqs = getPasswordRequirements(password);
  const busy = submitting || googleSubmitting;

  const headingCopy = {
    login: {
      title: 'Sign in to BOLVEX',
      subtitle: '',
    },
    signup: {
      title: 'Create your account',
      subtitle: 'Start building stronger presentation habits.',
    },
    forgot: {
      title: 'Reset your password',
      subtitle: 'Enter your email and we will send you a reset link.',
    },
  }[mode];

  return (
    <div className="bolvex-ambient-bg min-h-screen flex flex-col justify-between px-5 py-12 sm:px-8">
      <div className="fixed left-4 top-4 z-40 sm:left-6 sm:top-6">
        <BrandLogo size="xs" compact />
      </div>
      <div className="fixed right-4 top-4 z-40 sm:right-6 sm:top-6">
        <ThemeToggleButton />
      </div>

      <main className="my-auto flex flex-col items-center">
        {/* Larger BOLVEX Brand & Slogan */}
        <header className="animate-fade-up mb-9 flex flex-col items-center text-center">
          <BrandLogo size="xl" />
          <p className="mt-4 text-base sm:text-lg font-medium tracking-[-0.01em] text-[var(--text-body)]">
            <span>Speak better</span>
            <span className="mx-2.5 text-[#3B82F6]" aria-hidden="true">
              •
            </span>
            <span>Present smarter</span>
            <span className="mx-2.5 text-[#3B82F6]" aria-hidden="true">
              •
            </span>
            <span>Grow confident</span>
          </p>
        </header>

        {/* Auth Card with cursor proximity border spotlight & micro-tilt */}
        <div className="animate-fade-up stagger-1 w-full max-w-[468px]">
          <div
            ref={cardRef}
            className="auth-proximity-card rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-7 sm:p-9"
          >
          {mode === 'forgot' ? (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to sign in
            </button>
          ) : (
            <div
              className="mb-6 grid grid-cols-2 rounded-lg border border-[var(--border-subtle)] bg-black p-1"
              role="tablist"
              aria-label="Authentication mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`rounded-md px-4 py-2.5 text-sm font-medium transition-all duration-150 ${
                  mode === 'login'
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)] shadow-sm border border-[var(--border-strong)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)] border border-transparent'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => switchMode('signup')}
                className={`rounded-md px-4 py-2.5 text-sm font-medium transition-all duration-150 ${
                  mode === 'signup'
                    ? 'bg-[var(--surface-hover)] text-[var(--text-primary)] shadow-sm border border-[var(--border-strong)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)] border border-transparent'
                }`}
              >
                Create account
              </button>
            </div>
          )}

          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              {headingCopy.title}
            </h1>
            {headingCopy.subtitle && (
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">{headingCopy.subtitle}</p>
            )}
          </div>

          {!isFirebaseConfigured && (
            <div
              className="mb-5 rounded-lg border border-[var(--warning-border)]/60 bg-[var(--warning-bg)]/45 px-4 py-3 text-sm text-[var(--warning-text)]"
              role="alert"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="h-4.5 w-4.5 shrink-0 mt-0.5 text-[var(--warning-icon)]"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-medium text-[var(--warning-text)]">
                    Firebase Authentication is misconfigured
                  </p>
                  {missingFirebaseVars.length > 0 && (
                    <p className="text-xs leading-relaxed text-[var(--warning-text)]/90">
                      Missing:{' '}
                      <span className="font-mono text-[11px]">
                        {missingFirebaseVars.join(', ')}
                      </span>
                    </p>
                  )}
                  {invalidFirebaseVars.length > 0 && (
                    <p className="text-xs leading-relaxed text-[var(--warning-text)]/90">
                      Invalid format (check for pasted placeholder text or spaces):{' '}
                      <span className="font-mono text-[11px]">
                        {invalidFirebaseVars.join(', ')}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {formError && (
            <div
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-[var(--danger-border)]/60 bg-[var(--danger-bg)]/50 px-4 py-3 text-sm text-[var(--danger-text)]"
              role="alert"
            >
              <AlertCircle
                className="h-4.5 w-4.5 shrink-0 mt-0.5 text-[var(--danger-strong)]"
                aria-hidden="true"
              />
              <span className="leading-relaxed">{formError}</span>
            </div>
          )}

          {formSuccess && (
            <div
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-[var(--success-border)]/60 bg-[var(--success-bg)]/50 px-4 py-3 text-sm text-[var(--success-text)]"
              role="status"
            >
              <CheckCircle2
                className="h-4.5 w-4.5 shrink-0 mt-0.5 text-[var(--success-text)]"
                aria-hidden="true"
              />
              <span className="leading-relaxed">{formSuccess}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="full-name"
                  className="mb-2 block text-sm font-medium text-[var(--text-secondary)]"
                >
                  Full name
                </label>
                <input
                  id="full-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearFieldError('fullName');
                  }}
                  placeholder="Enter your full name"
                  disabled={busy}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={fieldErrors.fullName ? 'full-name-error' : undefined}
                  className={`${INPUT_BASE} ${inputBorderClasses(Boolean(fieldErrors.fullName))}`}
                />
                {fieldErrors.fullName && (
                  <p id="full-name-error" className="mt-1.5 text-xs text-[var(--danger-strong)]">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-[var(--text-secondary)]"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError('email');
                }}
                placeholder="student@university.edu"
                disabled={busy}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                className={`${INPUT_BASE} ${inputBorderClasses(Boolean(fieldErrors.email))}`}
              />
              {fieldErrors.email && (
                <p id="email-error" className="mt-1.5 text-xs text-[var(--danger-strong)]">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-[var(--text-secondary)]"
                  >
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-sm font-medium text-[var(--accent-link)] hover:text-[var(--accent-text)] transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFieldError('password');
                      if (confirmPassword) clearFieldError('confirmPassword');
                    }}
                    placeholder={
                      mode === 'login' ? 'Enter your password' : 'Create a password'
                    }
                    disabled={busy}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                    className={`${INPUT_BASE} pr-12 ${inputBorderClasses(Boolean(fieldErrors.password))}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p id="password-error" className="mt-1.5 text-xs text-[var(--danger-strong)]">
                    {fieldErrors.password}
                  </p>
                )}

                {mode === 'signup' && password.length > 0 && (
                  <ul className="mt-2.5 space-y-1.5">
                    {passwordReqs.map((req) => (
                      <li
                        key={req.id}
                        className={`flex items-center gap-2 text-xs ${
                          req.met ? 'text-[var(--success-text)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        <Check
                          className={`h-3.5 w-3.5 shrink-0 ${
                            req.met ? 'opacity-100' : 'opacity-35'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{req.label}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-2 block text-sm font-medium text-[var(--text-secondary)]"
                >
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearFieldError('confirmPassword');
                    }}
                    placeholder="Re-enter your password"
                    disabled={busy}
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    aria-describedby={
                      fieldErrors.confirmPassword ? 'confirm-password-error' : undefined
                    }
                    className={`${INPUT_BASE} pr-12 ${inputBorderClasses(
                      Boolean(fieldErrors.confirmPassword)
                    )}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p
                    id="confirm-password-error"
                    className="mt-1.5 text-xs text-[var(--danger-strong)]"
                  >
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>
            )}

            <LiquidGlassButton
              type="submit"
              variant="primary"
              borderRadius={10}
              disabled={busy || !isFirebaseConfigured}
              className="mt-1 w-full px-4 py-3 text-base font-medium text-white"
            >
              {submitting && (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              )}
              <span>
                {mode === 'login'
                  ? submitting
                    ? 'Signing in...'
                    : 'Sign in'
                  : mode === 'signup'
                    ? submitting
                      ? 'Creating account...'
                      : 'Create account'
                    : submitting
                      ? 'Sending link...'
                      : 'Send reset link'}
              </span>
            </LiquidGlassButton>
          </form>

          {mode !== 'forgot' && isGoogleAuthEnabled && (
            <>
              <div className="my-6 flex items-center gap-3.5">
                <div className="h-px flex-1 bg-[var(--surface-hover)]" />
                <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-subtle)]">
                  or
                </span>
                <div className="h-px flex-1 bg-[var(--surface-hover)]" />
              </div>

              <LiquidGlassButton
                type="button"
                variant="clear"
                borderRadius={10}
                contentClassName="gap-3"
                onClick={handleGoogleSignIn}
                disabled={busy}
                className="w-full px-4 py-3 text-base font-medium text-[var(--text-primary)]"
              >
                {googleSubmitting ? (
                  <Loader2
                    className="h-5 w-5 animate-spin text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                ) : (
                  <GoogleMark />
                )}
                <span>
                  {googleSubmitting ? 'Connecting to Google...' : 'Continue with Google'}
                </span>
              </LiquidGlassButton>
            </>
          )}

          <div className="mt-6 border-t border-[var(--border-subtle)] pt-5 text-center text-sm text-[var(--text-muted)]">
            {mode === 'login' ? (
              <>
                New to BOLVEX?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-medium text-[var(--accent-link)] hover:text-[var(--accent-text)] transition-colors"
                >
                  Create an account
                </button>
              </>
            ) : mode === 'signup' ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-medium text-[var(--accent-link)] hover:text-[var(--accent-text)] transition-colors"
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                Remembered your password?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-medium text-[var(--accent-link)] hover:text-[var(--accent-text)] transition-colors"
                >
                  Return to sign in
                </button>
              </>
            )}
          </div>
        </div>
        </div>
      </main>

      <footer className="animate-fade-up stagger-2 mt-10 text-center text-xs text-[var(--text-subtle)]">
        © {new Date().getFullYear()} BOLVEX · AI Communication &amp; Presentation Coach
      </footer>
    </div>
  );
}
