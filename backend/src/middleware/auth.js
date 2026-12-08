import jwt from 'jsonwebtoken';
import { fail } from '../utils/http.js';
export function authenticate(req,res,next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i,'');
  if (!token) return fail(res,401,'Authentication required');
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { return fail(res,401,'Session expired. Please sign in again.'); }
}
export function adminOnly(req,res,next) {
  if (!req.user || !['admin','master_admin'].includes(req.user.role)) return fail(res,403,'Administrator access required');
  next();
}
