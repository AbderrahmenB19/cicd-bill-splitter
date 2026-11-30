const http = require('node:http');
const { splitBill, splitGroupBill } = require('./split');
const fs = require('node:fs');
const path = require('node:path');
const page = fs.readFileSync(path.join(__dirname, 'public', 'index.html'));

const MAX_BODY_BYTES = 100_000;

function send(res, status, body) {
  const isText = typeof body === 'string';
  res.writeHead(status, { 'Content-Type': isText ? 'text/plain' : 'application/json' });
  res.end(isText ? body : JSON.stringify(body));
}

// Reads a JSON body, then calls handle(parsed). Oversized or invalid bodies get a 4xx instead.
function readJson(req, res, handle) {
  let raw = '';
  let tooBig = false;
  req.on('data', (chunk) => {
    raw += chunk;
    if (raw.length > MAX_BODY_BYTES && !tooBig) {
      tooBig = true;
      send(res, 413, { error: 'body is too large' });
      req.destroy();
    }
  });
  req.on('end', () => {
    if (tooBig) return;
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return send(res, 400, { error: 'body must be valid JSON' });
    }
    handle(body);
  });
}

function createServer() {
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (req.method === 'POST' && url.pathname === '/bill') {
      return readJson(req, res, (body) => {
        try {
          return send(res, 200, splitGroupBill(body));
        } catch (err) {
          return send(res, 400, { error: err.message });
        }
      });
    }

    if (req.method !== 'GET') return send(res, 405, { error: 'method not allowed' });

    if (url.pathname === '/health') return send(res, 200, 'OK');
    if (url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(page);
    }

    if (url.pathname === '/split') {
      try {
        const result = splitBill({
          total: Number(url.searchParams.get('total')),
          people: Number(url.searchParams.get('people')),
          tipPercent: Number(url.searchParams.get('tip') ?? 0),
        });
        return send(res, 200, result);
      } catch (err) {
        return send(res, 400, { error: err.message });
      }
    }

    return send(res, 404, { error: 'not found' });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 8080;
  createServer().listen(port, () => console.log(`bill-splitter listening on ${port}`));
}

module.exports = { createServer };
