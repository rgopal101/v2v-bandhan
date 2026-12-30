export const normalizeName=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g,'');
// Read-only preflight: do not repair foreign IDs by matching names or numbers.
export async function checkPinLocationLinks(conn){
 const [countries]=await conn.execute("SELECT id FROM tbl_country WHERE LOWER(TRIM(name))='india' AND del=0");
 if(countries.length!==1)throw new Error(`Expected exactly one active India country; found ${countries.length}. No location IDs were changed.`);
 const [states]=await conn.execute('SELECT id,name FROM tbl_state WHERE country_id=?',[countries[0].id]);
 if(!states.length)throw new Error(`No states reference India country ID ${countries[0].id}. Verify tbl_state.country_id against tbl_country.id. No location IDs were changed.`);
 const [bad]=await conn.execute(`SELECT c.id AS city_id,c.name AS city_name,c.state_id,c.country_id,
 s.country_id AS state_country_id,
 CASE WHEN s.id IS NULL THEN 'missing state'
 WHEN co.id IS NULL THEN 'missing country'
 ELSE 'state/city country mismatch' END AS problem
 FROM tbl_city c LEFT JOIN tbl_state s ON s.id=c.state_id
 LEFT JOIN tbl_country co ON co.id=c.country_id
 WHERE (s.id IS NULL OR co.id IS NULL OR s.country_id IS NULL OR s.country_id<>c.country_id)
 AND (c.country_id=? OR s.country_id=?)
 ORDER BY c.id LIMIT 20`,[countries[0].id,countries[0].id]);
 if(bad.length)throw new Error(`Existing city links conflict (first ${bad.length}, ordered by city ID):\n${bad.map(r=>`city_id=${r.city_id}, city=${JSON.stringify(r.city_name)}, state_id=${r.state_id}, city_country_id=${r.country_id}, state_country_id=${r.state_country_id ?? 'NULL'}: ${r.problem}`).join('\n')}\nOnly cities linked to India stop setup. Verify these IDs in tbl_city, tbl_state and tbl_country before correcting anything; do not delete cities, re-import over populated tables, or disable checks. No city or member rows changed.`);
 // Broken links outside India cannot affect the Indian directory: report them, never repair or block on them.
 const [other]=await conn.execute(`SELECT COUNT(*) AS other_total FROM tbl_city c LEFT JOIN tbl_state s ON s.id=c.state_id
 LEFT JOIN tbl_country co ON co.id=c.country_id
 WHERE (s.id IS NULL OR co.id IS NULL OR s.country_id IS NULL OR s.country_id<>c.country_id)
 AND c.country_id<>? AND (s.country_id IS NULL OR s.country_id<>?)`,[countries[0].id,countries[0].id]);
 const [count]=await conn.execute('SELECT COUNT(*) AS total FROM tbl_city');
 if(!Number(count[0].total))throw new Error('City table is empty. Verify country/state IDs before importing the supplied tbl_city.sql; do not overwrite populated tables.');
 return {countryId:countries[0].id,states,otherConflicts:Number(other[0].other_total)};
}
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
