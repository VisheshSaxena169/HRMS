// src/controllers/designation.controller.js
import prisma from "../config/prisma.js";

export async function createDesignation(req, res, next) {
  try {
    const { organizationId, departmentId, title, level } = req.body;
    if (!organizationId || !departmentId || !title) {
      return res.status(400).json({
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
    const { departmentId, organizationId } = req.query;

    const designations = await prisma.designation.findMany({
      where: {
        ...(departmentId ? { departmentId: String(departmentId) } : {}),
        ...(organizationId ? { organizationId: String(organizationId) } : {}),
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