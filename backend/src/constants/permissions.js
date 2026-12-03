export const PERMISSION_MODULES = [
  "EMPLOYEES",
  "ATTENDANCE",
  "DEPARTMENTS",
  "DESIGNATIONS",
  "ROLES",
  "BILLING",
];

export const PERMISSION_ACTIONS = ["CREATE", "READ", "UPDATE", "DELETE"];

export function buildPermissionKey(moduleName, action) {
  return `${String(moduleName).toUpperCase()}:${String(action).toUpperCase()}`;
}

export function getAllPermissions() {
  return PERMISSION_MODULES.flatMap((mod) =>
    PERMISSION_ACTIONS.map((action) => buildPermissionKey(mod, action))
  );
}

