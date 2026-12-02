

import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import razorpay from "../config/razorpay.js";

const isMockMode = () => process.env.USE_MOCK_PAYMENT === "true";

const DEFAULT_ROLES = [
  { name: "Admin", code: "ADMIN", isSystem: true },
  { name: "HR", code: "HR", isSystem: true },
  { name: "Manager", code: "MANAGER", isSystem: true },
  { name: "Employee", code: "EMPLOYEE", isSystem: true },
];

export async function getPlans(req, res, next) {
  try {
    const plans = await prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { priceInr: "asc" },
    });
    return res.status(200).json({ success: true, data: plans });
  } catch (err) {
    next(err);
  }
}

export async function createCheckoutOrder(req, res, next) {
  try {
    const {
      orgName,
      orgCode,
      firstName,
      lastName,
      email,
      password,
      gstin,
      planId,
    } = req.body;

    if (!orgName || !orgCode || !firstName || !lastName || !email || !password || !planId) {
      return res.status(400).json({
        success: false,
        message: "orgName, orgCode, firstName, lastName, email, password, and planId are required",
      });
    }

    const normalizedOrgCode = orgCode.trim().toUpperCase();
    const normalizedEmail = email.trim().toLowerCase();

    const [existingOrg, existingEmp, plan] = await Promise.all([
      prisma.organization.findUnique({ where: { code: normalizedOrgCode } }),
      prisma.employee.findUnique({ where: { email: normalizedEmail } }),
      prisma.plan.findUnique({ where: { id: planId } }),
    ]);

    if (existingOrg) {
      return res.status(409).json({
        success: false,
        message: "An organization with this code already exists.",
      });
    }

    if (existingEmp) {
      return res.status(409).json({
        success: false,
        message: "An employee account with this email already exists.",
      });
    }

    if (!plan || !plan.isActive) {
      return res.status(404).json({
        success: false,
        message: "Selected plan not found or inactive.",
      });
    }

    const gstInr = Math.round(plan.priceInr * 0.18);
    const totalAmountInr = plan.priceInr + gstInr;

    let orderId;
    if (isMockMode()) {
      orderId = `order_mock_${Date.now()}`;
    } else {
      const order = await razorpay.orders.create({
        amount: totalAmountInr * 100,
        currency: "INR",
        receipt: `rcpt_${normalizedOrgCode}_${Date.now()}`,
        notes: {
          orgCode: normalizedOrgCode,
          planCode: plan.code,
          email: normalizedEmail,
        },
      });
      orderId = order.id;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.pendingRegistration.create({
      data: {
        orgName: orgName.trim(),
        orgCode: normalizedOrgCode,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: normalizedEmail,
        passwordHash,
        gstin: gstin?.trim().toUpperCase() || null,
        planId: plan.id,
        gatewayOrderId: orderId,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    return res.status(201).json({
      success: true,
      data: {
        mockMode: isMockMode(),
        orderId,
        amount: totalAmountInr * 100,
        currency: "INR",
        keyId: process.env.RAZORPAY_KEY_ID || "rzp_mock_key",
        planName: plan.name,
        baseAmountInr: plan.priceInr,
        gstInr,
        totalAmountInr,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyAndProvision(req, res, next) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!razorpay_order_id) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required.",
      });
    }

    let finalPaymentId = razorpay_payment_id;

    if (isMockMode()) {
      finalPaymentId = finalPaymentId || `pay_mock_${Date.now()}`;
    } else {
      if (!razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({
          success: false,
          message: "Payment verification fields are missing.",
        });
      }

      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment signature.",
        });
      }
    }

    const pending = await prisma.pendingRegistration.findUnique({
      where: { gatewayOrderId: razorpay_order_id },
      include: { plan: true },
    });

    if (!pending) {
      return res.status(404).json({
        success: false,
        message: "Pending registration not found or already processed.",
      });
    }

    const gstInr = Math.round(pending.plan.priceInr * 0.18);
    const totalAmountInr = pending.plan.priceInr + gstInr;
    const periodEnd = new Date();
    periodEnd.setDate(periodEnd.getDate() + 30);

    const adminEmployee = await prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: pending.orgName,
          code: pending.orgCode,
        },
      });

      await tx.role.createMany({
        data: DEFAULT_ROLES.map((r) => ({
          ...r,
          organizationId: org.id,
        })),
      });

      const adminRole = await tx.role.findUnique({
        where: {
          organizationId_code: { organizationId: org.id, code: "ADMIN" },
        },
      });

      const department = await tx.department.create({
        data: {
          organizationId: org.id,
          name: "Administration",
          code: "ADMIN",
        },
      });

      const designation = await tx.designation.create({
        data: {
          organizationId: org.id,
          departmentId: department.id,
          title: "Organization Admin",
          level: "L0",
        },
      });

      const createdAdmin = await tx.employee.create({
        data: {
          employeeCode: "EMP001",
          firstName: pending.firstName,
          lastName: pending.lastName,
          email: pending.email,
          passwordHash: pending.passwordHash,
          organizationId: org.id,
          departmentId: department.id,
          designationId: designation.id,
          roleId: adminRole.id,
          dateOfJoining: new Date(),
        },
        include: {
          role: { select: { id: true, name: true, code: true } },
          organization: { select: { id: true, name: true, code: true } },
          department: { select: { id: true, name: true, code: true } },
          designation: { select: { id: true, title: true, level: true } },
        },
      });

      const subscription = await tx.subscription.create({
        data: {
          organizationId: org.id,
          planId: pending.planId,
          status: "ACTIVE",
          currentPeriodEnd: periodEnd,
        },
      });

      await tx.paymentTransaction.create({
        data: {
          organizationId: org.id,
          subscriptionId: subscription.id,
          gatewayOrderId: razorpay_order_id,
          gatewayPaymentId: finalPaymentId,
          amountInr: totalAmountInr,
          gstInr,
          status: "SUCCESS",
        },
      });

      await tx.pendingRegistration.delete({
        where: { id: pending.id },
      });

      return createdAdmin;
    });

    const token = jwt.sign(
      {
        employeeId: adminEmployee.id,
        organizationId: adminEmployee.organizationId,
        roleCode: adminEmployee.role.code,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    const { passwordHash: _, ...safeEmployee } = adminEmployee;

    return res.status(201).json({
      success: true,
      token,
      data: safeEmployee,
    });
  } catch (err) {
    next(err);
  }
}


export async function getBillingSummary(req, res, next) {
  try {
    const organizationId = req.user.organizationId;

    const [subscription, transactions, employeeCount] = await Promise.all([
      prisma.subscription.findUnique({
        where: { organizationId },
        include: { plan: true, organization: { select: { id: true, name: true, code: true } } },
      }),
      prisma.paymentTransaction.findMany({
        where: { organizationId },
        orderBy: { createdAt: "desc" },
      }),
      prisma.employee.count({
        where: { organizationId, status: { not: "TERMINATED" } },
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        subscription,
        transactions,
        usage: {
          currentEmployees: employeeCount,
          maxEmployees: subscription?.plan?.maxEmployees ?? null,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}