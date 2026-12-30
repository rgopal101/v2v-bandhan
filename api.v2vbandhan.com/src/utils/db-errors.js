// The database refuses NULL in some columns. Report that as a clear, fixable
// message naming the field instead of an opaque "Server error".
export function requiredFieldMessage(error) {
  if (!error || (error.errno !== 1048 && error.code !== 'ER_BAD_NULL_ERROR')) return null;
  const column = /Column '([^']+)'/.exec(String(error.sqlMessage || error.message || ''))?.[1];
  if (!column) return 'A required field is missing';
  const label = column.replace(/^id_/, '').replace(/_id$/, '').replaceAll('_', ' ').trim() || column;
  return `${label.charAt(0).toUpperCase()}${label.slice(1)} is required`;
}
