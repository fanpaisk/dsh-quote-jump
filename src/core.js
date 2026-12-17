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
  const before = normalizeText(options.context?.before || '');
  const after = normalizeText(options.context?.after || '');
  let best = null;

  for (const entry of entries) {
    const text = normalizeText(entry.text);
    let at = text.indexOf(quote);
    if (at < 0) continue;

    let bestAt = at;
    let bestContext = 0;
    const needleBefore = before.trim();
    const needleAfter = after.trim();
    while (at >= 0) {
      let contextScore = 0;
      if (needleBefore && at > 0) {
        if (text.slice(0, at).trimEnd().endsWith(needleBefore)) contextScore += 1;
      }
      if (needleAfter) {
        if (text.slice(at + quote.length).trimStart().startsWith(needleAfter)) contextScore += 1;
      }
      if (contextScore > bestContext) {
        bestContext = contextScore;
        bestAt = at;
      }
      at = text.indexOf(quote, at + 1);
    }

    const preferred = preferredKey !== '' && entry.key === preferredKey;
    const score = 1 + (preferred ? 100 : 0) + bestContext * 4;
    const candidate = { key: entry.key, index: bestAt, score, preferred };
    if (best === null || candidate.score > best.score) best = candidate;
  }

  return best;
}
