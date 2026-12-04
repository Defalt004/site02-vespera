// Servidor estático sem dependências para a pasta dist/ (alternativa ao Python).
// Uso: node scripts/serve.mjs  (ou: PORT=5000 node scripts/serve.mjs)
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../dist/', import.meta.url)));
const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 4174);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json; charset=utf-8',
};

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

// Equivalente a try_files $uri $uri.html $uri/index.html; devolve null se sair da raiz.
async function resolveFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (decoded.includes('\0')) return null;
  const base = resolve(join(root, '.' + (decoded.startsWith('/') ? decoded : '/' + decoded)));
  if (base !== root && !base.startsWith(root + sep)) return null;
  const clean = base.replace(/[\/]+$/, '');
  for (const candidate of [base, clean + '.html', join(clean, 'index.html')]) {
    if ((candidate === root || candidate.startsWith(root + sep)) && (await isFile(candidate))) return candidate;
  }
  return undefined;
}

async function send(response, request, status, path) {
  const type = types[extname(path).toLowerCase()] ?? 'application/octet-stream';
  const { size } = await stat(path);
  response.writeHead(status, {
    'Content-Type': type,
    'Content-Length': size,
    'Cache-Control': path.includes(sep + '_next' + sep) ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  if (request.method === 'HEAD') return response.end();
  const stream = createReadStream(path);
  stream.on('error', () => response.destroy());
  response.on('close', () => stream.destroy());
  stream.pipe(response);
}

const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const file = await resolveFile(pathname);
    if (file) return await send(response, request, 200, file);
    const notFound = join(root, '404.html');
    if (await isFile(notFound)) return await send(response, request, 404, notFound);
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Página não encontrada');
  } catch {
    if (!response.headersSent) response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Erro interno');
  }
});

if (!(await isFile(join(root, 'index.html')))) {
  console.error('A pasta dist/ não existe.');
  process.exit(1);
}

server.listen(port, host, () => console.log('Véspera disponível em http://' + host + ':' + server.address().port));
