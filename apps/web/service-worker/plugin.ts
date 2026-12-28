import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

/** Lists the built files the app needs offline. Browsers that run a service worker read woff2. */
function listAppFiles(distDir: string): string[] {
  return readdirSync(distDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !/^sw\.js$|\.woff$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name).slice(distDir.length))
    .sort();
}

/** Writes dist/sw.js after a build: sw.js with the list of built files and a version. */
export function serviceWorker(): Plugin {
  let distDir = '';

  return {
    name: 'service-worker',
    apply: 'build',
    configResolved(config) {
      distDir = join(config.root, config.build.outDir);
    },
    closeBundle() {
      const files = listAppFiles(distDir);
      const hash = createHash('sha256'); // changes as soon as one file changes
      for (const file of files) hash.update(file).update(readFileSync(join(distDir, file)));

      const source = readFileSync(join(import.meta.dirname, 'sw.js'), 'utf8')
        .replace("'app-__VERSION__'", `'app-${hash.digest('hex').slice(0, 12)}'`)
        .replace('= __FILES__', `= ${JSON.stringify(files)}`);
      writeFileSync(join(distDir, 'sw.js'), source);
    },
  };
}
