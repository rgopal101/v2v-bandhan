import * as model from '../models/login-history.js';
import { fail, ok } from '../utils/http.js';

export async function list(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  const result = await model.list({ search: String(req.query.search || ''), limit, offset: (page - 1) * limit });
  ok(res, result.rows, 'Login history loaded', { pagination: { page, limit, total: result.total, pages: Math.ceil(result.total / limit) } });
}

export async function view(req, res) {
  const record = await model.getById(req.params.id);
  if (!record) return fail(res, 404, 'Login history record not found');
  ok(res, record, 'Login history record loaded');
}
