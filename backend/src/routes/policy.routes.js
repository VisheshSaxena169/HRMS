import { Router } from "express";
import {
  createPolicy,
  getPolicies,
  updatePolicy,
  deletePolicy,
} from "../controllers/policy.controller.js";
import { authorizePermission } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", authorizePermission("POLICIES", "CREATE"), createPolicy);
router.get("/", authorizePermission("POLICIES", "READ"), getPolicies);
router.patch("/:id", authorizePermission("POLICIES", "UPDATE"), updatePolicy);
router.delete("/:id", authorizePermission("POLICIES", "DELETE"), deletePolicy);

export default router;