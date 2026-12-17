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

function addHighlightSupport(win) {
  const registry = new Map();
  const highlights = {
    set: (name, highlight) => { registry.set(name, highlight); },
    delete: (name) => { registry.delete(name); },
    get: (name) => registry.get(name),
    has: (name) => registry.has(name),
  };
  Object.defineProperty(win, 'CSS', { value: { highlights }, configurable: true });
  win.Highlight = class Highlight {
    constructor(...ranges) { this.ranges = ranges; }
  };
  return registry;
}

function selectRange(win, startNode, startOffset, endNode, endOffset) {
  const range = win.document.createRange();
  range.setStart(startNode, startOffset);
  range.setEnd(endNode, endOffset);
  const selection = win.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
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

test('a precise quote highlights only the quoted range, not the whole message', async () => {
  const { win, doc } = makeWindow(anchors);
  const registry = addHighlightSupport(win);
  const dispose = install(win);
  const second = doc.querySelector('[data-chat-anchor-key="second"]');
  assert.equal(selectPhrase(win, second, 'target'), true);
  doc.dispatchEvent(new win.Event('pointerdown', { bubbles: true }));
  const chip = addQuote(win, 'target');
  await tick(40);
  assert.ok(chip.getAttribute('data-quote-jump-id'));
  click(win, chip.querySelector('[data-quote-preview-text]'));
  const highlight = registry.get('dsh-quote-jump-source');
  assert.ok(highlight, 'precise highlight should be registered');
  assert.equal(highlight.ranges.length, 1);
  assert.equal(highlight.ranges[0].toString(), 'target');
  assert.equal(second.contains(highlight.ranges[0].startContainer), true);
  assert.equal(second.getAttribute('data-quote-jump-flash'), null);
  assert.equal(doc.querySelector('[data-chat-anchor-key="first"]').getAttribute('data-quote-jump-flash'), null);
  dispose();
  assert.equal(registry.has('dsh-quote-jump-source'), false);
});

test('a quote spanning inline elements is highlighted as one range', async () => {
  const html = '<div data-chat-flow="">' +
    '<div data-chat-anchor-key="inline"><p data-text-interaction-source="">alpha <strong>beta</strong> gamma</p></div>' +
    '<div data-chat-anchor-key="other"><p data-text-interaction-source="">alpha beta gamma</p></div>' +
    '</div>';
  const { win, doc } = makeWindow(html);
  const registry = addHighlightSupport(win);
  const dispose = install(win);
  const paragraph = doc.querySelector('[data-chat-anchor-key="inline"] p');
  const walker = doc.createTreeWalker(paragraph, win.NodeFilter.SHOW_TEXT);
  const nodes = [];
  let node;
  while ((node = walker.nextNode())) nodes.push(node);
  selectRange(win, nodes[0], 0, nodes[2], nodes[2].nodeValue.length);
  const quoteText = win.getSelection().toString();
  assert.equal(quoteText, 'alpha beta gamma');
  doc.dispatchEvent(new win.Event('pointerdown', { bubbles: true }));
  const chip = addQuote(win, quoteText);
  await tick(40);
  assert.ok(chip.getAttribute('data-quote-jump-id'));
  click(win, chip.querySelector('[data-quote-preview-text]'));
  const highlight = registry.get('dsh-quote-jump-source');
  assert.ok(highlight);
  assert.equal(highlight.ranges.length, 1);
  assert.equal(highlight.ranges[0].toString(), 'alpha beta gamma');
  assert.equal(doc.querySelector('[data-chat-anchor-key="inline"]').contains(highlight.ranges[0].startContainer), true);
  assert.equal(doc.querySelector('[data-chat-anchor-key="other"]').contains(highlight.ranges[0].startContainer), false);
  assert.equal(doc.querySelector('[data-chat-anchor-key="inline"]').getAttribute('data-quote-jump-flash'), null);
  dispose();
});

test('when the precise range cannot be found, the message outline is the fallback', async () => {
  const html = '<div data-chat-anchor-key="m"><p>visible <button>target</button></p></div>';
  const { win, doc } = makeWindow(html);
  const registry = addHighlightSupport(win);
  const dispose = install(win);
  const button = doc.querySelector('button');
  assert.equal(selectPhrase(win, button, 'target'), true);
  doc.dispatchEvent(new win.Event('pointerdown', { bubbles: true }));
  const chip = addQuote(win, 'target');
  await tick(40);
  click(win, chip.querySelector('[data-quote-preview-text]'));
  assert.equal(registry.has('dsh-quote-jump-source'), false);
  assert.equal(doc.querySelector('[data-chat-anchor-key="m"]').getAttribute('data-quote-jump-flash'), '');
  assert.ok(doc.querySelector('.dsh-quote-jump-toast'));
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
