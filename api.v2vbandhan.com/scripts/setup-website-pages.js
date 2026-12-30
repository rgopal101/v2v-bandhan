import { pool } from '../src/db.js';
import { setupPageColumns } from '../src/utils/website-page-setup.js';
const conn=await pool.getConnection();
try { await setupPageColumns(conn); console.log('Website page and SEO columns ready. Existing page content, status, image paths and IDs unchanged.'); }
catch(error) {console.error(error.message);process.exitCode=1;}
finally {conn.release();await pool.end();}
