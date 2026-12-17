import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { install } from '../src/client.js';

const tick = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));

function makeWindow(html) {
  const dom = new JSDOM('<!doctype html><html><head></head><body>' + html + '</body></html>');
  const win = dom.window;
  win.HTMLElement.prototype.scrollIntoView = function scrollIntoView() { this.__jumped = true; };
  return { dom, win, doc: win.document };
}

function selectPhrase(win, element, phrase) {
  const doc = win.document;
  const walker = doc.createTreeWalker(element, win.NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const index = node.nodeValue.indexOf(phrase);
    if (index < 0) continue;
    const range = doc.createRange();
    range.setStart(node, index);
    range.setEnd(node, index + phrase.length);
    const selection = win.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  }
  return false;
}

function addQuote(win, text) {
  const chip = win.document.createElement('div');
  chip.setAttribute('data-composer-quote', '');
  chip.innerHTML = '<span data-quote-preview=""><span data-quote-preview-text=""></span></span>';
  chip.querySelector('[data-quote-preview-text]').textContent = text;
  win.document.body.appendChild(chip);
  return chip;
}

function click(win, element) {
  element.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true }));
}

const anchors = '<div data-chat-flow="">' +
  '<div data-chat-anchor-key="first"><p>one target one</p></div>' +
  '<div data-chat-anchor-key="second"><p>two target two</p></div>' +
  '</div>';

test('a freshly quoted selection jumps to its recorded message', async () => {
  const { win, doc } = makeWindow(anchors);
  const dispose = install(win);
  const second = doc.querySelector('[data-chat-anchor-key="second"]');
  assert.equal(selectPhrase(win, second, 'target'), true);
  doc.dispatchEvent(new win.Event('pointerdown', { bubbles: true }));
  const chip = addQuote(win, 'target');
  await tick(40);
  assert.ok(chip.getAttribute('data-quote-jump-id'), 'new chip should be associated with a selection');
  click(win, chip.querySelector('[data-quote-preview-text]'));
  assert.equal(second.getAttribute('data-quote-jump-flash'), '');
  assert.equal(second.__jumped, true);
  assert.equal(doc.querySelector('[data-chat-anchor-key="first"]').getAttribute('data-quote-jump-flash'), null);
  dispose();
});

test('a restored quote falls back to text matching and reports the fallback', async () => {
  const { win, doc } = makeWindow(anchors +
    '<div data-composer-quote=""><span data-quote-preview=""><span data-quote-preview-text="">target</span></span></div>');
  const dispose = install(win);
  const chip = doc.querySelector('[data-composer-quote]');
  assert.equal(chip.getAttribute('data-quote-jump-skip'), '1');
  click(win, chip.querySelector('[data-quote-preview-text]'));
  const first = doc.querySelector('[data-chat-anchor-key="first"]');
  assert.equal(first.getAttribute('data-quote-jump-flash'), '');
  assert.ok(doc.querySelector('.dsh-quote-jump-toast'), 'fallback should tell the user');
  dispose();
});

test('the remove button inside a quote does not trigger a jump', async () => {
  const { win, doc } = makeWindow(anchors);
  const dispose = install(win);
  const second = doc.querySelector('[data-chat-anchor-key="second"]');
  selectPhrase(win, second, 'target');
  doc.dispatchEvent(new win.Event('pointerdown', { bubbles: true }));
  const chip = addQuote(win, 'target');
  const button = doc.createElement('button');
  button.setAttribute('aria-label', 'Remove quote');
  chip.querySelector('[data-quote-preview]').prepend(button);
  await tick(40);
  click(win, button);
  assert.equal(doc.querySelector('[data-quote-jump-flash]'), null);
  dispose();
});

test('a missing source shows a toast without flashing anything', async () => {
  const { win, doc } = makeWindow(anchors);
  const dispose = install(win);
  const chip = addQuote(win, 'nothing like this exists');
  await tick(40);
  click(win, chip.querySelector('[data-quote-preview-text]'));
  assert.equal(doc.querySelector('[data-quote-jump-flash]'), null);
  assert.ok(doc.querySelector('.dsh-quote-jump-toast'));
  dispose();
});

test('dispose removes listeners and the injected style', async () => {
  const { win, doc } = makeWindow(anchors);
  const installAgain = install(win);
  assert.equal(install(win), installAgain, 'install is idempotent');
  installAgain();
  click(win, doc.querySelector('[data-chat-anchor-key="first"]'));
  assert.equal(doc.querySelector('[data-quote-jump-flash]'), null);
  assert.equal(doc.querySelector('style[data-plugin="dsh-quote-jump"]'), null);
  assert.equal(win.__dshQuoteJumpDispose, undefined);
});
