import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  History,
  LayoutDashboard,
  LogOut,
  User,
  X,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { LiquidGlassButton } from '../LiquidGlassButton';
import { ThemeToggleButton } from '../ThemeToggleButton';
import { getDisplayFirstName, getInitials } from '../../utils/validation';

function SidebarContent({
  user,
  onOpenProfile,
  onLogout,
  loggingOut,
  onCloseMobile,
  active = 'dashboard',
}) {
  const displayName = getDisplayFirstName(user?.displayName, user?.email);
  const initials = getInitials(user?.displayName, user?.email);

  return (
    <div className="flex h-full flex-col bg-[var(--surface)]">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-5">
        <BrandLogo size="sm" />
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-colors lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Primary navigation */}
      <nav aria-label="Sidebar navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-subtle)]">
          Workspace
        </p>

        <ul className="space-y-1">
          <li>
            <NavLink
              to="/dashboard"
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--accent-text)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              <LayoutDashboard className="h-4 w-4 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
              <span>Dashboard</span>
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/history"
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--accent-text)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              <History className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Practice History</span>
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/progress"
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--accent-text)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>My Progress</span>
            </NavLink>
          </li>
        </ul>

        <p className="mb-2 mt-6 px-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-subtle)]">
          Account
        </p>

        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                onOpenProfile();
              }}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-[var(--text-muted)] transition-all duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            >
              <User className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Profile</span>
            </button>
          </li>
          <li className="mt-1 flex items-center justify-between rounded-md px-2.5 py-1.5">
            <span className="flex items-center gap-2.5 text-sm text-[var(--text-muted)]">
              <span className="h-4 w-4 shrink-0" aria-hidden="true" />
              Appearance
            </span>
            <ThemeToggleButton className="h-8 w-8" />
          </li>
        </ul>
      </nav>

      {/* Account footer */}
      <div className="border-t border-[var(--border-subtle)] p-3">
        <button
          type="button"
          onClick={() => {
            onCloseMobile?.();
            onOpenProfile();
          }}
          className="mb-2 flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors duration-150 hover:bg-[var(--surface-elevated)]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs font-semibold text-[var(--accent-text)]">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-medium text-[var(--text-primary)]">
              {displayName}
            </span>
            <span className="block truncate text-[11px] text-[var(--text-subtle)]">
              {user?.email || 'Student account'}
            </span>
          </span>
        </button>

        <LiquidGlassButton
          type="button"
          variant="clear"
          useWebGL={false}
          borderRadius={8}
          onClick={onLogout}
          disabled={loggingOut}
          className="w-full justify-start px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)]"
          contentClassName="w-full justify-start gap-2"
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{loggingOut ? 'Logging out...' : 'Log out'}</span>
        </LiquidGlassButton>
      </div>
    </div>
  );
}

export function Sidebar({
  user,
  mobileOpen,
  onCloseMobile,
  onOpenProfile,
  onLogout,
  loggingOut,
}) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-60 lg:border-r lg:border-[var(--border-subtle)]">
        <SidebarContent
          user={user}
          onOpenProfile={onOpenProfile}
          onLogout={onLogout}
          loggingOut={loggingOut}
        />
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-64 max-w-[82vw] border-r border-[var(--border-subtle)] bg-[var(--surface)]">
            <SidebarContent
              user={user}
              onOpenProfile={onOpenProfile}
              onLogout={onLogout}
              loggingOut={loggingOut}
              onCloseMobile={onCloseMobile}
            />
          </div>
        </div>
      )}
    </>
  );
}
