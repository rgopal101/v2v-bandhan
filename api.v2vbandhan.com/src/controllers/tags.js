import * as model from '../models/tags.js';
import { fail, ok } from '../utils/http.js';

function variant(req) {
  return req.query.type === 'tag-type' ? 'tag-type' : 'tags';
}

function page(req) {
  const value = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  return { page: value, limit, offset: (value - 1) * limit };
}

function validationError(data, creating = false) {
  const required = ["name"];
  if (creating) {
    for (const field of required) if (data[field] === undefined || data[field] === null || String(data[field]).trim() === '') return `${field.replaceAll('_', ' ')} is required`;
  }
  for (const field of ["idtp", "idc", "ord", "del"]) {
    if (data[field] !== undefined && data[field] !== null && data[field] !== '' && !Number.isFinite(Number(data[field]))) return `${field.replaceAll('_', ' ')} must be a number`;
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email))) return 'Enter a valid email address';
  
  return null;
}

// export async function list(req, res) {
//   const pagination = page(req);
//   const result = await model.list({ ...pagination, variant: variant(req), userId: req.user.id, search: String(req.query.search || '') });
//   ok(res, result.rows, 'Tag records loaded', { pagination: { page: pagination.page, limit: pagination.limit, total: result.total, pages: Math.ceil(result.total / pagination.limit) } });
// }


export async function list(req, res) {
  const pagination = page(req);

  const idtp =
    req.query.idtp !== undefined
      ? Number(req.query.idtp)
      : null;

  if (
    idtp !== null &&
    (!Number.isInteger(idtp) || idtp < 0)
  ) {
    return fail(res, 400, 'Invalid tag type ID');
  }

  const result = await model.list({
    ...pagination,
    variant: variant(req),
    userId: req.user.id,
    search: String(req.query.search || ''),
    idtp
  });

  ok(
    res,
    result.rows,
    'Tag records loaded',
    {
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: result.total,
        pages: Math.ceil(result.total / pagination.limit)
      }
    }
  );
}


export async function view(req, res) {
  const record = await model.getById(req.params.id, variant(req), req.user.id);
  if (!record) return fail(res, 404, 'Tag not found');
  ok(res, record, 'Tag loaded');
}

export async function create(req, res) {
  const currentVariant = variant(req);
  const data = { ...(req.body || {}) };
  
  const error = validationError(data, true);
  if (error) return fail(res, 400, error);
  if (data.idc === undefined || data.idc === '') data.idc = 0;
  if (data.ord === undefined || data.ord === '') data.ord = 0;
  Object.assign(data, { idtp: currentVariant === 'tag-type' ? 0 : data.idtp, del: 0, added_by: req.user.id });
  if (currentVariant !== 'tag-type' && !data.idtp) return fail(res, 400, 'Tag type is required');
  const result = await model.create(data);
  if (!result.id) return fail(res, 400, 'No editable fields were supplied');
  ok(res, result, 'Tag created');
}


export async function update(req, res) {
  const currentVariant = variant(req);

  const existing = await model.getById(
    req.params.id,
    currentVariant,
    req.user.id
  );

  if (!existing) {
    return fail(res, 404, 'Tag not found');
  }

  const data = { ...(req.body || {}) };

  // Tag types must always have idtp = 0.
  // Regular tags retain their existing type if idtp is not sent.
  if (currentVariant === 'tag-type') {
    data.idtp = 0;
  } else if (data.idtp === undefined || data.idtp === '') {
    data.idtp = existing.idtp;
  }

  const error = validationError(data, false);
  if (error) return fail(res, 400, error);

  if (currentVariant !== 'tag-type' && !data.idtp) {
    return fail(res, 400, 'Tag type is required');
  }

  const result = await model.update(
    req.params.id,
    data,
    currentVariant,
    req.user.id
  );

  if (!result.affectedRows) {
    return fail(res, 404, 'Tag not found or no changes made');
  }

  ok(res, result, 'Tag updated');
}



export async function remove(req, res) {
  const result = await model.remove(req.params.id, variant(req), req.user.id);
  if (!result.affectedRows) return fail(res, 404, 'Tag not found');
  ok(res, result, 'Tag moved to deleted');
}
