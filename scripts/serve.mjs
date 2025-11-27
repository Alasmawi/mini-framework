import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { readFile, stat } from 'node:fs/promises';

const port = 5173;
const root = resolve('.');

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    let pathname = decodeURIComponent(url.pathname);

    // default to root index
    if (pathname === '/') pathname = '/index.html';

    let filePath = join(root, pathname);
    let stats;
    try {
      stats = await stat(filePath);
      if (stats.isDirectory()) {
        filePath = join(filePath, 'index.html');
        stats = await stat(filePath);
      }
    } catch {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }

    const ext = extname(filePath);
    const contentType = mime[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    res.end(await readFile(filePath));
  } catch (err) {
    res.statusCode = 500;
    res.end('Server error');
    console.error(err);
  }
});

server.listen(port, () => {
  console.log(`Domino dev server running at http://localhost:${port}`);
});
