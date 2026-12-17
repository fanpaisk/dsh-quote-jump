import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const url = process.argv[2];
const sessionHint = process.argv[3];
if (!url || !sessionHint) {
  console.error('usage: node test/e2e.mjs <dsh-web-url> <conversation-title-text>');
  process.exit(2);
}

const launchOptions = process.env.PLAYWRIGHT_EXECUTABLE
  ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE, headless: true }
  : { channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true };
const browser = await chromium.launch(launchOptions);
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });

try {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  assert.equal(await page.evaluate(() => typeof window.__dshQuoteJumpDispose), 'function', 'plugin client half should be loaded');
  assert.equal(
    await page.evaluate(() => !!(window.CSS && window.CSS.highlights && typeof window.Highlight === 'function')),
    true,
    'the test browser needs CSS Custom Highlight support to verify the precise highlight',
  );

  await page.getByText(sessionHint, { exact: false }).first().click();
  await page.waitForTimeout(3000);

  // Mark pre-existing composer quotes so cleanup removes only the new one.
  await page.evaluate(() => {
    for (const chip of document.querySelectorAll('[data-composer-quote]')) chip.setAttribute('data-e2e-old', '');
  });

  const chosen = await page.evaluate(() => {
    const source = [...document.querySelectorAll('[data-text-interaction-source]')]
      .find((el) => ((el.innerText || el.textContent || '').trim().length >= 30));
    if (!source) return { error: 'no long text-interaction source in the selected conversation' };
    const anchorKey = source.closest('[data-chat-anchor-key]')?.getAttribute('data-chat-anchor-key');
    source.scrollIntoView({ block: 'center' });
    const walker = document.createTreeWalker(source, NodeFilter.SHOW_TEXT);
    let node = null;
    let start = -1;
    let length = 0;
    while ((node = walker.nextNode())) {
      const value = node.nodeValue || '';
      const first = value.search(/\S/);
      if (first >= 0 && value.length - first >= 12) {
        start = first;
        length = Math.min(24, value.length - first);
        break;
      }
    }
    if (!node || start < 0) return { error: 'no selectable text node in the source' };
    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, start + length);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    const quoteText = selection.toString();
    document.dispatchEvent(new Event('selectionchange', { bubbles: true }));
    return { anchorKey, quoteText, selectedLength: quoteText.length };
  });
  assert.ok(!chosen.error, chosen.error || 'selection failed');
  assert.ok(chosen.selectedLength > 0);

  const quoteButton = page.getByRole('button', {
    name: /Quote text|引用文本|テキストを引用|Texto de cotización|Texte de citation|Zitattext|Текст цитаты|Citação de texto/,
  });
  await quoteButton.waitFor({ state: 'visible', timeout: 5000 });
  await quoteButton.click();
  await page.waitForTimeout(500);

  const chip = await page.evaluate(() => {
    const found = [...document.querySelectorAll('[data-composer-quote]')].find((el) => !el.hasAttribute('data-e2e-old'));
    return found ? { id: found.getAttribute('data-quote-jump-id'), skipped: found.hasAttribute('data-quote-jump-skip') } : null;
  });
  assert.ok(chip, 'a new quote should exist in the composer');
  assert.ok(chip.id && !chip.skipped, 'the new quote should be associated with its source record');

  await page.evaluate(() => {
    const scrollers = [...document.querySelectorAll('[data-conversation-scroll]')];
    const scroller = scrollers.find((el) => el.scrollHeight > el.clientHeight + 100) || scrollers[0];
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  });
  await page.waitForTimeout(500);

  await page.locator('[data-composer-quote]:not([data-e2e-old]) [data-quote-preview-text]').first().click();
  await page.waitForFunction(({ key, quote }) => {
    const target = [...document.querySelectorAll('[data-chat-anchor-key]')]
      .find((el) => el.getAttribute('data-chat-anchor-key') === key);
    if (!target) return false;
    const rect = target.getBoundingClientRect();
    if (!(rect.bottom > 0 && rect.top < innerHeight)) return false;
    const highlight = window.CSS && window.CSS.highlights
      ? window.CSS.highlights.get('dsh-quote-jump-source')
      : null;
    if (!highlight) return false;
    const normalize = (value) => String(value || '').replace(/\r\n?/g, '\n').replace(/\s+/g, ' ').trim();
    let text = '';
    for (const range of highlight) text += range.toString();
    return normalize(text) === normalize(quote);
  }, { key: chosen.anchorKey, quote: chosen.quoteText }, { timeout: 9000 });
  assert.equal(
    await page.evaluate((key) => {
      const target = [...document.querySelectorAll('[data-chat-anchor-key]')]
        .find((el) => el.getAttribute('data-chat-anchor-key') === key);
      return target ? target.hasAttribute('data-quote-jump-flash') : null;
    }, chosen.anchorKey),
    false,
    'precise highlight should not outline the whole message',
  );

  const cleanup = await page.evaluate(() => {
    const chip = [...document.querySelectorAll('[data-composer-quote]')].find((el) => !el.hasAttribute('data-e2e-old'));
    const remove = chip?.querySelector('button');
    if (remove) remove.click();
    for (const el of document.querySelectorAll('[data-e2e-old]')) el.removeAttribute('data-e2e-old');
    return !!remove;
  });
  assert.equal(cleanup, true, 'the test quote should have a remove button');
  await page.waitForTimeout(300);
  assert.equal(
    await page.evaluate(() => [...document.querySelectorAll('[data-composer-quote]')].some((el) => !el.hasAttribute('data-e2e-old'))),
    false,
    'the test quote should be removed again',
  );
  console.log('E2E OK: quote created, precise source text highlighted, quote removed.');
} finally {
  await browser.close();
}
