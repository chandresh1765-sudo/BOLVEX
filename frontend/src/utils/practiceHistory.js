import { computeSessionScores } from './sessionFeedback.js';

const HISTORY_PREFIX = 'bolvex:practice-history:';
const MAX_ENTRIES = 200;

function key(uid) {
  return `${HISTORY_PREFIX}${uid || 'guest'}`;
}

export function readPracticeHistory(uid) {
  if (typeof window === 'undefined' || !uid) return [];
  try {
    const raw = window.localStorage.getItem(key(uid));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendPracticeSession(uid, entry) {
  if (typeof window === 'undefined' || !uid || !entry) return [];
  const current = readPracticeHistory(uid);
  const entryId = entry.id || `sess_${Date.now()}`;
  const deduped = current.filter((item) => item.id !== entryId);
  const next = [{ ...entry, id: entryId }, ...deduped].slice(0, MAX_ENTRIES);
  try {
    window.localStorage.setItem(key(uid), JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function clearPracticeHistory(uid) {
  if (typeof window === 'undefined' || !uid) return;
  try {
    window.localStorage.removeItem(key(uid));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Merges Cloud Firestore sessions with any local cached entries (deduped by id)
 * and sorts newest first so users never lose a completed session while offline.
 */
export function mergePracticeSessions(cloudSessions = [], localSessions = []) {
  const byId = new Map();

  for (const s of localSessions) {
    if (s?.id) byId.set(s.id, s);
  }
  for (const s of cloudSessions) {
    if (s?.id) byId.set(s.id, s);
  }

  return Array.from(byId.values()).sort((a, b) => {
    const timeA = new Date(a.completedAt || 0).getTime() || 0;
    const timeB = new Date(b.completedAt || 0).getTime() || 0;
    return timeB - timeA;
  });
}

export function computePracticeStats(history) {
  const sessions = Array.isArray(history) ? history : [];
  const totalSessions = sessions.length;
  const totalPracticeSeconds = sessions.reduce(
    (sum, s) => sum + (Number(s.elapsedSeconds) || 0),
    0
  );
  const totalPracticeMinutes = Math.round(totalPracticeSeconds / 60);
  const lastPracticeDate = sessions[0]?.completedAt || null;

  // Honest progress score computed from real stored scores or measured signals (0-100).
  let overallProgress = null;
  if (totalSessions > 0) {
    const recent = sessions.slice(0, 10);
    const scores = recent.map((s) => {
      if (typeof s?.scores?.overallScore === 'number') {
        return s.scores.overallScore;
      }
      return computeSessionScores(s).overallScore;
    });
    overallProgress = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }

  return { totalSessions, totalPracticeMinutes, lastPracticeDate, overallProgress };
}

export function formatHistoryDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDurationSeconds(totalSeconds) {
  const s = Math.max(0, Number(totalSeconds) || 0);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}
