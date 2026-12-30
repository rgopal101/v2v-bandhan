import {pool} from '../db.js';
const tables={addresses:'tbl_member_addresses',education:'tbl_member_education',occupations:'tbl_member_occupations'};
const columns={addresses:['kind','line1','line2','country','state','city','postal_code','pin_location_id','office_name','village','block','sub_district','district','area','visa_status','privacy'],education:['level','category','course','university','status','passing_year','total_marks','obtained_marks','grade','percentage'],occupations:['type','designation','department','joining_date','organization','income','business_name','business_category','land_details','land_ownership','study_details','details']};
export async function getDetails(conn,id) {
 const [meta]=await conn.execute('SELECT * FROM tbl_member_details WHERE profile_id=?',[id]);
 const result={...(meta[0] || {})};
 for(const [key,table] of Object.entries(tables)) { const [rows]=await conn.execute(`SELECT * FROM ${table} WHERE profile_id=? ORDER BY id`,[id]);result[key]=rows; }
 return result;
}
export async function saveDetails(conn,id,data) {
 const fields=['varna','sect','caste_text','sub_caste_text','gotra','shakha','kundli_required','same_address','address_version','residence_type','locality_type','ancestral_same'];
 const values=fields.map(k=>data[k]===undefined ? (['same_address','ancestral_same'].includes(k)?1:['kundli_required','address_version'].includes(k)?0:k==='residence_type'?'india':k==='locality_type'?'':null) : data[k]);
 await conn.execute(`INSERT INTO tbl_member_details(profile_id,${fields.join(',')}) VALUES (?,${fields.map(()=>'?').join(',')}) ON DUPLICATE KEY UPDATE ${fields.map(f=>`${f}=VALUES(${f})`).join(',')}`,[id,...values]);
 for(const [key,table] of Object.entries(tables)) {
  if(!Object.hasOwn(data,key)) continue;
  const fields=columns[key];
  const [existing]=await conn.execute(`SELECT id FROM ${table} WHERE profile_id=?`,[id]);
  const owned=new Set(existing.map(r=>String(r.id))),retained=new Set();
  for(const row of data[key]) {
   const values=fields.map(k=>row[k]===undefined||row[k]===''?(['line1','postal_code'].includes(k)?'':k==='privacy'?'interest':null):row[k]);
   if(row.id) {
    if(!owned.has(String(row.id))) throw Object.assign(new Error('Related record does not belong to this member'),{status:400});
    retained.add(String(row.id));
    await conn.execute(`UPDATE ${table} SET ${fields.map(k=>`${k}=?`).join(',')} WHERE id=? AND profile_id=?`,[...values,row.id,id]);
   } else await conn.execute(`INSERT INTO ${table}(profile_id,${fields.join(',')}) VALUES (?,${fields.map(()=>'?').join(',')})`,[id,...values]);
  }
  for(const old of owned) if(!retained.has(old)) await conn.execute(`DELETE FROM ${table} WHERE id=? AND profile_id=?`,[old,id]);
 }
}

export async function list(profileId) {return getDetails(pool,profileId);}
