import prisma from "../config/prisma.js";

export async function createDepartment(req, res, next) {
  try {
    const { organizationId: bodyOrgId, name, code } = req.body;
    const organizationId = req.user?.organizationId || bodyOrgId;

    if (!organizationId || !name || !code) {
      return res.status(400).json({
        success: false,
        message: "organizationId, name, and code are required",
      });
    }

    const department = await prisma.department.create({
      data: {
        organizationId,
        name: name.trim(),
        code: code.trim().toUpperCase(),
      },
      include: { organization: true },
    });

    return res.status(201).json({ success: true, data: department });
  } catch (err) {
    next(err);
  }
}

export async function getDepartments(req, res, next) {
  try {
    const orgId = req.query.organizationId
      ? String(req.query.organizationId)
      : req.user?.organizationId;

    const departments = await prisma.department.findMany({
      where: orgId ? { organizationId: orgId } : undefined,
      include: {
        organization: { select: { id: true, name: true, code: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ success: true, data: departments });
  } catch (err) {
    next(err);
  }
}

export async function updateDepartment(req, res, next) {
  try {
    const { id } = req.params;
    const { name, code } = req.body;

    const existing = await prisma.department.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    if (
      req.user?.organizationId &&
      existing.organizationId !== req.user.organizationId
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot update a department outside your organization",
      });
    }

    const updated = await prisma.department.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(code !== undefined ? { code: code.trim().toUpperCase() } : {}),
      },
      include: {
        organization: { select: { id: true, name: true, code: true } },
      },
    });

    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteDepartment(req, res, next) {
  try {
    const { id } = req.params;

    const existing = await prisma.department.findUnique({
      where: { id },
      include: {
        _count: {
          select: { employees: true, designations: true },
        },
      },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    if (
      req.user?.organizationId &&
      existing.organizationId !== req.user.organizationId
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot delete a department outside your organization",
      });
    }

    if (existing._count.employees > 0) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete department while employees are assigned to it. Reassign employees first.",
      });
    }

    if (existing._count.designations > 0) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete department while designations exist under it. Remove designations first.",
      });
    }

    await prisma.department.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: "Department deleted successfully",
    });
  } catch (err) {
    next(err);
  }
}