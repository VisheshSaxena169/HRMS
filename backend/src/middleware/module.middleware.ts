import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";

export const requireModule = (moduleName: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const tenant = await prisma.tenant.findUnique({
      where: { id: req.user!.tenantId },
      select: { activeModules: true, subscriptionStatus: true },
    });

    if (!tenant || tenant.subscriptionStatus !== "ACTIVE") {
      return res.status(403).json({ message: "Subscription inactive" });
    }

    const modules = tenant.activeModules as string[];
    if (!modules.includes(moduleName)) {
      return res.status(403).json({ message: `Module '${moduleName}' is not enabled for your plan` });
    }

    next();
  };
};