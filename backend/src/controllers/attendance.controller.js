import prisma from "../config/prisma.js";

function getTodayDateOnly() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const earthRadiusMeters = 6371000;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadiusMeters * c);
}

async function verifyGeofence(organizationId, latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return {
      ok: false,
      status: 400,
      message: "Location coordinates (latitude and longitude) are required.",
    };
  }

  const org = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: {
      officeLatitude: true,
      officeLongitude: true,
      geofenceRadiusMeters: true,
    },
  });

  if (org?.officeLatitude == null || org?.officeLongitude == null) {
    return {
      ok: false,
      status: 400,
      message:
        "Office location is not configured yet. Ask your Admin to set the office location.",
    };
  }

  const allowedRadius = org.geofenceRadiusMeters || 500;
  const distanceMeters = getDistanceMeters(
    lat,
    lng,
    org.officeLatitude,
    org.officeLongitude
  );

  if (distanceMeters > allowedRadius) {
    return {
      ok: false,
      status: 403,
      message: `You are ${distanceMeters}m away from the office. Attendance is only allowed within ${allowedRadius}m.`,
    };
  }

  return { ok: true, lat, lng, distanceMeters, allowedRadius };
}

export async function checkIn(req, res, next) {
  try {
    const { id: employeeId, organizationId } = req.user;
    const { latitude, longitude } = req.body;

    const geo = await verifyGeofence(organizationId, latitude, longitude);
    if (!geo.ok) {
      return res
        .status(geo.status)
        .json({ success: false, message: geo.message });
    }

    const today = getTodayDateOnly();

    const existing = await prisma.attendance.findUnique({
      where: { employeeId_date: { employeeId, date: today } },
    });

    if (existing?.checkIn) {
      return res.status(409).json({
        success: false,
        message: "You have already checked in today.",
      });
    }

    const now = new Date();

    const record = await prisma.attendance.upsert({
      where: { employeeId_date: { employeeId, date: today } },
      update: {
        checkIn: now,
        checkInLat: geo.lat,
        checkInLng: geo.lng,
        checkInDistanceMeters: geo.distanceMeters,
        status: "PRESENT",
      },
      create: {
        organizationId,
        employeeId,
        date: today,
        checkIn: now,
        checkInLat: geo.lat,
        checkInLng: geo.lng,
        checkInDistanceMeters: geo.distanceMeters,
        status: "PRESENT",
      },
    });

    return res.status(201).json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
}

export async function checkOut(req, res, next) {
  try {
    const { id: employeeId, organizationId } = req.user;
    const { latitude, longitude } = req.body;

    const geo = await verifyGeofence(organizationId, latitude, longitude);
    if (!geo.ok) {
      return res
        .status(geo.status)
        .json({ success: false, message: geo.message });
    }

    const today = getTodayDateOnly();

    const existing = await prisma.attendance.findUnique({
      where: { employeeId_date: { employeeId, date: today } },
    });

    if (!existing || !existing.checkIn) {
      return res.status(400).json({
        success: false,
        message: "You must check in before checking out.",
      });
    }

    if (existing.checkOut) {
      return res.status(409).json({
        success: false,
        message: "You have already checked out today.",
      });
    }

    const now = new Date();
    const totalMinutes = Math.max(
      1,
      Math.round((now.getTime() - new Date(existing.checkIn).getTime()) / 60000)
    );

    const updated = await prisma.attendance.update({
      where: { id: existing.id },
      data: {
        checkOut: now,
        checkOutLat: geo.lat,
        checkOutLng: geo.lng,
        checkOutDistanceMeters: geo.distanceMeters,
        totalMinutes,
        status: totalMinutes < 240 ? "HALF_DAY" : "PRESENT",
      },
    });

    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function getMyAttendance(req, res, next) {
  try {
    const { id: employeeId } = req.user;
    const today = getTodayDateOnly();

    const [todayRecord, history] = await Promise.all([
      prisma.attendance.findUnique({
        where: { employeeId_date: { employeeId, date: today } },
      }),
      prisma.attendance.findMany({
        where: { employeeId },
        orderBy: { date: "desc" },
        take: 30,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: { today: todayRecord, history },
    });
  } catch (err) {
    next(err);
  }
}

export async function getOrgAttendance(req, res, next) {
  try {
    const { organizationId } = req.user;
    const dateParam = req.query.date;
    const targetDate = dateParam
      ? new Date(`${dateParam}T00:00:00.000Z`)
      : getTodayDateOnly();

    const records = await prisma.attendance.findMany({
      where: { organizationId, date: targetDate },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            department: { select: { name: true } },
            designation: { select: { title: true } },
          },
        },
      },
      orderBy: { checkIn: "asc" },
    });

    return res.status(200).json({ success: true, data: records });
  } catch (err) {
    next(err);
  }
}

export async function updateEmployeeAttendance(req, res, next) {
  try {
    const { id } = req.params;
    const { checkIn, checkOut, status, remarks, reason } = req.body;
    const editorId = req.user.id;
    const organizationId = req.user.organizationId;

    if (!reason || !String(reason).trim()) {
      return res.status(400).json({
        success: false,
        message: "A reason is required when editing an employee's attendance.",
      });
    }

    const existing = await prisma.attendance.findUnique({
      where: { id },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            department: { select: { name: true } },
            designation: { select: { title: true } },
          },
        },
      },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found.",
      });
    }

    if (organizationId && existing.organizationId !== organizationId) {
      return res.status(403).json({
        success: false,
        message: "Cannot edit attendance outside your organization.",
      });
    }

    if (existing.employeeId === editorId) {
      return res.status(403).json({
        success: false,
        message: "You cannot edit your own attendance record.",
      });
    }

    const nextCheckIn =
      checkIn !== undefined
        ? checkIn
          ? new Date(checkIn)
          : null
        : existing.checkIn;

    const nextCheckOut =
      checkOut !== undefined
        ? checkOut
          ? new Date(checkOut)
          : null
        : existing.checkOut;

    if (
      nextCheckIn &&
      Number.isNaN(new Date(nextCheckIn).getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid checkIn timestamp.",
      });
    }

    if (
      nextCheckOut &&
      Number.isNaN(new Date(nextCheckOut).getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid checkOut timestamp.",
      });
    }

    let nextTotalMinutes = existing.totalMinutes;
    if (nextCheckIn && nextCheckOut) {
      const diffMins = Math.round(
        (new Date(nextCheckOut).getTime() - new Date(nextCheckIn).getTime()) /
          60000
      );
      if (diffMins < 0) {
        return res.status(400).json({
          success: false,
          message: "Check-out time cannot be earlier than check-in time.",
        });
      }
      nextTotalMinutes = Math.max(1, diffMins);
    } else if (checkIn !== undefined || checkOut !== undefined) {
      nextTotalMinutes = null;
    }

    const nextStatus = status !== undefined ? status : existing.status;
    const nextRemarks = remarks !== undefined ? remarks?.trim() || null : existing.remarks;

    const previousValues = {
      checkIn: existing.checkIn,
      checkOut: existing.checkOut,
      totalMinutes: existing.totalMinutes,
      status: existing.status,
      remarks: existing.remarks,
    };

    const newValues = {
      checkIn: nextCheckIn,
      checkOut: nextCheckOut,
      totalMinutes: nextTotalMinutes,
      status: nextStatus,
      remarks: nextRemarks,
    };

    const result = await prisma.$transaction(async (tx) => {
      const updatedRecord = await tx.attendance.update({
        where: { id },
        data: {
          checkIn: nextCheckIn,
          checkOut: nextCheckOut,
          totalMinutes: nextTotalMinutes,
          status: nextStatus,
          remarks: nextRemarks,
        },
        include: {
          employee: {
            select: {
              id: true,
              employeeCode: true,
              firstName: true,
              lastName: true,
              department: { select: { name: true } },
              designation: { select: { title: true } },
            },
          },
        },
      });

      const auditLog = await tx.attendanceAuditLog.create({
        data: {
          organizationId: existing.organizationId,
          attendanceId: id,
          editedById: editorId,
          previousValues,
          newValues,
          reason: String(reason).trim(),
        },
        include: {
          editedBy: {
            select: {
              id: true,
              employeeCode: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      return { updatedRecord, auditLog };
    });

    return res.status(200).json({
      success: true,
      data: result.updatedRecord,
      auditLog: result.auditLog,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAttendanceLogs(req, res, next) {
  try {
    const { organizationId } = req.user;
    const { attendanceId, date } = req.query;

    const where = {
      organizationId,
      ...(attendanceId ? { attendanceId: String(attendanceId) } : {}),
      ...(date
        ? {
            attendance: {
              is: {
                date: new Date(`${String(date)}T00:00:00.000Z`),
              },
            },
          }
        : {}),
    };

    const logs = await prisma.attendanceAuditLog.findMany({
      where,
      include: {
        editedBy: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
          },
        },
        attendance: {
          select: {
            id: true,
            date: true,
            employee: {
              select: {
                id: true,
                employeeCode: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return res.status(200).json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
}