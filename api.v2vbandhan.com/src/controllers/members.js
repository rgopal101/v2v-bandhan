import * as model from '../models/members.js';
import { fail, ok } from '../utils/http.js';
import { memberOptions } from '../utils/member-options.js';
import { normalizeDetails, detailsError, religionKind } from '../utils/member-validation.js';
import { query } from '../db.js';
import {applyPinLocations} from '../utils/pincode-validation.js';
import {get as getPinLocation} from '../models/india-pincodes.js';

function variant(req) {
  return 'members';
}

function page(req) {
  const value = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  return { page: value, limit, offset: (value - 1) * limit };
}

function validationError(data, creating = false) {
  const required = ["first_name", "religion"];
  if (creating) {
    for (const field of required) if (data[field] === undefined || data[field] === null || String(data[field]).trim() === '') return `${field.replaceAll('_', ' ')} is required`;
  }
  for (const field of ["id_user", "del", "featured"]) {
    if (data[field] !== undefined && data[field] !== null && data[field] !== '' && !Number.isFinite(Number(data[field]))) return `${field.replaceAll('_', ' ')} must be a number`;
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email))) return 'Enter a valid email address';
  
  return null;
}

export async function list(req, res) {
  const pagination = page(req);
  const result = await model.list({ ...pagination, variant: variant(req), userId: req.user.id, search: String(req.query.search || '') });
  ok(res, result.rows, 'Member records loaded', { pagination: { page: pagination.page, limit: pagination.limit, total: result.total, pages: Math.ceil(result.total / pagination.limit) } });
}

export async function view(req, res) {
  const record = await model.getById(req.params.id, variant(req), req.user.id);
  if (!record) return fail(res, 404, 'Member not found');
  ok(res, {...record, details: await model.detailsById(record.id)}, 'Member loaded');
}

export async function create(req, res) {
  const currentVariant = variant(req);
  const data = { ...(req.body || {}) };
  delete data.profile_photo;
  delete data.gallery_photos;
  // New admin members have no linked login account for now. Never accept a guessed link.
  data.id_user = 0;
  const error = validationError(data, true);
  if (error) return fail(res, 400, error);
  for (const [field, value] of Object.entries({ gallery_photos: '', photo_privacy: 'public', status: 'Active', featured: 0 })) {
    if (data[field] === undefined || data[field] === '') data[field] = value;
  }
  Object.assign(data, { del: 0, added_by: String(req.user.id) });
  const prepared = await prepareDetails(data);
  if(prepared.error) return fail(res,400,prepared.error);
  const result = await model.create(data, prepared.details);
  if (!result.id) return fail(res, 400, 'No editable fields were supplied');
  ok(res, result, 'Member created');
}

export async function update(req, res) {
  const currentVariant = variant(req);
  const existing = await model.getById(req.params.id, currentVariant, req.user.id);
  if (!existing) return fail(res, 404, 'Member not found');
  const data = { ...(req.body || {}), ...{} };
  // Photos are managed exclusively through the gallery APIs; ordinary edits preserve them.
  delete data.profile_photo;
  delete data.gallery_photos;
  // Ordinary profile edits must not replace an existing login-account relationship.
  delete data.id_user;
  const error = validationError(data, false);
  if (error) return fail(res, 400, error);
  const prepared = await prepareDetails(data,existing);
  if(prepared.error) return fail(res,400,prepared.error);
  const result = await model.update(req.params.id, data, currentVariant, req.user.id, prepared.details);
  ok(res, result, 'Member updated');
}

export async function remove(req, res) {
  const result = await model.remove(req.params.id, variant(req), req.user.id);
  if (!result.affectedRows) return fail(res, 404, 'Member not found');
  ok(res, result, 'Member moved to deleted');
}

export async function options(req,res) {ok(res,await memberOptions(),'Member choices loaded');}
async function prepareDetails(data,existing) {
 if(!data.details) return existing?{}:{error:'Permanent and working address details are required'};
 if(typeof data.details!=='object'||Array.isArray(data.details)) return {error:'Invalid member details'};
 for(const key of ['addresses','education','occupations']) if(data.details[key]!==undefined&&(!Array.isArray(data.details[key])||data.details[key].length>50||data.details[key].some(r=>!r||typeof r!=='object'||Array.isArray(r)))) return {error:`Invalid ${key} records`};
 const options=await memberOptions();
 const religion=options.religion.find(o=>String(o.id)===String(data.religion??existing?.religion));
 if(!religion) return {error:'Religion is required'};
 if(data.highest_education&&!options.education_level.some(o=>String(o.id)===String(data.highest_education))&&String(existing?.highest_education)!==String(data.highest_education)) return {error:'Invalid highest education level'};
 const previous=existing?await model.detailsById(existing.id):{};
 if(!existing&&!data.details.addresses) return {error:'Permanent and working addresses are required'};
 const details=normalizeDetails({...previous,...data.details},options,religion.name);
 const pinError=await applyPinLocations(details,getPinLocation);
 if(pinError)return {error:pinError};
 const error=detailsError(details,options);
 if(error) return {error};
 const sectKey={muslim:'muslim_sect',sikh:'sikh_sect',jain:'jain_sect',christian:'christian_denomination',buddhist:'buddhist_sect'}[religionKind(religion.name)];
 if(details.sect&&sectKey&&!options[sectKey].some(o=>String(o.id)===String(details.sect))) return {error:'Invalid sect option'};
 for(const a of details.addresses||[]) {
  const rows=await query('SELECT c.id FROM tbl_city c JOIN tbl_state s ON s.id=c.state_id JOIN tbl_country co ON co.id=s.country_id WHERE c.id=? AND s.id=? AND co.id=? AND co.del=0'+(details.address_version&&details.residence_type==='india'&&a.kind!=='working'?" AND LOWER(TRIM(co.name))='india'":''),[a.city,a.state,a.country]);
  if(!rows.length) return {error:'Address city, state and country must match'};
 }
 return {details};
}
