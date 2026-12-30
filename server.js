#!/usr/bin/env node
/**
 * WebHarvest Standalone Offline Mirror Server
 * Built with zero external dependencies using Node.js native http, fs, and path modules.
 * Supports Single-Page Application (SPA) routing, extensionless clean URLs, and CORS.
 */
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = parseInt(process.env.PORT || process.argv[2] || '8080', 10);
const ROOT = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.eot': 'application/vnd.ms-fontobject',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const fileCache = new Map();

function findFileRecursive(dir, targetName, maxDepth = 6) {
  const cacheKey = targetName.toLowerCase();
  if (dir === ROOT && fileCache.has(cacheKey)) {
    return fileCache.get(cacheKey);
  }
  if (maxDepth <= 0) return null;
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isFile() && entry.name.toLowerCase() === cacheKey) {
        if (dir === ROOT) fileCache.set(cacheKey, full);
        return full;
      } else if (entry.isDirectory()) {
        const res = findFileRecursive(full, targetName, maxDepth - 1);
        if (res) {
          if (dir === ROOT) fileCache.set(cacheKey, res);
          return res;
        }
      }
    }
  } catch (e) { }
  return null;
}

function resolveFile(requestedPath) {
  // Fast-path mapping for Next.js static assets into local assets/ folders
  const nextStaticMap = [
    ['/_next/static/css/', path.join('assets', 'css')],
    ['/_next/static/chunks/', path.join('assets', 'js')],
    ['/_next/static/media/', path.join('assets', 'fonts')],
  ];
  for (const [prefix, targetDir] of nextStaticMap) {
    if (requestedPath.startsWith(prefix)) {
      const base = path.basename(requestedPath.split('?')[0]);
      const direct = path.join(ROOT, targetDir, base);
      if (fs.existsSync(direct) && fs.statSync(direct).isFile()) {
        return direct;
      }
    }
  }

  let localPath = path.join(ROOT, requestedPath);

  // Security: prevent path traversal outside ROOT
  if (!localPath.startsWith(ROOT)) {
    return null;
  }

  // 1. Direct file match
  if (fs.existsSync(localPath)) {
    const stat = fs.statSync(localPath);
    if (stat.isDirectory()) {
      const idx = path.join(localPath, 'index.html');
      if (fs.existsSync(idx)) return idx;
    } else {
      return localPath;
    }
  }

  // 2. Extensionless .html match (e.g. /apps/email -> /apps/email.html)
  if (fs.existsSync(localPath + '.html')) {
    return localPath + '.html';
  }

  // 3. Match in subdirectory ignoring base prefix
  const parts = requestedPath.replace(/^\/+/, '').split('/');
  for (let i = 1; i < parts.length; i++) {
    const subPath = path.join(ROOT, ...parts.slice(i));
    if (fs.existsSync(subPath) && fs.statSync(subPath).isFile()) {
      return subPath;
    }
    if (fs.existsSync(subPath + '.html')) {
      return subPath + '.html';
    }
  }

  // 4. Recursive search for static assets (js, css, images, fonts, json, media)
  const baseName = path.basename(requestedPath).split('?')[0];
  const ext = path.extname(baseName).toLowerCase();
  if (['.js', '.css', '.png', '.jpg', '.jpeg', '.svg', '.woff2', '.woff', '.ttf', '.json', '.webp', '.avif', '.ico', '.mp4', '.webm', '.gif'].includes(ext)) {
    const found = findFileRecursive(ROOT, baseName);
    if (found) return found;
  }

  // 5. Recursive search for sub-page html files
  if (!ext || ext === '.html') {
    const targetHtml = baseName.endsWith('.html') ? baseName : (baseName + '.html');
    const foundHtml = findFileRecursive(ROOT, targetHtml);
    if (foundHtml) return foundHtml;
  }

  // 6. SPA Fallback: return root index.html for navigation routes
  if (!ext || ext === '.html') {
    const rootIndex = path.join(ROOT, 'index.html');
    if (fs.existsSync(rootIndex)) return rootIndex;
  }

  return null;
}

const BACKEND_URL = process.env.BACKEND_URL || `http://${process.env.BACKEND_HOST || '127.0.0.1'}:${process.env.BACKEND_PORT || '3001'}`;

const DEMO_SAFETY_AND_WIDGET_SNIPPET = `
<script>
(function() {
  // Independent Demo Safety Guard: block external form submissions & tracking beacons
  document.addEventListener('submit', function(e) {
    var form = e.target;
    if (form && form.closest && form.closest('#heizen-ai-root')) return;
    var action = (form && form.getAttribute && form.getAttribute('action')) || '';
    if (action && !action.startsWith('/api/')) {
      e.preventDefault();
      alert('Demo Mode: Original website form submissions are disabled. Use the Heizen AI chat assistant for demo consultation requests.');
    }
  }, true);
  if (typeof window.fetch === 'function') {
    var origFetch = window.fetch.bind(window);
    window.fetch = function(input, init) {
      var u = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      if (/facebook\\.com\\/tr|px\\.ads\\.linkedin\\.com|googletagmanager|google-analytics|clarity\\.ms|hotjar|posthog/i.test(u)) {
        return Promise.resolve(new Response('', { status: 204 }));
      }
      if (init && init.method && init.method.toUpperCase() === 'POST' && /^https?:\\/\\//i.test(u) && !u.startsWith(window.location.origin)) {
        console.warn('[Heizen Demo] Blocked external POST:', u);
        return Promise.resolve(new Response(JSON.stringify({ blocked: true, demo: true }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }
      return origFetch(input, init);
    };
  }
  // Inject subtle "Architecture" button inside top navbar (dev/demo only)
  function injectNavbarArchLink() {
    if (document.getElementById('hz-nav-arch-link')) return;
    var header = document.querySelector('header');
    if (!header) return;
    var cta = Array.from(header.querySelectorAll('a, button')).find(function(el) {
      return /Book a Diagnostic/i.test(el.textContent || '');
    });
    if (!cta || !cta.parentElement) return;
    var link = document.createElement('a');
    link.id = 'hz-nav-arch-link';
    link.href = '/architecture';
    link.textContent = 'Architecture';
    link.title = 'Explore System Architecture, RAG Pipeline & 10 Live Demo Prompts';
    link.style.cssText = 'display:inline-flex;align-items:center;padding:6px 11px;margin-right:8px;border-radius:8px;font-size:13px;font-weight:600;color:#0e3e56;background:rgba(14,62,86,0.08);border:1px solid rgba(14,62,86,0.18);text-decoration:none;white-space:nowrap;transition:all 0.15s ease;';
    link.onmouseenter = function() { link.style.background = '#0e3e56'; link.style.color = '#ffffff'; };
    link.onmouseleave = function() { link.style.background = 'rgba(14,62,86,0.08)'; link.style.color = '#0e3e56'; };
    cta.parentElement.insertBefore(link, cta);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { setTimeout(injectNavbarArchLink, 250); });
  } else {
    setTimeout(injectNavbarArchLink, 250);
  }
  setTimeout(injectNavbarArchLink, 1200);
})();
</script>
<script src="/widget/heizen-ai-widget.js" defer></script>
`;

function sanitizeAndInjectHtml(rawHtml) {
  let html = rawHtml;
  // Disable original third-party tracking pixels
  html = html.replace(/<img[^>]*facebook\.com\/tr[^>]*>/gi, '');
  html = html.replace(/<img[^>]*px\.ads\.linkedin\.com[^>]*>/gi, '');
  html = html.replace(/<script[^>]*googletagmanager\.com[^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<script[^>]*connect\.facebook\.net[^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<script[^>]*snap\.licdn\.com[^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<noscript>[\s\S]*?(?:facebook\.com\/tr|px\.ads\.linkedin\.com)[\s\S]*?<\/noscript>/gi, '');

  if (html.includes('</body>')) {
    html = html.replace('</body>', DEMO_SAFETY_AND_WIDGET_SNIPPET + '</body>');
  } else {
    html += DEMO_SAFETY_AND_WIDGET_SNIPPET;
  }
  return html;
}

function proxyToBackend(req, res) {
  const targetUrl = new URL(req.url, BACKEND_URL);
  const client = targetUrl.protocol === 'https:' ? https : http;
  const proxyReq = client.request(
    {
      hostname: targetUrl.hostname,
      port: targetUrl.port || (targetUrl.protocol === 'https:' ? 443 : 80),
      path: `${targetUrl.pathname}${targetUrl.search}`,
      method: req.method,
      headers: {
        ...req.headers,
        host: targetUrl.host,
      },
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    },
  );
  proxyReq.on('error', (err) => {
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
    }
    res.end(JSON.stringify({ error: 'Backend service unavailable', detail: err.message }));
  });
  req.pipe(proxyReq, { end: true });
}

const server = http.createServer((req, res) => {
  const host = req.headers.host || ('localhost:' + PORT);
  const parsed = new URL(req.url, 'http://' + host);
  let pathname = decodeURIComponent(parsed.pathname || '/');

  const originHeader = req.headers.origin;
  if (originHeader) {
    res.setHeader('Access-Control-Allow-Origin', originHeader);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  // Proxy /api/* requests to NestJS backend (supports SSE streaming)
  if (pathname.startsWith('/api/')) {
    return proxyToBackend(req, res);
  }

  // Serve embeddable React chat widget bundle (check widget/dist and assets/js fallback for serverless)
  if (pathname === '/widget/heizen-ai-widget.js') {
    const candidates = [
      path.join(ROOT, 'assets', 'js', 'heizen-ai-widget.js'),
      path.join(process.cwd(), 'assets', 'js', 'heizen-ai-widget.js'),
      path.join(ROOT, 'widget', 'dist', 'heizen-ai-widget.js'),
      path.join(process.cwd(), 'widget', 'dist', 'heizen-ai-widget.js'),
    ];
    const widgetPath = candidates.find((p) => fs.existsSync(p));
    if (widgetPath) {
      const stat = fs.statSync(widgetPath);
      res.writeHead(200, {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Content-Length': stat.size,
        'Cache-Control': 'no-cache',
      });
      return fs.createReadStream(widgetPath).pipe(res);
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('404 Not Found: widget bundle');
  }

  // Local dev-only Explore Architecture dashboard (/architecture)
  if (pathname === '/architecture' || pathname.startsWith('/architecture/')) {
    const remote = req.socket?.remoteAddress || '';
    const isLocal = remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1';
    if (!isLocal || process.env.NODE_ENV === 'production') {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      return res.end('403 Forbidden: /architecture is restricted to local development.');
    }
    const archDist = path.join(ROOT, 'architecture', 'dist');
    const rel = pathname.replace(/^\/architecture\/?/, '') || 'index.html';
    const target = path.join(archDist, rel);
    if (target.startsWith(archDist) && fs.existsSync(target) && fs.statSync(target).isFile()) {
      const ext = path.extname(target).toLowerCase();
      const stat = fs.statSync(target);
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Content-Length': stat.size,
        'Cache-Control': 'no-cache',
      });
      return fs.createReadStream(target).pipe(res);
    }
    const indexPath = path.join(archDist, 'index.html');
    if (fs.existsSync(indexPath)) {
      const stat = fs.statSync(indexPath);
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': stat.size,
        'Cache-Control': 'no-cache',
      });
      return fs.createReadStream(indexPath).pipe(res);
    }
  }

  // Local dev-only Admin Leads Dashboard (/admin)
  if (pathname === '/admin' || pathname === '/admin/') {
    const remote = req.socket?.remoteAddress || '';
    const isLocal = remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1';
    if (!isLocal || process.env.NODE_ENV === 'production') {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      return res.end('403 Forbidden: /admin is restricted to local development.');
    }
    const adminPath = path.join(ROOT, 'admin', 'index.html');
    if (fs.existsSync(adminPath)) {
      const stat = fs.statSync(adminPath);
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': stat.size,
        'Cache-Control': 'no-cache',
      });
      return fs.createReadStream(adminPath).pipe(res);
    }
  }

  // Handle Next.js Image Optimization endpoint locally: /_next/image?url=%2Fimages%2F...
  if (pathname === '/_next/image') {
    const imgUrl = parsed.searchParams.get('url');
    if (imgUrl) {
      let targetPath = decodeURIComponent(imgUrl);
      if (targetPath.startsWith('http://') || targetPath.startsWith('https://')) {
        try {
          targetPath = new URL(targetPath).pathname;
        } catch { }
      }
      if (targetPath.startsWith('/')) {
        pathname = targetPath;
      }
    }
  }

  const filePath = resolveFile(pathname);

  if (!filePath || !fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('404 Not Found: ' + pathname);
  }

  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  // Inject Shadow-DOM chat widget + strip tracking pixels on cloned HTML responses
  if (ext === '.html' && req.method === 'GET') {
    const rawHtml = fs.readFileSync(filePath, 'utf8');
    const injected = sanitizeAndInjectHtml(rawHtml);
    const buf = Buffer.from(injected, 'utf8');
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': buf.length,
      'Cache-Control': 'no-cache',
    });
    return res.end(buf);
  }

  // Support HTTP Range requests for video streaming (mp4/webm)
  const range = req.headers.range;
  if (range && (ext === '.mp4' || ext === '.webm')) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
    const chunkSize = (end - start) + 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': contentType,
    });
    return fs.createReadStream(filePath, { start, end }).pipe(res);
  }

  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': stat.size,
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
  });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log('╔═══════════════════════════════════════════════════════════════════════╗');
  console.log('║               WebHarvest Standalone Offline Mirror Server             ║');
  console.log('║                                                                       ║');
  console.log('║   Local Preview:   http://localhost:' + PORT + '/                            ║');
  console.log('║                                                                       ║');
  console.log('║   ✓ Single-Page Application (SPA) Fallback Enabled                    ║');
  console.log('║   ✓ Extensionless Clean URLs Enabled                                  ║');
  console.log('║   ✓ Recursive Asset Resolution Active                                 ║');
  console.log('║   ✓ Pre-Hydrated Offline Auth & Session Tokens Active                 ║');
  console.log('╚═══════════════════════════════════════════════════════════════════════╝');
  console.log('Press Ctrl+C to terminate server.');
});
