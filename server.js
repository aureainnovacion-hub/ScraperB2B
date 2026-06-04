const http = require('http');
const fs = require('fs');
const path = require('path');

const FRONTEND_DIR = path.join(__dirname, 'frontend', 'out');

const MIME = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
};

function serveStatic(res, filePath) {
  const ext = path.extname(filePath);
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

function proxyTo(req, res, host, port) {
  const opts = {
    hostname: host, port: port,
    path: req.url, method: req.method,
    headers: { ...req.headers, host: host + ':' + port },
  };
  const proxy = http.request(opts, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });
  proxy.on('error', (e) => { res.writeHead(502); res.end('Proxy: ' + e.message); });
  req.pipe(proxy);
}

http.createServer((req, res) => {
  const url = req.url.split('?')[0];

  // API → proxy al backend FastAPI
  if (url.startsWith('/api/') || url.startsWith('/buscar') || url.startsWith('/estado') || url.startsWith('/lead/') || url.startsWith('/exportar') || url.startsWith('/eliminar') || url.startsWith('/enviar-email')) {
    proxyTo(req, res, '127.0.0.1', 8001);
    return;
  }

  // Frontend estático
  const filePath = FRONTEND_DIR + (url === '/' ? '/index.html' : url);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    serveStatic(res, filePath);
    return;
  }

  // Fallback SPA
  serveStatic(res, FRONTEND_DIR + '/index.html');

}).listen(3002, '0.0.0.0', () => {
  console.log('Scraper B2B corriendo en puerto 3002');
});
