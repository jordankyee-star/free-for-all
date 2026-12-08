// Tiny static server for previewing Free For All locally: node serve.js [port]
const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.md': 'text/markdown' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(root, path.normalize(p));
  if (!f.startsWith(root)) return res.writeHead(403).end();
  fs.readFile(f, (e, d) => e ? res.writeHead(404).end('Not found') : res.writeHead(200, { 'Content-Type': (types[path.extname(f)] || 'text/plain') + (/png/.test(path.extname(f)) ? '' : '; charset=utf-8'), 'Cache-Control': 'no-store' }).end(d));
}).listen(+process.argv[2] || 8774, () => console.log('Free For All on http://localhost:' + (+process.argv[2] || 8774)));
