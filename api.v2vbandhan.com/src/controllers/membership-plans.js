import * as model from '../models/membership-plans.js';
import { fail, ok } from '../utils/http.js';

function variant(req) {
  return 'plans';
}

function page(req) {
  const value = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  return { page: value, limit, offset: (value - 1) * limit };
}

function validationError(data, creating = false) {
  const required = ["plan_type"];
  if (creating) {
    for (const field of required) if (data[field] === undefined || data[field] === null || String(data[field]).trim() === '') return `${field.replaceAll('_', ' ')} is required`;
  }
  for (const field of ["del"]) {
    if (data[field] !== undefined && data[field] !== null && data[field] !== '' && !Number.isFinite(Number(data[field]))) return `${field.replaceAll('_', ' ')} must be a number`;
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email))) return 'Enter a valid email address';
  
  return null;
}

export async function list(req, res) {
  const pagination = page(req);
  const result = await model.list({ ...pagination, variant: variant(req), userId: req.user.id, search: String(req.query.search || '') });
  ok(res, result.rows, 'Membership plan records loaded', { pagination: { page: pagination.page, limit: pagination.limit, total: result.total, pages: Math.ceil(result.total / pagination.limit) } });
}

export async function view(req, res) {
  const record = await model.getById(req.params.id, variant(req), req.user.id);
  if (!record) return fail(res, 404, 'Membership plan not found');
  ok(res, record, 'Membership plan loaded');
}

export async function create(req, res) {
  const currentVariant = variant(req);
  const data = { ...(req.body || {}) };
  
  const error = validationError(data, true);
  if (error) return fail(res, 400, error);
  if (data.registration_currency === undefined || data.registration_currency === '') data.registration_currency = 'INR';
  Object.assign(data, { del: 0, added_by: req.user.id });
  const result = await model.create(data);
  if (!result.id) return fail(res, 400, 'No editable fields were supplied');
  ok(res, result, 'Membership plan created');
}

export async function update(req, res) {
  const currentVariant = variant(req);
  const existing = await model.getById(req.params.id, currentVariant, req.user.id);
  if (!existing) return fail(res, 404, 'Membership plan not found');
  const data = { ...(req.body || {}), ...{} };
  const error = validationError(data, false);
  if (error) return fail(res, 400, error);
  const result = await model.update(req.params.id, data, currentVariant, req.user.id);
  ok(res, result, 'Membership plan updated');
}

export async function remove(req, res) {
  const result = await model.remove(req.params.id, variant(req), req.user.id);
  if (!result.affectedRows) return fail(res, 404, 'Membership plan not found');
  ok(res, result, 'Membership plan moved to deleted');
}
