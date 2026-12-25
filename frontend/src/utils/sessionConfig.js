import {
  DEFAULT_PRACTICE_CONFIG,
  STORAGE_KEYS,
  buildPracticeSessionPayload,
  sanitizePracticeConfig,
} from '../constants/practiceConfig';

/**
 * Resolves the session config from router state, falling back to the student's
 * saved per-UID preferences when a page is loaded or refreshed directly.
 */
export function resolveSessionConfig(locationState, uid) {
  if (locationState?.sessionConfig?.moduleFlags) {
    return locationState.sessionConfig;
  }

  if (uid) {
    try {
      const raw = window.localStorage.getItem(`${STORAGE_KEYS.preferencesPrefix}${uid}`);
      if (raw) {
        return buildPracticeSessionPayload(sanitizePracticeConfig(JSON.parse(raw)));
      }
    } catch {
      // Ignore storage errors and fall back to default
    }
  }

  return buildPracticeSessionPayload(DEFAULT_PRACTICE_CONFIG);
}
