// 本機預覽用的靜態檔案伺服器。AI 金鑰與請求都在瀏覽器內處理，伺服器不經手。
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const host = '127.0.0.1';
const contentTypes = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml' };
const pages = new Set(['/index.html', '/settings.html']);

export function startServer({ port = 8787 } = {}) {
  return createServer(async (req, res) => {
    const path = new URL(req.url, 'http://' + host).pathname;
    const file = path === '/' ? '/index.html' : path;
    const allowed = req.method === 'GET' && (pages.has(file) || /^\/assets\/(?:css|js|icons)\/[\w-]+\.(?:css|js|svg)$/.test(file));
    try {
      if (!allowed) throw Object.assign(new Error(), { code: 'ENOENT' });
      const content = await readFile(new URL('.' + file, import.meta.url));
      res.writeHead(200, { 'Content-Type': contentTypes[file.split('.').at(-1)] + '; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(content);
    } catch (error) {
      res.writeHead(error.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(error.code === 'ENOENT' ? 'Not found' : 'Server error');
    }
  }).listen(port, host);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startServer().once('listening', () => console.log('http://127.0.0.1:8787/'));
}
