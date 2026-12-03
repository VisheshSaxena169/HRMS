// src/controllers/employee.controller.js
import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";

const safeEmployeeSelect = {
  id: true,
  employeeCode: true,
  firstName: true,
  lastName: true,
  email: true,
  status: true,
  dateOfJoining: true,
  dateOfExit: true,
  organizationId: true,
  departmentId: true,
  designationId: true,
  roleId: true,
  managerId: true,
  role: { select: { id: true, name: true, code: true } },
  department: { select: { id: true, name: true, code: true } },
  designation: { select: { id: true, title: true, level: true } },
  manager: {
    select: { id: true, employeeCode: true, firstName: true, lastName: true },
  },
  createdAt: true,
};



export async function createEmployee(req, res, next) {
  
  try {
    const {
      employeeCode,
      firstName,
      lastName,
      email,
      password,
      organizationId,
      departmentId,
      designationId,
      roleId,
      managerId,
      dateOfJoining,
    } = req.body;

    if (
      !employeeCode ||
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !organizationId ||
      !departmentId ||
      !designationId ||
      !roleId ||
      !dateOfJoining
    ) {
      return res.status(400).json({
        message:
          "employeeCode, firstName, lastName, email, password, organizationId, departmentId, designationId, roleId, and dateOfJoining are required",
      });
    }
    const [subscription, currentEmployeeCount] = await Promise.all([
  prisma.subscription.findUnique({
    where: { organizationId },
    include: { plan: true },
  }),
  prisma.employee.count({
    where: { organizationId, status: { not: "TERMINATED" } },
  }),
]);

if (subscription?.plan && currentEmployeeCount >= subscription.plan.maxEmployees) {
  return res.status(403).json({
    success: false,
    message: `Employee limit (${subscription.plan.maxEmployees}) reached for the ${subscription.plan.name} plan. Please upgrade to add more employees.`,
  });
}

    const passwordHash = await bcrypt.hash(password, 10);

    const employee = await prisma.employee.create({
      data: {
        employeeCode: employeeCode.trim().toUpperCase(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        passwordHash,
        organizationId,
        departmentId,
        designationId,
        roleId,
        managerId: managerId || null,
        dateOfJoining: new Date(dateOfJoining),
      },
      select: safeEmployeeSelect,
    });

    return res.status(201).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
}

export async function getEmployees(req, res, next) {
  try {
    const { organizationId, departmentId, roleId } = req.query;

    const employees = await prisma.employee.findMany({
      where: {
        ...(organizationId ? { organizationId: String(organizationId) } : {}),
        ...(departmentId ? { departmentId: String(departmentId) } : {}),
        ...(roleId ? { roleId: String(roleId) } : {}),
      },
      select: safeEmployeeSelect,
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ success: true, data: employees });
  } catch (err) {
    next(err);
  }
}


export async function updateEmployee(req, res, next) {
  try {
    const { id } = req.params;
    const {
      firstName,
      lastName,
      departmentId,
      designationId,
      roleId,
      managerId,
      status,
      dateOfExit,
    } = req.body;

    const existing = await prisma.employee.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    if (
      req.user?.organizationId &&
      existing.organizationId !== req.user.organizationId
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot update an employee outside your organization",
      });
    }

    const updated = await prisma.employee.update({
      where: { id },
      data: {
        ...(firstName !== undefined ? { firstName: firstName.trim() } : {}),
        ...(lastName !== undefined ? { lastName: lastName.trim() } : {}),
        ...(departmentId !== undefined ? { departmentId } : {}),
        ...(designationId !== undefined ? { designationId } : {}),
        ...(roleId !== undefined ? { roleId } : {}),
        ...(managerId !== undefined ? { managerId: managerId || null } : {}),
        ...(status !== undefined ? { status } : {}),
        ...(dateOfExit !== undefined
          ? { dateOfExit: dateOfExit ? new Date(dateOfExit) : null }
          : {}),
      },
      select: safeEmployeeSelect,
    });

    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteEmployee(req, res, next) {
  try {
    const { id } = req.params;

    const existing = await prisma.employee.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    if (
      req.user?.organizationId &&
      existing.organizationId !== req.user.organizationId
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot delete an employee outside your organization",
      });
    }

    await prisma.employee.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (err) {
    next(err);
  }
}