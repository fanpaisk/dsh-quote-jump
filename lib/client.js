window.__ModuleLoader__.load({
  id: 'dsh-quote-jump',
  factory: (require) => {
    "use strict";
    const Core = (() => {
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
function normalizeText(value) {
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
function messageText(element) {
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
function selectionContext(normalizedMessage, normalizedQuote, width = 32) {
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
function pickSource(entries, quoteText, options = {}) {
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

      return { normalizeText, messageText, selectionContext, pickSource };
    })();
/**
 * dsh-quote-jump — browser adapter.
 *
 * The adapter owns every browser detail: selection capture, composer quote
 * detection, source lookup, scrolling and highlighting. Matching stays in
 * core.js and has no DOM dependencies.
 */

const name = 'quote-jump';
const inject = [];

const PLUGIN_ID = 'dsh-quote-jump';
const ATTR_RECORD = 'data-quote-jump-id';
const ATTR_SKIP = 'data-quote-jump-skip';
const ATTR_FLASH = 'data-quote-jump-flash';
const CHIP_SELECTOR = '[data-composer-quote]';
const PREVIEW_SELECTOR = '[data-quote-preview]';
const PREVIEW_TEXT_SELECTOR = '[data-quote-preview-text]';
const ANCHOR_SELECTOR = '[data-chat-anchor-key]';
const MAX_RECENT = 8;
const SELECTION_TTL_MS = 30000;
const SELECTION_SETTLE_MS = 60;
const FLASH_MS = 2400;
const TOAST_MS = 2600;

const STYLE = `
[data-composer-quote] [data-quote-preview] { cursor: pointer; }
[data-composer-quote] [data-quote-preview]:hover { text-decoration: underline; text-underline-offset: 2px; }
[data-quote-jump-flash] {
  outline: 2px solid var(--dsw-alias-state-business-primary, #5b7cfa);
  outline-offset: 2px;
  border-radius: var(--dsw-radius-sm, 6px);
  animation: dsh-quote-jump-pulse 1.1s ease-out 1;
}
@keyframes dsh-quote-jump-pulse {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--dsw-alias-state-business-primary, #5b7cfa) 45%, transparent); }
  100% { box-shadow: 0 0 0 12px transparent; }
}
.dsh-quote-jump-toast {
  position: fixed;
  left: 50%;
  bottom: 88px;
  z-index: 10000;
  transform: translateX(-50%);
  max-width: min(90vw, 460px);
  padding: 8px 14px;
  border: 1px solid var(--dsw-alias-border-secondary, #3a3a4a);
  border-radius: 8px;
  background: var(--dsw-alias-bg-secondary, #24242f);
  color: var(--dsw-alias-text-primary, #e8e8ee);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.35);
  font-size: 12px;
  line-height: 1.5;
  pointer-events: none;
}
@media (prefers-reduced-motion: reduce) {
  [data-quote-jump-flash] { animation: none; }
}
`;

/**
 * Install the browser integration for one Window.
 * Idempotent; returns a disposer that removes every listener and DOM effect.
 * @param {Window} win
 * @returns {() => void}
 */
function install(win) {
  if (!win || !win.document) return () => {};
  const doc = win.document;
  if (typeof win.__dshQuoteJumpDispose === 'function') return win.__dshQuoteJumpDispose;

  const zh = () => /^zh/i.test(String((win.navigator && win.navigator.language) || ''));
  const t = (cn, en) => (zh() ? cn : en);
  const recentSelections = [];
  const records = new Map();
  let nextId = 1;
  let settleTimer = 0;
  let scanTimer = 0;
  let flashTimer = 0;
  let toastTimer = 0;
  let flashed = null;
  let toast = null;
  let observer = null;
  let disposed = false;
  let settleTimers = [];
  let settleCleanup = null;

  const style = doc.createElement('style');
  style.setAttribute('data-plugin', PLUGIN_ID);
  style.setAttribute('data-plugin-css', PLUGIN_ID + '/style');
  style.textContent = STYLE;
  (doc.head || doc.documentElement).appendChild(style);

  const now = () => Date.now();

  const pruneSelections = () => {
    const cutoff = now() - SELECTION_TTL_MS;
    while (recentSelections.length > 0 && recentSelections[0].ts < cutoff) recentSelections.shift();
  };

  const captureSelection = () => {
    if (disposed) return;
    let selection;
    try { selection = win.getSelection(); } catch { return; }
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
    const range = selection.getRangeAt(0);
    const start = range.startContainer;
    const startElement = start && (start.nodeType === 1 ? start : start.parentElement);
    if (!startElement || typeof startElement.closest !== 'function') return;
    const anchor = startElement.closest(ANCHOR_SELECTOR);
    if (!anchor) return;
    const text = Core.normalizeText(selection.toString());
    if (!text) return;
    const anchorKey = anchor.getAttribute('data-chat-anchor-key') || '';
    if (!anchorKey) return;
    const context = Core.selectionContext(Core.messageText(anchor), text, 32);
    const ts = now();
    pruneSelections();
    for (let i = recentSelections.length - 1; i >= 0; i--) {
      const row = recentSelections[i];
      if (row.text === text && row.anchorKey === anchorKey && row.before === context.before && row.after === context.after) {
        row.ts = ts;
        return;
      }
    }
    recentSelections.push({ text, anchorKey, before: context.before, after: context.after, ts });
    while (recentSelections.length > MAX_RECENT) recentSelections.shift();
  };

  const readChipQuote = (chip) => {
    const node = chip.querySelector(PREVIEW_TEXT_SELECTOR);
    return node ? Core.normalizeText(node.textContent) : '';
  };

  const scanQuotes = () => {
    if (disposed) return;
    pruneSelections();
    for (const chip of doc.querySelectorAll(CHIP_SELECTOR)) {
      if (chip.hasAttribute(ATTR_RECORD) || chip.hasAttribute(ATTR_SKIP)) continue;
      const quote = readChipQuote(chip);
      if (!quote) continue;
      let index = -1;
      for (let i = recentSelections.length - 1; i >= 0; i--) {
        if (recentSelections[i].text === quote) { index = i; break; }
      }
      if (index < 0) {
        chip.setAttribute(ATTR_SKIP, '1');
        continue;
      }
      const record = recentSelections.splice(index, 1)[0];
      const id = String(nextId++);
      chip.setAttribute(ATTR_RECORD, id);
      records.set(id, record);
    }
    if (records.size > 0) {
      const live = new Set();
      for (const chip of doc.querySelectorAll(CHIP_SELECTOR)) {
        const id = chip.getAttribute(ATTR_RECORD);
        if (id) live.add(id);
      }
      for (const id of [...records.keys()]) if (!live.has(id)) records.delete(id);
    }
  };

  const scheduleScan = () => {
    if (disposed || scanTimer) return;
    scanTimer = setTimeout(() => { scanTimer = 0; scanQuotes(); }, 0);
  };

  const collectAnchors = () => {
    const rows = [];
    for (const element of doc.querySelectorAll(ANCHOR_SELECTOR)) {
      const key = element.getAttribute('data-chat-anchor-key') || '';
      if (key) rows.push({ key, element });
    }
    return rows;
  };

  const resolveSource = (quote, record) => {
    const anchors = collectAnchors();
    if (record && record.anchorKey) {
      const preferred = anchors.find((row) => row.key === record.anchorKey);
      if (preferred && Core.messageText(preferred.element).includes(quote)) {
        return { element: preferred.element, preferred: true };
      }
    }
    const entries = anchors.map((row) => ({ key: row.key, text: Core.messageText(row.element) }));
    const picked = Core.pickSource(entries, quote, {
      preferredKey: record ? record.anchorKey : '',
      context: record || undefined,
    });
    if (!picked) return null;
    const row = anchors.find((candidate) => candidate.key === picked.key);
    return row ? { element: row.element, preferred: picked.preferred } : null;
  };

  const cancelSettle = () => {
    for (const timer of settleTimers) clearTimeout(timer);
    settleTimers = [];
    if (settleCleanup) {
      settleCleanup();
      settleCleanup = null;
    }
  };

  /**
   * DSH pages older history in when a jump approaches the top of the loaded
   * range. That prepend can move the target after the first scroll lands.
   * Re-center it while history settles, stopping the moment the reader does
   * anything themselves.
   */
  const scheduleSettle = (element) => {
    cancelSettle();
    const historyBusy = () => {
      const history = doc.querySelector('[data-chat-history]');
      if (!history) return false;
      return /loading|pending/i.test(history.getAttribute('data-chat-history') || '');
    };
    const targetVisible = () => {
      let rect;
      try { rect = element.getBoundingClientRect(); } catch { return true; }
      const height = win.innerHeight || doc.documentElement.clientHeight || 0;
      const width = win.innerWidth || doc.documentElement.clientWidth || 0;
      return rect.width > 0 && rect.height > 0
        && rect.bottom > 0 && rect.top < height
        && rect.right > 0 && rect.left < width;
    };
    const cancelOnInput = () => cancelSettle();
    const intents = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    for (const type of intents) doc.addEventListener(type, cancelOnInput, true);
    settleCleanup = () => {
      for (const type of intents) doc.removeEventListener(type, cancelOnInput, true);
    };
    const retry = () => {
      if (disposed || historyBusy() || targetVisible()) return;
      try {
        if (typeof element.scrollIntoView === 'function') {
          element.scrollIntoView({ block: 'center', behavior: 'auto' });
        }
      } catch { /* best-effort */ }
    };
    for (const delay of [150, 400, 800, 1200, 1700, 2200, 2800, 3400, 4200]) {
      settleTimers.push(setTimeout(retry, delay));
    }
    settleTimers.push(setTimeout(cancelSettle, 4500));
  };

  const jumpTo = (element) => {
    let reduce = false;
    try {
      reduce = typeof win.matchMedia === 'function'
        && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch { reduce = false; }
    // DSH treats only reader intents as permission to leave the tail. A
    // synthetic zero-delta wheel marks this programmatic navigation as a
    // reader move so the chat does not snap back to the latest message.
    try {
      const scroller = typeof element.closest === 'function'
        ? element.closest('[data-conversation-scroll]')
        : null;
      if (scroller && typeof win.WheelEvent === 'function') {
        scroller.dispatchEvent(new win.WheelEvent('wheel', { deltaY: 0, bubbles: false, cancelable: true }));
      }
    } catch { /* reader-intent signalling is best-effort */ }
    try {
      if (typeof element.scrollIntoView === 'function') {
        element.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      }
    } catch {
      try { element.scrollIntoView(); } catch { /* ignoring an unsupported scroll target is safe */ }
    }
    if (flashed && flashed !== element) flashed.removeAttribute(ATTR_FLASH);
    if (flashTimer) { clearTimeout(flashTimer); flashTimer = 0; }
    flashed = element;
    element.setAttribute(ATTR_FLASH, '');
    scheduleSettle(element);
    flashTimer = setTimeout(() => {
      flashTimer = 0;
      if (flashed === element) {
        element.removeAttribute(ATTR_FLASH);
        flashed = null;
      }
    }, FLASH_MS);
  };

  const showToast = (message) => {
    if (toast) { toast.remove(); toast = null; }
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0; }
    const element = doc.createElement('div');
    element.className = 'dsh-quote-jump-toast';
    element.setAttribute('role', 'status');
    element.textContent = message;
    (doc.body || doc.documentElement).appendChild(element);
    toast = element;
    toastTimer = setTimeout(() => {
      toastTimer = 0;
      if (toast === element) { element.remove(); toast = null; }
    }, TOAST_MS);
  };

  const onClick = (event) => {
    if (disposed) return;
    const target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    const chip = target.closest(CHIP_SELECTOR);
    if (!chip) return;
    if (!target.closest(PREVIEW_SELECTOR)) return;
    if (target.closest('button')) return;
    const quote = readChipQuote(chip);
    if (!quote) return;
    const id = chip.getAttribute(ATTR_RECORD);
    const record = id ? records.get(id) : null;
    const resolved = resolveSource(quote, record);
    if (!resolved) {
      showToast(t('未找到引用的原文，可能在折叠的消息或尚未加载。', 'Could not locate the quoted text. It may be collapsed or not loaded yet.'));
      return;
    }
    if (!resolved.preferred) {
      showToast(t('已按文本匹配定位（精确来源未记录）。', 'Located the likely source by text (exact source was not recorded).'));
    }
    jumpTo(resolved.element);
  };

  const onSelectionChange = () => {
    if (settleTimer) clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      settleTimer = 0;
      captureSelection();
    }, SELECTION_SETTLE_MS);
  };

  // Capture the live selection before a click on a quote action can collapse it.
  const onPointerDown = () => { captureSelection(); };

  doc.addEventListener('selectionchange', onSelectionChange);
  doc.addEventListener('pointerdown', onPointerDown, true);
  doc.addEventListener('click', onClick, true);

  if (typeof win.MutationObserver === 'function') {
    observer = new win.MutationObserver(() => scheduleScan());
    try {
      observer.observe(doc.body || doc.documentElement, { childList: true, subtree: true });
    } catch { observer = null; }
  }

  // Quotes present at install time come from a restored draft: no source was
  // recorded for this page, so leave them eligible only for the text fallback.
  for (const chip of doc.querySelectorAll(CHIP_SELECTOR)) {
    if (!chip.hasAttribute(ATTR_RECORD)) chip.setAttribute(ATTR_SKIP, '1');
  }

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    doc.removeEventListener('selectionchange', onSelectionChange);
    doc.removeEventListener('pointerdown', onPointerDown, true);
    doc.removeEventListener('click', onClick, true);
    if (observer) { try { observer.disconnect(); } catch { /* already gone */ } }
    if (settleTimer) clearTimeout(settleTimer);
    if (scanTimer) clearTimeout(scanTimer);
    if (flashTimer) clearTimeout(flashTimer);
    cancelSettle();
    if (toastTimer) clearTimeout(toastTimer);
    if (flashed) flashed.removeAttribute(ATTR_FLASH);
    if (toast) toast.remove();
    style.remove();
    if (win.__dshQuoteJumpDispose === dispose) delete win.__dshQuoteJumpDispose;
  };

  win.__dshQuoteJumpDispose = dispose;
  return dispose;
}

/**
 * Client plugin entry.
 * @param {object} ctx - Cordis client root context.
 */
function apply(ctx) {
  if (typeof window === 'undefined') return;
  if (ctx && typeof ctx.effect === 'function') {
    ctx.effect(() => install(window), 'quote-jump: DOM integration');
  } else {
    install(window);
  }
}

    return { name, inject, apply };
  },
});
