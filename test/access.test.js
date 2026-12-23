import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('a sales manager cannot see or change Accounts leads', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 1, role: 'manager', team: 'sales' });
  const insert = t.db.prepare('INSERT INTO leads (id, name, email, message, team) VALUES (?, ?, ?, ?, ?)');
  insert.run(1, 'A', 'a@mail.example', 'Hi', 'sales');
  insert.run(2, 'B', 'b@mail.example', 'Hi', 'accounts');

  const list = await t.request('/api/leads', { userId: 1 });
  const detail = await t.request('/api/leads/2', { userId: 1 });
  const note = await t.request('/api/leads/2/notes', { method: 'POST', userId: 1, body: { text: 'x' } });
  await t.close();

  assert.deepEqual(list.body.map((lead) => lead.id), [1]);
  assert.equal(detail.status, 404);
  assert.equal(note.status, 404);
});