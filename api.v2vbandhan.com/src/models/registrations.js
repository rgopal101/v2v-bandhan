import { pool, query } from '../db.js';

const SELECT_COLUMNS = '`id`,`profile_created_by`,`gender`,`first_name`,`last_name`,`dob`,`religion_id`,`community_id`,`mother_tongue_id`,`country_id`,`mobile`,`email`,`profile_id`,`status`,`created_at`,`updated_at`,`last_login`,`user_id`';
const WRITABLE = ["profile_created_by", "gender", "first_name", "last_name", "dob", "religion_id", "community_id", "mother_tongue_id", "country_id", "mobile", "email", "profile_id", "status", "user_id"];
const CREATE_FIELDS = [...WRITABLE, ...[]];
const SEARCHABLE = ["first_name", "last_name", "mobile", "email", "profile_id"];

function scope(variant, userId) {
  return { sql: "`status`='Completed'", params: [] };
}

function pick(data, fields) {
  return Object.fromEntries(fields.filter(field => Object.hasOwn(data, field)).map(field => [field, data[field] === '' ? null : data[field]]));
}

function whereFor(variant, userId, search = '') {
  const current = scope(variant, userId);
  const conditions = current.sql ? [current.sql] : [];
  const params = [...current.params];
  if (search && SEARCHABLE.length) {
    conditions.push('(' + SEARCHABLE.map(field => `\`${field}\` LIKE ?`).join(' OR ') + ')');
    params.push(...SEARCHABLE.map(() => `%${search}%`));
  }
  return { sql: conditions.length ? ' WHERE ' + conditions.join(' AND ') : '', params };
}

export async function list({ variant, userId, search = '', limit = 25, offset = 0 }) {
  const where = whereFor(variant, userId, search.trim());
  const [count, rows] = await Promise.all([
    query(`SELECT COUNT(*) total FROM tbl_register${where.sql}`, where.params),
    query(`SELECT ${SELECT_COLUMNS} FROM tbl_register${where.sql} ORDER BY id DESC LIMIT ${limit} OFFSET ${offset}`, where.params),
  ]);
  return { rows, total: count[0].total };
}

export async function getById(id, variant, userId) {
  const current = scope(variant, userId);
  const where = current.sql ? ` WHERE id=? AND ${current.sql}` : ' WHERE id=?';
  const rows = await query(`SELECT ${SELECT_COLUMNS} FROM tbl_register${where} LIMIT 1`, [id, ...current.params]);
  return rows[0] || null;
}

export async function create(data) {
  const values = pick(data, CREATE_FIELDS);
  const fields = Object.keys(values);
  if (!fields.length) return { id: null };
  const [result] = await pool.execute(`INSERT INTO tbl_register (${fields.map(field => `\`${field}\``).join(',')}) VALUES (${fields.map(() => '?').join(',')})`, Object.values(values));
  return { id: result.insertId };
}

export async function update(id, data, variant, userId) {
  const values = pick(data, WRITABLE);
  const fields = Object.keys(values);
  if (!fields.length) return { affectedRows: 0 };
  const current = scope(variant, userId);
  const where = current.sql ? ` WHERE id=? AND ${current.sql}` : ' WHERE id=?';
  const [result] = await pool.execute(`UPDATE tbl_register SET ${fields.map(field => `\`${field}\`=?`).join(',')}${where}`, [...Object.values(values), id, ...current.params]);
  return { affectedRows: result.affectedRows };
}

export async function remove(id, variant, userId) {
  const current = scope(variant, userId);
  const where = current.sql ? ` WHERE id=? AND ${current.sql}` : ' WHERE id=?';
  const [result] = await pool.execute(`DELETE FROM tbl_register${where}`, [id, ...current.params]);
  return { affectedRows: result.affectedRows };
}
