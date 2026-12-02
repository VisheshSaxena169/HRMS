import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  getPlans,
  createCheckoutOrder,
  verifyAndProvision,
  getBillingSummary
} from "../controllers/billing.controller.js";

const router = Router();

router.get("/plans", getPlans);
router.post("/create-order", createCheckoutOrder);
router.post("/verify-payment", verifyAndProvision);
router.get("/summary", protect, getBillingSummary);

export default router;