// // src/routes/role.routes.js
// import { Router } from "express";
// import { createRole, getRoles } from "../controllers/role.controller.js";

// const router = Router();
// router.post("/", createRole);
// router.get("/", getRoles);

// export default router;

import { Router } from "express";
import {
  createRole,
  getRoles,
  updateRolePermissions,
} from "../controllers/role.controller.js";
import { protect, authorizePermission } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);

router.get("/", authorizePermission("ROLES", "READ"), getRoles);
router.post("/", authorizePermission("ROLES", "CREATE"), createRole);
router.patch("/:id", authorizePermission("ROLES", "UPDATE"), updateRolePermissions);

export default router;