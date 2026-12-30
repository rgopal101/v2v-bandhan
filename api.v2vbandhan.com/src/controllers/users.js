import bcrypt from 'bcryptjs';
import * as model from '../models/users.js';
import { fail, ok } from '../utils/http.js';

function variant(req) {
  return req.query.status === 'deleted' ? 'deleted' : 'active';
}

function page(req) {
  const value = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  return { page: value, limit, offset: (value - 1) * limit };
}

// Joining date, birth date and gender cannot be stored empty; a blank keeps the stored/default value.
function blankDatesKeepStored(data, fields = ['doj', 'dob']) {
  for (const field of fields) if (data[field] === '' || data[field] === null) delete data[field];
}

function validationError(data, creating = false) {
  const required = ["full_name", "email", "uname"];
  if (creating) {
    for (const field of required) if (data[field] === undefined || data[field] === null || String(data[field]).trim() === '') return `${field.replaceAll('_', ' ')} is required`;
  }
  for (const field of ["id_gender", "del_status", "active_status"]) {
    if (data[field] !== undefined && data[field] !== null && data[field] !== '' && !Number.isFinite(Number(data[field]))) return `${field.replaceAll('_', ' ')} must be a number`;
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email))) return 'Enter a valid email address';
  
  return null;
}

export async function list(req, res) {
  const pagination = page(req);
  const result = await model.list({ ...pagination, variant: variant(req), userId: req.user.id, search: String(req.query.search || '') });
  ok(res, result.rows, 'User records loaded', { pagination: { page: pagination.page, limit: pagination.limit, total: result.total, pages: Math.ceil(result.total / pagination.limit) } });
}

export async function view(req, res) {
  const record = await model.getById(req.params.id, variant(req), req.user.id);
  if (!record) return fail(res, 404, 'User not found');
  ok(res, record, 'User loaded');
}

export async function create(req, res) {
  const currentVariant = variant(req);
  const data = { ...(req.body || {}) };
  const password = String(data.new_password || '');
  delete data.new_password;
  if (password.length < 8) return fail(res, 400, 'A login password of at least 8 characters is required');
  const error = validationError(data, true);
  if (error) return fail(res, 400, error);
  if (data.id_gender === undefined || data.id_gender === null || data.id_gender === '') return fail(res, 400, 'Gender is required');
  blankDatesKeepStored(data);
  if (data.active_status === undefined || data.active_status === '') data.active_status = 1;
  if (data.with_otp === undefined || data.with_otp === '') data.with_otp = 'Yes';
  Object.assign(data, { del_status: 0, added_by: req.user.id, pass: await bcrypt.hash(password, 12) });
  const result = await model.create(data);
  if (!result.id) return fail(res, 400, 'No editable fields were supplied');
  ok(res, result, 'User created');
}

export async function update(req, res) {
  const currentVariant = variant(req);
  const existing = await model.getById(req.params.id, currentVariant, req.user.id);
  if (!existing) return fail(res, 404, 'User not found');
  const data = { ...(req.body || {}), ...{} };
  const error = validationError(data, false);
  if (error) return fail(res, 400, error);
  blankDatesKeepStored(data, ['doj', 'dob', 'id_gender']);
  const result = await model.update(req.params.id, data, currentVariant, req.user.id);
  ok(res, result, 'User updated');
}

export async function remove(req, res) {
  const result = await model.remove(req.params.id, variant(req), req.user.id);
  if (!result.affectedRows) return fail(res, 404, 'User not found');
  ok(res, result, 'User moved to deleted');
}
