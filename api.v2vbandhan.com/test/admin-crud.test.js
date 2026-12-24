import { after, before, mock, test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../src/db.js';
import admin from '../src/routes/admin.js';

const calls = [];
const columns = {
  tbl_pages: [
    { Field: 'id', Type: 'int', Null: 'NO', Key: 'PRI', Default: null, Extra: 'auto_increment' },
    { Field: 'title', Type: 'varchar(255)', Null: 'NO', Key: '', Default: null, Extra: '' },
    { Field: 'status', Type: 'tinyint', Null: 'YES', Key: '', Default: 1, Extra: '' },
    { Field: 'added_by', Type: 'int', Null: 'YES', Key: '', Default: null, Extra: '' },
    { Field: 'created_at', Type: 'timestamp', Null: 'YES', Key: '', Default: null, Extra: '' },
  ],
  tbl_user: [
    { Field: 'id', Type: 'int', Null: 'NO', Key: 'PRI', Default: null, Extra: 'auto_increment' },
    { Field: 'full_name', Type: 'varchar(100)', Null: 'YES', Key: '', Default: null, Extra: '' },
    { Field: 'pass', Type: 'varchar(100)', Null: 'YES', Key: '', Default: null, Extra: '' },
    { Field: 'added_on', Type: 'timestamp', Null: 'YES', Key: '', Default: null, Extra: '' },
    { Field: 'del_status', Type: 'tinyint', Null: 'YES', Key: '', Default: 0, Extra: '' },
  ],
  tbl_country: [
    { Field: 'id', Type: 'int', Null: 'NO', Key: 'PRI', Default: null, Extra: 'auto_increment' },
    { Field: 'name', Type: 'varchar(100)', Null: 'YES', Key: '', Default: null, Extra: '' },
    { Field: 'del', Type: 'tinyint', Null: 'YES', Key: '', Default: 0, Extra: '' },
  ],
  tbl_testimonials: [
    { Field: 'id', Type: 'int', Null: 'NO', Key: 'PRI', Default: null, Extra: 'auto_increment' },
    { Field: 'name', Type: 'varchar(100)', Null: 'YES', Key: '', Default: null, Extra: '' },
  ],
};

mock.method(pool, 'execute', async (sql, args = []) => {
  calls.push({ sql, args });
  if (sql.includes('FROM tbl_user') && sql.includes('WHERE id=?')) return [[{ id: 7, full_name: 'Test Admin' }]];
  if (sql.includes('FROM tbl_perm')) return [[{ name: 'Master Admin', idtp: 1, del: 0 }]];
  if (sql.startsWith('SHOW COLUMNS FROM `')) {
    const table = sql.slice('SHOW COLUMNS FROM `'.length, -1);
    if (columns[table]) return [columns[table]];
  }
  if (sql.startsWith('INSERT INTO `tbl_pages`')) return [{ insertId: 11 }];
  if (sql.startsWith('UPDATE `tbl_user` SET `full_name`=')) return [{ affectedRows: 1 }];
  if (sql.startsWith('UPDATE `tbl_country` SET `del`=1')) return [{ affectedRows: 1 }];
  if (sql.startsWith('DELETE FROM `tbl_testimonials`')) return [{ affectedRows: 1 }];
  throw new Error(`Unexpected query: ${sql}`);
});

let server;
let base;
let headers;
let previousSecret;

before(async () => {
  previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-only-admin-crud-signing-fixture';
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

test('add applies validated page defaults and server-owned fields', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/tables/tbl_pages?view=add-page`, {
    method: 'POST', headers,
    body: JSON.stringify({ title: 'About V2V Bandhan', status: 0, added_by: 999, created_at: 'not-client-owned' }),
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.id, 11);
  const insert = calls.find(call => call.sql.startsWith('INSERT INTO `tbl_pages`'));
  assert.ok(insert);
  assert.equal(insert.sql, 'INSERT INTO `tbl_pages` (`title`,`status`,`added_by`) VALUES (?,?,?)');
  assert.deepEqual(insert.args, ['About V2V Bandhan', 1, 7]);
});

test('edit updates allowed fields only and targets the selected record', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/tables/tbl_user/9?view=users`, {
    method: 'PUT', headers,
    body: JSON.stringify({ full_name: 'Updated User', pass: 'client-cannot-set-this', added_on: 'not-client-owned' }),
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.affectedRows, 1);
  const update = calls.find(call => call.sql.startsWith('UPDATE `tbl_user` SET'));
  assert.ok(update);
  assert.equal(update.sql, 'UPDATE `tbl_user` SET `full_name`=? WHERE `id`=?');
  assert.deepEqual(update.args, ['Updated User', '9']);
});

test('delete marks records deleted when the table has a deletion flag', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/tables/tbl_country/4?view=countries`, { method: 'DELETE', headers });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).message, 'Record moved to deleted');
  const deletion = calls.find(call => call.sql.startsWith('UPDATE `tbl_country`'));
  assert.ok(deletion);
  assert.equal(deletion.sql, 'UPDATE `tbl_country` SET `del`=1 WHERE `id`=?');
  assert.deepEqual(deletion.args, ['4']);
});

test('delete permanently removes records only when no deletion flag exists', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/tables/tbl_testimonials/6?view=testimonials`, { method: 'DELETE', headers });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).message, 'Record deleted');
  const deletion = calls.find(call => call.sql.startsWith('DELETE FROM `tbl_testimonials`'));
  assert.ok(deletion);
  assert.equal(deletion.sql, 'DELETE FROM `tbl_testimonials` WHERE `id`=?');
  assert.deepEqual(deletion.args, ['6']);
});
