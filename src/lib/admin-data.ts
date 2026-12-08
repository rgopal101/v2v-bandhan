export type AdminColumn = { name: string; type: string; nullable: boolean; key: string; default: unknown; extra: string; editable?: boolean };
export type AdminRow = Record<string, unknown>;
export const sensitiveFields = new Set(["password", "pass", "pasvalue", "pass_value", "any_otp"]);
export function editableColumns(columns: AdminColumn[]) {
  return columns.filter(c => c.key !== "PRI" && !c.extra?.includes("auto_increment") && !c.extra?.includes("GENERATED") && !sensitiveFields.has(c.name) && c.editable !== false);
}
export function enumValues(type: string) {
  if (!type.startsWith("enum(")) return [];
  return Array.from(type.matchAll(/'((?:[^'\\]|\\.)*)'/g), m => m[1].replace(/\\'/g, "'"));
}
export function recordPayload(columns: AdminColumn[], form: AdminRow) {
  return Object.fromEntries(editableColumns(columns).filter(c => Object.hasOwn(form, c.name)).map(c => {
    const value = form[c.name];
    if (value === "" && c.nullable) return [c.name, null];
    return [c.name, value];
  }));
}