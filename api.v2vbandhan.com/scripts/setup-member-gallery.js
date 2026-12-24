// Non-destructive, repeatable setup; run after a database backup.
import { pool } from '../src/db.js';
import { bindMemberTables } from '../src/utils/member-table-setup.js';
const conn=await pool.getConnection();
try {
 await bindMemberTables(conn);
 await conn.execute(`CREATE TABLE IF NOT EXISTS tbl_member_gallery (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 member_id BIGINT UNSIGNED NOT NULL,image_name VARCHAR(255) NOT NULL,image_path VARCHAR(1000) NOT NULL,
 filename VARCHAR(255) NOT NULL,storage_kind VARCHAR(20) NOT NULL DEFAULT 'managed',
 is_featured TINYINT NOT NULL DEFAULT 0, display_order INT NOT NULL DEFAULT 0,
 featured_slot TINYINT GENERATED ALWAYS AS (CASE WHEN is_featured=1 THEN 1 ELSE NULL END) STORED,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY one_featured(member_id,featured_slot), KEY member_order(member_id,display_order),
 CONSTRAINT member_gallery_profile_fk FOREIGN KEY(member_id) REFERENCES tbl_member(id)
 ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
 // Retain legacy paths exactly. Never copy, overwrite or delete historical files.
 const [members]=await conn.execute('SELECT id,profile_photo,gallery_photos FROM tbl_member');
 for(const member of members) {
  await conn.beginTransaction();
  await conn.execute('SELECT id FROM tbl_member WHERE id=? FOR UPDATE',[member.id]);
  const [existing]=await conn.execute('SELECT id FROM tbl_member_gallery WHERE member_id=? LIMIT 1',[member.id]);
  if(!existing.length) {
   let gallery=[];try{const parsed=JSON.parse(member.gallery_photos||'[]');gallery=Array.isArray(parsed)?parsed:[];}catch{gallery=String(member.gallery_photos||'').split(',');}
   const paths=[...new Set([member.profile_photo,...gallery].filter(v=>typeof v==='string'&&v.trim()).map(v=>v.trim()))];
   for(const [order,imagePath] of paths.entries()) await conn.execute("INSERT INTO tbl_member_gallery(member_id,image_name,image_path,filename,storage_kind,is_featured,display_order) VALUES (?,?,?,?, 'legacy',?,?)",[member.id,imagePath.split('/').pop().slice(0,255),imagePath,'',Number(imagePath===member.profile_photo),order]);
  }
  await conn.commit();
 }
 console.log('Member gallery is ready. Legacy image paths and member data were preserved.');
} catch(e){await conn.rollback();throw e;}finally{conn.release();await pool.end();}
