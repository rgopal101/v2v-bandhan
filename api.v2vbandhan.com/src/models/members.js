import { pool, query } from '../db.js';
import { getDetails, saveDetails } from './member-details.js';
const SELECT_COLUMNS = `
  \`id\`,\`id_user\`,\`first_name\`,\`last_name\`,
  \`date_of_birth\`,\`gender\`,\`profile_created_by\`,
  \`email\`,\`mobile_no\`,\`marital_status\`,
  \`mother_tongue\`,\`religion\`,\`caste\`,\`sub_caste\`,
  \`willing_to_marry_other_caste\`,\`highest_education\`,
  \`additional_degree\`,\`employed_in\`,\`occupation\`,
  \`annual_income\`,\`family_income\`,\`father_name\`,
  \`mother_name\`,\`fathers_occupation\`,\`mothers_occupation\`,
  \`no_of_brothers\`,\`no_of_married_brothers\`,
  \`no_of_sisters\`,\`no_of_married_sisters\`,
  \`family_status\`,\`address\`,\`country_living_in\`,
  \`state_living_in\`,\`city_living_in\`,\`diet\`,
  \`smoking_habits\`,\`drinking_habits\`,\`height\`,
  \`weight\`,\`body_type\`,\`complexion\`,\`physical_status\`,
  \`birth_time\`,\`birth_place\`,\`dosh_type\`,
  \`about_profile\`,\`profile_photo\`,\`gallery_photos\`,
  \`photo_privacy\`,\`status\`,\`featured\`,\`del\`,
  \`added_by\`,\`created_at\`,\`updated_at\`,

  (SELECT u.full_name
   FROM tbl_user u
   WHERE u.id = tbl_member.added_by
   LIMIT 1) AS added_by_name,

  (SELECT c.name
   FROM tbl_country c
   WHERE c.id = tbl_member.country_living_in
   LIMIT 1) AS country_living_in_name,

  (SELECT s.name
   FROM tbl_state s
   WHERE s.id = tbl_member.state_living_in
   LIMIT 1) AS state_living_in_name,

  (SELECT c.name
   FROM tbl_city c
   WHERE c.id = tbl_member.city_living_in
   LIMIT 1) AS city_living_in_name
`;
const WRITABLE = ["id_user", "first_name", "last_name", "date_of_birth", "gender", "profile_created_by", "email", "mobile_no", "marital_status", "mother_tongue", "religion", "caste", "sub_caste", "willing_to_marry_other_caste", "highest_education", "additional_degree", "employed_in", "occupation", "annual_income", "family_income", "father_name", "mother_name", "fathers_occupation", "mothers_occupation", "no_of_brothers", "no_of_married_brothers", "no_of_sisters", "no_of_married_sisters", "family_status", "address", "country_living_in", "state_living_in", "city_living_in", "diet", "smoking_habits", "drinking_habits", "height", "weight", "body_type", "complexion", "physical_status", "birth_time", "birth_place", "dosh_type", "about_profile", "profile_photo", "gallery_photos", "photo_privacy", "status", "featured", "del"];
const CREATE_FIELDS = [...WRITABLE, ...["added_by"]];
const SEARCHABLE = ["first_name", "last_name", "email", "mobile_no", "profile_created_by"];



function scope(variant, userId) {
  return { sql: '`del`=0', params: [] };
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
    query(`SELECT COUNT(*) total FROM tbl_member${where.sql}`, where.params),
    query(`SELECT ${SELECT_COLUMNS} FROM tbl_member${where.sql} ORDER BY id DESC LIMIT ${limit} OFFSET ${offset}`, where.params),
  ]);
  

  if(rows.length) {
    const main=await query(`SELECT * FROM tbl_member_gallery WHERE is_featured=1 AND member_id IN (${rows.map(()=>'?').join(',')})`,rows.map(row=>row.id));
    rows.forEach(row=>{row.main_image=main.find(image=>String(image.member_id)===String(row.id))||null;});
  }
  return { rows, total: count[0].total };
}

export async function getById(id, variant, userId) {
  const current = scope(variant, userId);
  const where = current.sql ? ` WHERE id=? AND ${current.sql}` : ' WHERE id=?';
  const rows = await query(`SELECT ${SELECT_COLUMNS} FROM tbl_member${where} LIMIT 1`, [id, ...current.params]);
  return rows[0] || null;
}

export async function create(data, details) {
  const values = pick({ ...data, id_user: 0 }, CREATE_FIELDS);
  // tbl_member.gallery_photos is NOT NULL; a new member starts with an empty list, never NULL.
  if (values.gallery_photos == null) values.gallery_photos = '';
  const fields = Object.keys(values);
  if (!fields.length) return { id: null };
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.execute(`INSERT INTO tbl_member (${fields.map(field => `\`${field}\``).join(',')}) VALUES (${fields.map(() => '?').join(',')})`, Object.values(values));
    if (details) await saveDetails(conn, result.insertId, details);
    await conn.commit(); return { id: result.insertId };
  } catch(error) { await conn.rollback(); throw error; } finally { conn.release(); }
}

export async function update(id, data, variant, userId, details) {
  const { id_user: _accountLink, ...profile } = data;
  const values = pick(profile, WRITABLE);
  const fields = Object.keys(values);
  if (!fields.length && !details) return { affectedRows: 0 };
  const current = scope(variant, userId);
  const where = current.sql ? ` WHERE id=? AND ${current.sql}` : ' WHERE id=?';
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [owned] = await conn.execute('SELECT id FROM tbl_member WHERE id=? AND del=0 FOR UPDATE', [id]);
    if (!owned.length) { await conn.rollback(); return { affectedRows: 0 }; }
    if(fields.length) await conn.execute(`UPDATE tbl_member SET ${fields.map(field => `\`${field}\`=?`).join(',')}${where}`, [...Object.values(values), id, ...current.params]);
    if(details) await saveDetails(conn,id,details);
    await conn.commit(); return { affectedRows: 1 };
  } catch(error) {await conn.rollback(); throw error;} finally {conn.release();}
}

export async function remove(id, variant, userId) {
  const current = scope(variant, userId);
  const where = current.sql ? ` WHERE id=? AND ${current.sql}` : ' WHERE id=?';
  const [result] = await pool.execute(`UPDATE tbl_member SET del=1${where}`, [id, ...current.params]);
  return { affectedRows: result.affectedRows };
}

export async function detailsById(id) {return getDetails(pool,id);}
