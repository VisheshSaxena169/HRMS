// src/routes/org.routes.js
import { Router } from "express";
import { createOrganization, getOrganizations } from "../controllers/org.controller.js";

const router = Router();
router.post("/", createOrganization);
router.get("/", getOrganizations);

export default router;