import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  X,
} from 'lucide-react';
import { getInitials, validateFullName } from '../../utils/validation';
import { LiquidGlassButton } from '../LiquidGlassButton';

export function ProfileDrawer({
  open,
  onClose,
  user,
  onSaveName,
  onResendVerification,
}) {
  const [name, setName] = useState(user?.displayName || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [sendingVerification, setSendingVerification] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    if (open) {
      setName(user?.displayName || '');
      setError('');
      setSuccess('');
      setCopiedId(false);
    }
  }, [open, user?.displayName]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const initials = getInitials(user?.displayName, user?.email);
  const createdAt = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '—';

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validateFullName(name);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    try {
      await onSaveName(name.trim());
      setSuccess('Your profile name has been updated.');
    } catch (err) {
      setError(err?.message || 'Could not update your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendVerification = async () => {
    setError('');
    setSuccess('');
    setSendingVerification(true);
    try {
      await onResendVerification();
      setSuccess('Verification email sent. Please check your inbox.');
    } catch (err) {
      setError(err?.message || 'Unable to send verification email right now.');
    } finally {
      setSendingVerification(false);
    }
  };

  const handleCopyUid = async () => {
    if (!user?.uid || !navigator.clipboard) return;
    await navigator.clipboard.writeText(user.uid);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-drawer-title"
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="animate-drawer-in relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border-subtle)] bg-[var(--surface)]">
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-6">
          <h2
            id="profile-drawer-title"
            className="text-sm font-semibold text-[var(--text-primary)]"
          >
            Student Profile
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile panel"
            className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* Identity summary */}
          <div className="flex items-center gap-3.5 border-b border-[var(--border-subtle)] pb-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-semibold text-[var(--accent-text)]">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                {user?.displayName || 'Student'}
              </p>
              <p className="truncate text-xs text-[var(--text-muted)]">{user?.email}</p>
            </div>
          </div>

          {error && (
            <div
              className="mt-5 flex items-start gap-2 rounded-md border border-[var(--danger-border)]/60 bg-[var(--danger-bg)]/50 px-3 py-2.5 text-xs text-[var(--danger-text)]"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--danger-strong)]" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              className="mt-5 flex items-start gap-2 rounded-md border border-[var(--success-border)]/60 bg-[var(--success-bg)]/50 px-3 py-2.5 text-xs text-[var(--success-text)]"
              role="status"
            >
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--success-text)]" aria-hidden="true" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="profile-full-name"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Full name
              </label>
              <input
                id="profile-full-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={saving}
                className="w-full rounded-md border border-[var(--border-control)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Email address
              </label>
              <input
                id="profile-email"
                type="email"
                value={user?.email || ''}
                readOnly
                disabled
                className="w-full rounded-md border border-[var(--border-subtle)] bg-black px-3 py-2 text-sm text-[var(--text-muted)]"
              />
              <div className="mt-2 flex items-center justify-between gap-2">
                {user?.emailVerified ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--success-text)]">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Email verified
                  </span>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--warning-strong)]">
                      <Mail className="h-3 w-3" aria-hidden="true" />
                      Email not verified yet
                    </span>
                    <button
                      type="button"
                      onClick={handleSendVerification}
                      disabled={sendingVerification}
                      className="text-[11px] font-medium text-[var(--accent-link)] hover:text-[var(--accent-text)] disabled:opacity-60"
                    >
                      {sendingVerification ? 'Sending...' : 'Send link'}
                    </button>
                  </>
                )}
              </div>
            </div>

            <LiquidGlassButton
              type="submit"
              variant="primary"
              borderRadius={8}
              disabled={saving || name.trim() === (user?.displayName || '').trim()}
              className="px-4 py-2 text-xs font-medium text-white"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              <span>{saving ? 'Saving...' : 'Save changes'}</span>
            </LiquidGlassButton>
          </form>

          {/* Account metadata */}
          <div className="mt-8 space-y-3 border-t border-[var(--border-subtle)] pt-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Account Details
            </h3>

            <dl className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[var(--text-muted)]">Member since</dt>
                <dd className="font-medium text-[var(--text-primary)]">{createdAt}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[var(--text-muted)]">Account ID</dt>
                <dd className="flex items-center gap-1.5">
                  <code className="max-w-[160px] truncate rounded border border-[var(--border-subtle)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-body)]">
                    {user?.uid || '—'}
                  </code>
                  {user?.uid && (
                    <button
                      type="button"
                      onClick={handleCopyUid}
                      aria-label="Copy account ID"
                      className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                    >
                      {copiedId ? (
                        <Check className="h-3.5 w-3.5 text-[var(--success-text)]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
