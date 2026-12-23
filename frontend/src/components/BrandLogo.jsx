export function BrandLogo({ variant = 'dark', size = 'md', showTagline = false }) {
  const isLightBg = variant === 'light';

  const sizeMap = {
    sm: {
      box: 'h-8 w-8 rounded-md',
      svg: 'h-4.5 w-4.5',
      text: 'text-[16px] tracking-[0.07em]',
      gap: 'gap-2.5',
      tagline: 'text-[11px]',
    },
    md: {
      box: 'h-9 w-9 rounded-md',
      svg: 'h-5 w-5',
      text: 'text-[18px] tracking-[0.07em]',
      gap: 'gap-3',
      tagline: 'text-[11px]',
    },
    lg: {
      box: 'h-11 w-11 rounded-lg',
      svg: 'h-6 w-6',
      text: 'text-[22px] tracking-[0.08em]',
      gap: 'gap-3',
      tagline: 'text-xs',
    },
    xl: {
      box: 'h-14 w-14 rounded-xl',
      svg: 'h-8 w-8',
      text: 'text-4xl sm:text-[44px] tracking-[0.09em]',
      gap: 'gap-4',
      tagline: 'text-sm',
    },
  };

  const s = sizeMap[size] || sizeMap.md;

  return (
    <div className={`inline-flex items-center ${s.gap} select-none`}>
      <span
        className={`${s.box} inline-flex items-center justify-center shrink-0 ${
          isLightBg
            ? 'bg-[#0A0A0A] border border-[#1F1F1F]'
            : 'bg-[#0A0A0A] border border-[#2A2A2A]'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className={s.svg} fill="none">
          <rect x="4.5" y="4" width="5" height="16" rx="1.5" fill="#FFFFFF" />
          <rect x="12.5" y="8" width="6.5" height="12" rx="1.5" fill="#2563EB" />
          <circle cx="15.75" cy="4.75" r="1.75" fill="#60A5FA" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`${s.text} font-bold ${
            isLightBg ? 'text-[#111827]' : 'text-[#FAFAFA]'
          }`}
        >
          BOLVEX
        </span>
        {showTagline && (
          <span
            className={`mt-1.5 font-medium ${s.tagline} ${
              isLightBg ? 'text-[#71717A]' : 'text-[#A1A1AA]'
            }`}
          >
            Communication Coach
          </span>
        )}
      </span>
    </div>
  );
}
