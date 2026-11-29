// Builds the page into dist/: page/main.ts bundled (three, three-vrm and nimbi-body in it), and index.html.
import { copyFileSync, mkdirSync } from 'node:fs';
import { build } from 'esbuild';

mkdirSync('dist', { recursive: true });
await build({
  entryPoints: ['page/main.ts'],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  outfile: 'dist/main.js',
  sourcemap: true,
  minify: true,
  logLevel: 'warning',
});
copyFileSync('page/index.html', 'dist/index.html');
console.log('built dist/');
