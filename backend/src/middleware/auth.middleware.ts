// import jwt from "jsonwebtoken";
// import prisma from "../config/prisma.js";

// export async function protect(req, res, next) {
//   try {
//     const authHeader = req.headers.authorization;
//     if (!authHeader || !authHeader.startsWith("Bearer ")) {
//       return res.status(401).json({
//         success: false,
//         message: "Authorization token missing",
//       });
//     }

//     const token = authHeader.split(" ")[1];
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     const employee = await prisma.employee.findUnique({
//       where: { id: decoded.employeeId },
//       select: {
//         id: true,
//         employeeCode: true,
//         firstName: true,
//         lastName: true,
//         email: true,
//         status: true,
//         organizationId: true,
//         departmentId: true,
//         designationId: true,
//         roleId: true,
//         role: { select: { id: true, name: true, code: true } },
//       },
//     });

//     if (!employee || employee.status !== "ACTIVE") {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid or inactive employee account",
//       });
//     }

//     req.user = employee;
//     next();
//   } catch (err) {
//     return res.status(401).json({
//       success: false,
//       message: "Invalid or expired token",
//     });
//   }
// }

// export function authorizeRoles(...allowedCodes) {
//   return (req, res, next) => {
//     const currentRoleCode = req.user?.role?.code;
//     if (!currentRoleCode || !allowedCodes.includes(currentRoleCode)) {
//       return res.status(403).json({
//         success: false,
//         message: "You do not have permission to perform this action",
//       });
//     }
//     next();
//   };
// }

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AuthPayload } from "../types/express";

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized: No token provided" });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET!) as AuthPayload;
    next();
  } catch {
    return res.status(401).json({ message: "Unauthorized: Invalid or expired token" });
  }
};