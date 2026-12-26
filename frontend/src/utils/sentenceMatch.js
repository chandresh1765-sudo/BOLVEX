const PUNCTUATION_RE = /[^\p{L}\p{N}\s]/gu;

/** Lowercase, strip punctuation/quotes and collapse whitespace across scripts. */
export function normalizeSpokenText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(PUNCTUATION_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text) {
  return normalizeSpokenText(text).split(' ').filter(Boolean);
}

function tokensMatch(spoken, target) {
  if (!spoken || !target) return false;
  if (spoken === target) return true;
  // Tolerate minor STT variations (plural/tense/recognition slips) for longer words.
  if (target.length >= 4 && spoken.length >= 4) {
    if (spoken.startsWith(target) || target.startsWith(spoken)) {
      return Math.abs(spoken.length - target.length) <= 2;
    }
  }
  return false;
}

/**
 * Combines successive Web Speech API fragments without duplicating overlapping
 * words (Chrome often re-emits the tail of the previous hypothesis).
 */
export function mergeTranscript(previous, incoming) {
  const prev = String(previous || '').trim();
  const next = String(incoming || '').trim();
  if (!prev) return next;
  if (!next) return prev;

  const a = normalizeSpokenText(prev);
  const b = normalizeSpokenText(next);
  if (!a) return next;
  if (!b) return prev;
  if (a === b) return prev.length >= next.length ? prev : next;
  if (b.includes(a)) return next;
  if (a.includes(b)) return prev;

  const aWords = a.split(' ');
  const bWords = b.split(' ');
  const limit = Math.min(aWords.length, bWords.length);

  for (let size = limit; size > 0; size -= 1) {
    if (aWords.slice(-size).join(' ') === bWords.slice(0, size).join(' ')) {
      const tail = next
        .split(/\s+/)
        .filter(Boolean)
        .slice(size)
        .join(' ');
      return tail ? `${prev} ${tail}`.trim() : prev;
    }
  }

  return `${prev} ${next}`.trim();
}

/**
 * Compute per-word match progress for a target sentence against live speech text.
 * Returns display-friendly word flags so the UI can mark completed words.
 */
export function getSentenceMatchProgress(target, transcript) {
  const displayWords = String(target || '').trim().split(/\s+/).filter(Boolean);
  const targetTokens = tokenize(target);
  const spokenTokens = tokenize(transcript);
  const matchedFlags = Array(displayWords.length).fill(false);

  if (targetTokens.length === 0) {
    return { matchedFlags, matchedCount: 0, totalCount: 0, coverage: 0, isComplete: false };
  }

  // Greedy in-order alignment: mark each target word when heard in sequence.
  let cursor = 0;
  let matchedCount = 0;
  for (let i = 0; i < targetTokens.length; i += 1) {
    const targetToken = targetTokens[i];
    while (cursor < spokenTokens.length) {
      if (tokensMatch(spokenTokens[cursor], targetToken)) {
        matchedFlags[i] = true;
        matchedCount += 1;
        cursor += 1;
        break;
      }
      cursor += 1;
    }
  }

  // Fallback for STT order glitches: coverage-based bag match.
  if (matchedCount < targetTokens.length) {
    const counts = new Map();
    for (const t of spokenTokens) counts.set(t, (counts.get(t) || 0) + 1);
    let fallbackMatched = 0;
    const fallbackFlags = targetTokens.map((token) => {
      const exact = counts.get(token) || 0;
      if (exact > 0) {
        counts.set(token, exact - 1);
        fallbackMatched += 1;
        return true;
      }
      for (const [spoken, count] of counts.entries()) {
        if (count > 0 && tokensMatch(spoken, token)) {
          counts.set(spoken, count - 1);
          fallbackMatched += 1;
          return true;
        }
      }
      return false;
    });

    const inOrderCoverage = matchedCount / targetTokens.length;
    const fallbackCoverage = fallbackMatched / targetTokens.length;
    const lastMatchedInFallback = fallbackFlags[fallbackFlags.length - 1];
    if (fallbackCoverage > inOrderCoverage && fallbackCoverage >= 0.85 && lastMatchedInFallback) {
      for (let i = 0; i < matchedFlags.length; i += 1) matchedFlags[i] = fallbackFlags[i];
      matchedCount = fallbackMatched;
    }
  }

  const coverage = targetTokens.length ? matchedCount / targetTokens.length : 0;
  const lastTokenMatched = matchedFlags.length > 0 && matchedFlags[matchedFlags.length - 1];
  const isComplete =
    targetTokens.length > 0 &&
    (matchedCount === targetTokens.length || (coverage >= 0.9 && lastTokenMatched));

  return {
    matchedFlags,
    matchedCount,
    totalCount: targetTokens.length,
    coverage,
    isComplete,
  };
}

/**
 * True when the speaker has said essentially the whole displayed sentence.
 */
export function isSentenceSpokenCorrectly(expected, spoken) {
  return getSentenceMatchProgress(expected, spoken).isComplete;
}
