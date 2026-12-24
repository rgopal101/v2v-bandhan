// Stop the Node app and back up the database before running in Plesk.
import { pool } from '../src/db.js';
import { bindMemberTables } from '../src/utils/member-table-setup.js';
const conn = await pool.getConnection();
try {
  const count = await bindMemberTables(conn);
  console.log(`tbl_member is ready; ${count} related constraints updated. Existing rows and files were preserved.`);
} finally {
  conn.release();
  await pool.end();
}