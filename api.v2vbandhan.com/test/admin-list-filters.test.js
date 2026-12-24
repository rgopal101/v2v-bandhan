import { after, before, mock, test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../src/db.js';
import admin from '../src/routes/admin.js';

const calls = [];
mock.method(pool, 'execute', async (sql, args = []) => {
  calls.push({ sql, args });
  if (sql.startsWith('SELECT id,full_name,email,mobile,emp_code FROM tbl_user')) return [[{ id: 7, full_name: 'Test Admin' }]];
  if (sql.includes('FROM tbl_perm')) return [[{ name: 'Master Admin', idtp: 1, del: 0 }]];
  if (sql.startsWith('SELECT COUNT(*)')) return [[{ total: 1 }]];
  if (sql.startsWith('SELECT `id`')) return [[{ id: 9, first_name: 'Filtered Record' }]];
  throw new Error(`Unexpected query: ${sql}`);
});

let server;
let base;
let headers;
let previousSecret;

before(async () => {
  previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-only-admin-filter-signing-fixture';
  const app = express();
  app.use(express.json());
  app.use('/api/admin', admin);
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api/admin`;
  const token = jwt.sign({ id: 7, role: 'master_admin' }, process.env.JWT_SECRET, { algorithm: 'HS256' });
  headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
});

after(async () => {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
  if (previousSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = previousSecret;
});

test('deleted-user lists apply their fixed filter to count and records', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/users?status=deleted&page=1&limit=25`, { headers });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).success, true);
  const queries = calls.filter(call => call.sql.startsWith('SELECT COUNT(*)') || call.sql.startsWith('SELECT `id`'));
  assert.equal(queries.length, 2);
  for (const call of queries) assert.match(call.sql, /`del_status`=1/);
});

test('follow-up lists are restricted to the signed-in staff member', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/local-leads?view=follow-ups&page=1&limit=25`, { headers });
  assert.equal(response.status, 200);
  const queries = calls.filter(call => call.sql.startsWith('SELECT COUNT(*)') || call.sql.startsWith('SELECT `id`'));
  assert.equal(queries.length, 2);
  for (const call of queries) {
    assert.match(call.sql, /`assigned_to`=\? AND `next_followup` IS NOT NULL/);
    assert.ok(call.args.includes(7));
  }
});

test('login-history writes are rejected with the consistent JSON structure', async () => {
  const response = await fetch(`${base}/login-history/9`, { method: 'DELETE', headers });
  assert.equal(response.status, 405);
  const body = await response.json();
  assert.equal(body.success, false);
  assert.equal(body.data, null);
  assert.equal(body.message, 'Login history is read-only');
});
