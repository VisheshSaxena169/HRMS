import { Router } from "express";
import {
  checkIn,
  checkOut,
  getMyAttendance,
  getOrgAttendance,
} from "../controllers/attendance.controller.js";
import { protect, authorizeRoles } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);

router.post("/check-in", checkIn);
router.post("/check-out", checkOut);
router.get("/me", getMyAttendance);
router.get("/org", authorizeRoles("ADMIN", "HR"), getOrgAttendance);

export default router;