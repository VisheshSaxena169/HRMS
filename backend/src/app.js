import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import orgRoutes from "./routes/org.routes.js";
import departmentRoutes from "./routes/department.routes.js";
import roleRoutes from "./routes/role.routes.js";
import designationRoutes from "./routes/designation.routes.js";
import employeeRoutes from "./routes/employee.routes.js";
import { protect, authorizeRoles } from "./middleware/auth.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";
import billingRoutes from "./routes/billing.routes.js";
import attendanceRoutes from "./routes/attendance.route.js";
import policyRoutes from "./routes/policy.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "hrms-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/organizations", orgRoutes);
// Example: protect role, department, designation, and employee creation
app.use("/api/roles", protect, roleRoutes);
app.use("/api/departments", protect, departmentRoutes);
app.use("/api/designations", protect, designationRoutes);
app.use("/api/employees", protect, employeeRoutes); 
app.use("/api/attendance", attendanceRoutes);
app.use("/api/policies", protect, policyRoutes);


app.use(errorHandler);

export default app;