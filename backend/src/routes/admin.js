import { Router } from 'express';
import { pool, query } from '../db.js';
import { asyncHandler, fail, ok } from '../utils/http.js';
import { authenticate, adminOnly } from '../middleware/auth.js';
const router=Router();
router.use(authenticate,adminOnly);
const TABLES = new Set(['tbl_register','tbl_profiles','tbl_user','tbl_tags','tbl_membership','tbl_plan',
 'tbl_partner_preference','tbl_profiles_follow','tbl_profiles_follow_history','tbl_remark','tbl_contact',
 'tbl_testimonials','tbl_pages','tbl_country','tbl_state','tbl_city','tbl_upload','tbl_menu','tbl_menuperm',
 'tbl_perm','tbl_userlog','who_viewed_my_profile','tbl_countrycodes','tbl_membership']);
const ident=s=>'`'+String(s).replace(/`/g,'')+'`';
async function meta(table){
 if(!TABLES.has(table)) throw Object.assign(new Error('Table is not available'),{status:404});
 const cols=await query(`SHOW COLUMNS FROM ${ident(table)}`);
 return cols;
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
 ok(res,cols.map(c=>({name:c.Field,type:c.Type,nullable:c.Null==='YES',key:c.Key,default:c.Default,extra:c.Extra})));
}));
router.get('/tables/:table',asyncHandler(async(req,res)=>{
 const table=req.params.table;
 if(['tbl_user','tbl_perm','tbl_menuperm','tbl_menu'].includes(table) && req.user.role!=='master_admin') return fail(res,403,'Master administrator access required');
 const cols=await meta(table);
 const pk=cols.find(c=>c.Key==='PRI')?.Field || 'id';
 const limit=Math.min(100,Math.max(1,Number(req.query.limit)||25));
 const page=Math.max(1,Number(req.query.page)||1), offset=(page-1)*limit;
 const search=String(req.query.search||'').trim();
 const searchable=cols.filter(c=>/char|text|enum/i.test(c.Type)).map(c=>c.Field);
 let where='',params=[];
 if(search && searchable.length){where=' WHERE '+searchable.map(c=>`${ident(c)} LIKE ?`).join(' OR ');params=searchable.map(()=>`%${search}%`);}
 const count=await query(`SELECT COUNT(*) total FROM ${ident(table)}${where}`,params);
 const visibleCols=cols.filter(c=>!['password','pass','pasvalue','pass_value'].includes(c.Field)).map(c=>ident(c.Field)).join(',');
 const rows=await query(`SELECT ${visibleCols} FROM ${ident(table)}${where} ORDER BY ${ident(pk)} DESC LIMIT ${limit} OFFSET ${offset}`,params);
 ok(res,rows,'Records loaded',{pagination:{page,limit,total:count[0].total,pages:Math.ceil(count[0].total/limit)}});
}));
router.post('/tables/:table',asyncHandler(async(req,res)=>{
 const table=req.params.table;
 if(['tbl_user','tbl_perm','tbl_menuperm','tbl_menu'].includes(table) && req.user.role!=='master_admin') return fail(res,403,'Master administrator access required');
 const cols=await meta(table), data=req.body||{};
 const allowed=cols.filter(c=>c.Field!=='id' && c.Extra!=='auto_increment' && Object.hasOwn(data,c.Field));
 if(!allowed.length) return fail(res,400,'No editable fields were supplied');
 const fields=allowed.map(c=>c.Field);
 const values=fields.map(f=>data[f] === '' ? null : data[f]);
 const [r]=await pool.execute(`INSERT INTO ${ident(table)} (${fields.map(ident).join(',')}) VALUES (${fields.map(()=>'?').join(',')})`,values);
 ok(res,{id:r.insertId},'Record created');
}));
router.put('/tables/:table/:id',asyncHandler(async(req,res)=>{
 const table=req.params.table;
 if(['tbl_user','tbl_perm','tbl_menuperm','tbl_menu'].includes(table) && req.user.role!=='master_admin') return fail(res,403,'Master administrator access required');
 const cols=await meta(table), data=req.body||{};
 const pk=cols.find(c=>c.Key==='PRI')?.Field || 'id';
 const allowed=cols.filter(c=>c.Field!==pk && c.Extra!=='auto_increment' && Object.hasOwn(data,c.Field));
 if(!allowed.length) return fail(res,400,'No editable fields were supplied');
 const fields=allowed.map(c=>c.Field), values=fields.map(f=>data[f]===''?null:data[f]);
 const [r]=await pool.execute(`UPDATE ${ident(table)} SET ${fields.map(f=>`${ident(f)}=?`).join(',')} WHERE ${ident(pk)}=?`,[...values,req.params.id]);
 ok(res,{affectedRows:r.affectedRows},'Record updated');
}));
router.delete('/tables/:table/:id',asyncHandler(async(req,res)=>{
 const table=req.params.table;
 if(['tbl_user','tbl_perm','tbl_menuperm','tbl_menu'].includes(table) && req.user.role!=='master_admin') return fail(res,403,'Master administrator access required');
 const cols=await meta(table), pk=cols.find(c=>c.Key==='PRI')?.Field||'id';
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
