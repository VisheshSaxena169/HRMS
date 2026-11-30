// src/routes/department.routes.js
import { Router } from "express";
import { createDepartment, getDepartments } from "../controllers/department.controller.js";

const router = Router();
router.post("/", createDepartment);
router.get("/", getDepartments);

export default router;