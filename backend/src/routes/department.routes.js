import { Router } from "express";
import {
  createDepartment,
  getDepartments,
  updateDepartment,
  deleteDepartment,
} from "../controllers/department.controller.js";
import { authorizePermission } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", authorizePermission("DEPARTMENTS", "CREATE"), createDepartment);
router.get("/", authorizePermission("DEPARTMENTS", "READ"), getDepartments);
router.patch("/:id", authorizePermission("DEPARTMENTS", "UPDATE"), updateDepartment);
router.delete("/:id", authorizePermission("DEPARTMENTS", "DELETE"), deleteDepartment);

export default router;