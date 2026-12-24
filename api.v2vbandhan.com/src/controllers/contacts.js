import * as model from '../models/contacts.js';
import { fail, ok } from '../utils/http.js';

export async function list(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  const result = await model.list({ search: String(req.query.search || ''), limit, offset: (page - 1) * limit });
  ok(res, result.rows, 'Contact inquiries loaded', { pagination: { page, limit, total: result.total, pages: Math.ceil(result.total / limit) } });
}

export async function view(req, res) {
  const record = await model.getById(req.params.id);
  if (!record) return fail(res, 404, 'Contact inquiry not found');
  ok(res, record, 'Contact inquiry loaded');
}

export async function update(req, res) {
  const existing = await model.getById(req.params.id);
  if (!existing) return fail(res, 404, 'Contact inquiry not found');
  const data = req.body || {};
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email))) return fail(res, 400, 'Enter a valid email address');
  if (data.msg_read !== undefined && ![0, 1, '0', '1'].includes(data.msg_read)) return fail(res, 400, 'Read status must be 0 or 1');
  const result = await model.update(req.params.id, data);
  ok(res, result, 'Contact inquiry updated');
}

export async function remove(req, res) {
  const result = await model.remove(req.params.id);
  if (!result.affectedRows) return fail(res, 404, 'Contact inquiry not found');
  ok(res, result, 'Contact inquiry deleted');
}
