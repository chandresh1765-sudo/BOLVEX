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
      className="animate-fade-up stagger-2 dashboard-card rounded-xl border border-[#1F1F1F] bg-[#0A0A0A] overflow-hidden"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1F1F1F] px-5 py-4 sm:px-6">
        <div>
          <h2
            id="configure-practice-heading"
            className="text-[15px] font-semibold tracking-[-0.015em] text-[#FAFAFA]"
          >
            Configure Your Practice
          </h2>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            Choose the skills you want to analyse during your next practice session.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {saveStatus === 'saved' && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4ADE80] transition-opacity">
              <Check className="h-3 w-3" aria-hidden="true" />
              Saved
            </span>
          )}
          {saveStatus === 'saving' && (
            <span className="text-[11px] font-medium text-[#A1A1AA]">Saving...</span>
          )}
          <span className="rounded-md border border-[#2A2A2A] bg-[#0A0A0A] px-2.5 py-0.5 text-[11px] font-medium text-[#E4E4E7] tabular-nums">
            {enabledCount} of {MONITORING_MODULES.length} active
          </span>
        </div>
      </div>

      {validationMessage && (
        <div
          className="flex items-center gap-2 border-b border-[#92400E]/60 bg-[#451A03]/45 px-5 py-2.5 text-xs text-[#FDE68A] sm:px-6"
          role="alert"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#FBBF24]" aria-hidden="true" />
          <span>{validationMessage}</span>
        </div>
      )}

      <ul className="divide-y divide-[#1F1F1F]">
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
                  ? 'bg-[#0D0D0D] hover:bg-[#141414]'
                  : 'hover:bg-[#141414]'
              }`}
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-all duration-200 ${
                    isEnabled
                      ? 'border-[#333333] bg-[#141414] text-[#60A5FA]'
                      : 'border-[#1F1F1F] bg-[#0A0A0A] text-[#71717A] group-hover:border-[#2A2A2A]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>

                <div className="min-w-0">
                  <label
                    id={labelId}
                    onClick={() => onToggle(mod.id, !isEnabled)}
                    className={`block cursor-pointer text-sm font-medium transition-colors duration-150 ${
                      isEnabled ? 'text-[#FAFAFA]' : 'text-[#A1A1AA] group-hover:text-[#D4D4D8]'
                    }`}
                  >
                    {mod.label}
                  </label>
                  <p id={descId} className="mt-0.5 text-xs leading-relaxed text-[#71717A]">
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
