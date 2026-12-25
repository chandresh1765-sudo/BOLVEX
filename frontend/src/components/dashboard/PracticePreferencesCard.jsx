import {
  LANGUAGE_LEVELS,
  PRACTICE_LANGUAGES,
  PRACTICE_TOPICS,
  SESSION_DURATIONS,
} from '../../constants/practiceConfig';

export function PracticePreferencesCard({
  topic,
  customTopic,
  durationMinutes,
  language,
  languageLevel,
  onTopicChange,
  onCustomTopicChange,
  onDurationChange,
  onLanguageChange,
  onLanguageLevelChange,
  customTopicError,
}) {
  return (
    <section
      aria-labelledby="practice-preferences-heading"
      className="animate-fade-up stagger-2 dashboard-card rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)]"
    >
      <div className="border-b border-[var(--border-subtle)] px-5 py-4">
        <h2
          id="practice-preferences-heading"
          className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
        >
          Practice Preferences
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          Set the topic, length, language, and level for your session.
        </p>
      </div>

      <div className="space-y-4 px-5 py-4">
        {/* Practice Topic */}
        <div>
          <label
            htmlFor="practice-topic"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Practice Topic
          </label>
          <select
            id="practice-topic"
            value={topic}
            onChange={(e) => onTopicChange(e.target.value)}
            className="w-full rounded-md border border-[var(--border-control)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)] focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
          >
            {PRACTICE_TOPICS.map((item) => (
              <option key={item} value={item} className="bg-[var(--surface)] text-[var(--text-primary)]">
                {item}
              </option>
            ))}
          </select>

          {topic === 'Custom Topic' && (
            <div className="mt-2.5">
              <label htmlFor="custom-topic" className="sr-only">
                Custom topic title
              </label>
              <input
                id="custom-topic"
                type="text"
                maxLength={140}
                value={customTopic}
                onChange={(e) => onCustomTopicChange(e.target.value)}
                placeholder="e.g., Explaining my final-year project"
                aria-invalid={Boolean(customTopicError)}
                aria-describedby={customTopicError ? 'custom-topic-error' : undefined}
                className={`w-full rounded-md border bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:ring-2 ${
                  customTopicError
                    ? 'border-[var(--danger-strong)] focus:border-[var(--danger-strong)] focus:ring-[var(--danger-strong)]/20'
                    : 'border-[var(--border-control)] hover:border-[var(--border-hover)] focus:border-[#3B82F6] focus:ring-[#2563EB]/25'
                }`}
              />
              {customTopicError && (
                <p id="custom-topic-error" className="mt-1 text-xs text-[var(--danger-strong)]">
                  {customTopicError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Session Duration */}
        <div>
          <span
            id="duration-label"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Session Duration
          </span>
          <div
            role="radiogroup"
            aria-labelledby="duration-label"
            className="grid grid-cols-4 gap-1.5"
          >
            {SESSION_DURATIONS.map((item) => {
              const active = durationMinutes === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onDurationChange(item.value)}
                  className={`rounded-md px-2 py-2 text-xs font-medium tabular-nums ${
                    active
                      ? 'liquid-glass-btn-primary text-white'
                      : 'liquid-glass-btn text-[var(--text-body)] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Language */}
        <div>
          <span
            id="language-label"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Language
          </span>
          <div
            role="radiogroup"
            aria-labelledby="language-label"
            className="grid grid-cols-3 gap-1.5"
          >
            {PRACTICE_LANGUAGES.map((item) => {
              const active = language === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onLanguageChange(item)}
                  className={`rounded-md px-2 py-2 text-xs font-medium ${
                    active
                      ? 'liquid-glass-btn-primary text-white'
                      : 'liquid-glass-btn text-[var(--text-body)] hover:text-white'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Language Level */}
        <div>
          <span
            id="language-level-label"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Language Level
          </span>
          <div
            role="radiogroup"
            aria-labelledby="language-level-label"
            className="grid grid-cols-3 gap-1.5"
          >
            {LANGUAGE_LEVELS.map((item) => {
              const active = languageLevel === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onLanguageLevelChange(item.value)}
                  className={`rounded-md px-2 py-2 text-xs font-medium ${
                    active
                      ? 'liquid-glass-btn-primary text-white'
                      : 'liquid-glass-btn text-[var(--text-body)] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
