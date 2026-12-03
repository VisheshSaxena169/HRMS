import prisma from "../config/prisma.js";

export async function createDesignation(req, res, next) {
  try {
    const { organizationId: bodyOrgId, departmentId, title, level } = req.body;
    const organizationId = req.user?.organizationId || bodyOrgId;

    if (!organizationId || !departmentId || !title) {
      return res.status(400).json({
        success: false,
        message: "organizationId, departmentId, and title are required",
      });
    }

    const designation = await prisma.designation.create({
      data: {
        organizationId,
        departmentId,
        title: title.trim(),
        level: level?.trim() || null,
      },
      include: {
        department: { select: { id: true, name: true, code: true } },
      },
    });

    return res.status(201).json({ success: true, data: designation });
  } catch (err) {
    next(err);
  }
}

export async function getDesignations(req, res, next) {
  try {
    const { departmentId, organizationId: queryOrgId } = req.query;
    const organizationId = queryOrgId
      ? String(queryOrgId)
      : req.user?.organizationId;

    const designations = await prisma.designation.findMany({
      where: {
        ...(departmentId ? { departmentId: String(departmentId) } : {}),
        ...(organizationId ? { organizationId } : {}),
      },
      include: {
        department: { select: { id: true, name: true, code: true } },
      },
      orderBy: { title: "asc" },
    });

    return res.status(200).json({ success: true, data: designations });
  } catch (err) {
    next(err);
  }
}

export async function updateDesignation(req, res, next) {
  try {
    const { id } = req.params;
    const { departmentId, title, level } = req.body;

    const existing = await prisma.designation.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Designation not found",
      });
    }

    if (
      req.user?.organizationId &&
      existing.organizationId !== req.user.organizationId
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot update a designation outside your organization",
      });
    }

    const updated = await prisma.designation.update({
      where: { id },
      data: {
        ...(departmentId !== undefined ? { departmentId } : {}),
        ...(title !== undefined ? { title: title.trim() } : {}),
        ...(level !== undefined ? { level: level?.trim() || null } : {}),
      },
      include: {
        department: { select: { id: true, name: true, code: true } },
      },
    });

    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteDesignation(req, res, next) {
  try {
    const { id } = req.params;

    const existing = await prisma.designation.findUnique({
      where: { id },
      include: {
        _count: {
          select: { employees: true },
        },
      },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Designation not found",
      });
    }

    if (
      req.user?.organizationId &&
      existing.organizationId !== req.user.organizationId
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot delete a designation outside your organization",
      });
    }

    if (existing._count.employees > 0) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete designation while employees are assigned to it. Reassign employees first.",
      });
    }

    await prisma.designation.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: "Designation deleted successfully",
    });
  } catch (err) {
    next(err);
  }
}