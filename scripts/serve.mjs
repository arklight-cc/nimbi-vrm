// Serves the page (dist/) and a folder with body.json and models (default data/, kept out of git) on
// http://127.0.0.1:7470, for trying a body here. Only this PC; nothing outside the two folders.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

const port = Number(process.env.PORT ?? 7470);
const roots = [resolve('dist'), resolve(process.argv[2] ?? 'data')];
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.map': 'application/json', '.json': 'application/json', '.vrm': 'model/gltf-binary', '.glb': 'model/gltf-binary', '.vrma': 'model/gltf-binary', '.png': 'image/png' };

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
  const rel = normalize(path === '/' ? '/index.html' : path).replace(/^[/\\]+/, '');
  for (const root of roots) {
    const file = join(root, rel);
    if (!file.startsWith(root + sep)) continue;
    if (existsSync(file) && statSync(file).isFile()) {
      res.writeHead(200, { 'content-type': types[extname(file).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      return createReadStream(file).pipe(res);
    }
  }
  res.writeHead(404).end('not found');
}).listen(port, '127.0.0.1', () => console.log(`the body page: http://127.0.0.1:${port}/ (settings and models from ${roots[1]})`));
