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
 * Pick the best occurrence of a quote inside one normalized message.
 * Context before/after the occurrence raises its score, so repeated text can
 * be disambiguated without changing the quote itself.
 *
 * @param {string} text
 * @param {string} quoteText
 * @param {{ before?: string, after?: string }} [context]
 * @returns {{ index: number, contextScore: number } | null}
 */
function pickOccurrence(text, quoteText, context = {}) {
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
function pickSource(entries, quoteText, options = {}) {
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

      return { normalizeText, messageText, selectionContext, pickOccurrence, pickSource };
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
const SOURCE_SELECTOR = '[data-text-interaction-source]';
const HIGHLIGHT_NAME = 'dsh-quote-jump-source';
const MARK_MS = 2800;
const TOAST_MS = 2600;
const BLOCK_TAGS = new Set([
  'ADDRESS', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'DD', 'DETAILS', 'DIV', 'DL', 'DT',
  'FIELDSET', 'FIGCAPTION', 'FIGURE', 'FOOTER', 'FORM', 'H1', 'H2', 'H3', 'H4',
  'H5', 'H6', 'HEADER', 'HR', 'LI', 'MAIN', 'NAV', 'OL', 'P', 'PRE', 'SECTION',
  'SUMMARY', 'TABLE', 'TBODY', 'TD', 'TFOOT', 'TH', 'THEAD', 'TR', 'UL',
]);
const SKIP_SELECTOR = [
  'button', 'input', 'textarea', 'select', 'option', 'script', 'style', 'noscript', 'template',
  '[hidden]', '[aria-hidden="true"]:not(.katex-html)', '.katex-mathml',
  '[data-text-interaction-exclude]', '.sr-only',
].join(', ');

const STYLE = `
[data-composer-quote] [data-quote-preview] { cursor: pointer; }
[data-composer-quote] [data-quote-preview]:hover { text-decoration: underline; text-underline-offset: 2px; }
::highlight(dsh-quote-jump-source) {
  background-color: rgba(91, 124, 250, 0.32);
  background-color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #5b7cfa) 30%, transparent);
  color: inherit;
}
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
  let markTimer = 0;
  let toastTimer = 0;
  let activeJump = null;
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

  const excludedTextHost = (element) => {
    try { return element.matches(SKIP_SELECTOR); } catch { return false; }
  };

  /** Build raw visible text plus a character-to-DOM map for one message source. */
  const projectText = (root) => {
    const chars = [];
    const map = [];
    const appendSynthetic = (text) => {
      for (let i = 0; i < text.length; i++) {
        chars.push(text.charAt(i));
        map.push(null);
      }
    };
    const appendText = (node) => {
      const value = node.nodeValue || '';
      for (let i = 0; i < value.length; i++) {
        chars.push(value.charAt(i));
        map.push({ node, offset: i });
      }
    };
    const visit = (node) => {
      if (node.nodeType === 3) {
        appendText(node);
        return;
      }
      if (node.nodeType !== 1) return;
      const element = node;
      if (excludedTextHost(element)) return;
      if (element.tagName === 'BR') {
        appendSynthetic('\n');
        return;
      }
      const block = BLOCK_TAGS.has(element.tagName);
      if (block) appendSynthetic('\n');
      for (const child of element.childNodes) visit(child);
      if (block) appendSynthetic('\n');
    };
    visit(root);
    return { raw: chars.join(''), map };
  };

  /** Normalize raw text while retaining a map back to the raw characters. */
  const normalizeProjection = (raw) => {
    let text = '';
    const map = [];
    let pendingSpaceAt = -1;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw.charAt(i);
      if (ch === '\u200b' || ch === '\u200c' || ch === '\u200d' || ch === '\ufeff') continue;
      if (/\s/.test(ch)) {
        if (pendingSpaceAt < 0) pendingSpaceAt = i;
        continue;
      }
      if (pendingSpaceAt >= 0) {
        if (text.length > 0) {
          text += ' ';
          map.push(pendingSpaceAt);
        }
        pendingSpaceAt = -1;
      }
      text += ch;
      map.push(i);
    }
    return { text, map };
  };

  const rangeInElement = (root, quoteText, context) => {
    const quote = Core.normalizeText(quoteText);
    if (!quote) return null;
    const projection = projectText(root);
    const normalized = normalizeProjection(projection.raw);
    const hit = Core.pickOccurrence(normalized.text, quote, context);
    if (!hit) return null;
    const startRaw = normalized.map[hit.index];
    const endRaw = normalized.map[hit.index + quote.length - 1];
    if (startRaw === undefined || endRaw === undefined) return null;
    const start = projection.map[startRaw];
    const end = projection.map[endRaw];
    if (!start || !end) return null;
    try {
      const range = doc.createRange();
      range.setStart(start.node, start.offset);
      range.setEnd(end.node, end.offset + 1);
      if (Core.normalizeText(range.toString()) !== quote) return null;
      return { range, contextScore: hit.contextScore };
    } catch {
      return null;
    }
  };

  const findQuoteRange = (element, quoteText, context) => {
    const roots = [];
    const add = (candidate) => {
      if (candidate && !roots.includes(candidate)) roots.push(candidate);
    };
    if (typeof element.matches === 'function' && element.matches(SOURCE_SELECTOR)) add(element);
    for (const candidate of element.querySelectorAll(SOURCE_SELECTOR)) add(candidate);
    let best = null;
    const consider = (root) => {
      const found = rangeInElement(root, quoteText, context);
      if (found && (best === null || found.contextScore > best.contextScore)) best = found;
    };
    for (const root of roots) consider(root);
    if (best === null || best.contextScore === 0) consider(element);
    return best ? best.range : null;
  };

  const supportsPreciseHighlight = () => {
    try {
      return !!(win.CSS && win.CSS.highlights && typeof win.Highlight === 'function');
    } catch {
      return false;
    }
  };

  const clearPreciseHighlight = () => {
    try {
      if (win.CSS && win.CSS.highlights) win.CSS.highlights.delete(HIGHLIGHT_NAME);
    } catch { /* best-effort */ }
  };

  const clearVisualMark = () => {
    if (markTimer) { clearTimeout(markTimer); markTimer = 0; }
    clearPreciseHighlight();
    if (activeJump) activeJump.element.removeAttribute(ATTR_FLASH);
  };

  const paintMark = (jump) => {
    clearPreciseHighlight();
    jump.element.removeAttribute(ATTR_FLASH);
    let precise = false;
    if (supportsPreciseHighlight()) {
      const range = findQuoteRange(jump.element, jump.quote, jump.context);
      if (range) {
        try {
          win.CSS.highlights.set(HIGHLIGHT_NAME, new win.Highlight(range));
          precise = true;
        } catch {
          precise = false;
        }
      }
    }
    if (!precise) jump.element.setAttribute(ATTR_FLASH, '');
    return precise;
  };

  const armMarkTimer = () => {
    if (markTimer) clearTimeout(markTimer);
    markTimer = setTimeout(() => {
      markTimer = 0;
      clearVisualMark();
    }, MARK_MS);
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
      if (activeJump && activeJump.element === element) {
        paintMark(activeJump);
        armMarkTimer();
      }
    };
    for (const delay of [150, 400, 800, 1200, 1700, 2200, 2800, 3400, 4200]) {
      settleTimers.push(setTimeout(retry, delay));
    }
    settleTimers.push(setTimeout(cancelSettle, 4500));
  };

  const jumpTo = (element, quote, record) => {
    let reduce = false;
    try {
      reduce = typeof win.matchMedia === 'function'
        && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch { reduce = false; }
    clearVisualMark();
    activeJump = {
      element,
      quote,
      context: record ? { before: record.before, after: record.after } : undefined,
    };
    const canHighlight = supportsPreciseHighlight();
    const precise = paintMark(activeJump);
    if (!precise) {
      showToast(canHighlight
        ? t('已定位消息，但没能精确标出引用的原文。', 'Located the message, but could not pinpoint the quoted text.')
        : t('当前浏览器不支持精确文本高亮，已改为整条消息描边。', 'This browser cannot highlight text precisely; outlining the source message instead.'));
    }
    armMarkTimer();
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
    scheduleSettle(element);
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
    jumpTo(resolved.element, quote, record);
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

  const mutationTouchesQuote = (record) => {
    const target = record.target;
    const targetElement = target && target.nodeType === 1
      ? target
      : target && target.parentElement;
    if (targetElement) {
      try {
        if (targetElement.matches(CHIP_SELECTOR) || targetElement.closest(CHIP_SELECTOR)) return true;
      } catch { /* ignore */ }
    }
    for (const node of record.addedNodes) {
      if (node.nodeType !== 1) continue;
      try {
        if (node.matches(CHIP_SELECTOR) || node.querySelector(CHIP_SELECTOR)) return true;
      } catch { /* ignore */ }
    }
    return false;
  };

  if (typeof win.MutationObserver === 'function') {
    observer = new win.MutationObserver((mutations) => {
      if (mutations.some(mutationTouchesQuote)) scheduleScan();
    });
    try {
      observer.observe(doc.body || doc.documentElement, { childList: true, characterData: true, subtree: true });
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
    cancelSettle();
    clearVisualMark();
    activeJump = null;
    if (toastTimer) clearTimeout(toastTimer);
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
