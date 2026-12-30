// Run once using Plesk Node.js Run script after backing up the database.
import { upgradeAddressColumns } from '../src/utils/member-address-setup.js';
import { pool } from '../src/db.js';
import { optionTypes } from '../src/utils/member-options.js';
import { bindMemberTables } from '../src/utils/member-table-setup.js';
const definitions = {
 tbl_member_details: 'profile_id BIGINT UNSIGNED NOT NULL PRIMARY KEY, varna VARCHAR(40) NULL, sect VARCHAR(40) NULL, caste_text VARCHAR(255) NULL, sub_caste_text VARCHAR(255) NULL, gotra VARCHAR(255) NULL, shakha VARCHAR(255) NULL, kundli_required TINYINT NOT NULL DEFAULT 0, same_address TINYINT NOT NULL DEFAULT 1',
 tbl_member_addresses: "id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, profile_id BIGINT UNSIGNED NOT NULL, kind VARCHAR(20) NOT NULL, line1 VARCHAR(255) NOT NULL, line2 VARCHAR(255) NULL, country VARCHAR(40) NOT NULL, state VARCHAR(40) NOT NULL, city VARCHAR(40) NOT NULL, postal_code VARCHAR(40) NOT NULL, UNIQUE KEY profile_kind(profile_id,kind)",
 tbl_member_education: 'id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, profile_id BIGINT UNSIGNED NOT NULL, level VARCHAR(40) NOT NULL, category VARCHAR(40) NULL, course VARCHAR(255) NULL, university VARCHAR(255) NULL, status VARCHAR(40) NULL, passing_year VARCHAR(40) NULL, total_marks DECIMAL(12,2) NULL, obtained_marks DECIMAL(12,2) NULL, grade VARCHAR(40) NULL, percentage DECIMAL(6,2) NULL, KEY profile_lookup(profile_id)',
 tbl_member_occupations: 'id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, profile_id BIGINT UNSIGNED NOT NULL, type VARCHAR(40) NOT NULL, designation VARCHAR(255) NULL, department VARCHAR(255) NULL, joining_date DATE NULL, organization VARCHAR(255) NULL, income VARCHAR(100) NULL, business_name VARCHAR(255) NULL, business_category VARCHAR(255) NULL, land_details TEXT NULL, land_ownership VARCHAR(255) NULL, study_details TEXT NULL, details TEXT NULL, UNIQUE KEY profile_type(profile_id,type)'
};
const seeds={religion:['Hindu','Muslim','Sikh','Jain','Christian','Buddhist','Parsi'], education_level:['5th','10th','12th','Diploma','Graduate','Post Graduate','Ph.D. / Higher','Uneducated'], course_category:['Arts','Science','Commerce','Engineering','Medical'], course_degree:[], university:[], education_status:['Completed','Pursuing'], passing_year:Array.from({length:37},(_,i)=>String(1990+i)), occupation_type:['Government Job','Private Job','Business / Shop','Farming','Studying / Preparing for Government Job'], varna:['Brahmin','Kshatriya','Vaishya','Shudra',"Don't Know / Not Applicable"], muslim_sect:['Sunni','Shia','Others'], sikh_sect:['Jat Sikh','Ramgarhia','Khatri','Arora','Mazhabi','Others'], jain_sect:['Digambar','Shvetambar'], christian_denomination:['Catholic','Protestant','Orthodox','Pentecostal','Others'], buddhist_sect:['Mahayana','Hinayana','Vajrayana','Navayana / Neo-Buddhist']};
const conn=await pool.getConnection();
try {
 await bindMemberTables(conn);
 const [tables]=await conn.execute('SHOW TABLES');
 console.log('Inspected existing table names:', tables.length);
 await conn.execute('SHOW COLUMNS FROM tbl_member');
 await conn.execute('SHOW COLUMNS FROM tbl_tags');
 for(const [table,columns] of Object.entries(definitions)) await conn.execute(`CREATE TABLE IF NOT EXISTS ${table} (${columns}, CONSTRAINT ${table}_profile_fk FOREIGN KEY (profile_id) REFERENCES tbl_member(id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
 await upgradeAddressColumns(conn);
 await conn.beginTransaction();
 for(const [key,values] of Object.entries(seeds)) {
  const aliases=optionTypes[key];
  const [types]=await conn.execute(`SELECT id FROM tbl_tags WHERE del=0 AND name IN (${aliases.map(()=>'?').join(',')}) ORDER BY id LIMIT 1`,aliases);
  let id=types[0]?.id;
  if(!id) {const [r]=await conn.execute('INSERT INTO tbl_tags(name,idtp,idc,ord,added_by,del) VALUES (?,0,0,0,0,0)',[aliases[0]]);id=r.insertId;}
  for(const [ord,name] of values.entries()) {
   const [existing]=await conn.execute('SELECT id FROM tbl_tags WHERE idtp=? AND LOWER(TRIM(name))=LOWER(?) AND del=0 LIMIT 1',[id,name]);
   if(!existing.length) await conn.execute('INSERT INTO tbl_tags(name,idtp,idc,ord,added_by,del) VALUES (?,?,0,?,0,0)',[name,id,ord]);
  }
 }
 await conn.commit();console.log('Member tables and missing tag options are ready. Existing data was preserved.');
} catch(error) {await conn.rollback();throw error;} finally {conn.release();await pool.end();}
