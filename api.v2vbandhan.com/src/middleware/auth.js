import jwt from 'jsonwebtoken';
import { query } from '../db.js';
import { fail } from '../utils/http.js';
import { roleFromTags } from '../utils/admin-role.js';
export async function currentAdmin(userId) {
 const users=await query('SELECT id,full_name,email,mobile,emp_code FROM tbl_user WHERE id=? AND del_status=0 LIMIT 1',[userId]);
 if(!users.length) return null;
 const tags=await query('SELECT t.name,t.idtp,t.del FROM tbl_perm p JOIN tbl_tags t ON t.id=p.id_for WHERE p.id_user=? AND p.uf=1',[userId]);
 return {...users[0],role:roleFromTags(tags)};
}
export function authenticate(req,res,next) {
 const match=String(req.headers.authorization||'').match(/^Bearer\s+(\S+)$/i);
 if(!match) return fail(res,401,'Authentication required');
 try {req.user=jwt.verify(match[1],process.env.JWT_SECRET,{algorithms:['HS256']}); if(!req.user || typeof req.user!=='object' || !req.user.id) return fail(res,401,'Invalid session'); next();}
 catch {return fail(res,401,'Session expired. Please sign in again.');}
}
export async function adminOnly(req,res,next) {
 // A member ID may overlap a staff ID: reject member tokens before looking up tbl_user.
 if(!req.user || !['admin','master_admin'].includes(req.user.role)) return fail(res,403,'Administrator access required');
 try {const user=await currentAdmin(req.user.id); if(!user || !['admin','master_admin'].includes(user.role)) return fail(res,403,'Administrator access required'); req.user=user; next();} catch(e){next(e);}
}
export function masterOnly(req,res,next) {
 if(req.user?.role!=='master_admin') return fail(res,403,'Master administrator access required');
 next();
}
