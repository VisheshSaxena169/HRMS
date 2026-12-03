


// import { useEffect, useState } from "react";
// import api from "../api/client";
// import { useAuth } from "../context/AuthContext";
// import Layout from "../components/Layout";
// import { OfficeGeofenceCard } from "../components/OfficeGeofenceCard";
// import { hasPermission ,hasAnyPermission} from "../utils/permissions";


// const PERMISSION_MODULES = [
//   "EMPLOYEES",
//   "ATTENDANCE",
//   "DEPARTMENTS",
//   "DESIGNATIONS",
//   "ROLES",
//   "BILLING",
// ];

// const PERMISSION_ACTIONS = ["CREATE", "READ", "UPDATE", "DELETE"];

// async function fetchOptionalList(url, params) {
//   try {
//     const res = await api.get(url, { params });
//     return res.data?.data || [];
//   } catch (err) {
//     if (err.response?.status === 403) return [];
//     throw err;
//   }
// }

// function PermissionMatrix({ selected = [], onChange }) {
//   const activeSet = new Set(Array.isArray(selected) ? selected : []);

//   function togglePerm(permKey) {
//     const next = new Set(activeSet);
//     if (next.has(permKey)) {
//       next.delete(permKey);
//     } else {
//       next.add(permKey);
//     }
//     onChange(Array.from(next));
//   }

//   return (
//     <div className="overflow-x-auto border border-slate-800 rounded-lg bg-slate-950">
//       <table className="w-full text-left text-xs">
//         <thead className="border-b border-slate-800 text-slate-400 uppercase">
//           <tr>
//             <th className="px-2.5 py-2">Module</th>
//             {PERMISSION_ACTIONS.map((action) => (
//               <th key={action} className="px-2 py-2 text-center">
//                 {action.slice(0, 1) + action.slice(1).toLowerCase()}
//               </th>
//             ))}
//           </tr>
//         </thead>
//         <tbody className="divide-y divide-slate-800/80">
//           {PERMISSION_MODULES.map((mod) => (
//             <tr key={mod}>
//               <td className="px-2.5 py-1.5 font-medium text-slate-200">{mod}</td>
//               {PERMISSION_ACTIONS.map((action) => {
//                 const key = `${mod}:${action}`;
//                 return (
//                   <td key={key} className="px-2 py-1.5 text-center">
//                     <input
//                       type="checkbox"
//                       checked={activeSet.has(key)}
//                       onChange={() => togglePerm(key)}
//                       aria-label={key}
//                       className="h-3.5 w-3.5 accent-indigo-500 cursor-pointer"
//                     />
//                   </td>
//                 );
//               })}
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// }

// export default function OrgSetupPage() {
//   const { user } = useAuth();
//   const orgId = user?.organizationId;

//   const canCreateDept = hasPermission(user, "DEPARTMENTS", "CREATE");
//   const canUpdateDept = hasPermission(user, "DEPARTMENTS", "UPDATE");
//   const canDeleteDept = hasPermission(user, "DEPARTMENTS", "DELETE");

//   const canCreateDesg = hasPermission(user, "DESIGNATIONS", "CREATE");
//   const canUpdateDesg = hasPermission(user, "DESIGNATIONS", "UPDATE");
//   const canDeleteDesg = hasPermission(user, "DESIGNATIONS", "DELETE");

//   const canCreateRole = hasPermission(user, "ROLES", "CREATE");
//   const canUpdateRole = hasPermission(user, "ROLES", "UPDATE");
//   const canUpdateOrg = hasPermission(user, "ORGANIZATION", "UPDATE");

//   const showDepartmentsCard = hasAnyPermission(user, [
//   ["DEPARTMENTS", "READ"],
//   ["DEPARTMENTS", "CREATE"],
//   ["DEPARTMENTS", "UPDATE"],
//   ["DEPARTMENTS", "DELETE"],
// ]);

// const showDesignationsCard = hasAnyPermission(user, [
//   ["DESIGNATIONS", "READ"],
//   ["DESIGNATIONS", "CREATE"],
//   ["DESIGNATIONS", "UPDATE"],
//   ["DESIGNATIONS", "DELETE"],
// ]);

// const showRolesCard = hasAnyPermission(user, [
//   ["ROLES", "READ"],
//   ["ROLES", "CREATE"],
//   ["ROLES", "UPDATE"],
//   ["ROLES", "DELETE"],
// ]);


//   const [departments, setDepartments] = useState([]);
//   const [designations, setDesignations] = useState([]);
//   const [roles, setRoles] = useState([]);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   const [deptForm, setDeptForm] = useState({ name: "", code: "" });
//   const [editingDeptId, setEditingDeptId] = useState(null);
//   const [editDeptForm, setEditDeptForm] = useState({ name: "", code: "" });

//   const [desgForm, setDesgForm] = useState({ departmentId: "", title: "", level: "" });
//   const [editingDesgId, setEditingDesgId] = useState(null);
//   const [editDesgForm, setEditDesgForm] = useState({
//     departmentId: "",
//     title: "",
//     level: "",
//   });

//   const [roleForm, setRoleForm] = useState({
//     name: "",
//     code: "",
//     description: "",
//     permissions: [],
//   });

//   const [editingRole, setEditingRole] = useState(null);
//   const [editPermissions, setEditPermissions] = useState([]);
//   const [savingPerms, setSavingPerms] = useState(false);



//   async function fetchAll() {
//     if (!orgId) return;
//     const [deptList, desgList, roleList] = await Promise.all([
//       fetchOptionalList("/departments", { organizationId: orgId }),
//       fetchOptionalList("/designations", { organizationId: orgId }),
//       fetchOptionalList("/roles", { organizationId: orgId }),
//     ]);
//     setDepartments(deptList);
//     setDesignations(desgList);
//     setRoles(roleList);
//   }

//   useEffect(() => {
//     fetchAll().catch((err) =>
//       setError(err.response?.data?.message || "Failed to load setup data")
//     );
//   }, [orgId]);

//   async function handleCreateDepartment(e) {
//     e.preventDefault();
//     setError("");
//     setSuccess("");
//     try {
//       await api.post("/departments", { ...deptForm, organizationId: orgId });
//       setDeptForm({ name: "", code: "" });
//       setSuccess("Department created.");
//       await fetchAll();
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to create department");
//     }
//   }

//   function startEditDept(dept) {
//     setError("");
//     setSuccess("");
//     setEditingDeptId(dept.id);
//     setEditDeptForm({ name: dept.name || "", code: dept.code || "" });
//   }

//   async function handleSaveDept(e, id) {
//     e.preventDefault();
//     setError("");
//     setSuccess("");
//     try {
//       await api.patch(`/departments/${id}`, editDeptForm);
//       setEditingDeptId(null);
//       setSuccess("Department updated.");
//       await fetchAll();
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to update department");
//     }
//   }

//   async function handleDeleteDept(id) {
//     setError("");
//     setSuccess("");
//     try {
//       await api.delete(`/departments/${id}`);
//       if (editingDeptId === id) setEditingDeptId(null);
//       setSuccess("Department deleted.");
//       await fetchAll();
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to delete department");
//     }
//   }

//   async function handleCreateDesignation(e) {
//     e.preventDefault();
//     setError("");
//     setSuccess("");
//     try {
//       await api.post("/designations", { ...desgForm, organizationId: orgId });
//       setDesgForm({ departmentId: "", title: "", level: "" });
//       setSuccess("Designation created.");
//       await fetchAll();
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to create designation");
//     }
//   }

//   function startEditDesg(desg) {
//     setError("");
//     setSuccess("");
//     setEditingDesgId(desg.id);
//     setEditDesgForm({
//       departmentId: desg.departmentId || desg.department?.id || "",
//       title: desg.title || "",
//       level: desg.level || "",
//     });
//   }

//   async function handleSaveDesg(e, id) {
//     e.preventDefault();
//     setError("");
//     setSuccess("");
//     try {
//       await api.patch(`/designations/${id}`, editDesgForm);
//       setEditingDesgId(null);
//       setSuccess("Designation updated.");
//       await fetchAll();
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to update designation");
//     }
//   }

//   async function handleDeleteDesg(id) {
//     setError("");
//     setSuccess("");
//     try {
//       await api.delete(`/designations/${id}`);
//       if (editingDesgId === id) setEditingDesgId(null);
//       setSuccess("Designation deleted.");
//       await fetchAll();
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to delete designation");
//     }
//   }

//   async function handleCreateRole(e) {
//     e.preventDefault();
//     setError("");
//     setSuccess("");
//     try {
//       await api.post("/roles", { ...roleForm, organizationId: orgId });
//       setRoleForm({ name: "", code: "", description: "", permissions: [] });
//       setSuccess("Custom role created with permissions.");
//       await fetchAll();
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to create role");
//     }
//   }

//   function openRoleEditor(role) {
//     setError("");
//     setSuccess("");
//     setEditingRole(role);
//     setEditPermissions(Array.isArray(role?.permissions) ? role.permissions : []);
//   }

//   async function handleSaveRolePermissions(e) {
//     e.preventDefault();
//     if (!editingRole) return;
//     setError("");
//     setSuccess("");
//     setSavingPerms(true);
//     try {
//       await api.patch(`/roles/${editingRole.id}`, {
//         permissions: editPermissions,
//       });
//       setSuccess(`Updated permissions for ${editingRole.name}.`);
//       setEditingRole(null);
//       await fetchAll();
//     } catch (err) {
//       setError(
//         err.response?.data?.message || "Failed to update role permissions"
//       );
//     } finally {
//       setSavingPerms(false);
//     }
//   }

//   return (
//     <Layout>
//       <div className="space-y-6">
//         <div>
//           <h1 className="text-xl font-semibold">
//             Organization Structure & Dynamic Roles
//           </h1>
//           <p className="text-sm text-slate-400">
//             Configure departments, designations, and custom access roles with CRUD permissions.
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

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           {/* 1. Departments */}
//           <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
//             <h2 className="font-medium text-sm text-indigo-300">1. Departments</h2>
//             {canCreateDept && (
//               <form onSubmit={handleCreateDepartment} className="space-y-2.5">
//                 <input
//                   required
//                   placeholder="Department Name (e.g. Product)"
//                   value={deptForm.name}
//                   onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
//                   className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//                 />
//                 <input
//                   required
//                   placeholder="Code (e.g. PROD)"
//                   value={deptForm.code}
//                   onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
//                   className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//                 />
//                 <button
//                   type="submit"
//                   className="w-full bg-indigo-600 hover:bg-indigo-500 text-sm font-medium py-2 rounded-lg"
//                 >
//                   Add Department
//                 </button>
//               </form>
//             )}

//             <ul className="divide-y divide-slate-800 text-sm">
//               {departments.map((d) => (
//                 <li key={d.id} className="py-2 space-y-2">
//                   {editingDeptId === d.id && canUpdateDept ? (
//                     <form
//                       onSubmit={(e) => handleSaveDept(e, d.id)}
//                       className="space-y-2 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800"
//                     >
//                       <input
//                         required
//                         value={editDeptForm.name}
//                         onChange={(e) =>
//                           setEditDeptForm({ ...editDeptForm, name: e.target.value })
//                         }
//                         className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs"
//                       />
//                       <input
//                         required
//                         value={editDeptForm.code}
//                         onChange={(e) =>
//                           setEditDeptForm({ ...editDeptForm, code: e.target.value })
//                         }
//                         className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs"
//                       />
//                       <div className="flex gap-2">
//                         <button
//                           type="submit"
//                           className="bg-emerald-600 hover:bg-emerald-500 text-xs px-2.5 py-1 rounded"
//                         >
//                           Save
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => setEditingDeptId(null)}
//                           className="bg-slate-800 hover:bg-slate-700 text-xs px-2.5 py-1 rounded"
//                         >
//                           Cancel
//                         </button>
//                       </div>
//                     </form>
//                   ) : (
//                     <div className="flex items-center justify-between gap-2">
//                       <div>
//                         <span>{d.name}</span>
//                         <span className="ml-2 text-xs text-slate-400 font-mono">
//                           {d.code}
//                         </span>
//                       </div>
//                       <div className="flex items-center gap-1.5">
//                         {canUpdateDept && (
//                           <button
//                             type="button"
//                             onClick={() => startEditDept(d)}
//                             className="text-xs bg-slate-800 hover:bg-slate-700 px-2 py-0.5 rounded"
//                           >
//                             Edit
//                           </button>
//                         )}
//                         {canDeleteDept && (
//                           <button
//                             type="button"
//                             onClick={() => handleDeleteDept(d.id)}
//                             className="text-xs bg-red-950 hover:bg-red-900 text-red-200 px-2 py-0.5 rounded"
//                           >
//                             Delete
//                           </button>
//                         )}
//                       </div>
//                     </div>
//                   )}
//                 </li>
//               ))}
//             </ul>
//           </section>

//           {/* 2. Designations */}
//           {showDesignationsCard && (
//           <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
//             <h2 className="font-medium text-sm text-indigo-300">2. Designations</h2>
//             {canCreateDesg && (
//               <form onSubmit={handleCreateDesignation} className="space-y-2.5">
//                 <select
//                   required
//                   value={desgForm.departmentId}
//                   onChange={(e) =>
//                     setDesgForm({ ...desgForm, departmentId: e.target.value })
//                   }
//                   className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//                 >
//                   <option value="">Select Department</option>
//                   {departments.map((d) => (
//                     <option key={d.id} value={d.id}>
//                       {d.name} ({d.code})
//                     </option>
//                   ))}
//                 </select>
//                 <input
//                   required
//                   placeholder="Title (e.g. Senior React Developer)"
//                   value={desgForm.title}
//                   onChange={(e) => setDesgForm({ ...desgForm, title: e.target.value })}
//                   className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//                 />
//                 <input
//                   placeholder="Level (optional, e.g. L3)"
//                   value={desgForm.level}
//                   onChange={(e) => setDesgForm({ ...desgForm, level: e.target.value })}
//                   className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//                 />
//                 <button
//                   type="submit"
//                   className="w-full bg-indigo-600 hover:bg-indigo-500 text-sm font-medium py-2 rounded-lg"
//                 >
//                   Add Designation
//                 </button>
//               </form>
//             )}

//             <ul className="divide-y divide-slate-800 text-sm">
//               {designations.map((desg) => (
//                 <li key={desg.id} className="py-2 space-y-2">
//                   {editingDesgId === desg.id && canUpdateDesg ? (
//                     <form
//                       onSubmit={(e) => handleSaveDesg(e, desg.id)}
//                       className="space-y-2 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800"
//                     >
//                       <select
//                         required
//                         value={editDesgForm.departmentId}
//                         onChange={(e) =>
//                           setEditDesgForm({
//                             ...editDesgForm,
//                             departmentId: e.target.value,
//                           })
//                         }
//                         className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs"
//                       >
//                         <option value="">Select Department</option>
//                         {departments.map((d) => (
//                           <option key={d.id} value={d.id}>
//                             {d.name} ({d.code})
//                           </option>
//                         ))}
//                       </select>
//                       <input
//                         required
//                         value={editDesgForm.title}
//                         onChange={(e) =>
//                           setEditDesgForm({ ...editDesgForm, title: e.target.value })
//                         }
//                         className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs"
//                       />
//                       <input
//                         placeholder="Level (optional)"
//                         value={editDesgForm.level}
//                         onChange={(e) =>
//                           setEditDesgForm({ ...editDesgForm, level: e.target.value })
//                         }
//                         className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs"
//                       />
//                       <div className="flex gap-2">
//                         <button
//                           type="submit"
//                           className="bg-emerald-600 hover:bg-emerald-500 text-xs px-2.5 py-1 rounded"
//                         >
//                           Save
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => setEditingDesgId(null)}
//                           className="bg-slate-800 hover:bg-slate-700 text-xs px-2.5 py-1 rounded"
//                         >
//                           Cancel
//                         </button>
//                       </div>
//                     </form>
//                   ) : (
//                     <div className="flex items-start justify-between gap-2">
//                       <div>
//                         <div className="flex items-center gap-2">
//                           <span>{desg.title}</span>
//                           {desg.level && (
//                             <span className="text-xs text-slate-400">{desg.level}</span>
//                           )}
//                         </div>
//                         <p className="text-xs text-slate-500">{desg.department?.name}</p>
//                       </div>
//                       <div className="flex items-center gap-1.5">
//                         {canUpdateDesg && (
//                           <button
//                             type="button"
//                             onClick={() => startEditDesg(desg)}
//                             className="text-xs bg-slate-800 hover:bg-slate-700 px-2 py-0.5 rounded"
//                           >
//                             Edit
//                           </button>
//                         )}
//                         {canDeleteDesg && (
//                           <button
//                             type="button"
//                             onClick={() => handleDeleteDesg(desg.id)}
//                             className="text-xs bg-red-950 hover:bg-red-900 text-red-200 px-2 py-0.5 rounded"
//                           >
//                             Delete
//                           </button>
//                         )}
//                       </div>
//                     </div>
//                   )}
//                 </li>
//               ))}
//             </ul>
//           </section>
//           )}

//           {/* 3. Dynamic Roles & Permissions */}
//           <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
//             <h2 className="font-medium text-sm text-indigo-300">
//               3. Dynamic Roles & Permissions
//             </h2>
//             {canCreateRole && (
//               <form onSubmit={handleCreateRole} className="space-y-2.5">
//                 <input
//                   required
//                   placeholder="Role Name (e.g. Recruiter)"
//                   value={roleForm.name}
//                   onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
//                   className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//                 />
//                 <input
//                   required
//                   placeholder="Code (e.g. RECRUITER)"
//                   value={roleForm.code}
//                   onChange={(e) => setRoleForm({ ...roleForm, code: e.target.value })}
//                   className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//                 />
//                 <input
//                   placeholder="Description (optional)"
//                   value={roleForm.description}
//                   onChange={(e) =>
//                     setRoleForm({ ...roleForm, description: e.target.value })
//                   }
//                   className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
//                 />

//                 <div className="space-y-1">
//                   <p className="text-xs text-slate-400">
//                     Permissions (
//                     {(Array.isArray(roleForm.permissions) ? roleForm.permissions : [])
//                       .length}{" "}
//                     selected)
//                   </p>
//                   <PermissionMatrix
//                     selected={roleForm.permissions}
//                     onChange={(perms) =>
//                       setRoleForm({ ...roleForm, permissions: perms })
//                     }
//                   />
//                 </div>

//                 <button
//                   type="submit"
//                   className="w-full bg-indigo-600 hover:bg-indigo-500 text-sm font-medium py-2 rounded-lg"
//                 >
//                   Add Custom Role
//                 </button>
//               </form>
//             )}

//             <ul className="divide-y divide-slate-800 text-sm">
//               {roles.map((r) => {
//                 const count = Array.isArray(r.permissions) ? r.permissions.length : 0;
//                 return (
//                   <li
//                     key={r.id}
//                     className="py-2 flex items-center justify-between gap-2"
//                   >
//                     <div>
//                       <p>{r.name}</p>
//                       <p className="text-xs text-slate-500">
//                         {r.description ? `${r.description} • ` : ""}
//                         {r.code === "ADMIN" ? "All access" : `${count} permissions`}
//                       </p>
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <span className="text-xs font-mono bg-slate-800 px-2 py-0.5 rounded">
//                         {r.code}
//                       </span>
//                       {canUpdateRole && r.code !== "ADMIN" && (
//                         <button
//                           type="button"
//                           onClick={() => openRoleEditor(r)}
//                           className="text-xs bg-slate-800 hover:bg-slate-700 text-indigo-300 px-2.5 py-1 rounded border border-slate-700"
//                         >
//                           Permissions
//                         </button>
//                       )}
//                     </div>
//                   </li>
//                 );
//               })}
//             </ul>

//             {editingRole && canUpdateRole && (
//               <form
//                 onSubmit={handleSaveRolePermissions}
//                 className="border-t border-slate-800 pt-3 space-y-2.5"
//               >
//                 <div className="flex items-center justify-between">
//                   <p className="text-xs font-medium text-indigo-300">
//                     Edit: {editingRole.name} ({editingRole.code})
//                   </p>
//                   <button
//                     type="button"
//                     onClick={() => setEditingRole(null)}
//                     className="text-xs text-slate-400 hover:text-slate-200"
//                   >
//                     Cancel
//                   </button>
//                 </div>

//                 <PermissionMatrix
//                   selected={editPermissions}
//                   onChange={setEditPermissions}
//                 />

//                 <button
//                   type="submit"
//                   disabled={savingPerms}
//                   className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-xs font-medium py-2 rounded-lg"
//                 >
//                   {savingPerms ? "Saving..." : "Save Role Permissions"}
//                 </button>
//               </form>
//             )}
//           </section>
//         </div>

//         {canUpdateOrg && <OfficeGeofenceCard />}
//       </div>
//     </Layout>
//   );
// }



import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import { OfficeGeofenceCard } from "../components/OfficeGeofenceCard";
import { hasPermission, hasAnyPermission } from "../utils/permissions";

const PERMISSION_MODULES = [
  "EMPLOYEES",
  "ATTENDANCE",
  "DEPARTMENTS",
  "DESIGNATIONS",
  "ROLES",
  "BILLING",
];

const PERMISSION_ACTIONS = ["CREATE", "READ", "UPDATE", "DELETE"];

const VALID_PERMISSION_KEYS = new Set(
  PERMISSION_MODULES.flatMap((mod) =>
    PERMISSION_ACTIONS.map((action) => `${mod}:${action}`)
  )
);

function filterValidPermissions(perms) {
  if (!Array.isArray(perms)) return [];
  return [
    ...new Set(
      perms
        .map((p) => String(p).trim().toUpperCase())
        .filter((p) => VALID_PERMISSION_KEYS.has(p))
    ),
  ];
}

async function fetchOptionalList(url, params) {
  try {
    const res = await api.get(url, { params });
    return res.data?.data || [];
  } catch (err) {
    if (err.response?.status === 403) return [];
    throw err;
  }
}

function PermissionMatrix({ selected = [], onChange }) {
  const activeSet = new Set(Array.isArray(selected) ? selected : []);

  function togglePerm(permKey) {
    const next = new Set(activeSet);
    if (next.has(permKey)) {
      next.delete(permKey);
    } else {
      next.add(permKey);
    }
    onChange(Array.from(next));
  }

  return (
    <div className="overflow-x-auto border border-slate-800 rounded-lg bg-slate-950">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-800 text-slate-400 uppercase">
          <tr>
            <th className="px-2.5 py-2">Module</th>
            {PERMISSION_ACTIONS.map((action) => (
              <th key={action} className="px-2 py-2 text-center">
                {action.slice(0, 1) + action.slice(1).toLowerCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/80">
          {PERMISSION_MODULES.map((mod) => (
            <tr key={mod}>
              <td className="px-2.5 py-1.5 font-medium text-slate-200">{mod}</td>
              {PERMISSION_ACTIONS.map((action) => {
                const key = `${mod}:${action}`;
                return (
                  <td key={key} className="px-2 py-1.5 text-center">
                    <input
                      type="checkbox"
                      checked={activeSet.has(key)}
                      onChange={() => togglePerm(key)}
                      aria-label={key}
                      className="h-3.5 w-3.5 accent-indigo-500 cursor-pointer"
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function OrgSetupPage() {
  const { user } = useAuth();
  const orgId = user?.organizationId;

  const canCreateDept = hasPermission(user, "DEPARTMENTS", "CREATE");
  const canUpdateDept = hasPermission(user, "DEPARTMENTS", "UPDATE");
  const canDeleteDept = hasPermission(user, "DEPARTMENTS", "DELETE");

  const canCreateDesg = hasPermission(user, "DESIGNATIONS", "CREATE");
  const canUpdateDesg = hasPermission(user, "DESIGNATIONS", "UPDATE");
  const canDeleteDesg = hasPermission(user, "DESIGNATIONS", "DELETE");

  const canCreateRole = hasPermission(user, "ROLES", "CREATE");
  const canUpdateRole = hasPermission(user, "ROLES", "UPDATE");
  const canUpdateOrg = hasPermission(user, "ORGANIZATION", "UPDATE");

  const showDepartmentsCard = hasAnyPermission(user, [
    ["DEPARTMENTS", "READ"],
    ["DEPARTMENTS", "CREATE"],
    ["DEPARTMENTS", "UPDATE"],
    ["DEPARTMENTS", "DELETE"],
  ]);

  const showDesignationsCard = hasAnyPermission(user, [
    ["DESIGNATIONS", "READ"],
    ["DESIGNATIONS", "CREATE"],
    ["DESIGNATIONS", "UPDATE"],
    ["DESIGNATIONS", "DELETE"],
  ]);

  const showRolesCard = hasAnyPermission(user, [
    ["ROLES", "READ"],
    ["ROLES", "CREATE"],
    ["ROLES", "UPDATE"],
    ["ROLES", "DELETE"],
  ]);

  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [deptForm, setDeptForm] = useState({ name: "", code: "" });
  const [editingDeptId, setEditingDeptId] = useState(null);
  const [editDeptForm, setEditDeptForm] = useState({ name: "", code: "" });

  const [desgForm, setDesgForm] = useState({ departmentId: "", title: "", level: "" });
  const [editingDesgId, setEditingDesgId] = useState(null);
  const [editDesgForm, setEditDesgForm] = useState({
    departmentId: "",
    title: "",
    level: "",
  });

  const [roleForm, setRoleForm] = useState({
    name: "",
    code: "",
    description: "",
    permissions: [],
  });

  const [editingRole, setEditingRole] = useState(null);
  const [editPermissions, setEditPermissions] = useState([]);
  const [savingPerms, setSavingPerms] = useState(false);

  async function fetchAll() {
    if (!orgId) return;
    const [deptList, desgList, roleList] = await Promise.all([
      fetchOptionalList("/departments", { organizationId: orgId }),
      fetchOptionalList("/designations", { organizationId: orgId }),
      fetchOptionalList("/roles", { organizationId: orgId }),
    ]);
    setDepartments(deptList);
    setDesignations(desgList);
    setRoles(roleList);
  }

  useEffect(() => {
    fetchAll().catch((err) =>
      setError(err.response?.data?.message || "Failed to load setup data")
    );
  }, [orgId]);

  async function handleCreateDepartment(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/departments", { ...deptForm, organizationId: orgId });
      setDeptForm({ name: "", code: "" });
      setSuccess("Department created.");
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create department");
    }
  }

  function startEditDept(dept) {
    setError("");
    setSuccess("");
    setEditingDeptId(dept.id);
    setEditDeptForm({ name: dept.name || "", code: dept.code || "" });
  }

  async function handleSaveDept(e, id) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.patch(`/departments/${id}`, editDeptForm);
      setEditingDeptId(null);
      setSuccess("Department updated.");
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update department");
    }
  }

  async function handleDeleteDept(id) {
    setError("");
    setSuccess("");
    try {
      await api.delete(`/departments/${id}`);
      if (editingDeptId === id) setEditingDeptId(null);
      setSuccess("Department deleted.");
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete department");
    }
  }

  async function handleCreateDesignation(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/designations", { ...desgForm, organizationId: orgId });
      setDesgForm({ departmentId: "", title: "", level: "" });
      setSuccess("Designation created.");
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create designation");
    }
  }

  function startEditDesg(desg) {
    setError("");
    setSuccess("");
    setEditingDesgId(desg.id);
    setEditDesgForm({
      departmentId: desg.departmentId || desg.department?.id || "",
      title: desg.title || "",
      level: desg.level || "",
    });
  }

  async function handleSaveDesg(e, id) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.patch(`/designations/${id}`, editDesgForm);
      setEditingDesgId(null);
      setSuccess("Designation updated.");
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update designation");
    }
  }

  async function handleDeleteDesg(id) {
    setError("");
    setSuccess("");
    try {
      await api.delete(`/designations/${id}`);
      if (editingDesgId === id) setEditingDesgId(null);
      setSuccess("Designation deleted.");
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete designation");
    }
  }

  async function handleCreateRole(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/roles", {
        ...roleForm,
        permissions: filterValidPermissions(roleForm.permissions),
        organizationId: orgId,
      });
      setRoleForm({ name: "", code: "", description: "", permissions: [] });
      setSuccess("Custom role created with permissions.");
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create role");
    }
  }

  function openRoleEditor(role) {
    setError("");
    setSuccess("");
    setEditingRole(role);
    setEditPermissions(filterValidPermissions(role?.permissions));
  }

  async function handleSaveRolePermissions(e) {
    e.preventDefault();
    if (!editingRole) return;
    setError("");
    setSuccess("");
    setSavingPerms(true);
    try {
      const cleanedPermissions = filterValidPermissions(editPermissions);
      await api.patch(`/roles/${editingRole.id}`, {
        permissions: cleanedPermissions,
      });
      setSuccess(`Updated permissions for ${editingRole.name}.`);
      setEditingRole(null);
      await fetchAll();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update role permissions"
      );
    } finally {
      setSavingPerms(false);
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold">
            Organization Structure & Dynamic Roles
          </h1>
          <p className="text-sm text-slate-400">
            Configure departments, designations, and custom access roles with CRUD permissions.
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 1. Departments */}
          {showDepartmentsCard && (
            <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
              <h2 className="font-medium text-sm text-indigo-300">1. Departments</h2>
              {canCreateDept && (
                <form onSubmit={handleCreateDepartment} className="space-y-2.5">
                  <input
                    required
                    placeholder="Department Name (e.g. Product)"
                    value={deptForm.name}
                    onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Code (e.g. PROD)"
                    value={deptForm.code}
                    onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-sm font-medium py-2 rounded-lg"
                  >
                    Add Department
                  </button>
                </form>
              )}

              <ul className="divide-y divide-slate-800 text-sm">
                {departments.map((d) => (
                  <li key={d.id} className="py-2 space-y-2">
                    {editingDeptId === d.id && canUpdateDept ? (
                      <form
                        onSubmit={(e) => handleSaveDept(e, d.id)}
                        className="space-y-2 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800"
                      >
                        <input
                          required
                          value={editDeptForm.name}
                          onChange={(e) =>
                            setEditDeptForm({ ...editDeptForm, name: e.target.value })
                          }
                          className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs"
                        />
                        <input
                          required
                          value={editDeptForm.code}
                          onChange={(e) =>
                            setEditDeptForm({ ...editDeptForm, code: e.target.value })
                          }
                          className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs"
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="bg-emerald-600 hover:bg-emerald-500 text-xs px-2.5 py-1 rounded"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingDeptId(null)}
                            className="bg-slate-800 hover:bg-slate-700 text-xs px-2.5 py-1 rounded"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span>{d.name}</span>
                          <span className="ml-2 text-xs text-slate-400 font-mono">
                            {d.code}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {canUpdateDept && (
                            <button
                              type="button"
                              onClick={() => startEditDept(d)}
                              className="text-xs bg-slate-800 hover:bg-slate-700 px-2 py-0.5 rounded"
                            >
                              Edit
                            </button>
                          )}
                          {canDeleteDept && (
                            <button
                              type="button"
                              onClick={() => handleDeleteDept(d.id)}
                              className="text-xs bg-red-950 hover:bg-red-900 text-red-200 px-2 py-0.5 rounded"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 2. Designations */}
          {showDesignationsCard && (
            <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
              <h2 className="font-medium text-sm text-indigo-300">2. Designations</h2>
              {canCreateDesg && (
                <form onSubmit={handleCreateDesignation} className="space-y-2.5">
                  <select
                    required
                    value={desgForm.departmentId}
                    onChange={(e) =>
                      setDesgForm({ ...desgForm, departmentId: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="">Select Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="Title (e.g. Senior React Developer)"
                    value={desgForm.title}
                    onChange={(e) => setDesgForm({ ...desgForm, title: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Level (optional, e.g. L3)"
                    value={desgForm.level}
                    onChange={(e) => setDesgForm({ ...desgForm, level: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-sm font-medium py-2 rounded-lg"
                  >
                    Add Designation
                  </button>
                </form>
              )}

              <ul className="divide-y divide-slate-800 text-sm">
                {designations.map((desg) => (
                  <li key={desg.id} className="py-2 space-y-2">
                    {editingDesgId === desg.id && canUpdateDesg ? (
                      <form
                        onSubmit={(e) => handleSaveDesg(e, desg.id)}
                        className="space-y-2 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800"
                      >
                        <select
                          required
                          value={editDesgForm.departmentId}
                          onChange={(e) =>
                            setEditDesgForm({
                              ...editDesgForm,
                              departmentId: e.target.value,
                            })
                          }
                          className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs"
                        >
                          <option value="">Select Department</option>
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.code})
                            </option>
                          ))}
                        </select>
                        <input
                          required
                          value={editDesgForm.title}
                          onChange={(e) =>
                            setEditDesgForm({ ...editDesgForm, title: e.target.value })
                          }
                          className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs"
                        />
                        <input
                          placeholder="Level (optional)"
                          value={editDesgForm.level}
                          onChange={(e) =>
                            setEditDesgForm({ ...editDesgForm, level: e.target.value })
                          }
                          className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs"
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="bg-emerald-600 hover:bg-emerald-500 text-xs px-2.5 py-1 rounded"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingDesgId(null)}
                            className="bg-slate-800 hover:bg-slate-700 text-xs px-2.5 py-1 rounded"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span>{desg.title}</span>
                            {desg.level && (
                              <span className="text-xs text-slate-400">{desg.level}</span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">{desg.department?.name}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {canUpdateDesg && (
                            <button
                              type="button"
                              onClick={() => startEditDesg(desg)}
                              className="text-xs bg-slate-800 hover:bg-slate-700 px-2 py-0.5 rounded"
                            >
                              Edit
                            </button>
                          )}
                          {canDeleteDesg && (
                            <button
                              type="button"
                              onClick={() => handleDeleteDesg(desg.id)}
                              className="text-xs bg-red-950 hover:bg-red-900 text-red-200 px-2 py-0.5 rounded"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 3. Dynamic Roles & Permissions */}
          {showRolesCard && (
            <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
              <h2 className="font-medium text-sm text-indigo-300">
                3. Dynamic Roles & Permissions
              </h2>
              {canCreateRole && (
                <form onSubmit={handleCreateRole} className="space-y-2.5">
                  <input
                    required
                    placeholder="Role Name (e.g. Recruiter)"
                    value={roleForm.name}
                    onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Code (e.g. RECRUITER)"
                    value={roleForm.code}
                    onChange={(e) => setRoleForm({ ...roleForm, code: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Description (optional)"
                    value={roleForm.description}
                    onChange={(e) =>
                      setRoleForm({ ...roleForm, description: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                  />

                  <div className="space-y-1">
                    <p className="text-xs text-slate-400">
                      Permissions (
                      {(Array.isArray(roleForm.permissions) ? roleForm.permissions : [])
                        .length}{" "}
                      selected)
                    </p>
                    <PermissionMatrix
                      selected={roleForm.permissions}
                      onChange={(perms) =>
                        setRoleForm({ ...roleForm, permissions: perms })
                      }
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-sm font-medium py-2 rounded-lg"
                  >
                    Add Custom Role
                  </button>
                </form>
              )}

              <ul className="divide-y divide-slate-800 text-sm">
                {roles.map((r) => {
                  const count = Array.isArray(r.permissions) ? r.permissions.length : 0;
                  return (
                    <li
                      key={r.id}
                      className="py-2 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p>{r.name}</p>
                        <p className="text-xs text-slate-500">
                          {r.description ? `${r.description} • ` : ""}
                          {r.code === "ADMIN" ? "All access" : `${count} permissions`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono bg-slate-800 px-2 py-0.5 rounded">
                          {r.code}
                        </span>
                        {canUpdateRole && r.code !== "ADMIN" && (
                          <button
                            type="button"
                            onClick={() => openRoleEditor(r)}
                            className="text-xs bg-slate-800 hover:bg-slate-700 text-indigo-300 px-2.5 py-1 rounded border border-slate-700"
                          >
                            Permissions
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              {editingRole && canUpdateRole && (
                <form
                  onSubmit={handleSaveRolePermissions}
                  className="border-t border-slate-800 pt-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-indigo-300">
                      Edit: {editingRole.name} ({editingRole.code})
                    </p>
                    <button
                      type="button"
                      onClick={() => setEditingRole(null)}
                      className="text-xs text-slate-400 hover:text-slate-200"
                    >
                      Cancel
                    </button>
                  </div>

                  <PermissionMatrix
                    selected={editPermissions}
                    onChange={setEditPermissions}
                  />

                  <button
                    type="submit"
                    disabled={savingPerms}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-xs font-medium py-2 rounded-lg"
                  >
                    {savingPerms ? "Saving..." : "Save Role Permissions"}
                  </button>
                </form>
              )}
            </section>
          )}
        </div>

        {canUpdateOrg && <OfficeGeofenceCard />}
      </div>
    </Layout>
  );
}