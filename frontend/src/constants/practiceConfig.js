export const MONITORING_MODULES = [
  {
    id: 'eyeContact',
    label: 'Eye Contact Monitoring',
    description: 'Analyse gaze direction and camera engagement.',
    iconName: 'eye',
  },
  {
    id: 'lipMovement',
    label: 'Lip Movement Monitoring',
    description: 'Analyse mouth movement and speech coordination.',
    iconName: 'smile',
  },
  {
    id: 'facialExpression',
    label: 'Facial Expression Monitoring',
    description: 'Analyse visible facial movements and expressions.',
    iconName: 'scanFace',
  },
  {
    id: 'bodyLanguage',
    label: 'Body Language Monitoring',
    description: 'Analyse posture, hand gestures and head movement.',
    iconName: 'personStanding',
  },
  {
    id: 'voiceAndSpeech',
    label: 'Voice & Speech Monitoring',
    description: 'Analyse speaking pace, pauses, clarity and filler words.',
    iconName: 'mic',
  },
];

export const PRACTICE_TOPICS = [
  'General Presentation',
  'Self Introduction',
  'Job Interview',
  'Group Discussion',
  'Custom Topic',
];

export const SESSION_DURATIONS = [
  { value: 1, label: '1 min', fullLabel: '1 minute' },
  { value: 2, label: '2 min', fullLabel: '2 minutes' },
  { value: 5, label: '5 min', fullLabel: '5 minutes' },
  { value: 10, label: '10 min', fullLabel: '10 minutes' },
];

export const PRACTICE_LANGUAGES = ['English', 'Hindi', 'Hinglish'];

export const LANGUAGE_LEVELS = [
  {
    value: 'Easy',
    label: 'Easy',
    description: 'Short, simple sentences to build confidence.',
  },
  {
    value: 'Medium',
    label: 'Medium',
    description: 'Balanced phrasing for everyday speaking.',
  },
  {
    value: 'Hard',
    label: 'Hard',
    description: 'Longer, more advanced sentences to stretch you.',
  },
];

export const DEFAULT_PRACTICE_CONFIG = {
  modules: {
    eyeContact: true,
    lipMovement: true,
    facialExpression: true,
    bodyLanguage: true,
    voiceAndSpeech: true,
  },
  topic: 'General Presentation',
  customTopic: '',
  durationMinutes: 5,
  language: 'English',
  languageLevel: 'Medium',
};

export const STORAGE_KEYS = {
  preferencesPrefix: 'bolvex:practice-config:',
};

export function sanitizePracticeConfig(raw) {
  const safe = {
    modules: { ...DEFAULT_PRACTICE_CONFIG.modules },
    topic: DEFAULT_PRACTICE_CONFIG.topic,
    customTopic: '',
    durationMinutes: DEFAULT_PRACTICE_CONFIG.durationMinutes,
    language: DEFAULT_PRACTICE_CONFIG.language,
    languageLevel: DEFAULT_PRACTICE_CONFIG.languageLevel,
  };

  if (!raw || typeof raw !== 'object') return safe;

  if (raw.modules && typeof raw.modules === 'object') {
    const nextModules = {};
    let enabledCount = 0;
    for (const mod of MONITORING_MODULES) {
      const enabled = Boolean(raw.modules[mod.id]);
      nextModules[mod.id] = enabled;
      if (enabled) enabledCount += 1;
    }
    if (enabledCount > 0) {
      safe.modules = nextModules;
    }
  }

  if (PRACTICE_TOPICS.includes(raw.topic)) {
    safe.topic = raw.topic;
  }

  if (typeof raw.customTopic === 'string') {
    safe.customTopic = raw.customTopic.slice(0, 140);
  }

  if (SESSION_DURATIONS.some((d) => d.value === Number(raw.durationMinutes))) {
    safe.durationMinutes = Number(raw.durationMinutes);
  }

  if (PRACTICE_LANGUAGES.includes(raw.language)) {
    safe.language = raw.language;
  }

  if (LANGUAGE_LEVELS.some((level) => level.value === raw.languageLevel)) {
    safe.languageLevel = raw.languageLevel;
  }

  return safe;
}

export function getEnabledModules(modules) {
  return MONITORING_MODULES.filter((mod) => Boolean(modules?.[mod.id]));
}

export function validatePracticeConfig(config) {
  const errors = {};
  const enabled = getEnabledModules(config.modules);

  if (enabled.length === 0) {
    errors.modules = 'Enable at least one monitoring feature before starting.';
  }

  if (!PRACTICE_TOPICS.includes(config.topic)) {
    errors.topic = 'Select a valid practice topic.';
  }

  if (config.topic === 'Custom Topic') {
    const trimmed = (config.customTopic || '').trim();
    if (trimmed.length < 3) {
      errors.customTopic = 'Enter a custom topic (at least 3 characters).';
    }
  }

  if (!SESSION_DURATIONS.some((d) => d.value === config.durationMinutes)) {
    errors.durationMinutes = 'Select a valid session duration.';
  }

  if (!PRACTICE_LANGUAGES.includes(config.language)) {
    errors.language = 'Select a valid language.';
  }

  if (!LANGUAGE_LEVELS.some((level) => level.value === config.languageLevel)) {
    errors.languageLevel = 'Select a valid language level.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildPracticeSessionPayload(config) {
  const enabledModules = getEnabledModules(config.modules).map((m) => ({
    id: m.id,
    label: m.label,
  }));

  return {
    selectedModules: enabledModules,
    moduleFlags: { ...config.modules },
    topic:
      config.topic === 'Custom Topic'
        ? config.customTopic.trim()
        : config.topic,
    topicCategory: config.topic,
    durationMinutes: config.durationMinutes,
    language: config.language,
    languageLevel: config.languageLevel,
    configuredAt: new Date().toISOString(),
  };
}
