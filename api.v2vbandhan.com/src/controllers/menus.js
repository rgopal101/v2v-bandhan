
import * as model from '../models/menus.js';
import { fail, ok } from '../utils/http.js';

function variant(req) {
  return req.query.type === 'secondary' ? 'secondary' : 'primary';
}

function page(req) {
  const value = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));

  return {
    page: value,
    limit,
    offset: (value - 1) * limit
  };
}

function validationError(data, creating = false) {
  const required = ["name", "link"];

  if (creating) {
    for (const field of required) {
      if (
        data[field] === undefined ||
        data[field] === null ||
        String(data[field]).trim() === ''
      ) {
        return `${field.replaceAll('_', ' ')} is required`;
      }
    }
  }

  for (const field of ["idmenu", "ord", "del"]) {
    if (
      data[field] !== undefined &&
      data[field] !== null &&
      data[field] !== '' &&
      !Number.isFinite(Number(data[field]))
    ) {
      return `${field.replaceAll('_', ' ')} must be a number`;
    }
  }

  if (
    data.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email))
  ) {
    return 'Enter a valid email address';
  }

  return null;
}

// ========================================
// LIST MENUS
// ========================================

export async function list(req, res) {
  const pagination = page(req);

  const result = await model.list({
    ...pagination,
    variant: variant(req),
    userId: req.user.id,
    search: String(req.query.search || '')
  });

  ok(
    res,
    result.rows,
    'Menu records loaded',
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

// ========================================
// VIEW MENU
// ========================================

export async function view(req, res) {
  const record = await model.getById(
    req.params.id,
    variant(req),
    req.user.id
  );

  if (!record) {
    return fail(res, 404, 'Menu not found');
  }

  ok(res, record, 'Menu loaded');
}

// ========================================
// CREATE MENU
// ========================================

export async function create(req, res) {
  const currentVariant = variant(req);
  const data = { ...(req.body || {}) };

  const error = validationError(data, true);
  if (error) return fail(res, 400, error);

  if (data.ord === undefined || data.ord === '') {
    data.ord = 0;
  }

  if (data.icon === undefined) {
    data.icon = '';
  }

  Object.assign(data, {
    idmenu: currentVariant === 'primary' ? 0 : data.idmenu,
    del: 0,
    added_by: req.user.id
  });

  if (
    currentVariant === 'secondary' &&
    (!Number.isInteger(Number(data.idmenu)) || Number(data.idmenu) <= 0)
  ) {
    return fail(res, 400, 'A valid parent menu is required');
  }

  const result = await model.create(data);

  if (!result.id) {
    return fail(res, 400, 'No editable fields were supplied');
  }

  ok(res, result, 'Menu created');
}

// ========================================
// UPDATE MENU
// ========================================

export async function update(req, res) {
  const currentVariant = variant(req);

  const existing = await model.getById(
    req.params.id,
    currentVariant,
    req.user.id
  );

  if (!existing) {
    return fail(res, 404, 'Menu not found');
  }

  const data = { ...(req.body || {}) };

  if (currentVariant === 'primary') {
    data.idmenu = 0;
  } else if (data.idmenu === undefined || data.idmenu === '') {
    data.idmenu = existing.idmenu;
  }

  const error = validationError(data, false);
  if (error) return fail(res, 400, error);

  if (
    currentVariant === 'secondary' &&
    (!Number.isInteger(Number(data.idmenu)) || Number(data.idmenu) <= 0)
  ) {
    return fail(res, 400, 'A valid parent menu is required');
  }

  const result = await model.update(
    req.params.id,
    data,
    currentVariant,
    req.user.id
  );

  if (!result.affectedRows) {
    return fail(res, 404, 'Menu not found or no changes made');
  }

  ok(res, result, 'Menu updated');
}

// ========================================
// SOFT DELETE MENU
// ========================================

export async function remove(req, res) {
  const result = await model.remove(
    req.params.id,
    variant(req),
    req.user.id
  );

  if (!result.affectedRows) {
    return fail(res, 404, 'Menu not found');
  }

  ok(res, result, 'Menu deleted successfully');
}
