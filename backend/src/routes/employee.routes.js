// // src/routes/employee.routes.js
// import { Router } from "express";
// import { createEmployee, getEmployees } from "../controllers/employee.controller.js";

// const router = Router();
// router.post("/", createEmployee);
// router.get("/", getEmployees);

// export default router;


import { Router } from "express";
import { createEmployee, getEmployees,updateEmployee,deleteEmployee } from "../controllers/employee.controller.js";
import { protect, authorizePermission } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);

router.get("/", authorizePermission("EMPLOYEES", "READ"), getEmployees);
router.post("/", authorizePermission("EMPLOYEES", "CREATE"), createEmployee);
router.patch("/:id", authorizePermission("EMPLOYEES", "UPDATE"), updateEmployee);
router.delete("/:id", authorizePermission("EMPLOYEES", "DELETE"), deleteEmployee);

export default router;