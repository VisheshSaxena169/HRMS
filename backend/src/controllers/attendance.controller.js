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