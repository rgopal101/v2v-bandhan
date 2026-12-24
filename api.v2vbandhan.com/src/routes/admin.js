import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool, query } from '../db.js';
import { asyncHandler, fail, ok } from '../utils/http.js';
import { authenticate, adminOnly } from '../middleware/auth.js';
import { buildMenu } from '../utils/admin-menu.js';
import { pageView } from '../utils/admin-pages.js';
const router=Router();
router.use(authenticate,adminOnly);
router.get('/menu',asyncHandler(async(req,res)=>{
  const rows=await query('SELECT id,name,link,idmenu,ord,icon,del FROM tbl_menu WHERE del=0 ORDER BY ord,id');
  const grants=await query(`SELECT DISTINCT m.idpmenu,m.idmenu,m.uf FROM tbl_menuperm m
    JOIN tbl_perm p ON p.id_for=m.utype AND p.uf=1
    JOIN tbl_tags t ON t.id=p.id_for AND t.idtp=1 AND t.del=0
    WHERE p.id_user=?`,[req.user.id]);
  ok(res,buildMenu(rows,grants,req.user.role),'Menu loaded');
}));
// Tables confirmed in the supplied matri_demo SQL dump (25 tables).
// Names are allow-listed; identifiers are never accepted directly from the request.
const TABLES = new Set([
 'tbl_city','tbl_contact','tbl_country','tbl_countrycodes','tbl_login_user',
 'tbl_membership','tbl_menu','tbl_menuperm','tbl_pages','tbl_partner_preference',
 'tbl_partner_preference_follow','tbl_perm','tbl_plan','tbl_profiles',
 'tbl_profiles_follow','tbl_profiles_follow_history','tbl_register','tbl_remark',
 'tbl_state','tbl_tags','tbl_testimonials','tbl_upload','tbl_user','tbl_userlog',
 'who_viewed_my_profile'
]);
const MASTER_ONLY = new Set(['tbl_user','tbl_perm','tbl_menuperm','tbl_menu','tbl_userlog']);
const SENSITIVE = new Set(['password','pass','pasvalue','pass_value','any_otp']);
const READ_ONLY = new Set(['who_viewed_my_profile','tbl_userlog']);
const SYSTEM_FIELDS = new Set(['added_by','added_on','created_at','updated_at','last_login']);
const ident=s=>'`'+String(s).replace(/`/g,'')+'`';
function requestedView(req) {
 const view=String(req.query.view||'');
 const definition=pageView(req.params.table,view,req.user);
 if(view && !definition) throw Object.assign(new Error('Invalid admin page view'),{status:400});
 return definition;
}
function permissions(table,view) {
 const allowed=!READ_ONLY.has(table)&&!view?.readOnly;
 return {create:allowed,update:allowed,delete:allowed};
}
async function meta(table){
 if(!TABLES.has(table)) throw Object.assign(new Error('Table is not available'),{status:404});
 const cols=await query(`SHOW COLUMNS FROM ${ident(table)}`);
 return cols;
}
function assertTableAccess(table, user) {
 if (MASTER_ONLY.has(table) && user.role !== 'master_admin') {
   throw Object.assign(new Error('Master administrator access required'), { status: 403 });
 }
}
function primaryColumn(cols) {
 return cols.find(c => c.Key === 'PRI')?.Field || null;
}
router.get('/dashboard',asyncHandler(async(req,res)=>{
 const [members,active,pending,plans,employees,leads,today]=await Promise.all([
  query('SELECT COUNT(*) total FROM tbl_profiles WHERE del=0'),
  query("SELECT COUNT(*) total FROM tbl_profiles WHERE del=0 AND status='Active'"),
  query("SELECT COUNT(*) total FROM tbl_register WHERE status='Pending'"),
  query('SELECT COUNT(*) total FROM tbl_membership WHERE del=0'),
  query('SELECT COUNT(*) total FROM tbl_user WHERE del_status=0'),
  query("SELECT COUNT(*) total FROM tbl_register WHERE DATE(created_at)=CURDATE()"),
  query("SELECT COUNT(*) total FROM tbl_profiles WHERE DATE(created_at)=CURDATE()")
 ]);
 ok(res,{members:members[0].total,activeMembers:active[0].total,pendingRegistrations:pending[0].total,
  membershipPlans:plans[0].total,employees:employees[0].total,newRegistrationsToday:leads[0].total,newProfilesToday:today[0].total});
}));
router.get('/tables',asyncHandler(async(req,res)=>ok(res,[...TABLES].sort())));
router.get('/tables/:table/schema',asyncHandler(async(req,res)=>{
 const cols=await meta(req.params.table);
 assertTableAccess(req.params.table, req.user);
 const view=requestedView(req);
 ok(res,cols.map(c=>({name:c.Field,type:c.Type,nullable:c.Null==='YES',key:c.Key,default:c.Default,extra:c.Extra,editable:!SYSTEM_FIELDS.has(c.Field)})),'Schema loaded',{permissions:permissions(req.params.table,view)});
}));
router.get('/tables/:table',asyncHandler(async(req,res)=>{
 const table=req.params.table;
 assertTableAccess(table, req.user);
 const view=requestedView(req);
 const cols=await meta(table);
 const pk=primaryColumn(cols) || cols[0]?.Field;
 const limit=Math.min(100,Math.max(1,Number(req.query.limit)||25));
 const page=Math.max(1,Number(req.query.page)||1), offset=(page-1)*limit;
 const search=String(req.query.search||'').trim();
 const searchable=cols.filter(c=>/char|text|enum/i.test(c.Type)).map(c=>c.Field);
 const conditions=[],params=[];
 if(view?.where){conditions.push(view.where);params.push(...view.params);}
 if(search && searchable.length){conditions.push('('+searchable.map(c=>`${ident(c)} LIKE ?`).join(' OR ')+')');params.push(...searchable.map(()=>`%${search}%`));}
 const where=conditions.length?' WHERE '+conditions.join(' AND '):'';
 const count=await query(`SELECT COUNT(*) total FROM ${ident(table)}${where}`,params);
 const visibleCols=cols.filter(c=>!SENSITIVE.has(c.Field)).map(c=>ident(c.Field)).join(',');
 const order = primaryColumn(cols) ? ` ORDER BY ${ident(pk)} DESC` : '';
 const rows=await query(`SELECT ${visibleCols} FROM ${ident(table)}${where}${order} LIMIT ${limit} OFFSET ${offset}`,params);
 ok(res,rows,'Records loaded',{pagination:{page,limit,total:count[0].total,pages:Math.ceil(count[0].total/limit)},permissions:permissions(table,view)});
}));
router.post('/tables/:table',asyncHandler(async(req,res)=>{
 const table=req.params.table;
 assertTableAccess(table, req.user);
 const view=requestedView(req);
 if (!permissions(table,view).create) return fail(res,405,'This page is read-only');
 const cols=await meta(table), data={...(req.body||{}),...(view?.defaults||{})};
 const newPassword=table==='tbl_user'?String(data.new_password||''):'';
 delete data.new_password;
 if(table==='tbl_user' && newPassword.length<8) return fail(res,400,'A login password of at least 8 characters is required');
 if(cols.some(c=>c.Field==='added_by')) data.added_by=req.user.id;
 const allowed=cols.filter(c=>c.Extra!=='auto_increment' && !SENSITIVE.has(c.Field) && (!SYSTEM_FIELDS.has(c.Field)||c.Field==='added_by') && Object.hasOwn(data,c.Field));
 if(!allowed.length) return fail(res,400,'No editable fields were supplied');
 const fields=allowed.map(c=>c.Field);
 const values=fields.map(f=>data[f] === '' ? null : data[f]);
 if(table==='tbl_user'){fields.push('pass');values.push(await bcrypt.hash(newPassword,12));}
 const [r]=await pool.execute(`INSERT INTO ${ident(table)} (${fields.map(ident).join(',')}) VALUES (${fields.map(()=>'?').join(',')})`,values);
 ok(res,{id:r.insertId},'Record created');
}));
router.put('/tables/:table/:id',asyncHandler(async(req,res)=>{
 const table=req.params.table;
 assertTableAccess(table, req.user);
 const view=requestedView(req);
 if (!permissions(table,view).update) return fail(res,405,'This page is read-only');
 const cols=await meta(table), data=req.body||{};
 const pk=primaryColumn(cols);
 if (!pk) return fail(res,405,'This table has no single primary key and is read-only');
 const allowed=cols.filter(c=>c.Field!==pk && c.Extra!=='auto_increment' && !SENSITIVE.has(c.Field) && !SYSTEM_FIELDS.has(c.Field) && Object.hasOwn(data,c.Field));
 if(!allowed.length) return fail(res,400,'No editable fields were supplied');
 const fields=allowed.map(c=>c.Field), values=fields.map(f=>data[f]===''?null:data[f]);
 const [r]=await pool.execute(`UPDATE ${ident(table)} SET ${fields.map(f=>`${ident(f)}=?`).join(',')} WHERE ${ident(pk)}=?`,[...values,req.params.id]);
 ok(res,{affectedRows:r.affectedRows},'Record updated');
}));
router.delete('/tables/:table/:id',asyncHandler(async(req,res)=>{
 const table=req.params.table;
 assertTableAccess(table, req.user);
 const view=requestedView(req);
 if (!permissions(table,view).delete) return fail(res,405,'This page is read-only');
 const cols=await meta(table), pk=primaryColumn(cols);
 if (!pk) return fail(res,405,'This table has no single primary key and is read-only');
 const del=cols.find(c=>c.Field==='del')?'del':cols.find(c=>c.Field==='del_status')?'del_status':null;
 if(del) {const [r]=await pool.execute(`UPDATE ${ident(table)} SET ${ident(del)}=1 WHERE ${ident(pk)}=?`,[req.params.id]);return ok(res,{affectedRows:r.affectedRows},'Record moved to deleted');}
 const [r]=await pool.execute(`DELETE FROM ${ident(table)} WHERE ${ident(pk)}=?`,[req.params.id]);
 ok(res,{affectedRows:r.affectedRows},'Record deleted');
}));
router.get('/registrations',asyncHandler(async(req,res)=>{
 const status=String(req.query.status||'');
 const where=status? 'WHERE r.status=?':'';
 const rows=await query(`SELECT r.id,r.profile_id,r.first_name,r.last_name,r.email,r.mobile,r.status,r.created_at,
  c.name country_name FROM tbl_register r LEFT JOIN tbl_country c ON c.id=r.country_id ${where} ORDER BY r.id DESC LIMIT 200`,status?[status]:[]);
 ok(res,rows);
}));
router.patch('/registrations/:id/status',asyncHandler(async(req,res)=>{
 const status=String(req.body.status||'');
 if(!['Pending','Completed'].includes(status)) return fail(res,400,'Invalid registration status');
 const [r]=await pool.execute('UPDATE tbl_register SET status=? WHERE id=?',[status,req.params.id]);
 ok(res,{affectedRows:r.affectedRows},'Registration status updated');
}));
export default router;
