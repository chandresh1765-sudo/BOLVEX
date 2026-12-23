import { Calendar, Clock, Layers, TrendingUp } from 'lucide-react';

function formatDuration(totalMinutes) {
  if (!totalMinutes || totalMinutes <= 0) return '0 min';
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function PerformanceOverview({ stats, loading }) {
  const totalSessions = stats?.totalSessions ?? 0;
  const totalPracticeMinutes = stats?.totalPracticeMinutes ?? 0;
  const lastPracticeDate = stats?.lastPracticeDate ?? null;
  const overallProgress = stats?.overallProgress ?? null;
  const hasHistory = totalSessions > 0;

  const items = [
    {
      label: 'Total Practice Sessions',
      value: loading ? '—' : String(totalSessions),
      hint: hasHistory ? 'Completed sessions' : 'No sessions yet',
      icon: Layers,
    },
    {
      label: 'Total Practice Time',
      value: loading ? '—' : formatDuration(totalPracticeMinutes),
      hint: hasHistory ? 'Cumulative duration' : 'Starts at first session',
      icon: Clock,
    },
    {
      label: 'Last Practice Date',
      value: loading ? '—' : formatDate(lastPracticeDate),
      hint: hasHistory ? 'Most recent session' : 'Not practiced yet',
      icon: Calendar,
    },
    {
      label: 'Overall Progress',
      value: loading ? '—' : overallProgress !== null ? `${overallProgress}%` : '—',
      hint: overallProgress !== null ? 'Based on completed sessions' : 'Pending first session',
      icon: TrendingUp,
    },
  ];

  return (
    <section
      aria-labelledby="performance-overview-heading"
      className="animate-fade-up stagger-1"
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="performance-overview-heading"
          className="text-xs font-semibold uppercase tracking-[0.06em] text-[#A1A1AA]"
        >
          Performance Overview
        </h2>
        {!loading && !hasHistory && (
          <span className="text-[11px] text-[#71717A]">
            Updates automatically after your first practice session
          </span>
        )}
      </div>

      <div className="dashboard-card grid grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-xl border border-[#1F1F1F] bg-[#0A0A0A]">
        {items.map((item, idx) => {
          const Icon = item.icon;
          const borderClasses = [
            idx % 2 === 1 ? 'border-l border-[#1F1F1F]' : '',
            idx >= 2 ? 'border-t border-[#1F1F1F] lg:border-t-0' : '',
            idx >= 1 ? 'lg:border-l lg:border-[#1F1F1F]' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div
              key={item.label}
              className={`group px-4 py-4 sm:px-5 transition-colors duration-200 hover:bg-[#141414] ${borderClasses}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#A1A1AA]">
                  {item.label}
                </span>
                <Icon
                  className="h-3.5 w-3.5 shrink-0 text-[#71717A] transition-colors duration-200 group-hover:text-[#60A5FA]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-xl font-semibold tracking-[-0.02em] text-[#FAFAFA] tabular-nums">
                {item.value}
              </p>
              <p className="mt-0.5 text-[11px] text-[#71717A]">{item.hint}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
