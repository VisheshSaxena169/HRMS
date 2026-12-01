import { getTenantPrisma } from "../lib/prisma";

export interface AuthPayload {
  userId: string;
  tenantId: string;
  roleId: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
      db?: ReturnType<typeof getTenantPrisma>;
    }
  }
}