import { query } from '../db.js';
export async function list(profileId) {return query('SELECT r.* FROM tbl_member_occupations r JOIN tbl_profiles p ON p.id=r.profile_id WHERE r.profile_id=? AND p.del=0 ORDER BY r.id',[profileId]);}
