import { useEffect, useRef, useState } from 'react';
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

function toDateValue(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function startOfDayMs(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function useCountUp(target, { duration = 1600, enabled = true } = {}) {
  const [state, setState] = useState({ value: 0, progress: 0, active: false });
  const rafRef = useRef(0);

  useEffect(() => {
    if (!enabled) {
      setState({ value: 0, progress: 0, active: false });
      return undefined;
    }

    const safeTarget = Math.max(0, Math.round(Number(target) || 0));
    if (safeTarget === 0) {
      setState({ value: 0, progress: 0, active: false });
      return undefined;
    }

    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      setState({ value: safeTarget, progress: 1, active: false });
      return undefined;
    }

    const start = performance.now();
    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // Smooth ease-out for a natural finish
      const eased = 1 - Math.pow(1 - progress, 4);
      const nextValue = Math.round(eased * safeTarget);

      if (progress < 1) {
        setState({ value: nextValue, progress: eased, active: true });
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setState({ value: safeTarget, progress: 1, active: false });
      }
    };

    setState({ value: 0, progress: 0, active: true });
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration, enabled]);

  return state;
}

function AnimatedMetric({ value, progress, active }) {
  // Grows as digits climb, then settles smoothly when the final value lands.
  const bump = Math.sin(progress * Math.PI); // 0 -> 1 -> 0
  const scale = active ? 1 + bump * 0.22 + progress * 0.04 : 1;
  const glow = active ? 0.25 + bump * 0.45 : 0;
  const lift = active ? bump * -2 : 0;

  return (
    <span
      className="inline-block origin-left tabular-nums transition-[color,text-shadow,filter] duration-200 ease-out will-change-transform"
      style={{
        transform: `translateY(${lift}px) scale(${scale}) translateZ(0)`,
        color: active ? 'var(--accent-text)' : undefined,
        textShadow: active
          ? `0 0 ${22 * glow}px rgba(56, 189, 248, ${0.45 * glow}), 0 8px 24px rgba(56, 189, 248, ${0.18 * glow})`
          : 'none',
        filter: active ? `saturate(1.15) brightness(${1 + bump * 0.08})` : 'none',
      }}
    >
      {value}
    </span>
  );
}

export function PerformanceOverview({ stats, loading }) {
  const totalSessions = stats?.totalSessions ?? 0;
  const totalPracticeMinutes = stats?.totalPracticeMinutes ?? 0;
  const lastPracticeDate = stats?.lastPracticeDate ?? null;
  const overallProgress = stats?.overallProgress ?? null;
  const joinedDate = stats?.joinedDate ?? null;
  const hasHistory = totalSessions > 0;

  const joined = toDateValue(joinedDate);
  const lastPractice = toDateValue(lastPracticeDate);
  const today = new Date();
  const daysSinceJoin =
    joined
      ? Math.max(0, Math.round((startOfDayMs(today) - startOfDayMs(joined)) / 86400000))
      : 0;

  const canAnimate = !loading;
  const sessionsAnim = useCountUp(totalSessions, { duration: 1500, enabled: canAnimate });
  const minutesAnim = useCountUp(totalPracticeMinutes, { duration: 1700, enabled: canAnimate });
  const progressAnim = useCountUp(overallProgress ?? 0, {
    duration: 1600,
    enabled: canAnimate && overallProgress !== null,
  });
  const daysAnim = useCountUp(daysSinceJoin, {
    duration: 1500,
    enabled: canAnimate && Boolean(joined),
  });

  const dateValue = loading
    ? '—'
    : joined
      ? formatDate(new Date(startOfDayMs(joined) + daysAnim.value * 86400000).toISOString())
      : formatDate(lastPracticeDate);

  const dateHint = joined
    ? `From join date to today${lastPractice ? ` · Last practice ${formatDate(lastPracticeDate)}` : ''}`
    : hasHistory
      ? 'Most recent session'
      : 'Not practiced yet';

  const items = [
    {
      label: 'Total Practice Sessions',
      value: loading ? '—' : String(sessionsAnim.value),
      anim: loading ? null : sessionsAnim,
      hint: hasHistory ? 'Completed sessions' : 'No sessions yet',
      icon: Layers,
    },
    {
      label: 'Total Practice Time',
      value: loading ? '—' : formatDuration(minutesAnim.value),
      anim: loading ? null : minutesAnim,
      hint: hasHistory ? 'Cumulative duration' : 'Starts at first session',
      icon: Clock,
    },
    {
      label: joined ? 'Practice Journey' : 'Last Practice Date',
      value: dateValue,
      anim: loading || !joined ? null : daysAnim,
      hint: dateHint,
      icon: Calendar,
    },
    {
      label: 'Overall Progress',
      value: loading ? '—' : overallProgress !== null ? `${progressAnim.value}%` : '—',
      anim: loading || overallProgress === null ? null : progressAnim,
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
          className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]"
        >
          Performance Overview
        </h2>
        {!loading && !hasHistory && (
          <span className="text-[11px] text-[var(--text-subtle)]">
            Updates automatically after your first practice session
          </span>
        )}
      </div>

      <div className="dashboard-card grid grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)]">
        {items.map((item, idx) => {
          const Icon = item.icon;
          const borderClasses = [
            idx % 2 === 1 ? 'border-l border-[var(--border-subtle)]' : '',
            idx >= 2 ? 'border-t border-[var(--border-subtle)] lg:border-t-0' : '',
            idx >= 1 ? 'lg:border-l lg:border-[var(--border-subtle)]' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div
              key={item.label}
              className={`group px-4 py-4 sm:px-5 transition-colors duration-200 hover:bg-[var(--surface-elevated)] ${borderClasses}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {item.label}
                </span>
                <Icon
                  className="h-3.5 w-3.5 shrink-0 text-[var(--text-subtle)] transition-colors duration-200 group-hover:text-[var(--accent-link)]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 min-h-[1.75rem] text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
                {item.anim ? (
                  <AnimatedMetric
                    value={item.value}
                    progress={item.anim.progress}
                    active={item.anim.active}
                  />
                ) : (
                  <span className="inline-block tabular-nums">{item.value}</span>
                )}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-subtle)]">{item.hint}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
