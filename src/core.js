/**
 * Pure matching helpers for dsh-quote-jump.
 *
 * No browser or Node APIs are used here, so the same rules can be unit-tested
 * and reused by a future host-side implementation.
 */

/**
 * Canonical text form used for every comparison.
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeText(value) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Visible text of a message anchor.
 * @param {Element | undefined | null} element
 * @returns {string}
 */
export function messageText(element) {
  if (!element) return '';
  const raw = typeof element.innerText === 'string' && element.innerText.trim() !== ''
    ? element.innerText
    : element.textContent;
  return normalizeText(raw);
}

/**
 * Context around the first occurrence of a quote in a message.
 * @param {string} normalizedMessage
 * @param {string} normalizedQuote
 * @param {number} [width]
 * @returns {{ before: string, after: string }}
 */
export function selectionContext(normalizedMessage, normalizedQuote, width = 32) {
  const message = normalizeText(normalizedMessage);
  const quote = normalizeText(normalizedQuote);
  const at = message.indexOf(quote);
  if (at < 0) return { before: '', after: '' };
  return {
    before: message.slice(Math.max(0, at - width), at),
    after: message.slice(at + quote.length, at + quote.length + width),
  };
}

/**
 * Pick the best occurrence of a quote inside one normalized message.
 * Context before/after the occurrence raises its score, so repeated text can
 * be disambiguated without changing the quote itself.
 *
 * @param {string} text
 * @param {string} quoteText
 * @param {{ before?: string, after?: string }} [context]
 * @returns {{ index: number, contextScore: number } | null}
 */
export function pickOccurrence(text, quoteText, context = {}) {
  const haystack = normalizeText(text);
  const quote = normalizeText(quoteText);
  if (!quote) return null;
  const before = normalizeText(context.before || '').trim();
  const after = normalizeText(context.after || '').trim();
  let at = haystack.indexOf(quote);
  if (at < 0) return null;
  let best = { index: at, contextScore: 0 };
  while (at >= 0) {
    let contextScore = 0;
    if (before && at > 0 && haystack.slice(0, at).trimEnd().endsWith(before)) contextScore += 1;
    if (after && haystack.slice(at + quote.length).trimStart().startsWith(after)) contextScore += 1;
    if (contextScore > best.contextScore) best = { index: at, contextScore };
    at = haystack.indexOf(quote, at + 1);
  }
  return best;
}

/**
 * Pick the message that most likely contains the quoted text.
 *
 * Entries are `{ key, text }` in DOM order. A recorded source key wins when its
 * message still contains the quote; otherwise context similarity and DOM order
 * decide. A match is marked `preferred` only when the recorded key matched.
 *
 * @param {Array<{ key: string, text: string }>} entries
 * @param {string} quoteText
 * @param {{ preferredKey?: string, context?: { before?: string, after?: string } }} [options]
 * @returns {{ key: string, index: number, score: number, preferred: boolean } | null}
 */
export function pickSource(entries, quoteText, options = {}) {
  const quote = normalizeText(quoteText);
  if (!quote) return null;
  const preferredKey = String(options.preferredKey || '');
  let best = null;

  for (const entry of entries) {
    const occurrence = pickOccurrence(entry.text, quote, options.context);
    if (!occurrence) continue;
    const preferred = preferredKey !== '' && entry.key === preferredKey;
    const score = 1 + (preferred ? 100 : 0) + occurrence.contextScore * 4;
    const candidate = { key: entry.key, index: occurrence.index, score, preferred };
    if (best === null || candidate.score > best.score) best = candidate;
  }

  return best;
}
