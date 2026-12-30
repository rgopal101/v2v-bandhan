import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { pool } from '../src/db.js';
import * as users from '../src/models/users.js';

const calls = [];
mock.method(pool, 'execute', async (sql, args = []) => {
  const normalized = sql.replace(/\s+/g, ' ').trim();
  calls.push({ sql: normalized, args });
  if (normalized.startsWith('SELECT COUNT(*)')) return [[{ total: 1 }]];
  if (normalized.startsWith('SELECT')) return [[{ id: 9, full_name: 'Example User' }]];
  if (normalized.startsWith('INSERT')) return [{ insertId: 10 }];
  return [{ affectedRows: 1 }];
});

test('Users lists query user records and keep active/deleted scopes on count and rows', async () => {
  for (const variant of ['active', 'deleted']) {
    calls.length = 0;
    const result = await users.list({ variant, userId: 7, search: 'Example', limit: 10, offset: 0 });
    assert.equal(result.total, 1);
    assert.equal(result.rows[0].full_name, 'Example User');
    assert.equal(calls.length, 2);
    for (const call of calls) {
      assert.match(call.sql, /FROM tbl_user u/);
      assert.match(call.sql, new RegExp(`u.del_status = ${variant === 'deleted' ? 1 : 0}`));
      assert.doesNotMatch(call.sql, /tbl_tags/);
      assert.deepEqual(call.args, Array(5).fill('%Example%'));
    }
  }
});

test('Users detail reads the selected user rather than a tag', async () => {
  calls.length = 0;
  assert.equal((await users.getById(9, 'active', 7)).id, 9);
  assert.match(calls[0].sql, /FROM tbl_user u/);
  assert.match(calls[0].sql, /WHERE u.id = \? AND u.del_status = 0/);
  assert.deepEqual(calls[0].args, [9]);
});

test('Users creation inserts only supported user fields', async () => {
  calls.length = 0;
  assert.deepEqual(await users.create({ full_name: 'Example User', id_gender: 2, pass: 'test-hash', added_by: 7, name: 'Not a tag', idtp: 99 }), { id: 10 });
  assert.match(calls[0].sql, /INSERT INTO tbl_user/);
  assert.doesNotMatch(calls[0].sql, /`name`|`idtp`|tbl_tags/);
  assert.deepEqual(calls[0].args, ['Example User', 2, 'test-hash', 7]);
});

test('Users edit preserves protected credentials and targets the active user', async () => {
  calls.length = 0;
  assert.deepEqual(await users.update(9, { full_name: 'Changed User', pass: 'untrusted', added_by: 99 }, 'active', 7), { affectedRows: 1 });
  assert.equal(calls[0].sql, 'UPDATE tbl_user AS u SET `full_name` = ? WHERE u.id = ? AND u.del_status = 0');
  assert.deepEqual(calls[0].args, ['Changed User', 9]);
});

test('Users removal changes only the selected user’s deleted status', async () => {
  calls.length = 0;
  assert.deepEqual(await users.remove(9, 'active', 7), { affectedRows: 1 });
  assert.equal(calls[0].sql, 'UPDATE tbl_user AS u SET u.del_status = 1 WHERE u.id = ? AND u.del_status = 0');
  assert.deepEqual(calls[0].args, [9]);
});