export const normalizeName=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g,'');
export function pinRecord(row,states){
 const pincode=String(row.Pincode||row.pincode||'').trim(),office_name=String(row.OfficeName||row.office_name||'').trim();
 if(!/^[1-9]\d{5}$/.test(pincode)||!office_name) return null;
 const state_name=String(row.StateName||row.state_name||'').trim();
 const matches=states.filter(s=>normalizeName(s.name)===normalizeName(state_name));
 return {pincode,office_name,office_type:row.OfficeType||row.office_type||'',delivery_status:row.Delivery||row.delivery_status||'',village_name:row.village_name||null,block_name:row.block_name||null,sub_district_name:row.sub_district_name||null,district_name:row.District||row.district_name||'',state_name,state_id:matches.length===1?matches[0].id:null,city_id:null};
}
export const pinTableSQL=`CREATE TABLE IF NOT EXISTS tbl_india_pincode (
 id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,pincode VARCHAR(6) NOT NULL,
 office_name VARCHAR(255) NOT NULL,office_type VARCHAR(30) NULL,delivery_status VARCHAR(30) NULL,
 village_name VARCHAR(255) NULL,block_name VARCHAR(255) NULL,sub_district_name VARCHAR(255) NULL,
 district_name VARCHAR(255) NOT NULL,state_name VARCHAR(255) NOT NULL,state_id MEDIUMINT UNSIGNED NULL,city_id MEDIUMINT UNSIGNED NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY pin_office(pincode,office_name),KEY pin_search(pincode),KEY district_search(district_name),KEY state_search(state_name),KEY village_search(village_name)
 ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;
export async function preflightPinTables(conn){
 const [tables]=await conn.execute('SHOW TABLES');
 for(const row of tables){const table=String(Object.values(row)[0]);if(!/^[a-zA-Z0-9_]+$/.test(table)||table==='tbl_india_pincode'||!/(pin|postal|postcode)/i.test(table))continue;
 const [columns]=await conn.execute(`SHOW COLUMNS FROM \`${table}\``);
 if(columns.some(c=>/^(pin_?code|postal_?code|postcode)$/i.test(c.Field)))throw new Error(`Existing PIN table ${table} requires explicit mapping. No duplicate directory created.`);
 }
}
