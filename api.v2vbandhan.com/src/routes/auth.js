import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { query, pool } from '../db.js';
import { asyncHandler, fail, ok } from '../utils/http.js';
import { authenticate } from '../middleware/auth.js';
const router = Router();
const safeUser = u => ({id:u.id,name:u.full_name || `${u.first_name || ''} ${u.last_name || ''}`.trim(),
  email:u.email, mobile:u.mobile, role:u.role || 'admin', emp_code:u.emp_code || null});
router.post('/login', asyncHandler(async (req,res) => {
  const username=String(req.body.username || req.body.email || '').trim();
  const password=String(req.body.password || '');
  if (!username || !password) return fail(res,400,'Email/username and password are required');
  const rows=await query(`SELECT * FROM tbl_user WHERE del_status=0 AND (uname=? OR email=?) LIMIT 1`,[username,username]);
  if (!rows.length) return fail(res,401,'Invalid username or password');
  const u=rows[0];
  let valid=false;
  if (u.pass) {
    const stored=String(u.pass);
    // Original PHP admin accounts use md5(password); newer deployments may use bcrypt.
    if (/^[a-f0-9]{32}$/i.test(stored)) valid=crypto.createHash('md5').update(password).digest('hex')===stored.toLowerCase();
    else { try { valid=await bcrypt.compare(password,stored); } catch {} }
    if (!valid) valid=stored===password;
  }
  if (!valid && u.pasvalue != null) valid=String(u.pasvalue)===password;
  if (!valid) return fail(res,401,'Invalid username or password');
  await query('UPDATE tbl_user SET last_login=NOW() WHERE id=?',[u.id]);
  const permissions=await query("SELECT id_for FROM tbl_perm WHERE id_user=? AND uf=1 AND id_for IN (114,115)",[u.id]);
  const ids=permissions.map(p=>Number(p.id_for));
  const role=ids.includes(115)?'master_admin':ids.includes(114)?'admin':'staff';
  if(role==='staff') return fail(res,403,'Your account does not have administrator access');
  const payload={id:u.id,role,name:u.full_name || '',email:u.email || ''};
  const token=jwt.sign(payload,process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN || '12h'});
  ok(res,{token,user:safeUser({...u,role})},'Login successful');
}));
router.get('/me',authenticate,asyncHandler(async(req,res)=>{
  const rows=await query('SELECT id,full_name,email,mobile,emp_code FROM tbl_user WHERE id=? AND del_status=0',[req.user.id]);
  if(!rows.length) return fail(res,404,'User not found');
  ok(res,{...rows[0],role:req.user.role});
}));
router.post('/logout',(req,res)=>ok(res,null,'Logged out'));
export default router;
