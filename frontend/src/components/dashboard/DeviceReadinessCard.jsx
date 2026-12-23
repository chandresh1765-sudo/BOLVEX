import { Camera, Mic, ShieldCheck } from 'lucide-react';
import { useDeviceReadiness } from '../../hooks/useDeviceReadiness';

function getStatusMeta(state) {
  switch (state) {
    case 'granted':
      return {
        label: 'Allowed',
        dotClass: 'bg-[#22C55E]',
        textClass: 'text-[#4ADE80]',
      };
    case 'denied':
      return {
        label: 'Blocked in browser',
        dotClass: 'bg-[#EF4444]',
        textClass: 'text-[#F87171]',
      };
    case 'unavailable':
      return {
        label: 'Not supported',
        dotClass: 'bg-[#64748B]',
        textClass: 'text-[#A1A1AA]',
      };
    case 'checking':
      return {
        label: 'Checking...',
        dotClass: 'bg-[#64748B] animate-pulse',
        textClass: 'text-[#A1A1AA]',
      };
    case 'prompt':
    case 'unsupported':
    default:
      return {
        label: 'Not requested yet',
        dotClass: 'bg-[#64748B]',
        textClass: 'text-[#D4D4D8]',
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
      className="animate-fade-up stagger-3 dashboard-card rounded-xl border border-[#1F1F1F] bg-[#0A0A0A] overflow-hidden"
    >
      <div className="border-b border-[#1F1F1F] px-5 py-3.5">
        <h2
          id="device-readiness-heading"
          className="text-sm font-semibold tracking-[-0.01em] text-[#FAFAFA]"
        >
          Camera &amp; Microphone
        </h2>
      </div>

      <div className="divide-y divide-[#1F1F1F] px-5">
        {devices.map(({ id, label, state, icon: Icon }) => {
          const meta = getStatusMeta(state);
          return (
            <div key={id} className="flex items-center justify-between gap-3 py-3">
              <span className="flex items-center gap-2.5 text-xs font-medium text-[#E4E4E7]">
                <Icon className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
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

      <div className="flex items-start gap-2 border-t border-[#1F1F1F] bg-[#0A0A0A] px-5 py-3 text-[11px] leading-relaxed text-[#A1A1AA]">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#60A5FA]" aria-hidden="true" />
        <p>
          Permissions are not requested on this dashboard. Access will only be
          requested when you start a live practice session.
        </p>
      </div>
    </section>
  );
}
