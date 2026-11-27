import assert from 'node:assert/strict';
import test from 'node:test';

const origin = process.env.VINNAGAM_TEST_ORIGIN || 'http://127.0.0.1:5173';
const get = (action) => fetch(new URL(`/api/index.php?action=${action}`, origin));

test('public startup requests cannot replace the initial CSRF session cookie', async () => {
  const [session, content, team] = await Promise.all([get('session'), get('content'), get('team')]);
  assert.equal(session.status, 200);
  assert.match(session.headers.get('set-cookie') || '', /(?:^|\s)VINNAGAM=/);
  assert.match((await session.json()).csrf, /^[a-f0-9]{64}$/);
  for (const response of [content, team]) {
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('set-cookie'), null);
  }
});
