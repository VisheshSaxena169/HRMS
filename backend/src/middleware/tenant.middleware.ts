import { Request, Response, NextFunction } from "express";
import { getTenantPrisma } from "../lib/prisma";

export const tenantContext = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user?.tenantId) {
    return res.status(403).json({ message: "Tenant context missing" });
  }
  req.db = getTenantPrisma(req.user.tenantId);
  next();
};