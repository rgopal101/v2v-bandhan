import * as model from '../models/local-leads.js';
import { fail, ok } from '../utils/http.js';

function variant(req) {
  return req.query.view === 'follow-ups' ? 'follow-ups' : 'local';
}

function page(req) {
  const value = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  return { page: value, limit, offset: (value - 1) * limit };
}

function validationError(data, creating = false) {
  const required = ["id_user", "first_name"];
  if (creating) {
    for (const field of required) if (data[field] === undefined || data[field] === null || String(data[field]).trim() === '') return `${field.replaceAll('_', ' ')} is required`;
  }
  for (const field of ["id_user", "assigned_to", "del", "featured"]) {
    if (data[field] !== undefined && data[field] !== null && data[field] !== '' && !Number.isFinite(Number(data[field]))) return `${field.replaceAll('_', ' ')} must be a number`;
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email))) return 'Enter a valid email address';
  
  return null;
}

export async function list(req, res) {
  const pagination = page(req);
  const result = await model.list({ ...pagination, variant: variant(req), userId: req.user.id, search: String(req.query.search || '') });
  ok(res, result.rows, 'Local lead records loaded', { pagination: { page: pagination.page, limit: pagination.limit, total: result.total, pages: Math.ceil(result.total / pagination.limit) } });
}

export async function view(req, res) {
  const record = await model.getById(req.params.id, variant(req), req.user.id);
  if (!record) return fail(res, 404, 'Local lead not found');
  ok(res, record, 'Local lead loaded');
}

export async function create(req, res) {
  const currentVariant = variant(req);
  const data = { ...(req.body || {}) };
  
  const error = validationError(data, true);
  if (error) return fail(res, 400, error);
  for (const [field, value] of Object.entries({ gallery_photos: '', photo_privacy: 'public', status: 'Active', featured: 0, lead_status: 'New' })) {
    if (data[field] === undefined || data[field] === '') data[field] = value;
  }
  Object.assign(data, { del: 0, added_by: String(req.user.id) });
  const result = await model.create(data);
  if (!result.id) return fail(res, 400, 'No editable fields were supplied');
  ok(res, result, 'Local lead created');
}

export async function update(req, res) {
  const currentVariant = variant(req);
  const existing = await model.getById(req.params.id, currentVariant, req.user.id);
  if (!existing) return fail(res, 404, 'Local lead not found');
  const data = { ...(req.body || {}), ...{} };
  const error = validationError(data, false);
  if (error) return fail(res, 400, error);
  const result = await model.update(req.params.id, data, currentVariant, req.user.id);
  ok(res, result, 'Local lead updated');
}

export async function remove(req, res) {
  const result = await model.remove(req.params.id, variant(req), req.user.id);
  if (!result.affectedRows) return fail(res, 404, 'Local lead not found');
  ok(res, result, 'Local lead moved to deleted');
}
