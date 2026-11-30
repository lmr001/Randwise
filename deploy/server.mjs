import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const mediaTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

const assets = new Map();
for (const filename of await readdir(root, { recursive: true })) {
  const contentType = mediaTypes[extname(filename)];
  if (!contentType) continue;
  assets.set('/' + filename, {
    body: await readFile(join(root, filename)),
    contentType,
    cacheControl: filename.startsWith('assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
}
assets.set('/', assets.get('/index.html'));

const policy = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ');

const server = createServer({ requestTimeout: 15_000, headersTimeout: 10_000 }, (request, response) => {
  response.setHeader('Content-Security-Policy', policy);
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'no-referrer');

  function send(status, body, contentType = 'text/plain; charset=utf-8', cache = 'no-store') {
    response.writeHead(status, {
      'Content-Type': contentType,
      'Content-Length': Buffer.byteLength(body),
      'Cache-Control': cache,
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    send(405, 'Method not allowed');
    return;
  }

  const path = request.url.split('?', 1)[0];
  if (path === '/healthz') {
    send(200, 'ok');
    return;
  }

  const asset = assets.get(path);
  if (!asset) {
    send(404, 'Not found');
    return;
  }

  send(200, asset.body, asset.contentType, asset.cacheControl);
});

server.listen(Number(process.env.PORT ?? 8080), process.env.HOST ?? '0.0.0.0', () => {
  console.log(`Randwise is listening on port ${server.address().port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close());
}
