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
import { getDisplayFirstName, getInitials } from '../../utils/validation';

function SidebarContent({
  user,
  onOpenProfile,
  onLogout,
  loggingOut,
  onCloseMobile,
}) {
  const displayName = getDisplayFirstName(user?.displayName, user?.email);
  const initials = getInitials(user?.displayName, user?.email);

  return (
    <div className="flex h-full flex-col bg-[#0A0A0A]">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-[#1F1F1F] px-5">
        <BrandLogo variant="dark" size="sm" />
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-[#A1A1AA] hover:bg-[#171717] hover:text-[#FAFAFA] transition-colors lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Primary navigation */}
      <nav aria-label="Sidebar navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A]">
          Workspace
        </p>

        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-current="page"
              className="flex w-full items-center gap-2.5 rounded-md border border-[#2E2E2E] bg-[#141414] px-2.5 py-2 text-sm font-medium text-[#93C5FD] transition-all duration-150"
            >
              <LayoutDashboard className="h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
              <span>Dashboard</span>
            </button>
          </li>

          <li>
            <div
              aria-disabled="true"
              title="Practice History will be available in an upcoming phase."
              className="flex w-full cursor-not-allowed items-center justify-between rounded-md px-2.5 py-2 text-sm text-[#71717A] select-none"
            >
              <span className="flex items-center gap-2.5">
                <History className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Practice History</span>
              </span>
              <span className="rounded border border-[#1F1F1F] bg-[#141414] px-1.5 py-0.5 text-[10px] font-medium text-[#A1A1AA]">
                Soon
              </span>
            </div>
          </li>

          <li>
            <div
              aria-disabled="true"
              title="My Progress will be available in an upcoming phase."
              className="flex w-full cursor-not-allowed items-center justify-between rounded-md px-2.5 py-2 text-sm text-[#71717A] select-none"
            >
              <span className="flex items-center gap-2.5">
                <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>My Progress</span>
              </span>
              <span className="rounded border border-[#1F1F1F] bg-[#141414] px-1.5 py-0.5 text-[10px] font-medium text-[#A1A1AA]">
                Soon
              </span>
            </div>
          </li>
        </ul>

        <p className="mb-2 mt-6 px-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#71717A]">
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
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-[#A1A1AA] transition-all duration-150 hover:bg-[#171717] hover:text-[#FAFAFA]"
            >
              <User className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Profile</span>
            </button>
          </li>
        </ul>
      </nav>

      {/* Account footer */}
      <div className="border-t border-[#1F1F1F] p-3">
        <button
          type="button"
          onClick={() => {
            onCloseMobile?.();
            onOpenProfile();
          }}
          className="mb-2 flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors duration-150 hover:bg-[#141414]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#2E2E2E] bg-[#141414] text-xs font-semibold text-[#93C5FD]">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-medium text-[#FAFAFA]">
              {displayName}
            </span>
            <span className="block truncate text-[11px] text-[#71717A]">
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
          className="w-full justify-start px-2.5 py-2 text-xs font-medium text-[#E4E4E7]"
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
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-60 lg:border-r lg:border-[#1F1F1F]">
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
          <div className="fixed inset-y-0 left-0 w-64 max-w-[82vw] border-r border-[#1F1F1F] bg-[#0A0A0A]">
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
