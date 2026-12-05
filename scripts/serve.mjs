import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

const root = resolve('dist');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};
const port = Number(process.env.PORT ?? 4173);

createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const path = decodeURIComponent(url.pathname).replaceAll('\\', '/');
    const target = resolve(root, '.' + path);
    if (target !== root && !target.startsWith(root + sep)) {
      response.writeHead(403).end();
      return;
    }
    const file = extname(target) ? target : resolve(target, 'index.html');
    const contents = await readFile(file);
    const extension = extname(file);
    const headers = { 'Content-Type': mime[extension] ?? 'application/octet-stream' };
    const compressible = ['.html', '.css', '.js', '.svg', '.xml', '.txt'].includes(extension);
    if (compressible) headers.Vary = 'Accept-Encoding';
    const gzip =
      compressible &&
      request.headers['accept-encoding']?.split(',').some((value) => value.trim() === 'gzip');
    if (gzip) headers['Content-Encoding'] = 'gzip';
    response.writeHead(200, headers);
    response.end(request.method === 'HEAD' ? undefined : gzip ? gzipSync(contents) : contents);
  } catch {
    const page = await readFile(resolve(root, '404.html')).catch(() => 'Not found');
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(request.method === 'HEAD' ? undefined : page);
  }
}).listen(port, '127.0.0.1', () => console.log(`Portfolio preview at http://127.0.0.1:${port}`));
