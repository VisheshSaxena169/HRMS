import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "email and password are required",
      });
    }

    const employee = await prisma.employee.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: {
        role: { select: { id: true, name: true, code: true } },
        organization: { select: { id: true, name: true, code: true } },
        department: { select: { id: true, name: true, code: true } },
        designation: { select: { id: true, title: true, level: true } },
      },
    });

    if (!employee || employee.status !== "ACTIVE") {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, employee.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      {
        employeeId: employee.id,
        organizationId: employee.organizationId,
        roleCode: employee.role.code,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    const { passwordHash, ...safeEmployee } = employee;

    return res.status(200).json({
      success: true,
      token,
      data: safeEmployee,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    data: req.user,
  });
}