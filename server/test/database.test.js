// Integration tests start an isolated temporary mongod process; no personal MongoDB is touched.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { Application } from '../src/models/Application.js';
import { createApp } from '../src/app.js';

let mongo, server, base;
before(async () => {
  const args = process.platform === 'win32' ? [] : ['--nounixsocket'];
  mongo = await MongoMemoryServer.create({ instance: { ip: '127.0.0.1', args } });
  await connectDatabase(mongo.getUri('placement_pulse_test'));
  server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port + '/api';
});
after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  await disconnectDatabase();
  if (mongo) await mongo.stop();
});
const request = (path, method = 'GET', body) => fetch(base + path, {
  method, ...(body !== undefined ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
});

test('create, retrieve, update and delete through HTTP with actual MongoDB persistence', async () => {
  const res = await request('/applications', 'POST', {
    company: 'Mongo Test Labs', role: 'Software Intern', deadline: '2028-01-10',
    status: 'Applied', applicationUrl: 'https://example.com/job',
  });
  assert.equal(res.status, 201);
  const { data: record } = await res.json();
  assert.equal(record.id.length, 24);
  assert.ok(record.createdAt && record.updatedAt);
  assert.equal((await Application.findById(record.id)).company, 'Mongo Test Labs');

  const get = await request('/applications/' + record.id);
  assert.equal((await get.json()).data.deadline, '2028-01-10');

  const updated = await request('/applications/' + record.id, 'PATCH', { status: 'Interview', notes: 'Interview prep' });
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).data.role, 'Software Intern');
  const stored = await Application.findById(record.id);
  assert.equal(stored.status, 'Interview');
  assert.equal(stored.notes, 'Interview prep');

  const list = await request('/applications?q=mongo&status=Interview');
  assert.equal((await list.json()).data.length, 1);
  const invalid = await request('/applications/' + record.id, 'PATCH', { status: 'Incorrect' });
  assert.equal(invalid.status, 400);
  assert.equal((await Application.findById(record.id)).status, 'Interview');
  assert.equal((await request('/applications/' + record.id, 'DELETE')).status, 204);
  assert.equal(await Application.findById(record.id), null);
});

test('search treats regex metacharacters as literal text', async () => {
  const result = await request('/applications', 'POST', { company: 'Example (AI)', role: 'Intern' });
  assert.equal(result.status, 201);
  const search = await request('/applications?q=' + encodeURIComponent('(AI)'));
  assert.equal((await search.json()).data.length, 1);
  const wildcard = await request('/applications?q=' + encodeURIComponent('.*'));
  assert.equal((await wildcard.json()).data.length, 0);
});

test('Mongoose schema also rejects an invalid status or date written directly', async () => {
  await assert.rejects(Application.create({ company: 'Test', role: 'Intern', status: 'Bad' }), { name: 'ValidationError' });
  await assert.rejects(Application.create({ company: 'Test', role: 'Intern', deadline: '2028-02-31' }), { name: 'ValidationError' });
});
