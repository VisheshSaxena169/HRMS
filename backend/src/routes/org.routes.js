// src/routes/org.routes.js
import { Router } from "express";
import { createOrganization, getOrganizations,updateOfficeLocation } from "../controllers/org.controller.js";
import { protect, authorizeRoles } from "../middleware/auth.middleware.js";

const router = Router();
router.post("/", createOrganization);
router.get("/", getOrganizations);
router.patch(
  "/location",
  protect,
  authorizeRoles("ADMIN"),
  updateOfficeLocation
);
export default router;