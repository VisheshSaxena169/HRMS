import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { tenantContext } from "../../middleware/tenant.middleware";
import { requireModule } from "../../middleware/module.middleware";
import { requirePermission } from "../../middleware/rbac.middleware";

const router = Router();

router.use(authenticate, tenantContext);

router.get(
  "/",
  requireModule("core_hr"),
  requirePermission("core_hr", "read"),
  async (req, res) => {
    // Notice: NO manual `where: { tenantId }` needed — PostgreSQL RLS enforces it
    const employees = await req.db!.employee.findMany();
    res.json(employees);
  }
);

export default router;