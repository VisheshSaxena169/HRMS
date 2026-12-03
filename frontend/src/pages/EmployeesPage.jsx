// import { useEffect, useState } from "react";
// import api from "../api/client";
// import { useAuth } from "../context/AuthContext";
// import Layout from "../components/Layout";
// import { hasPermission } from "../utils/permissions";

// export default function EmployeesPage() {
//   const { user } = useAuth();
//   const orgId = user?.organizationId;
//   const canCreate = ["ADMIN", "HR"].includes(user?.role?.code);

//   const [employees, setEmployees] = useState([]);
//   const [departments, setDepartments] = useState([]);
//   const [designations, setDesignations] = useState([]);
//   const [roles, setRoles] = useState([]);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   const [form, setForm] = useState({
//     employeeCode: "",
//     firstName: "",
//     lastName: "",
//     email: "",
//     password: "",
//     departmentId: "",
//     designationId: "",
//     roleId: "",
//     managerId: "",
//     dateOfJoining: "",
//   });

//   async function loadData() {
//     if (!orgId) return;
//     const [empRes, deptRes, desgRes, roleRes] = await Promise.all([
//       api.get("/employees", { params: { organizationId: orgId } }),
//       api.get("/departments", { params: { organizationId: orgId } }),
//       api.get("/designations", { params: { organizationId: orgId } }),
//       api.get("/roles", { params: { organizationId: orgId } }),
//     ]);
//     setEmployees(empRes.data.data || []);
//     setDepartments(deptRes.data.data || []);
//     setDesignations(desgRes.data.data || []);
//     setRoles(roleRes.data.data || []);
//   }

//   useEffect(() => {
//     loadData().catch((err) => setError(err.response?.data?.message || "Failed to load employees"));
//   }, [orgId]);

//   const filteredDesignations = form.departmentId
//     ? designations.filter((d) => d.departmentId === form.departmentId)
//     : designations;

//   async function handleSubmit(e) {
//     e.preventDefault();
//     setError("");
//     setSuccess("");
//     try {
//       await api.post("/employees", {
//         ...form,
//         organizationId: orgId,
//         managerId: form.managerId || null,
//       });
//       setForm({
//         employeeCode: "",
//         firstName: "",
//         lastName: "",
//         email: "",
//         password: "",
//         departmentId: "",
//         designationId: "",
//         roleId: "",
//         managerId: "",
//         dateOfJoining: "",
//       });
//       setSuccess("Employee added successfully.");
//       loadData();
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to create employee");
//     }
//   }

//   return (
//     <Layout>
//       <div className="space-y-6">
//         <div>
//           <h1 className="text-xl font-semibold">Employees</h1>
//           <p className="text-sm text-slate-400">
//             Manage employee profiles, reporting managers, and dynamic role assignments.
//           </p>
//         </div>

//         {error && (
//           <div className="bg-red-950/70 border border-red-800 text-red-200 text-sm px-4 py-2.5 rounded-lg">
//             {error}
//           </div>
//         )}
//         {success && (
//           <div className="bg-emerald-950/70 border border-emerald-800 text-emerald-200 text-sm px-4 py-2.5 rounded-lg">
//             {success}
//           </div>
//         )}

//         {canCreate && (
//           <form
//             onSubmit={handleSubmit}
//             className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
//           >
//             <h2 className="text-sm font-medium text-indigo-300">Add New Employee</h2>
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//               <input
//                 required
//                 placeholder="Employee Code (e.g. EMP003)"
//                 value={form.employeeCode}
//                 onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
//                 className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//               />
//               <input
//                 required
//                 placeholder="First Name"
//                 value={form.firstName}
//                 onChange={(e) => setForm({ ...form, firstName: e.target.value })}
//                 className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//               />
//               <input
//                 required
//                 placeholder="Last Name"
//                 value={form.lastName}
//                 onChange={(e) => setForm({ ...form, lastName: e.target.value })}
//                 className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//               />
//               <input
//                 required
//                 type="email"
//                 placeholder="Work Email"
//                 value={form.email}
//                 onChange={(e) => setForm({ ...form, email: e.target.value })}
//                 className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//               />
//               <input
//                 required
//                 type="password"
//                 placeholder="Temporary Password"
//                 value={form.password}
//                 onChange={(e) => setForm({ ...form, password: e.target.value })}
//                 className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//               />
//               <input
//                 required
//                 type="date"
//                 value={form.dateOfJoining}
//                 onChange={(e) => setForm({ ...form, dateOfJoining: e.target.value })}
//                 className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//               />
//               <select
//                 required
//                 value={form.departmentId}
//                 onChange={(e) =>
//                   setForm({ ...form, departmentId: e.target.value, designationId: "" })
//                 }
//                 className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//               >
//                 <option value="">Select Department</option>
//                 {departments.map((d) => (
//                   <option key={d.id} value={d.id}>
//                     {d.name}
//                   </option>
//                 ))}
//               </select>
//               <select
//                 required
//                 value={form.designationId}
//                 onChange={(e) => setForm({ ...form, designationId: e.target.value })}
//                 className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//               >
//                 <option value="">Select Designation</option>
//                 {filteredDesignations.map((desg) => (
//                   <option key={desg.id} value={desg.id}>
//                     {desg.title}
//                   </option>
//                 ))}
//               </select>
//               <select
//                 required
//                 value={form.roleId}
//                 onChange={(e) => setForm({ ...form, roleId: e.target.value })}
//                 className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//               >
//                 <option value="">Select Role</option>
//                 {roles.map((r) => (
//                   <option key={r.id} value={r.id}>
//                     {r.name} ({r.code})
//                   </option>
//                 ))}
//               </select>
//               <select
//                 value={form.managerId}
//                 onChange={(e) => setForm({ ...form, managerId: e.target.value })}
//                 className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//               >
//                 <option value="">Reporting Manager (Optional)</option>
//                 {employees.map((emp) => (
//                   <option key={emp.id} value={emp.id}>
//                     {emp.firstName} {emp.lastName} ({emp.employeeCode})
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <button className="bg-indigo-600 hover:bg-indigo-500 text-sm font-medium px-4 py-2 rounded-lg">
//               Create Employee
//             </button>
//           </form>
//         )}

//         <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
//           <table className="w-full text-left text-sm">
//             <thead className="border-b border-slate-800 text-slate-400 text-xs uppercase">
//               <tr>
//                 <th className="px-4 py-3">Code</th>
//                 <th className="px-4 py-3">Employee</th>
//                 <th className="px-4 py-3">Department</th>
//                 <th className="px-4 py-3">Designation</th>
//                 <th className="px-4 py-3">Manager</th>
//                 <th className="px-4 py-3">Role</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-slate-800">
//               {employees.map((emp) => (
//                 <tr key={emp.id}>
//                   <td className="px-4 py-3 font-mono text-xs">{emp.employeeCode}</td>
//                   <td className="px-4 py-3">
//                     <div className="font-medium">
//                       {emp.firstName} {emp.lastName}
//                     </div>
//                     <div className="text-xs text-slate-400">{emp.email}</div>
//                   </td>
//                   <td className="px-4 py-3">{emp.department?.name}</td>
//                   <td className="px-4 py-3">{emp.designation?.title}</td>
//                   <td className="px-4 py-3 text-slate-300">
//                     {emp.manager ? `${emp.manager.firstName} ${emp.manager.lastName}` : "—"}
//                   </td>
//                   <td className="px-4 py-3">
//                     <span className="text-xs bg-slate-800 px-2.5 py-1 rounded">
//                       {emp.role?.name}
//                     </span>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </Layout>
//   );
// }.

import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import { hasPermission } from "../utils/permissions";

async function fetchOptionalList(url, params) {
  try {
    const res = await api.get(url, { params });
    return res.data?.data || [];
  } catch (err) {
    if (err.response?.status === 403) return [];
    throw err;
  }
}

export default function EmployeesPage() {
  const { user } = useAuth();
  const orgId = user?.organizationId;

  const canCreateEmployee = hasPermission(user, "EMPLOYEES", "CREATE");
  const canUpdateEmployee = hasPermission(user, "EMPLOYEES", "UPDATE");
  const canDeleteEmployee = hasPermission(user, "EMPLOYEES", "DELETE");
  const showActionsColumn = canUpdateEmployee || canDeleteEmployee;

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    employeeCode: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    departmentId: "",
    designationId: "",
    roleId: "",
    managerId: "",
    dateOfJoining: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    roleId: "",
    departmentId: "",
    designationId: "",
  });

  async function loadData() {
    if (!orgId) return;
    const [empRes, deptList, desgList, roleList] = await Promise.all([
      api.get("/employees", { params: { organizationId: orgId } }),
      fetchOptionalList("/departments", { organizationId: orgId }),
      fetchOptionalList("/designations", { organizationId: orgId }),
      fetchOptionalList("/roles", { organizationId: orgId }),
    ]);
    setEmployees(empRes.data.data || []);
    setDepartments(deptList);
    setDesignations(desgList);
    setRoles(roleList);
  }

  useEffect(() => {
    loadData().catch((err) =>
      setError(err.response?.data?.message || "Failed to load employees")
    );
  }, [orgId]);

  const filteredDesignations = form.departmentId
    ? designations.filter((d) => d.departmentId === form.departmentId)
    : designations;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/employees", {
        ...form,
        organizationId: orgId,
        managerId: form.managerId || null,
      });
      setForm({
        employeeCode: "",
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        departmentId: "",
        designationId: "",
        roleId: "",
        managerId: "",
        dateOfJoining: "",
      });
      setSuccess("Employee added successfully.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create employee");
    }
  }

  function startEdit(emp) {
    setError("");
    setSuccess("");
    setEditingId(emp.id);
    setEditForm({
      firstName: emp.firstName || "",
      lastName: emp.lastName || "",
      roleId: emp.roleId || emp.role?.id || "",
      departmentId: emp.departmentId || emp.department?.id || "",
      designationId: emp.designationId || emp.designation?.id || "",
    });
  }

  async function handleSaveEdit(e, id) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.patch(`/employees/${id}`, editForm);
      setEditingId(null);
      setSuccess("Employee updated successfully.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update employee");
    }
  }

  async function handleDelete(id) {
    setError("");
    setSuccess("");
    try {
      await api.delete(`/employees/${id}`);
      setSuccess("Employee deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete employee");
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold">Employees</h1>
          <p className="text-sm text-slate-400">
            Manage employee profiles, reporting managers, and dynamic role assignments.
          </p>
        </div>

        {error && (
          <div className="bg-red-950/70 border border-red-800 text-red-200 text-sm px-4 py-2.5 rounded-lg">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-emerald-950/70 border border-emerald-800 text-emerald-200 text-sm px-4 py-2.5 rounded-lg">
            {success}
          </div>
        )}

        {canCreateEmployee && (
          <form
            onSubmit={handleSubmit}
            className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
          >
            <h2 className="text-sm font-medium text-indigo-300">Add New Employee</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                required
                placeholder="Employee Code (e.g. EMP003)"
                value={form.employeeCode}
                onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="First Name"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Last Name"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Work Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                type="password"
                placeholder="Temporary Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                type="date"
                value={form.dateOfJoining}
                onChange={(e) => setForm({ ...form, dateOfJoining: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <select
                required
                value={form.departmentId}
                onChange={(e) =>
                  setForm({ ...form, departmentId: e.target.value, designationId: "" })
                }
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <select
                required
                value={form.designationId}
                onChange={(e) => setForm({ ...form, designationId: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Select Designation</option>
                {filteredDesignations.map((desg) => (
                  <option key={desg.id} value={desg.id}>
                    {desg.title}
                  </option>
                ))}
              </select>
              <select
                required
                value={form.roleId}
                onChange={(e) => setForm({ ...form, roleId: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Select Role</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.code})
                  </option>
                ))}
              </select>
              <select
                value={form.managerId}
                onChange={(e) => setForm({ ...form, managerId: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Reporting Manager (Optional)</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.firstName} {emp.lastName} ({emp.employeeCode})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-sm font-medium px-4 py-2 rounded-lg"
            >
              Create Employee
            </button>
          </form>
        )}

        {editingId && canUpdateEmployee && (
          <form
            onSubmit={(e) => handleSaveEdit(e, editingId)}
            className="bg-slate-900 border border-indigo-500/40 rounded-xl p-5 space-y-4"
          >
            <h2 className="text-sm font-medium text-indigo-300">Edit Employee</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                required
                placeholder="First Name"
                value={editForm.firstName}
                onChange={(e) =>
                  setEditForm({ ...editForm, firstName: e.target.value })
                }
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Last Name"
                value={editForm.lastName}
                onChange={(e) =>
                  setEditForm({ ...editForm, lastName: e.target.value })
                }
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <select
                required
                value={editForm.roleId}
                onChange={(e) => setEditForm({ ...editForm, roleId: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Select Role</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.code})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-sm font-medium px-4 py-2 rounded-lg"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="bg-slate-800 hover:bg-slate-700 text-sm px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-slate-400 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3">Manager</th>
                <th className="px-4 py-3">Role</th>
                {showActionsColumn && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td className="px-4 py-3 font-mono text-xs">{emp.employeeCode}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">
                      {emp.firstName} {emp.lastName}
                    </div>
                    <div className="text-xs text-slate-400">{emp.email}</div>
                  </td>
                  <td className="px-4 py-3">{emp.department?.name}</td>
                  <td className="px-4 py-3">{emp.designation?.title}</td>
                  <td className="px-4 py-3 text-slate-300">
                    {emp.manager
                      ? `${emp.manager.firstName} ${emp.manager.lastName}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-slate-800 px-2.5 py-1 rounded">
                      {emp.role?.name}
                    </span>
                  </td>
                  {showActionsColumn && (
                    <td className="px-4 py-3 text-right space-x-2">
                      {canUpdateEmployee && (
                        <button
                          type="button"
                          onClick={() => startEdit(emp)}
                          className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded"
                        >
                          Edit
                        </button>
                      )}
                      {canDeleteEmployee && (
                        <button
                          type="button"
                          onClick={() => handleDelete(emp.id)}
                          className="text-xs bg-red-950 hover:bg-red-900 text-red-200 px-2.5 py-1 rounded"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}