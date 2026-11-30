const http = require('node:http');
const { splitBill } = require('./split');
const page = require('./page');

function send(res, status, body) {
  const isText = typeof body === 'string';
  res.writeHead(status, { 'Content-Type': isText ? 'text/plain' : 'application/json' });
  res.end(isText ? body : JSON.stringify(body));
}

function createServer() {
  return http.createServer((req, res) => {
    if (req.method !== 'GET') return send(res, 405, { error: 'method not allowed' });

    const url = new URL(req.url, 'http://localhost');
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
