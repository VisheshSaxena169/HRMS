import prisma from "../config/prisma.js";

const VALID_CATEGORIES = new Set(["WEEKLY_OFF", "ATTENDANCE", "LEAVE", "GENERAL"]);
const VALID_DAYS = new Set([
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
]);

function toPositiveNumber(val, fallback) {
  if (val === undefined || val === null || val === "") return fallback;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

function normalizeConfig(category, rawConfig) {
  const base =
    rawConfig && typeof rawConfig === "object" && !Array.isArray(rawConfig)
      ? { ...rawConfig }
      : {};

  if (category === "WEEKLY_OFF") {
    const days = Array.isArray(base.weeklyOffDays)
      ? [
          ...new Set(
            base.weeklyOffDays
              .map((d) => String(d).trim().toUpperCase())
              .filter((d) => VALID_DAYS.has(d))
          ),
        ]
      : ["SUNDAY"];

    const pattern = ["EVERY_WEEK", "ALTERNATE_SATURDAYS"].includes(
      String(base.weeklyOffPattern || "").toUpperCase()
    )
      ? String(base.weeklyOffPattern).toUpperCase()
      : "EVERY_WEEK";

    return {
      weeklyOffDays: days.length > 0 ? days : ["SUNDAY"],
      weeklyOffPattern: pattern,
    };
  }

  if (category === "ATTENDANCE") {
    return {
      workHoursPerDay: toPositiveNumber(base.workHoursPerDay, 8),
      shiftStartTime: String(base.shiftStartTime || "09:30").trim(),
      shiftEndTime: String(base.shiftEndTime || "18:30").trim(),
      lateGraceMinutes: toPositiveNumber(base.lateGraceMinutes, 15),
      halfDayThresholdMinutes: toPositiveNumber(base.halfDayThresholdMinutes, 240),
      geofenceRadiusMeters: toPositiveNumber(base.geofenceRadiusMeters, 500),
      allowRemoteCheckIn: Boolean(base.allowRemoteCheckIn),
    };
  }

  if (category === "LEAVE") {
    return {
      annualLeaveQuota: toPositiveNumber(base.annualLeaveQuota, 18),
      sickLeaveQuota: toPositiveNumber(base.sickLeaveQuota, 6),
      casualLeaveQuota: toPositiveNumber(base.casualLeaveQuota, 6),
      maxCarryForwardDays: toPositiveNumber(base.maxCarryForwardDays, 10),
      probationPeriodDays: toPositiveNumber(base.probationPeriodDays, 90),
      allowLeaveInProbation: Boolean(base.allowLeaveInProbation),
      sandwichRuleEnabled: Boolean(base.sandwichRuleEnabled),
    };
  }

  // GENERAL HR / Org policies
  return {
    noticePeriodDays: toPositiveNumber(base.noticePeriodDays, 30),
    wfhDaysPerMonth: toPositiveNumber(base.wfhDaysPerMonth, 4),
    expenseApprovalLimitInr: toPositiveNumber(base.expenseApprovalLimitInr, 5000),
    requiresManagerApproval:
      base.requiresManagerApproval === undefined
        ? true
        : Boolean(base.requiresManagerApproval),
    customRulesText: String(base.customRulesText || "").trim(),
  };
}

export async function createPolicy(req, res, next) {
  try {
    const {
      organizationId: bodyOrgId,
      title,
      category = "GENERAL",
      description,
      config = {},
      isActive = true,
    } = req.body;

    const organizationId = req.user?.organizationId || bodyOrgId;
    const normalizedCategory = String(category).trim().toUpperCase();

    if (!organizationId || !title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "organizationId and title are required",
      });
    }

    if (!VALID_CATEGORIES.has(normalizedCategory)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Allowed: ${Array.from(VALID_CATEGORIES).join(", ")}`,
      });
    }

    const policy = await prisma.policy.create({
      data: {
        organizationId,
        title: title.trim(),
        category: normalizedCategory,
        description: description?.trim() || null,
        config: normalizeConfig(normalizedCategory, config),
        isActive: Boolean(isActive),
      },
    });

    return res.status(201).json({ success: true, data: policy });
  } catch (err) {
    next(err);
  }
}

export async function getPolicies(req, res, next) {
  try {
    const orgId = req.query.organizationId
      ? String(req.query.organizationId)
      : req.user?.organizationId;
    const category = req.query.category
      ? String(req.query.category).trim().toUpperCase()
      : undefined;

    const policies = await prisma.policy.findMany({
      where: {
        ...(orgId ? { organizationId: orgId } : {}),
        ...(category && VALID_CATEGORIES.has(category) ? { category } : {}),
      },
      orderBy: [{ category: "asc" }, { createdAt: "desc" }],
    });

    return res.status(200).json({ success: true, data: policies });
  } catch (err) {
    next(err);
  }
}

export async function updatePolicy(req, res, next) {
  try {
    const { id } = req.params;
    const { title, category, description, config, isActive } = req.body;

    const existing = await prisma.policy.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Policy not found",
      });
    }

    if (
      req.user?.organizationId &&
      existing.organizationId !== req.user.organizationId
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot update a policy outside your organization",
      });
    }

    const nextCategory = category
      ? String(category).trim().toUpperCase()
      : existing.category;

    if (!VALID_CATEGORIES.has(nextCategory)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Allowed: ${Array.from(VALID_CATEGORIES).join(", ")}`,
      });
    }

    const updated = await prisma.policy.update({
      where: { id },
      data: {
        ...(title !== undefined ? { title: String(title).trim() } : {}),
        category: nextCategory,
        ...(description !== undefined
          ? { description: description?.trim() || null }
          : {}),
        ...(config !== undefined
          ? { config: normalizeConfig(nextCategory, config) }
          : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      },
    });

    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deletePolicy(req, res, next) {
  try {
    const { id } = req.params;

    const existing = await prisma.policy.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Policy not found",
      });
    }

    if (
      req.user?.organizationId &&
      existing.organizationId !== req.user.organizationId
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot delete a policy outside your organization",
      });
    }

    await prisma.policy.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: "Policy deleted successfully",
    });
  } catch (err) {
    next(err);
  }
}