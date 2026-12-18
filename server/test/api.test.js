import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { createApp } from '../src/app.js';

const records = new Map();
let ready = true;
const repository = {
  list: async ({ status, q }) => [...records.values()].filter(record =>
    (!status || record.status === status) && (!q || [record.company, record.role, record.location].some(s => s.toLowerCase().includes(q.toLowerCase())))),
  get: async id => records.get(id) || null,
  create: async data => {
    const record = { ...data, id: randomBytes(12).toString('hex') };
    records.set(record.id, record);
    return record;
  },
  update: async (id, data) => {
    if (!records.has(id)) return null;
    const record = { ...records.get(id), ...data };
    records.set(id, record);
    return record;
  },
  remove: async id => records.delete(id),
};

let server;
let base;
before(async () => {
  server = createApp({ repository, isReady: () => ready }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port + '/api';
});
after(() => new Promise(resolve => server.close(resolve)));

const request = (path, method = 'GET', body) => fetch(base + path, {
  method, ...(body !== undefined ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
});

test('health endpoint signals availability', async () => {
  const res = await request('/health');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok', database: 'connected' });
});

test('API creates, reads, searches, updates and deletes an application', async () => {
  const created = await request('/applications', 'POST', { company: 'Nexa', role: 'Intern', status: 'Applied' });
  assert.equal(created.status, 201);
  const { data } = await created.json();
  const id = data.id;
  assert.equal(data.priority, 'Medium');

  const individual = await request('/applications/' + id);
  assert.equal(individual.status, 200);
  assert.equal((await individual.json()).data.company, 'Nexa');

  let list = await request('/applications?status=Applied&q=nexa');
  assert.equal(list.status, 200);
  assert.equal((await list.json()).data.length, 1);

  const updated = await request('/applications/' + id, 'PATCH', { status: 'Interview', notes: 'Prepare DSA' });
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).data.status, 'Interview');

  list = await request('/applications?status=Applied');
  assert.equal((await list.json()).data.length, 0);
  const deleted = await request('/applications/' + id, 'DELETE');
  assert.equal(deleted.status, 204);
  assert.equal(await deleted.text(), '');
  assert.equal((await request('/applications/' + id)).status, 404);
});

test('missing required fields return 400 with field errors', async () => {
  const res = await request('/applications', 'POST', { company: '' });
  assert.equal(res.status, 400);
  const json = await res.json();
  assert.ok(json.error.details.company);
  assert.ok(json.error.details.role);
});
test('invalid JSON is caught and never returns a stack trace', async () => {
  const res = await fetch(base + '/applications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{broken' });
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: { message: 'Request contains invalid JSON.' } });
});
test('invalid ID returns 400 for get, update, and delete', async () => {
  for (const method of ['GET', 'PATCH', 'DELETE']) {
    const res = await request('/applications/bad', method, method === 'PATCH' ? { status: 'Offer' } : undefined);
    assert.equal(res.status, 400);
  }
});
test('valid but missing ID returns 404', async () => {
  const id = '0'.repeat(24);
  for (const method of ['GET', 'PATCH', 'DELETE']) {
    const res = await request('/applications/' + id, method, method === 'PATCH' ? { status: 'Offer' } : undefined);
    assert.equal(res.status, 404);
  }
});
test('unsupported filter and unknown endpoint return proper API errors', async () => {
  const invalid = await request('/applications?status=oops');
  const missing = await request('/not-real');
  assert.equal(invalid.status, 400);
  assert.equal(missing.status, 404);
  assert.ok((await missing.json()).error.message);
});
test('unavailable database returns 503 from health and application routes', async () => {
  ready = false;
  try {
    assert.equal((await request('/health')).status, 503);
    assert.equal((await request('/applications')).status, 503);
  } finally { ready = true; }
});
test('large JSON bodies return 413', async () => {
  const res = await request('/applications', 'POST', { company: 'X', role: 'Intern', notes: 'x'.repeat(40000) });
  assert.equal(res.status, 413);
});
