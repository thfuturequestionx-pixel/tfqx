// Run with `npm test` (Node's built-in test runner; Node 22.18+ reads the TypeScript source directly).
import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';
import { ApiError, getProjects, loaded, login, loginErrorMessage, publicGet } from '../src/lib/api.ts';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** Replaces fetch with a queue of responses (a Response, or an Error to throw). Records each call. */
function mockFetch(...outcomes) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    const next = outcomes.length > 1 ? outcomes.shift() : outcomes[0];
    if (next instanceof Error) throw next;
    return next.clone();
  };
  return calls;
}
const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

describe('section loaders: empty vs failed', () => {
  test('a genuinely empty list is ok with no items (the section stays hidden)', async () => {
    mockFetch(json({ items: [], total: 0 }));
    const r = await loaded(() => getProjects({ kind: 'project', featured: true }));
    assert.deepEqual(r, { ok: true, items: { items: [], total: 0 } });
  });

  test('a backend that cannot be reached is not ok (the section shows the fallback note)', async () => {
    mockFetch(new TypeError('fetch failed'));
    const r = await loaded(() => getProjects({ kind: 'project' }));
    assert.deepEqual(r, { ok: false });
  });

  test('an error status is not ok either, never an empty list', async () => {
    mockFetch(json({ detail: 'boom' }, 500));
    assert.deepEqual(await loaded(() => getProjects({})), { ok: false });
  });
});

describe('publicGet', () => {
  test('retries 503 and network errors, then returns the good response', async () => {
    const calls = mockFetch(json({}, 503), new TypeError('fetch failed'), json({ items: [1] }));
    const res = await publicGet('/api/openings', ['openings']);
    assert.equal(res.status, 200);
    assert.equal(calls.length, 3);
  });

  test('gives up after two retries and throws (nothing empty is returned)', async () => {
    const calls = mockFetch(json({}, 504));
    await assert.rejects(publicGet('/api/events', ['events']), (e) => e instanceof ApiError && e.status === 504);
    assert.equal(calls.length, 3);
  });

  test('does not retry other statuses', async () => {
    const calls = mockFetch(json({ detail: 'Not found' }, 404));
    const res = await publicGet('/api/projects/x', ['projects']);
    assert.equal(res.status, 404);
    assert.equal(calls.length, 1);
  });

  test('on the server: tagged 60-second cache and a timeout signal on every attempt', async () => {
    const calls = mockFetch(json({ items: [] }));
    await publicGet('/api/team', ['team']);
    assert.deepEqual(calls[0].init.next, { revalidate: 60, tags: ['team'] });
    assert.ok(calls[0].init.signal instanceof AbortSignal);
    assert.equal(calls[0].init.cache, undefined);
  });
});

describe('login', () => {
  test('401, 429, 422, waking and 500 each get their own message', () => {
    assert.equal(loginErrorMessage(new ApiError(401, 'Incorrect username or password')), 'Incorrect username or password.');
    assert.match(loginErrorMessage(new ApiError(429, 'Too many', {}, 600)), /^Too many failed sign-in attempts\. Please wait 10 minutes/);
    assert.match(loginErrorMessage(new ApiError(429, 'Too many', {}, 30)), /wait 1 minute,/);
    assert.equal(loginErrorMessage(new ApiError(422, 'x')), 'Please enter your username and password.');
    for (const err of [new ApiError(502, 'x'), new ApiError(503, 'x'), new ApiError(504, 'x'), new TypeError('fetch failed'), new DOMException('t', 'TimeoutError')]) {
      assert.match(loginErrorMessage(err), /^The server is waking up/);
    }
    assert.match(loginErrorMessage(new ApiError(500, 'x')), /^The server ran into a problem/);
    assert.doesNotMatch(loginErrorMessage(new ApiError(429, 'x')), /Incorrect/);
  });

  test('retries once when the server is waking, and says so', async () => {
    const calls = mockFetch(json({}, 503), json({ access_token: 'tok' }));
    let retried = false;
    assert.equal(await login('host', ' pass word ', () => (retried = true)), 'tok');
    assert.equal(calls.length, 2);
    assert.ok(retried);
    // the password goes out exactly as typed
    assert.deepEqual(JSON.parse(calls[1].init.body), { username: 'host', password: ' pass word ' });
  });

  test('never retries a wrong password or a rate limit', async () => {
    for (const status of [401, 429]) {
      const calls = mockFetch(json({ detail: 'x' }, status, { 'retry-after': '120' }));
      await assert.rejects(login('host', 'wrong'), (e) => e instanceof ApiError && e.status === status);
      assert.equal(calls.length, 1);
    }
  });
});
