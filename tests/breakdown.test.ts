import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import handler from '../api/breakdown';

const realFetch = globalThis.fetch;
const realKey = process.env.OPENROUTER_API_KEY;

beforeEach(() => {
  process.env.OPENROUTER_API_KEY = 'test-key';
});

afterEach(() => {
  globalThis.fetch = realFetch;
  if (realKey === undefined) delete process.env.OPENROUTER_API_KEY;
  else process.env.OPENROUTER_API_KEY = realKey;
});

async function call(ip: string, body: unknown, method = 'POST') {
  const res: any = {
    statusCode: 200,
    setHeader() {},
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(data: unknown) {
      this.body = data;
      return this;
    },
  };
  await handler({ method, headers: { 'x-forwarded-for': ip }, body }, res);
  return res;
}

function mockModel(content: string) {
  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ choices: [{ message: { content } }] }))) as typeof fetch;
}

test('returns clean steps, six at most', async () => {
  mockModel(JSON.stringify({ steps: ['1. Read', '- Plan', 'Write', 'Check', 'Edit', 'Submit', 'Extra'] }));
  const res = await call('10.0.0.1', { title: 'Essay' });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.steps, ['Read', 'Plan', 'Write', 'Check', 'Edit', 'Submit']);
});

test('reads JSON wrapped in a code block', async () => {
  mockModel('```json\n{"steps":["A","B","C"]}\n```');
  const res = await call('10.0.0.2', { title: 'Essay' });
  assert.deepEqual(res.body.steps, ['A', 'B', 'C']);
});

test('rejects bad requests', async () => {
  assert.equal((await call('10.0.0.3', {}, 'GET')).statusCode, 405);
  assert.equal((await call('10.0.0.4', { title: '  ' })).statusCode, 400);
});

test('reports a missing API key', async () => {
  delete process.env.OPENROUTER_API_KEY;
  assert.equal((await call('10.0.0.5', { title: 'Essay' })).statusCode, 503);
});

test('slows down repeated requests from one address', async () => {
  mockModel('{"steps":["A","B","C"]}');
  assert.equal((await call('10.0.0.6', { title: 'Essay' })).statusCode, 200);
  assert.equal((await call('10.0.0.6', { title: 'Essay' })).statusCode, 429);
});
