import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../src/db.js';
import admin from '../src/routes/admin.js';

const calls = [];
mock.method(pool, 'execute', async (sql, args = []) => {
  calls.push({ sql, args });
  if (sql.includes('FROM tbl_user') && sql.includes('WHERE id=?')) return [[{ id: 7, full_name: 'Test Admin' }]];
  if (sql.includes('FROM tbl_perm')) return [[{ name: 'Master Admin', idtp: 1, del: 0 }]];
  if (sql.startsWith('SHOW COLUMNS')) return [[
    { Field: 'id', Type: 'int', Null: 'NO', Key: 'PRI', Default: null, Extra: 'auto_increment' },
    { Field: 'del_status', Type: 'tinyint', Null: 'YES', Key: '', Default: 0, Extra: '' },
    { Field: 'full_name', Type: 'varchar(100)', Null: 'YES', Key: '', Default: null, Extra: '' },
    { Field: 'pass', Type: 'varchar(100)', Null: 'YES', Key: '', Default: null, Extra: '' },
  ]];
  if (sql.startsWith('SELECT COUNT(*)')) return [[{ total: 1 }]];
  if (sql.startsWith('SELECT `id`')) return [[{ id: 9, del_status: 1, full_name: 'Deleted User' }]];
  if (sql.startsWith('INSERT INTO `tbl_user`')) return [{ insertId: 10 }];
  throw new Error(`Unexpected query: ${sql}`);
});

test('record routes apply menu filters, return permissions, and reject read-only writes', async () => {
  const previous = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-only-record-view-signing-fixture';
  const app = express();
  app.use(express.json());
  app.use('/api/admin', admin);
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api/admin`;
  const token = jwt.sign({ id: 7, role: 'master_admin' }, process.env.JWT_SECRET, { algorithm: 'HS256' });
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  try {
    calls.length = 0;
    const response = await fetch(`${base}/tables/tbl_user?limit=25&page=1&view=deleted-users`, { headers });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.data[0].full_name, 'Deleted User');
    assert.deepEqual(body.permissions, { create: true, update: true, delete: true });
    const recordQueries = calls.filter(call => call.sql.startsWith('SELECT COUNT(*)') || call.sql.startsWith('SELECT `id`'));
    assert.equal(recordQueries.length, 2);
    for (const call of recordQueries) assert.match(call.sql, /WHERE `del_status`=1/);

    calls.length = 0;
    const created = await fetch(`${base}/tables/tbl_user?view=add-user`, { method: 'POST', headers, body: JSON.stringify({ full_name: 'New User', new_password: 'test-only-password' }) });
    assert.equal(created.status, 200);
    const insert = calls.find(call => call.sql.startsWith('INSERT INTO `tbl_user`'));
    assert.ok(insert);
    assert.match(insert.sql, /`pass`/);
    const passwordHash = insert.args.at(-1);
    assert.match(passwordHash, /^\$2[aby]\$/);
    assert.notEqual(passwordHash, 'test-only-password');

    const readOnly = await fetch(`${base}/tables/tbl_userlog?view=login-history`, { method: 'POST', headers, body: JSON.stringify({ idlogin: 7 }) });
    assert.equal(readOnly.status, 405);

    const invalid = await fetch(`${base}/tables/tbl_user?view=primary-menu`, { headers });
    assert.equal(invalid.status, 400);
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    if (previous === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previous;
  }
});
