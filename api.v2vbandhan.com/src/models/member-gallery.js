import { pool, query } from '../db.js';
import { imageError, imageLimits, galleryPath } from '../utils/member-images.js';
export async function list(memberId) {return query('SELECT id,member_id,image_name,image_path,filename,storage_kind,is_featured,display_order,created_at,updated_at FROM tbl_member_gallery WHERE member_id=? ORDER BY display_order,id',[memberId]);}
export async function member(id) {return (await query('SELECT id,profile_photo,gallery_photos,photo_privacy,status,del FROM tbl_profiles WHERE id=? AND del=0 LIMIT 1',[id]))[0];}
async function syncMain(conn,id) {
 const [main]=await conn.execute('SELECT image_path FROM tbl_member_gallery WHERE member_id=? AND is_featured=1 LIMIT 1',[id]);
 await conn.execute('UPDATE tbl_profiles SET profile_photo=? WHERE id=?',[main[0]?.image_path||null,id]);
}
async function transaction(id,work) {
 const conn=await pool.getConnection();
 try {
  await conn.beginTransaction();
  const [owner]=await conn.execute('SELECT id FROM tbl_profiles WHERE id=? AND del=0 FOR UPDATE',[id]);
  if(!owner.length) throw imageError('Member not found',404);
  const result=await work(conn); await syncMain(conn,id); await conn.commit(); return result;
 } catch(error){await conn.rollback();throw error;} finally{conn.release();}
}
export async function add(id,files,featuredIndex) {
 return transaction(id,async conn=>{
  const [count]=await conn.execute('SELECT COUNT(*) total,MAX(display_order) last_order,MAX(is_featured) has_main FROM tbl_member_gallery WHERE member_id=?',[id]);
  if(Number(count[0]?.total||0)+files.length>imageLimits.maxImages) throw imageError(`A member can have at most ${imageLimits.maxImages} images`);
  if(featuredIndex!==null) await conn.execute('UPDATE tbl_member_gallery SET is_featured=0 WHERE member_id=?',[id]);
  for(const [index,file] of files.entries()) {
   const main=featuredIndex!==null?index===featuredIndex:!Number(count[0]?.has_main)&&index===0;
   await conn.execute('INSERT INTO tbl_member_gallery(member_id,image_name,image_path,filename,storage_kind,is_featured,display_order) VALUES (?,?,?,?,?,?,?)',[id,file.name,galleryPath(id,file.filename),file.filename,'managed',Number(main),Number(count[0]?.last_order??-1)+index+1]);
  }
 });
}
export async function edit(id,imageId,file) {
 return transaction(id,async conn=>{
  const [rows]=await conn.execute('SELECT * FROM tbl_member_gallery WHERE member_id=? AND id=?',[id,imageId]);
  if(!rows.length) throw imageError('Image not found',404);
  await conn.execute('UPDATE tbl_member_gallery SET image_name=?,image_path=?,filename=?,storage_kind=\'managed\' WHERE member_id=? AND id=?',[file.name,galleryPath(id,file.filename),file.filename,id,imageId]);
  return rows[0];
 });
}
export async function feature(id,imageId) {
 return transaction(id,async conn=>{
  const [rows]=await conn.execute('SELECT id FROM tbl_member_gallery WHERE member_id=? AND id=?',[id,imageId]);
  if(!rows.length) throw imageError('Image not found',404);
  await conn.execute('UPDATE tbl_member_gallery SET is_featured=0 WHERE member_id=?',[id]);
  await conn.execute('UPDATE tbl_member_gallery SET is_featured=1 WHERE member_id=? AND id=?',[id,imageId]);
 });
}
export async function remove(id,imageId) {
 return transaction(id,async conn=>{
  const [rows]=await conn.execute('SELECT * FROM tbl_member_gallery WHERE member_id=? AND id=?',[id,imageId]);
  if(!rows.length) throw imageError('Image not found',404);
  await conn.execute('DELETE FROM tbl_member_gallery WHERE member_id=? AND id=?',[id,imageId]);
  if(rows[0].is_featured) {
   const [next]=await conn.execute('SELECT id FROM tbl_member_gallery WHERE member_id=? ORDER BY display_order,id LIMIT 1',[id]);
   if(next.length) await conn.execute('UPDATE tbl_member_gallery SET is_featured=1 WHERE member_id=? AND id=?',[id,next[0].id]);
  }
  return rows[0];
 });
}
export async function reorder(id,ids) {
 return transaction(id,async conn=>{
  const [rows]=await conn.execute('SELECT id FROM tbl_member_gallery WHERE member_id=?',[id]);
  if(!Array.isArray(ids)||ids.length!==rows.length||new Set(ids.map(String)).size!==rows.length||ids.some(v=>!rows.some(r=>String(r.id)===String(v)))) throw imageError('Supply each gallery image exactly once');
  for(const [order,imageId] of ids.entries()) await conn.execute('UPDATE tbl_member_gallery SET display_order=? WHERE member_id=? AND id=?',[order,id,imageId]);
 });
}
export async function managedFile(id,filename) {return (await query("SELECT g.filename FROM tbl_member_gallery g JOIN tbl_profiles p ON p.id=g.member_id WHERE g.member_id=? AND g.filename=? AND g.storage_kind='managed' AND p.del=0 LIMIT 1",[id,filename]))[0];}
