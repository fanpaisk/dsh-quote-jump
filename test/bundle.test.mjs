import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('the built client bundle registers a Cordis client plugin', async () => {
  const source = await readFile(new URL('../lib/client.js', import.meta.url), 'utf8');
  let registration = null;
  const sandbox = {
    window: { __ModuleLoader__: { load(value) { registration = value; } } },
    console,
  };
  vm.runInNewContext(source, sandbox, { filename: 'lib/client.js' });
  assert.equal(registration.id, 'dsh-quote-jump');
  const plugin = registration.factory(() => { throw new Error('no require calls expected'); });
  assert.equal(plugin.name, 'quote-jump');
  assert.equal(plugin.inject.length, 0);
  assert.equal(typeof plugin.apply, 'function');
});

test('the host entry exports a Cordis plugin', async () => {
  const host = await import('../lib/index.js');
  assert.equal(host.name, 'quote-jump');
  assert.equal(typeof host.apply, 'function');
});
