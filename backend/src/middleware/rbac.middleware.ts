import { Request, Response, NextFunction } from "express";

export const requirePermission = (moduleName: string, action: "create" | "read" | "update" | "delete") => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const role = await req.db!.role.findUnique({
      where: { id: req.user!.roleId },
      select: { permissions: true },
    });

    const permissions = (role?.permissions as Record<string, string[]>) || {};
    const allowedActions = permissions[moduleName] || [];

    if (!allowedActions.includes(action) && !allowedActions.includes("*")) {
      return res.status(403).json({ message: "Forbidden: Insufficient permissions" });
    }

    next();
  };
};