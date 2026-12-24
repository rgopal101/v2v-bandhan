import { query } from '../db.js';

export async function list({ search = '', limit = 25, offset = 0 }) {
  const params = [];
  let where = '';
  if (search.trim()) {
    where = ' WHERE CAST(`idlogin` AS CHAR) LIKE ? OR CAST(`uf` AS CHAR) LIKE ?';
    params.push(`%${search.trim()}%`, `%${search.trim()}%`);
  }
  const [count, rows] = await Promise.all([
    query(`SELECT COUNT(*) total FROM tbl_userlog${where}`, params),
    query(`SELECT \`id\`,\`idlogin\`,\`s_start\`,\`s_end\`,\`total\`,\`uf\`,\`end_by\` FROM tbl_userlog${where} ORDER BY id DESC LIMIT ${limit} OFFSET ${offset}`, params),
  ]);
  return { rows, total: count[0].total };
}

export async function getById(id) {
  const rows = await query('SELECT `id`,`idlogin`,`s_start`,`s_end`,`total`,`uf`,`end_by` FROM `tbl_userlog` WHERE `id`=? LIMIT 1', [id]);
  return rows[0] || null;
}
