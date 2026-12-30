import {pool} from '../src/db.js';
import {bindMemberTables} from '../src/utils/member-table-setup.js';
import {upgradeAddressColumns} from '../src/utils/member-address-setup.js';
const conn=await pool.getConnection();
try{await bindMemberTables(conn);await upgradeAddressColumns(conn);console.log('Family address columns ready. Existing addresses preserved. Indian PIN automation requires a real dataset.');}
finally{conn.release();await pool.end();}
