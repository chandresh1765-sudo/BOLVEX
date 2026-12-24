import {
  AlertCircle,
  Check,
  Eye,
  Mic,
  PersonStanding,
  ScanFace,
  Smile,
} from 'lucide-react';
import { ToggleSwitch } from '../ToggleSwitch';
import { MONITORING_MODULES, getEnabledModules } from '../../constants/practiceConfig';

const MODULE_ICONS = {
  eye: Eye,
  smile: Smile,
  scanFace: ScanFace,
  personStanding: PersonStanding,
  mic: Mic,
};

export function PracticeModulesCard({
  modules,
  onToggle,
  validationMessage,
  saveStatus,
}) {
  const enabledCount = getEnabledModules(modules).length;

  return (
    <section
      aria-labelledby="configure-practice-heading"
      className="animate-fade-up stagger-2 dashboard-card rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] overflow-hidden"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
        <div>
          <h2
            id="configure-practice-heading"
            className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
          >
            Configure Your Practice
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Choose the skills you want to analyse during your next practice session.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {saveStatus === 'saved' && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--success-text)] transition-opacity">
              <Check className="h-3 w-3" aria-hidden="true" />
              Saved
            </span>
          )}
          {saveStatus === 'saving' && (
            <span className="text-[11px] font-medium text-[var(--text-muted)]">Saving...</span>
          )}
          <span className="rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] tabular-nums">
            {enabledCount} of {MONITORING_MODULES.length} active
          </span>
        </div>
      </div>

      {validationMessage && (
        <div
          className="flex items-center gap-2 border-b border-[var(--warning-border)]/60 bg-[var(--warning-bg)]/45 px-5 py-2.5 text-xs text-[var(--warning-text)] sm:px-6"
          role="alert"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[var(--warning-icon)]" aria-hidden="true" />
          <span>{validationMessage}</span>
        </div>
      )}

      <ul className="divide-y divide-[var(--border-subtle)]">
        {MONITORING_MODULES.map((mod) => {
          const Icon = MODULE_ICONS[mod.iconName] || Eye;
          const isEnabled = Boolean(modules?.[mod.id]);
          const labelId = `module-label-${mod.id}`;
          const descId = `module-desc-${mod.id}`;

          return (
            <li
              key={mod.id}
              className={`group flex items-center justify-between gap-4 px-5 py-4 transition-all duration-200 sm:px-6 ${
                isEnabled
                  ? 'bg-[var(--surface-subtle)] hover:bg-[var(--surface-elevated)]'
                  : 'hover:bg-[var(--surface-elevated)]'
              }`}
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-all duration-200 ${
                    isEnabled
                      ? 'border-[var(--border-active)] bg-[var(--surface-elevated)] text-[var(--accent-link)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-subtle)] group-hover:border-[var(--border-strong)]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>

                <div className="min-w-0">
                  <label
                    id={labelId}
                    onClick={() => onToggle(mod.id, !isEnabled)}
                    className={`block cursor-pointer text-sm font-medium transition-colors duration-150 ${
                      isEnabled ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)] group-hover:text-[var(--text-body)]'
                    }`}
                  >
                    {mod.label}
                  </label>
                  <p id={descId} className="mt-0.5 text-xs leading-relaxed text-[var(--text-subtle)]">
                    {mod.description}
                  </p>
                </div>
              </div>

              <ToggleSwitch
                checked={isEnabled}
                onChange={(nextValue) => onToggle(mod.id, nextValue)}
                labelledBy={labelId}
                describedBy={descId}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
