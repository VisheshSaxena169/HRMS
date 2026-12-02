import prisma from "../config/prisma.js";

const DEFAULT_ROLES = [
  { name: "Admin", code: "ADMIN", isSystem: true },
  { name: "HR", code: "HR", isSystem: true },
  { name: "Manager", code: "MANAGER", isSystem: true },
  { name: "Employee", code: "EMPLOYEE", isSystem: true },
];

export async function createOrganization(req, res, next) {
  try {
    const { name, code } = req.body;
    if (!name || !code) {
      return res.status(400).json({ message: "name and code are required" });
    }

    const normalizedCode = code.trim().toUpperCase();

    const org = await prisma.$transaction(async (tx) => {
      const createdOrg = await tx.organization.create({
        data: { name: name.trim(), code: normalizedCode },
      });

      await tx.role.createMany({
        data: DEFAULT_ROLES.map((r) => ({
          ...r,
          organizationId: createdOrg.id,
        })),
      });

      return tx.organization.findUnique({
        where: { id: createdOrg.id },
        include: { roles: true, departments: true },
      });
    });

    return res.status(201).json({ success: true, data: org });
  } catch (err) {
    next(err);
  }
}

export async function getOrganizations(req, res, next) {
  try {
    const where = req.user?.organizationId ? { id: req.user.organizationId } : {};

    const orgs = await prisma.organization.findMany({
      where,
      include: { departments: true, roles: true },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ success: true, data: orgs });
  } catch (err) {
    next(err);
  }
}

export async function updateOfficeLocation(req, res, next) {
  try {
    const organizationId = req.user.organizationId;
    const {
      officeLatitude,
      officeLongitude,
      geofenceRadiusMeters = 500,
    } = req.body;

    const lat = Number(officeLatitude);
    const lng = Number(officeLongitude);
    const radius = Number(geofenceRadiusMeters) || 500;

    if (
      Number.isNaN(lat) ||
      Number.isNaN(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid officeLatitude and officeLongitude are required.",
      });
    }

    const updatedOrg = await prisma.organization.update({
      where: { id: organizationId },
      data: {
        officeLatitude: lat,
        officeLongitude: lng,
        geofenceRadiusMeters: radius,
      },
    });

    return res.status(200).json({ success: true, data: updatedOrg });
  } catch (err) {
    next(err);
  }
}