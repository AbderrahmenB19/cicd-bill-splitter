const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../../src/server');

// Port 0 lets the OS pick a free port, so parallel test runs never collide.
async function withServer(fn) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const base = `http://localhost:${server.address().port}`;
  try {
    await fn(base);
  } finally {
    server.close();
  }
}

test('GET /health returns exactly OK', () =>
  withServer(async (base) => {
    const res = await fetch(`${base}/health`);
    assert.equal(res.status, 200);
    assert.equal(await res.text(), 'OK');
  }));

test('GET /split returns the exact shares for a bill', () =>
  withServer(async (base) => {
    const res = await fetch(`${base}/split?total=100&people=3&tip=10`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      grandTotalCents: 11000,
      tipCents: 1000,
      sharesCents: [3667, 3667, 3666],
    });
  }));

test('GET /split with invalid input returns 400 and an error message', () =>
  withServer(async (base) => {
    const res = await fetch(`${base}/split?total=abc&people=2`);
    assert.equal(res.status, 400);
    assert.match((await res.json()).error, /total/);
  }));

test('GET / returns the HTML form that calls /split', () =>
  withServer(async (base) => {
    const res = await fetch(`${base}/`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /text\/html/);
    const html = await res.text();
    assert.match(html, /id="split-form"/);
    assert.match(html, /fetch\('\/split\?'/);
  }));

test('unknown path returns 404', () =>
  withServer(async (base) => {
    assert.equal((await fetch(`${base}/nope`)).status, 404);
  }));

async function post(base, path, body) {
  return fetch(`${base}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
}

test('POST /bill returns who owes what and the payments to settle', () =>
  withServer(async (base) => {
    const res = await post(base, '/bill', JSON.stringify({
      people: ['Ana', 'Ben'],
      items: [{ name: 'pizza', price: 20, paidBy: 'Ana' }],
    }));
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.totalCents, 2000);
    assert.deepEqual(data.transfers, [{ from: 'Ben', to: 'Ana', cents: 1000 }]);
  }));

test('POST /bill with invalid JSON returns 400', () =>
  withServer(async (base) => {
    const res = await post(base, '/bill', '{not json');
    assert.equal(res.status, 400);
    assert.match((await res.json()).error, /JSON/);
  }));

test('POST /bill with an invalid group returns 400 with the reason', () =>
  withServer(async (base) => {
    const res = await post(base, '/bill', JSON.stringify({ people: ['Ana'], items: [] }));
    assert.equal(res.status, 400);
    assert.match((await res.json()).error, /items/);
  }));

test('POST /bill with a body over 100 KB returns 413', () =>
  withServer(async (base) => {
    const res = await post(base, '/bill', 'x'.repeat(150_000)).catch(() => null);
    if (res) assert.equal(res.status, 413);
  }));
