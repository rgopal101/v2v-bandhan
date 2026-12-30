import { pool, query } from '../db.js';

const SELECT_COLUMNS = '`id`,`id_user`,`first_name`,`last_name`,`date_of_birth`,`gender`,`profile_created_by`,`email`,`mobile_no`,`marital_status`,`mother_tongue`,`lead_source`,`assigned_to`,`next_followup`,`lead_status`,`religion`,`caste`,`sub_caste`,`willing_to_marry_other_caste`,`highest_education`,`additional_degree`,`employed_in`,`occupation`,`annual_income`,`family_income`,`father_name`,`mother_name`,`fathers_occupation`,`mothers_occupation`,`no_of_brothers`,`no_of_married_brothers`,`no_of_sisters`,`no_of_married_sisters`,`family_status`,`address`,`country_living_in`,`state_living_in`,`city_living_in`,`diet`,`smoking_habits`,`drinking_habits`,`height`,`weight`,`body_type`,`complexion`,`physical_status`,`birth_time`,`birth_place`,`dosh_type`,`about_profile`,`profile_photo`,`gallery_photos`,`photo_privacy`,`status`,`featured`,`del`,`converted_member_id`,`converted_at`,`added_by`,`created_at`,`updated_at`';
const WRITABLE = ["id_user", "first_name", "last_name", "date_of_birth", "gender", "profile_created_by", "email", "mobile_no", "marital_status", "mother_tongue", "lead_source", "assigned_to", "next_followup", "lead_status", "religion", "caste", "sub_caste", "willing_to_marry_other_caste", "highest_education", "additional_degree", "employed_in", "occupation", "annual_income", "family_income", "father_name", "mother_name", "fathers_occupation", "mothers_occupation", "no_of_brothers", "no_of_married_brothers", "no_of_sisters", "no_of_married_sisters", "family_status", "address", "country_living_in", "state_living_in", "city_living_in", "diet", "smoking_habits", "drinking_habits", "height", "weight", "body_type", "complexion", "physical_status", "birth_time", "birth_place", "dosh_type", "about_profile", "profile_photo", "gallery_photos", "photo_privacy", "status", "featured", "del", "converted_member_id", "converted_at"];
const CREATE_FIELDS = [...WRITABLE, ...["added_by"]];
const SEARCHABLE = ["first_name", "last_name", "email", "mobile_no", "lead_source", "lead_status"];

function scope(variant, userId) {
  return variant === 'follow-ups' ? { sql: '`del`=0 AND `assigned_to`=? AND `next_followup` IS NOT NULL', params: [userId] } : { sql: '`del`=0', params: [] };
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
    query(`SELECT COUNT(*) total FROM tbl_profiles_follow${where.sql}`, where.params),
    query(`SELECT ${SELECT_COLUMNS} FROM tbl_profiles_follow${where.sql} ORDER BY id DESC LIMIT ${limit} OFFSET ${offset}`, where.params),
  ]);
  return { rows, total: count[0].total };
}

export async function getById(id, variant, userId) {
  const current = scope(variant, userId);
  const where = current.sql ? ` WHERE id=? AND ${current.sql}` : ' WHERE id=?';
  const rows = await query(`SELECT ${SELECT_COLUMNS} FROM tbl_profiles_follow${where} LIMIT 1`, [id, ...current.params]);
  return rows[0] || null;
}

export async function create(data) {
  const values = pick(data, CREATE_FIELDS);
  // gallery_photos is NOT NULL; a new lead starts with an empty list, never NULL.
  if (values.gallery_photos == null) values.gallery_photos = '';
  const fields = Object.keys(values);
  if (!fields.length) return { id: null };
  const [result] = await pool.execute(`INSERT INTO tbl_profiles_follow (${fields.map(field => `\`${field}\``).join(',')}) VALUES (${fields.map(() => '?').join(',')})`, Object.values(values));
  return { id: result.insertId };
}

export async function update(id, data, variant, userId) {
  const values = pick(data, WRITABLE);
  if (Object.hasOwn(values, 'gallery_photos') && values.gallery_photos == null) values.gallery_photos = '';
  const fields = Object.keys(values);
  if (!fields.length) return { affectedRows: 0 };
  const current = scope(variant, userId);
  const where = current.sql ? ` WHERE id=? AND ${current.sql}` : ' WHERE id=?';
  const [result] = await pool.execute(`UPDATE tbl_profiles_follow SET ${fields.map(field => `\`${field}\`=?`).join(',')}${where}`, [...Object.values(values), id, ...current.params]);
  return { affectedRows: result.affectedRows };
}

export async function remove(id, variant, userId) {
  const current = scope(variant, userId);
  const where = current.sql ? ` WHERE id=? AND ${current.sql}` : ' WHERE id=?';
  const [result] = await pool.execute(`UPDATE tbl_profiles_follow SET del=1${where}`, [id, ...current.params]);
  return { affectedRows: result.affectedRows };
}
