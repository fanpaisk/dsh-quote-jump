import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeText, selectionContext, pickSource, pickOccurrence } from '../src/core.js';

test('normalizeText collapses whitespace, normalizes line endings and trims', () => {
  assert.equal(normalizeText('  a\r\nb\t\tc  '), 'a b c');
  assert.equal(normalizeText('a\u200bb\ufeff'), 'ab');
  assert.equal(normalizeText(null), '');
});

test('selectionContext returns bounded context around the quote', () => {
  const message = normalizeText('0123456789 target abcdefghij');
  const context = selectionContext(message, 'target', 4);
  assert.deepEqual(context, { before: '789 ', after: ' abc' });
  assert.deepEqual(selectionContext('no match', 'target'), { before: '', after: '' });
});

test('pickSource prefers the recorded source key when the quote appears twice', () => {
  const entries = [
    { key: 'first', text: 'one target one' },
    { key: 'second', text: 'two target two' },
  ];
  const picked = pickSource(entries, 'target', { preferredKey: 'second' });
  assert.equal(picked.key, 'second');
  assert.equal(picked.preferred, true);
});

test('pickSource falls back to context when no key is recorded', () => {
  const entries = [
    { key: 'first', text: 'prefix one target suffix one' },
    { key: 'second', text: 'prefix two target suffix two' },
  ];
  const picked = pickSource(entries, 'target', {
    context: { before: 'prefix two', after: 'suffix two' },
  });
  assert.equal(picked.key, 'second');
  assert.equal(picked.preferred, false);
});

test('pickSource scores a context match above a bare duplicate', () => {
  const entries = [
    { key: 'bare', text: 'target only' },
    { key: 'context', text: 'before target after' },
  ];
  const picked = pickSource(entries, 'target', { context: { before: 'before', after: 'after' } });
  assert.equal(picked.key, 'context');
  assert.ok(picked.score > 1);
});

test('pickSource returns null for an empty quote or no match', () => {
  assert.equal(pickSource([{ key: 'a', text: 'hello' }], '   '), null);
  assert.equal(pickSource([{ key: 'a', text: 'hello' }], 'missing'), null);
});

test('pickOccurrence uses context to choose among repeated text in one message', () => {
  const text = 'target first target second target third';
  const hit = pickOccurrence(text, 'target', { before: 'second', after: 'third' });
  assert.equal(hit.index, text.lastIndexOf('target'));
  assert.equal(hit.contextScore, 2);
});

test('pickOccurrence falls back to the first occurrence and handles empty input', () => {
  const text = 'a target b target c';
  const hit = pickOccurrence(text, 'target');
  assert.equal(hit.index, text.indexOf('target'));
  assert.equal(hit.contextScore, 0);
  assert.equal(pickOccurrence(text, '   '), null);
  assert.equal(pickOccurrence(text, 'missing'), null);
});
