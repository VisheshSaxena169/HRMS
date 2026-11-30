// src/controllers/role.controller.js
import prisma from "../config/prisma.js";

export async function createRole(req, res, next) {
  try {
    const { organizationId, name, code, description } = req.body;
    if (!organizationId || !name || !code) {
      return res.status(400).json({
        message: "organizationId, name, and code are required",
      });
    }

    const role = await prisma.role.create({
      data: {
        organizationId,
        name: name.trim(),
        code: code.trim().toUpperCase().replace(/\s+/g, "_"),
        description: description?.trim() || null,
      },
    });

    return res.status(201).json({ success: true, data: role });
  } catch (err) {
    next(err);
  }
}

export async function getRoles(req, res, next) {
  try {
    const { organizationId } = req.query;

    const roles = await prisma.role.findMany({
      where: organizationId ? { organizationId: String(organizationId) } : undefined,
      orderBy: { createdAt: "asc" },
    });

    return res.status(200).json({ success: true, data: roles });
  } catch (err) {
    next(err);
  }
}