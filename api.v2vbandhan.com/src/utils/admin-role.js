// Position roles belong to tbl_perm + tbl_tags, never the user record or an education tag ID.
export function roleFromTags(tags) {
  const names=tags.filter(t=>Number(t.idtp)===1 && Number(t.del)===0)
    .map(t=>String(t.name).trim().toLowerCase());
  return names.includes('master admin') ? 'master_admin' : names.includes('admin') ? 'admin' : 'staff';
}
