import { pool, query } from '../db.js';

const SELECT_COLUMNS = '`id`,`full_name`,`email`,`phone`,`subject`,`message`,`msg_read`,`created_at`';

export async function list({ search = '', limit = 25, offset = 0 }) {
  const params = [];
  let where = '';
  if (search.trim()) {
    where = ' WHERE `full_name` LIKE ? OR `email` LIKE ? OR `subject` LIKE ?';
    params.push(...Array(3).fill(`%${search.trim()}%`));
  }
  const [count, rows] = await Promise.all([
    query(`SELECT COUNT(*) total FROM tbl_contact${where}`, params),
    query(`SELECT ${SELECT_COLUMNS} FROM tbl_contact${where} ORDER BY id DESC LIMIT ${limit} OFFSET ${offset}`, params),
  ]);
  return { rows, total: count[0].total };
}

export async function getById(id) {
  const rows = await query(`SELECT ${SELECT_COLUMNS} FROM tbl_contact WHERE id=? LIMIT 1`, [id]);
  return rows[0] || null;
}

export async function update(id, data) {
  const fields = ['full_name', 'email', 'phone', 'subject', 'message', 'msg_read'].filter(field => Object.hasOwn(data, field));
  if (!fields.length) return { affectedRows: 0 };
  const [result] = await pool.execute(`UPDATE tbl_contact SET ${fields.map(field => `\`${field}\`=?`).join(',')} WHERE id=?`, [...fields.map(field => data[field] === '' ? null : data[field]), id]);
  return { affectedRows: result.affectedRows };
}

export async function remove(id) {
  const [result] = await pool.execute('DELETE FROM tbl_contact WHERE id=?', [id]);
  return { affectedRows: result.affectedRows };
}
