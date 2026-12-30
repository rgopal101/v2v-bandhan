// Add only missing columns to existing member-related tables. Never replace rows or constraints.
export const addressColumns={
 tbl_member_details:{address_version:'TINYINT NOT NULL DEFAULT 0',residence_type:"VARCHAR(10) NOT NULL DEFAULT 'india'",locality_type:"VARCHAR(10) NOT NULL DEFAULT ''",ancestral_same:'TINYINT NOT NULL DEFAULT 1'},
 tbl_member_addresses:{pin_location_id:'INT UNSIGNED NULL',office_name:'VARCHAR(255) NULL',village:'VARCHAR(255) NULL',block:'VARCHAR(255) NULL',sub_district:'VARCHAR(255) NULL',district:'VARCHAR(255) NULL',area:'VARCHAR(255) NULL',visa_status:'VARCHAR(20) NULL',privacy:"VARCHAR(20) NOT NULL DEFAULT 'interest'"}
};
export async function upgradeAddressColumns(conn){
 for(const [table,columns] of Object.entries(addressColumns)){
  const [rows]=await conn.execute(`SHOW COLUMNS FROM ${table}`);
  const existing=new Set(rows.map(r=>r.Field));
  for(const [name,type] of Object.entries(columns))if(!existing.has(name))await conn.execute(`ALTER TABLE ${table} ADD COLUMN \`${name}\` ${type}`);
 }
}
