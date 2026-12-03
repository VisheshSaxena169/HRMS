// // src/controllers/role.controller.js
// import prisma from "../config/prisma.js";

// export async function createRole(req, res, next) {
//   try {
//     const { organizationId, name, code, description } = req.body;
//     if (!organizationId || !name || !code) {
//       return res.status(400).json({
//         message: "organizationId, name, and code are required",
//       });
//     }

//     const role = await prisma.role.create({
//       data: {
//         organizationId,
//         name: name.trim(),
//         code: code.trim().toUpperCase().replace(/\s+/g, "_"),
//         description: description?.trim() || null,
//       },
//     });

//     return res.status(201).json({ success: true, data: role });
//   } catch (err) {
//     next(err);
//   }
// }

// export async function getRoles(req, res, next) {
//   try {
//     const { organizationId } = req.query;

//     const roles = await prisma.role.findMany({
//       where: organizationId ? { organizationId: String(organizationId) } : undefined,
//       orderBy: { createdAt: "asc" },
//     });

//     return res.status(200).json({ success: true, data: roles });
//   } catch (err) {
//     next(err);
//   }
// }


import prisma from "../config/prisma.js";

const MODULES = [
  "EMPLOYEES",
  "ATTENDANCE",
  "DEPARTMENTS",
  "DESIGNATIONS",
  "ROLES",
  "BILLING",
];

const ACTIONS = ["CREATE", "READ", "UPDATE", "DELETE"];

const ALLOWED_PERMISSIONS = new Set(
  MODULES.flatMap((mod) => ACTIONS.map((action) => `${mod}:${action}`))
);

function sanitizePermissions(rawPermissions) {
  if (rawPermissions === undefined) return { valid: true, value: undefined };
  if (!Array.isArray(rawPermissions)) {
    return { valid: false, message: "permissions must be an array of strings" };
  }

  const normalized = [
    ...new Set(
      rawPermissions
        .map((item) => String(item).trim().toUpperCase())
        .filter((perm) => perm && !perm.startsWith("ORGANIZATION:"))
    ),
  ];

  const invalid = normalized.filter((perm) => !ALLOWED_PERMISSIONS.has(perm));
  if (invalid.length > 0) {
    return {
      valid: false,
      message: `Invalid permission(s): ${invalid.join(", ")}`,
    };
  }

  return { valid: true, value: normalized };
}

export async function createRole(req, res, next) {
  try {
    const {
      organizationId: bodyOrgId,
      name,
      code,
      description,
      permissions = [],
    } = req.body;

    const organizationId = req.user?.organizationId || bodyOrgId;

    if (!organizationId || !name || !code) {
      return res.status(400).json({
        success: false,
        message: "organizationId, name, and code are required",
      });
    }

    const parsedPerms = sanitizePermissions(permissions);
    if (!parsedPerms.valid) {
      return res.status(400).json({
        success: false,
        message: parsedPerms.message,
      });
    }

    const role = await prisma.role.create({
      data: {
        organizationId,
        name: name.trim(),
        code: code.trim().toUpperCase().replace(/\s+/g, "_"),
        description: description?.trim() || null,
        permissions: parsedPerms.value ?? [],
      },
    });

    return res.status(201).json({ success: true, data: role });
  } catch (err) {
    next(err);
  }
}

export async function getRoles(req, res, next) {
  try {
    const orgId = req.query.organizationId
      ? String(req.query.organizationId)
      : req.user?.organizationId;

    const roles = await prisma.role.findMany({
      where: orgId ? { organizationId: orgId } : undefined,
      orderBy: { createdAt: "asc" },
    });

    return res.status(200).json({ success: true, data: roles });
  } catch (err) {
    next(err);
  }
}

export async function updateRolePermissions(req, res, next) {
  try {
    const { id } = req.params;
    const { permissions, name, description } = req.body;

    const parsedPerms = sanitizePermissions(permissions);
    if (!parsedPerms.valid) {
      return res.status(400).json({
        success: false,
        message: parsedPerms.message,
      });
    }

    const existing = await prisma.role.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    if (
      req.user?.organizationId &&
      existing.organizationId !== req.user.organizationId
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot modify a role outside your organization",
      });
    }

    const updated = await prisma.role.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(description !== undefined
          ? { description: description?.trim() || null }
          : {}),
        ...(parsedPerms.value !== undefined
          ? { permissions: parsedPerms.value }
          : {}),
      },
    });

    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}