// @ts-nocheck
// Feedback widget: payload build and validation, fetch mocked. Run: node --test
import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('./feedback.js', import.meta.url), 'utf8');
const F = (() => { const m = { exports: {} }; new Function('module', src)(m); return m.exports; })();

test('feedback build: valid payload', () => {
  const r = F.build('dsa-mahayudh', '  hello  ', ' a@b.c ', '/x#y');
  expect(r.body).toEqual({ app: 'dsa-mahayudh', message: 'hello', page: '/x#y', contact: 'a@b.c' });
  expect('contact' in F.build('ab', 'hey', '', '/').body).toBe(false);
});
test('feedback build: rejects what the server rejects', () => {
  expect(F.build('A', 'hello', '', '/').error).toBeTruthy();
  expect(F.build('x'.repeat(41), 'hello', '', '/').error).toBeTruthy();
  expect(F.build('ab', 'hi', '', '/').error).toBeTruthy();
  expect(F.build('ab', 'x'.repeat(2001), '', '/').error).toBeTruthy();
  expect(F.build('ab', 'hello', 'c'.repeat(201), '/').error).toBeTruthy();
  expect(F.build('ab', 'x'.repeat(2000), 'c'.repeat(200), '/').error).toBeFalsy();
  expect(F.build('ab', 'hello', '', 'p'.repeat(500)).body.page.length).toBe(300);
});
test('feedback send: headers, body, 201 ok, other status throws', async () => {
  let seen;
  await F.send({ app: 'ab', message: 'hello', page: '/' }, async (u, o) => { seen = [u, o]; return { status: 201 }; });
  expect(seen[0]).toMatch(/\/rest\/v1\/feedback$/);
  expect(seen[1].method).toBe('POST');
  expect(seen[1].headers.Prefer).toBe('return=minimal');
  expect(seen[1].headers.apikey).toBe(seen[1].headers.Authorization.slice(7));
  expect(JSON.parse(seen[1].body).message).toBe('hello');
  await expect(F.send({}, async () => ({ status: 400 }))).rejects.toThrow();
});
