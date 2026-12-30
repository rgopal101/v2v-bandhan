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
  if (sql.startsWith('SELECT `id`,`full_name`') && sql.includes('WHERE id=?')) return [[{ id: 9, full_name: 'Existing User', del_status: 0 }]];
  if (sql.startsWith('SELECT id FROM tbl_pages WHERE page_slug=')) return [[]];
  if (sql.startsWith('INSERT INTO tbl_pages')) return [{ insertId: 11 }];
  if (sql.startsWith('INSERT INTO tbl_menu') || sql.startsWith('INSERT INTO tbl_tags') || sql.startsWith('INSERT INTO tbl_testimonials')) return [{ insertId: 12 }];
  if (sql.startsWith('UPDATE tbl_user SET `full_name`=')) return [{ affectedRows: 1 }];
  if (sql.startsWith('UPDATE tbl_country SET del=1')) return [{ affectedRows: 1 }];
  if (sql.startsWith('DELETE FROM tbl_testimonials')) return [{ affectedRows: 1 }];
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

test('website-page add applies validated defaults and ignores client-owned fields', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/website-pages`, {
    method: 'POST', headers,
    body: JSON.stringify({ page_title: 'About V2V Bandhan', page_slug: 'about-v2v-bandhan', added_on: 'not-client-owned' }),
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.success, true);
  assert.equal(body.data.id, 11);
  const insert = calls.find(call => call.sql.startsWith('INSERT INTO tbl_pages'));
  assert.ok(insert);
  assert.equal(insert.sql, 'INSERT INTO tbl_pages (`page_title`,`page_slug`,`status`) VALUES (?,?,?)');
  assert.deepEqual(insert.args, ['About V2V Bandhan', 'about-v2v-bandhan', 1]);
});

test('user edit updates allowed fields only and targets the active record', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/users/9`, {
    method: 'PUT', headers,
    body: JSON.stringify({ full_name: 'Updated User', pass: 'client-cannot-set-this', added_on: 'not-client-owned' }),
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.affectedRows, 1);
  const update = calls.find(call => call.sql.startsWith('UPDATE tbl_user SET'));
  assert.ok(update);
  assert.equal(update.sql, 'UPDATE tbl_user SET `full_name`=? WHERE id=? AND `del_status`=0');
  assert.deepEqual(update.args, ['Updated User', '9']);
});

test('country delete marks records deleted through its dedicated endpoint', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/countries/4`, { method: 'DELETE', headers });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).message, 'Country moved to deleted');
  const deletion = calls.find(call => call.sql.startsWith('UPDATE tbl_country'));
  assert.ok(deletion);
  assert.equal(deletion.sql, 'UPDATE tbl_country SET del=1 WHERE id=? AND `del`=0');
  assert.deepEqual(deletion.args, ['4']);
});

test('testimonial delete permanently removes records through its own endpoint', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/testimonials/6`, { method: 'DELETE', headers });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).message, 'Testimonial deleted');
  const deletion = calls.find(call => call.sql.startsWith('DELETE FROM tbl_testimonials'));
  assert.ok(deletion);
  assert.equal(deletion.sql, 'DELETE FROM tbl_testimonials WHERE id=?');
  assert.deepEqual(deletion.args, ['6']);
});

test('secondary-menu creation preserves its parent, order, and icon', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/menus?type=secondary`, {
    method: 'POST', headers,
    body: JSON.stringify({ name: 'Reports', link: 'reports.php', idmenu: 5, ord: 7, icon: 'chart' }),
  });
  assert.equal(response.status, 200);
  const insert = calls.find(call => call.sql.startsWith('INSERT INTO tbl_menu'));
  assert.ok(insert);
  assert.deepEqual(insert.args, ['Reports', 'reports.php', 5, 7, 'chart', 0, 7]);
});

test('primary-menu creation always owns the root parent value', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/menus?type=primary`, {
    method: 'POST', headers,
    body: JSON.stringify({ name: 'Reports', link: '#', idmenu: 99, ord: 2, icon: 'chart' }),
  });
  assert.equal(response.status, 200);
  const insert = calls.find(call => call.sql.startsWith('INSERT INTO tbl_menu'));
  assert.ok(insert);
  assert.deepEqual(insert.args, ['Reports', '#', 0, 2, 'chart', 0, 7]);
});

test('tag-type creation fixes the type while preserving category and order', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/tags?type=tag-type`, {
    method: 'POST', headers,
    body: JSON.stringify({ name: 'Manager', idtp: 99, idc: 2, ord: 3 }),
  });
  assert.equal(response.status, 200);
  const insert = calls.find(call => call.sql.startsWith('INSERT INTO tbl_tags'));
  assert.ok(insert);
  assert.deepEqual(insert.args, ['Manager', 1, 2, 3, 0, 7]);
});

test('testimonial creation preserves the submitted rating', async () => {
  calls.length = 0;
  const response = await fetch(`${base}/testimonials`, {
    method: 'POST', headers,
    body: JSON.stringify({ title: 'Happy couple', rating: 4 }),
  });
  assert.equal(response.status, 200);
  const insert = calls.find(call => call.sql.startsWith('INSERT INTO tbl_testimonials'));
  assert.ok(insert);
  assert.deepEqual(insert.args, ['Happy couple', 4]);
});
