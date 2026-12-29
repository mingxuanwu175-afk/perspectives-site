import http from 'node:http';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const website = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../website');
const upstream = process.env.SUPABASE_URL || 'https://itnylaavtwmhvzepmxrt.supabase.co';
const routes = new Set(['claim', 'recruitment', 'status', 'submit']);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.woff': 'font/woff',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};
const forwardHeaders = [
  'accept', 'authorization', 'apikey', 'content-type', 'prefer', 'x-client-info',
  'x-upsert', 'range', 'content-range', 'accept-profile', 'content-profile',
  'cache-control', 'x-supabase-api-version',
];

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': types['.json'], 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

async function proxy(req, res, url, origin) {
  if (!/^\/sb\/(auth|rest|storage)\/v1(?:\/|$)/.test(url.pathname)) {
    return json(res, 404, { error: 'Not found.' });
  }
  const target = new URL(url.pathname.slice(3) + url.search, origin);
  const headers = { 'accept-encoding': 'identity' };
  for (const name of forwardHeaders) {
    if (req.headers[name]) headers[name] = req.headers[name];
  }
  const response = await fetch(target, {
    method: req.method, headers, redirect: 'manual',
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : req,
    duplex: 'half', signal: AbortSignal.timeout(120000),
  });
  res.statusCode = response.status;
  for (const name of ['content-type', 'content-range', 'accept-ranges', 'cache-control', 'etag', 'last-modified', 'content-disposition']) {
    if (response.headers.has(name)) res.setHeader(name, response.headers.get(name));
  }
  const location = response.headers.get('location');
  if (location) {
    const redirected = new URL(location, target);
    res.setHeader('Location', redirected.origin === target.origin
      ? '/sb' + redirected.pathname + redirected.search + redirected.hash : redirected.href);
  }
  if (req.method === 'HEAD' || !response.body) return res.end();
  await pipeline(Readable.fromWeb(response.body), res);
}

async function api(req, res, url) {
  const name = url.pathname.slice('/api/'.length).replace(/\.js$/, '');
  if (!routes.has(name)) return json(res, 404, { error: 'Not found.' });
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 1024 * 1024) return json(res, 413, { error: 'Request too large.' });
    chunks.push(chunk);
  }
  try {
    req.body = bytes ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
  } catch {
    return json(res, 400, { error: 'Invalid JSON.' });
  }
  req.query = Object.fromEntries(url.searchParams);
  // The public listener is behind Caddy on localhost. Direct clients cannot
  // supply their own address for the existing database rate limiter.
  const address = req.socket.remoteAddress || 'unknown';
  const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(address);
  req.headers['x-forwarded-for'] = local && req.headers['x-forwarded-for']
    ? String(req.headers['x-forwarded-for']).split(',').pop().trim() : address;
  res.status = function (status) { this.statusCode = status; return this; };
  res.json = function (value) {
    if (name === 'submit' && Array.isArray(value.uploads)) {
      value.uploads = value.uploads.map(upload => {
        const target = new URL(upload.url);
        return target.origin === new URL(upstream).origin
          ? { ...upload, url: '/sb' + target.pathname + target.search } : upload;
      });
    }
    this.setHeader('Content-Type', types['.json']);
    this.end(JSON.stringify(value));
    return this;
  };
  const { default: handler } = await import(`../website/api/${name}.js`);
  await handler(req, res);
}

async function staticFile(req, res, pathname) {
  if (!['GET', 'HEAD'].includes(req.method)) return json(res, 405, { error: 'Method not allowed.' });
  const parts = pathname.split('/');
  const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
  const extension = path.extname(relative).toLowerCase();
  const rootFile = !relative.includes('/') && (extension === '.html' || relative === 'lang.js');
  const publicFolder = /^(css|js|img|vendor|books)\//.test(relative);
  if (parts.some(part => part.startsWith('.') || part.includes('\\')) ||
      !types[extension] || (!rootFile && !publicFolder)) {
    return json(res, 404, { error: 'Not found.' });
  }
  let filename, info;
  try {
    filename = await realpath(path.join(website, relative));
    if (!filename.startsWith(website + path.sep)) return json(res, 404, { error: 'Not found.' });
    info = await stat(filename);
    if (!info.isFile()) return json(res, 404, { error: 'Not found.' });
  } catch (error) {
    if (['ENOENT', 'ENOTDIR'].includes(error.code)) return json(res, 404, { error: 'Not found.' });
    throw error;
  }
  const etag = `"${info.size.toString(16)}-${Math.trunc(info.mtimeMs).toString(16)}"`;
  res.setHeader('ETag', etag);
  res.setHeader('Cache-Control', ['.html', '.js', '.css', '.json'].includes(extension)
    ? 'no-cache' : 'public, max-age=3600');
  if (req.headers['if-none-match'] === etag && !req.headers.range) {
    res.writeHead(304);
    return res.end();
  }
  let start = 0, end = info.size - 1;
  const range = req.headers.range;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match && (match[1] || match[2])) {
      start = match[1] ? Number(match[1]) : Math.max(0, info.size - Number(match[2]));
      end = match[1] && match[2] ? Math.min(end, Number(match[2])) : end;
    }
    if (!match || (!match[1] && !match[2]) || start > end || start >= info.size) {
      res.writeHead(416, { 'Content-Range': `bytes */${info.size}` });
      return res.end();
    }
    res.statusCode = 206;
    res.setHeader('Content-Range', `bytes ${start}-${end}/${info.size}`);
  }
  res.setHeader('Content-Type', types[extension]);
  res.setHeader('Content-Length', info.size ? end - start + 1 : 0);
  res.setHeader('Accept-Ranges', 'bytes');
  if (req.method === 'HEAD' || !info.size) return res.end();
  await pipeline(createReadStream(filename, { start, end }), res);
}

export function createSiteServer({ supabaseOrigin = upstream } = {}) {
  return http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      const url = new URL(req.url, 'http://localhost');
      let pathname;
      try { pathname = decodeURIComponent(url.pathname); }
      catch { return json(res, 400, { error: 'Invalid URL.' }); }
      if (pathname.startsWith('/sb/')) return await proxy(req, res, url, supabaseOrigin);
      if (pathname.startsWith('/api/')) return await api(req, res, url);
      if (pathname === '/healthz') return json(res, 200, { ok: true });
      await staticFile(req, res, pathname);
    } catch (error) {
      if (res.destroyed) return;
      if (res.headersSent) return res.destroy();
      json(res, 502, { error: 'The service could not be reached. Please try again.' });
      console.error('Request failed:', error.code || error.name);
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 8791);
  const host = process.env.HOST || '127.0.0.1';
  createSiteServer().listen(port, host, () => console.log(`Website listening at http://${host}:${port}`));
}
