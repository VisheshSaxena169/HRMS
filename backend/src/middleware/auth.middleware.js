import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";

function normalizePermissions(rawPermissions) {
  if (!Array.isArray(rawPermissions)) return [];
  return rawPermissions.map((item) => String(item).trim().toUpperCase());
}

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authorization token missing",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const employee = await prisma.employee.findUnique({
      where: { id: decoded.employeeId },
      select: {
        id: true,
        employeeCode: true,
        firstName: true,
        lastName: true,
        email: true,
        status: true,
        organizationId: true,
        departmentId: true,
        designationId: true,
        roleId: true,
        role: {
          select: {
            id: true,
            name: true,
            code: true,
            permissions: true,
          },
        },
      },
    });

    if (!employee || employee.status !== "ACTIVE") {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive employee account",
      });
    }

    req.user = {
      ...employee,
      permissions: normalizePermissions(employee.role?.permissions),
    };

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
}

export function authorizeRoles(...allowedCodes) {
  return (req, res, next) => {
    const currentRoleCode = req.user?.role?.code;
    if (!currentRoleCode || !allowedCodes.includes(currentRoleCode)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action",
      });
    }
    next();
  };
}

export function authorizePermission(moduleName, action) {
  const requiredPermission = `${String(moduleName).trim().toUpperCase()}:${String(
    action
  )
    .trim()
    .toUpperCase()}`;

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    // Tenant ADMIN retains full access; all other roles are checked against role.permissions
    if (req.user.role?.code === "ADMIN") {
      return next();
    }

    const userPermissions = req.user.permissions || [];
    if (!userPermissions.includes(requiredPermission)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: missing ${requiredPermission} permission`,
      });
    }

    next();
  };
}