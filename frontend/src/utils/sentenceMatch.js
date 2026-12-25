const PUNCTUATION_RE = /[^\p{L}\p{N}\s]/gu;

/** Lowercase, strip punctuation/quotes and collapse whitespace across scripts. */
export function normalizeSpokenText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(PUNCTUATION_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Combines successive Web Speech API fragments without duplicating overlapping
 * words (Chrome often re-emits the tail of the previous hypothesis).
 */
export function mergeTranscript(previous, incoming) {
  const prev = (previous || '').trim();
  const next = (incoming || '').trim();
  if (!prev) return next;
  if (!next) return prev;

  const a = normalizeSpokenText(prev);
  const b = normalizeSpokenText(incoming || next);
  if (a === b) return prev.length >= next.length ? prev : next;
  if (b.endsWith(a) || b.includes(a)) return next;
  if (a.endsWith(b)) return prev;

  const aWords = a.split(' ');
  const bWords = b.split(' ');
  const limit = Math.min(aWords.length, bWords.length);

  for (let size = limit; size > 0; size -= 1) {
    if (aWords.slice(-size).join(' ') === bWords.slice(0, size).join(' ')) {
      return `${prev} ${bWords.slice(size).join(' ')}`.trim();
    }
  }

  return `${prev} ${next}`.trim();
}

function wordEditDistance(a, b) {
  const prev = new Array(b.length + 1);
  const curr = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) prev[j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1, // deletion (missing word)
        curr[j - 1] + 1, // insertion (extra word)
        prev[j - 1] + cost // substitution (recognition variation)
      );
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

/**
 * True only when the speaker has said essentially the whole displayed sentence.
 * Ignores punctuation/case and tolerates a few ASR word variations on longer
 * sentences, but rejects partial prefixes and unrelated speech.
 */
export function isSentenceSpokenCorrectly(expected, spoken) {
  const target = normalizeSpokenText(expected).split(' ').filter(Boolean);
  const heard = normalizeSpokenText(spoken).split(' ').filter(Boolean);
  if (target.length === 0 || heard.length === 0) return false;

  const minLength = Math.max(1, Math.ceil(target.length * 0.85));
  if (heard.length < minLength) return false;

  const allowedErrors =
    target.length >= 10
      ? Math.min(3, Math.floor(target.length * 0.15))
      : target.length >= 5
        ? 1
        : 0;

  const distance = wordEditDistance(target, heard);
  if (distance > allowedErrors) return false;

  // Require the beginning and end of the sentence to be present so a partial
  // reading never advances the prompt.
  const edgeWindow = Math.max(2, allowedErrors + 1);
  if (!heard.slice(0, edgeWindow).includes(target[0])) return false;
  if (!heard.slice(-edgeWindow).includes(target[target.length - 1])) return false;

  const similarity = 1 - distance / Math.max(target.length, heard.length);
  return similarity >= 0.85;
}
