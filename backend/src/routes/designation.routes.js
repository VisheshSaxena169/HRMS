import { Router } from "express";
import {
  createDesignation,
  getDesignations,
  updateDesignation,
  deleteDesignation,
} from "../controllers/designation.controller.js";
import { authorizePermission } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", authorizePermission("DESIGNATIONS", "CREATE"), createDesignation);
router.get("/", authorizePermission("DESIGNATIONS", "READ"), getDesignations);
router.patch("/:id", authorizePermission("DESIGNATIONS", "UPDATE"), updateDesignation);
router.delete("/:id", authorizePermission("DESIGNATIONS", "DELETE"), deleteDesignation);

export default router;