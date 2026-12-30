import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {parse} from 'csv-parse/sync';
import {pool} from '../src/db.js';
import {pinRecord,pinTableSQL,preflightPinTables,checkPinLocationLinks} from '../src/utils/pincode-import.js';
import {upgradeAddressColumns} from '../src/utils/member-address-setup.js';
// Reproducible mirror of the data.gov.in Department of Posts directory, NOT a live API.
const source='https://raw.githubusercontent.com/dropdevrahul/pincodes-india/d817d3e652e8167a70507350d9a8e4acda9113ef/pincode.csv';
const checksum='84af12fa29adddedfa9addcf46546000d89d2e2899b2993dc88050fafc8861e2';
let conn;
try{
 conn=await pool.getConnection();
 const {countryId,states,otherConflicts}=await checkPinLocationLinks(conn);
 if(otherConflicts)console.warn(`Note: ${otherConflicts} city row(s) outside India have a missing or mismatched state/country. They do not affect the Indian PIN directory and were left unchanged; correct them in the Cities admin page when convenient.`);
 if(process.argv.includes('--check-locations')){
 console.log(`Location links passed: India country ID ${countryId}, ${states.length} states. Read-only check; no PIN import or table changes performed.`);
 }else{
 await preflightPinTables(conn);
 let bytes;
 if(process.env.PINCODE_CSV_PATH)bytes=await readFile(process.env.PINCODE_CSV_PATH);
 else {const response=await fetch(source,{signal:AbortSignal.timeout(60000)});if(!response.ok)throw new Error('Directory download failed. Upload the verified CSV and set PINCODE_CSV_PATH.');bytes=Buffer.from(await response.arrayBuffer());}
 if(createHash('sha256').update(bytes).digest('hex')!==checksum)throw new Error('Directory checksum differs. Refusing an unverified import.');
 const raw=parse(bytes,{columns:true,bom:true,skip_empty_lines:true});
 const records=raw.map(r=>pinRecord(r,states)).filter(Boolean);if(records.length<150000)throw new Error('Incomplete PIN directory.');
 const unique=new Map(records.map(r=>[`${r.pincode}:${r.office_name.toLowerCase()}`,r]));
 await conn.execute(pinTableSQL);
 const [columns]=await conn.execute('SHOW COLUMNS FROM tbl_india_pincode');
 for(const key of ['id',...Object.keys(records[0])])if(!columns.some(c=>c.Field===key))throw new Error(`Existing tbl_india_pincode lacks ${key}; explicit migration required.`);
 // No ownership rebinding or member-row updates. Only add address metadata columns.
 await upgradeAddressColumns(conn);
 await conn.beginTransaction();
 const fields=Object.keys(records[0]);const rows=[...unique.values()];
 for(let i=0;i<rows.length;i+=500){const batch=rows.slice(i,i+500);await conn.execute(`INSERT INTO tbl_india_pincode (${fields.join(',')}) VALUES ${batch.map(()=>`(${fields.map(()=>'?').join(',')})`).join(',')} ON DUPLICATE KEY UPDATE id=id`,batch.flatMap(r=>fields.map(k=>r[k])));}
 await conn.commit();
 console.log(`PIN directory ready: ${unique.size} unique post offices processed; ${records.filter(r=>!r.state_id).length} source rows need explicit state matching. Existing city and member rows unchanged. Block/sub-district/village are not supplied by this snapshot.`);
 }
}catch(e){if(conn)await conn.rollback();console.error(e.message);process.exitCode=1;}
finally{conn?.release();await pool.end();}
