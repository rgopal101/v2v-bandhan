import * as model from '../models/website-pages.js';
import { fail, ok } from '../utils/http.js';
import { validatePage } from '../utils/website-page-validation.js';
import { decodePageImage, pageImageRoot } from '../utils/website-page-images.js';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

function variant(req) {
  return 'pages';
}

function page(req) {
  const value = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  return { page: value, limit, offset: (value - 1) * limit };
}

export async function list(req, res) {
  const pagination = page(req);
  const result = await model.list({ ...pagination, variant: variant(req), userId: req.user.id, search: String(req.query.search || '') });
  ok(res, result.rows, 'Website page records loaded', { pagination: { page: pagination.page, limit: pagination.limit, total: result.total, pages: Math.ceil(result.total / pagination.limit) } });
}

export async function view(req, res) {
  const record = await model.getById(req.params.id, variant(req), req.user.id);
  if (!record) return fail(res, 404, 'Website page not found');
  ok(res, record, 'Website page loaded');
}

export async function create(req, res) {
  const currentVariant = variant(req);
  const validated=validatePage(req.body || {},true);
  if(validated.error) return fail(res,400,validated.error);
  const data=validated.data;
  if(await model.slugExists(data.page_slug)) return fail(res,409,'A page with this slug already exists');
  if (data.status === undefined || data.status === '') data.status = 1;
  const result = await model.create(data);
  if (!result.id) return fail(res, 400, 'No editable fields were supplied');
  ok(res, result, 'Website page created');
}

export async function update(req, res) {
  const currentVariant = variant(req);
  const existing = await model.getById(req.params.id, currentVariant, req.user.id);
  if (!existing) return fail(res, 404, 'Website page not found');
  const validated=validatePage(req.body || {},false);
  if(validated.error) return fail(res,400,validated.error);
  const data=validated.data;
  // An unrelated edit must not normalize or truncate legacy HTML.
  if(req.body?.page_content === existing.page_content) delete data.page_content;
  if(data.page_slug && await model.slugExists(data.page_slug,req.params.id)) return fail(res,409,'A page with this slug already exists');
  const result = await model.update(req.params.id, data, currentVariant, req.user.id);
  ok(res, result, 'Website page updated');
}

export async function remove(req, res) {
  const result = await model.remove(req.params.id, variant(req), req.user.id);
  if (!result.affectedRows) return fail(res, 404, 'Website page not found');
  ok(res, result, 'Website page deleted');
}

export async function uploadImage(req,res) {
 const buffer=await decodePageImage(req.file);
 const filename=`${randomUUID()}.webp`;
 await mkdir(pageImageRoot,{recursive:true});
 await writeFile(path.join(pageImageRoot,filename),buffer,{flag:'wx'});
 ok(res,{url:`https://api.v2vbandhan.com/api/public/page-images/${filename}`},'Page image uploaded');
}
