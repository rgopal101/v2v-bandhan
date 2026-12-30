export const pageColumns = {
 short_description: 'TEXT NULL', image_alt: 'VARCHAR(255) NULL',
 seo_title: 'VARCHAR(255) NULL', seo_description: 'TEXT NULL', seo_keywords: 'TEXT NULL', canonical_url: 'TEXT NULL', meta_robots: "VARCHAR(30) NULL DEFAULT 'index,follow'",
 og_title: 'VARCHAR(255) NULL', og_description: 'TEXT NULL', og_image: 'TEXT NULL',
 twitter_card: "VARCHAR(30) NULL DEFAULT 'summary_large_image'", twitter_title: 'VARCHAR(255) NULL', twitter_description: 'TEXT NULL', twitter_image: 'TEXT NULL',
};
export async function setupPageColumns(conn) {
 const [tables]=await conn.execute("SHOW TABLES LIKE 'tbl_pages'");
 if(!tables.length) throw new Error('Existing tbl_pages is required. No table or record was replaced.');
 const [columns]=await conn.execute('SHOW COLUMNS FROM tbl_pages');
 for(const [name,type] of Object.entries(pageColumns)) {
  const existing=columns.find(column=>column.Field===name);
  if(existing) {
   if(!/^(varchar|text|mediumtext|longtext)/i.test(existing.Type)) throw new Error(`Existing ${name} has an incompatible type. Verify it before setup; existing data was not overwritten.`);
   continue;
  }
  await conn.execute(`ALTER TABLE tbl_pages ADD COLUMN \`${name}\` ${type}`);
 }
}
