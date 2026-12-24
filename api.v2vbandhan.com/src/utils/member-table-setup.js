// Never infer ownership from matching numeric IDs when rebinding historical details.
const related = {
  tbl_member_details: 'profile_id',
  tbl_member_addresses: 'profile_id',
  tbl_member_education: 'profile_id',
  tbl_member_occupations: 'profile_id',
  tbl_member_gallery: 'member_id',
};
const identifier = value => '`' + String(value).replaceAll('`', '``') + '`';

export async function bindMemberTables(conn) {
  const [columns] = await conn.execute('SHOW COLUMNS FROM tbl_member');
  const id = columns.find(column => column.Field === 'id');
  if (!id || !String(id.Extra).includes('auto_increment') || !columns.some(column => column.Field === 'id_user')) {
    throw new Error('tbl_member must have an auto-incremented id and an id_user column. No tables changed.');
  }
  const [tables] = await conn.execute('SHOW TABLES');
  const present = new Set(tables.flatMap(row => Object.values(row)));
  const [keys] = await conn.execute(`SELECT TABLE_NAME, COLUMN_NAME, CONSTRAINT_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
    FROM information_schema.KEY_COLUMN_USAGE WHERE CONSTRAINT_SCHEMA=DATABASE()
    AND TABLE_NAME IN (${Object.keys(related).map(() => '?').join(',')}) AND REFERENCED_TABLE_NAME IS NOT NULL`, Object.keys(related));
  let legacyColumns;
  const changes = [];
  // Complete every safety check before issuing any ALTER (MySQL DDL auto-commits).
  for (const [table, column] of Object.entries(related)) {
    if (!present.has(table)) continue;
    const references = keys.filter(key => key.TABLE_NAME === table && key.COLUMN_NAME === column);
    if (references.length > 1 || references.some(key => !['tbl_member', 'tbl_profiles'].includes(key.REFERENCED_TABLE_NAME) || key.REFERENCED_COLUMN_NAME !== 'id')) {
      throw new Error(`${table} has an unexpected ownership constraint. No tables changed.`);
    }
    const [missing] = await conn.execute(`SELECT COUNT(*) total FROM ${identifier(table)} r LEFT JOIN tbl_member m ON m.id=r.${identifier(column)} WHERE m.id IS NULL`);
    if (Number(missing[0].total)) throw new Error(`${table} contains records without a matching tbl_member row. Restore or explicitly map their owners before setup. No tables changed.`);
    const legacy = references.find(key => key.REFERENCED_TABLE_NAME === 'tbl_profiles');
    if (legacy) {
      if (!legacyColumns) [legacyColumns] = await conn.execute('SHOW COLUMNS FROM tbl_profiles');
      const common = columns.map(c => c.Field).filter(field => field !== 'id' && legacyColumns.some(c => c.Field === field));
      for (const field of ['id_user', 'first_name', 'last_name', 'email', 'mobile_no', 'date_of_birth']) {
        if (!common.includes(field)) throw new Error('Cannot verify historical member identity. No tables changed.');
      }
      const [conflicts] = await conn.execute(`SELECT COUNT(*) total FROM ${identifier(table)} r JOIN tbl_profiles p ON p.id=r.${identifier(column)} JOIN tbl_member m ON m.id=r.${identifier(column)} WHERE NOT (${common.map(field => `(BINARY p.${identifier(field)} <=> BINARY m.${identifier(field)})`).join(' AND ')})`);
      if (Number(conflicts[0].total)) throw new Error(`${table} belongs to historical profiles that differ from tbl_member. Explicit migration is required; no tables changed.`);
    } else if (!references.length) {
      const [rows] = await conn.execute(`SELECT COUNT(*) total FROM ${identifier(table)}`);
      if (Number(rows[0].total)) throw new Error(`${table} has unverified existing ownership. No tables changed.`);
    }
    if (!references.some(key => key.REFERENCED_TABLE_NAME === 'tbl_member')) {
      const drop = legacy ? `DROP FOREIGN KEY ${identifier(legacy.CONSTRAINT_NAME)}, ` : '';
      changes.push(`ALTER TABLE ${identifier(table)} ${drop}ADD CONSTRAINT ${identifier(table + '_member_fk')} FOREIGN KEY (${identifier(column)}) REFERENCES tbl_member(id)`);
    }
  }
  for (const sql of changes) await conn.execute(sql);
  return changes.length;
}