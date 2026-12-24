import { Camera, Mic, ShieldCheck } from 'lucide-react';
import { useDeviceReadiness } from '../../hooks/useDeviceReadiness';

function getStatusMeta(state) {
  switch (state) {
    case 'granted':
      return {
        label: 'Allowed',
        dotClass: 'bg-[var(--success-text)]',
        textClass: 'text-[var(--success-text)]',
      };
    case 'denied':
      return {
        label: 'Blocked in browser',
        dotClass: 'bg-[var(--danger-strong)]',
        textClass: 'text-[var(--danger-strong)]',
      };
    case 'unavailable':
      return {
        label: 'Not supported',
        dotClass: 'bg-[var(--text-subtle)]',
        textClass: 'text-[var(--text-muted)]',
      };
    case 'checking':
      return {
        label: 'Checking...',
        dotClass: 'bg-[var(--text-subtle)] animate-pulse',
        textClass: 'text-[var(--text-muted)]',
      };
    case 'prompt':
    case 'unsupported':
    default:
      return {
        label: 'Not requested yet',
        dotClass: 'bg-[var(--text-subtle)]',
        textClass: 'text-[var(--text-body)]',
      };
  }
}

export function DeviceReadinessCard() {
  const { camera, microphone } = useDeviceReadiness();

  const devices = [
    { id: 'camera', label: 'Camera access', state: camera, icon: Camera },
    { id: 'microphone', label: 'Microphone access', state: microphone, icon: Mic },
  ];

  return (
    <section
      aria-labelledby="device-readiness-heading"
      className="animate-fade-up stagger-3 dashboard-card rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] overflow-hidden"
    >
      <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
        <h2
          id="device-readiness-heading"
          className="text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)]"
        >
          Camera &amp; Microphone
        </h2>
      </div>

      <div className="divide-y divide-[var(--border-subtle)] px-5">
        {devices.map(({ id, label, state, icon: Icon }) => {
          const meta = getStatusMeta(state);
          return (
            <div key={id} className="flex items-center justify-between gap-3 py-3">
              <span className="flex items-center gap-2.5 text-xs font-medium text-[var(--text-secondary)]">
                <Icon className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                {label}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${meta.textClass}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                  aria-hidden="true"
                />
                {meta.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-start gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-link)]" aria-hidden="true" />
        <p>
          Permissions are not requested on this dashboard. Access will only be
          requested when you start a live practice session.
        </p>
      </div>
    </section>
  );
}
