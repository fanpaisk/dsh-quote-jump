import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFile(resolve(root, relative), 'utf8');
const stripModuleSyntax = (source) => source.replace(/^export\s+/gm, '');

const coreSource = await read('src/core.js');
const coreNames = [...coreSource.matchAll(/^export\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/gm)]
  .map((match) => match[1]);
if (coreNames.length === 0) throw new Error('src/core.js has no exports to bundle');

let clientSource = await read('src/client.js');
clientSource = clientSource
  .replace(/^import\s+\*\s+as\s+Core\s+from\s+['"]\.\/core\.js['"];?\s*$/m, '')
  .replace(/^export\s+/gm, '');

const bundle = `window.__ModuleLoader__.load({
  id: 'dsh-quote-jump',
  factory: (require) => {
    "use strict";
    const Core = (() => {
${stripModuleSyntax(coreSource)}
      return { ${coreNames.join(', ')} };
    })();
${clientSource}
    return { name, inject, apply };
  },
});
`;

await mkdir(resolve(root, 'lib'), { recursive: true });
await writeFile(resolve(root, 'lib/client.js'), bundle, 'utf8');
await writeFile(resolve(root, 'lib/index.js'), await read('src/index.js'), 'utf8');
console.log('built lib/client.js (' + coreNames.length + ' core exports) and lib/index.js');
