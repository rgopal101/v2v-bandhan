import {query} from '../db.js';
const columns='id,pincode,office_name,office_type,delivery_status,village_name,block_name,sub_district_name,district_name,state_name,state_id,city_id';
export async function search(pincode,search='') {
 return query(`SELECT ${columns} FROM tbl_india_pincode WHERE pincode=? AND (office_name LIKE ? OR village_name LIKE ?) ORDER BY office_name,id`,[pincode,`%${search}%`,`%${search}%`]);
}
export async function get(id,pincode){return (await query(`SELECT ${columns} FROM tbl_india_pincode WHERE id=? AND pincode=? LIMIT 1`,[id,pincode]))[0];}
export async function hierarchy(pincode,level,parent){
 const paths={blocks:['block_name','office_name'], 'sub-districts':['sub_district_name','block_name'],districts:['district_name','sub_district_name'],states:['state_name','district_name']};
 const [field,filter]=paths[level]||[];if(!field)throw Object.assign(new Error('Unknown location level'),{status:400});
 return query(`SELECT DISTINCT ${field} AS name FROM tbl_india_pincode WHERE pincode=? AND ${filter}=? AND ${field} IS NOT NULL AND ${field}<>'' ORDER BY ${field}`,[pincode,parent]);
}
