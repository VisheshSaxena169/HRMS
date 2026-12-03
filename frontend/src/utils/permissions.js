export function getUserPermissions(user) {
  if (!user) return [];
  if (Array.isArray(user.permissions)) {
    return user.permissions.map((p) => String(p).toUpperCase());
  }
  if (Array.isArray(user.role?.permissions)) {
    return user.role.permissions.map((p) => String(p).toUpperCase());
  }
  return [];
}

export function hasPermission(user, moduleName, action) {
  if (!user) return false;
  if (user.role?.code === "ADMIN") return true;

  const required = `${String(moduleName).trim().toUpperCase()}:${String(
    action
  )
    .trim()
    .toUpperCase()}`;

  return getUserPermissions(user).includes(required);
}


// checks = [["DEPARTMENTS", "READ"], ["DEPARTMENTS", "CREATE"], ...]
export function hasAnyPermission(user, checks = []) {
  if (!user) return false;
  if (user.role?.code === "ADMIN") return true;
  return checks.some(([mod, action]) => hasPermission(user, mod, action));
}