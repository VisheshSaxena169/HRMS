import prisma from "../config/prisma.js";

export async function createDepartment(req, res, next) {
  try {
    const { organizationId, name, code } = req.body;
    if (!organizationId || !name || !code) {
      return res.status(400).json({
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
    const { organizationId } = req.query;

    const departments = await prisma.department.findMany({
      where: organizationId ? { organizationId: String(organizationId) } : undefined,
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