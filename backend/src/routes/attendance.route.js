import { Router } from "express";
import {
  checkIn,
  checkOut,
  getMyAttendance,
  getOrgAttendance,
  updateEmployeeAttendance,
  getAttendanceLogs,
} from "../controllers/attendance.controller.js";
import { protect, authorizePermission,} from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);

router.post("/check-in", checkIn);
router.post("/check-out", checkOut);
router.get("/me", getMyAttendance);
router.get("/org", authorizePermission("ATTENDANCE", "READ"), getOrgAttendance);
router.get("/logs", authorizePermission("ATTENDANCE", "READ"), getAttendanceLogs);
router.patch(
  "/:id",
  authorizePermission("ATTENDANCE", "UPDATE"),
  updateEmployeeAttendance
);

export default router;