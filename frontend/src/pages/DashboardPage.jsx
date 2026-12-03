// // import { useEffect, useState } from "react";
// // import { useAuth } from "../context/AuthContext";
// // import api from "../api/client";

// // export default function DashboardPage() {
// //   const { user, logout } = useAuth();
// //   const [departments, setDepartments] = useState([]);
// //   const [employees, setEmployees] = useState([]);

// //   useEffect(() => {
// //     if (!user?.organizationId) return;

// //     Promise.all([
// //       api.get("/departments", { params: { organizationId: user.organizationId } }),
// //       api.get("/employees", { params: { organizationId: user.organizationId } }),
// //     ])
// //       .then(([deptRes, empRes]) => {
// //         setDepartments(deptRes.data.data || []);
// //         setEmployees(empRes.data.data || []);
// //       })
// //       .catch((err) => console.error(err));
// //   }, [user]);

// //   return (
// //     <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
// //       <div className="max-w-5xl mx-auto space-y-6">
// //         <header className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-4">
// //           <div>
// //             <h1 className="text-lg font-semibold">
// //               {user?.organization?.name || "HRMS Dashboard"}
// //             </h1>
// //             <p className="text-xs text-slate-400">
// //               {user?.firstName} {user?.lastName} • Role:{" "}
// //               <span className="text-indigo-400 font-medium">
// //                 {user?.role?.name} ({user?.role?.code})
// //               </span>
// //             </p>
// //           </div>
// //           <button
// //             onClick={logout}
// //             className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-2 rounded-lg"
// //           >
// //             Logout
// //           </button>
// //         </header>

// //         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
// //           <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
// //             <p className="text-xs text-slate-400">Departments</p>
// //             <p className="text-2xl font-semibold mt-1">{departments.length}</p>
// //           </div>
// //           <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
// //             <p className="text-xs text-slate-400">Employees</p>
// //             <p className="text-2xl font-semibold mt-1">{employees.length}</p>
// //           </div>
// //         </div>

// //         <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
// //           <h2 className="text-sm font-medium mb-3">Employee Directory</h2>
// //           <div className="divide-y divide-slate-800">
// //             {employees.map((emp) => (
// //               <div key={emp.id} className="py-2.5 flex items-center justify-between text-sm">
// //                 <div>
// //                   <p className="font-medium">
// //                     {emp.firstName} {emp.lastName}{" "}
// //                     <span className="text-xs text-slate-400">({emp.employeeCode})</span>
// //                   </p>
// //                   <p className="text-xs text-slate-400">
// //                     {emp.department?.name} • {emp.designation?.title}
// //                   </p>
// //                 </div>
// //                 <span className="text-xs bg-slate-800 text-slate-200 px-2.5 py-1 rounded-md">
// //                   {emp.role?.name}
// //                 </span>
// //               </div>
// //             ))}
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }


// import { useEffect, useState } from "react";
// import { useAuth } from "../context/AuthContext";
// import api from "../api/client";
// import Layout from "../components/Layout";

// export default function DashboardPage() {
//   const { user } = useAuth();
//   const [departments, setDepartments] = useState([]);
//   const [employees, setEmployees] = useState([]);

//   useEffect(() => {
//     if (!user?.organizationId) return;

//     Promise.all([
//       api.get("/departments", { params: { organizationId: user.organizationId } }),
//       api.get("/employees", { params: { organizationId: user.organizationId } }),
//     ])
//       .then(([deptRes, empRes]) => {
//         setDepartments(deptRes.data.data || []);
//         setEmployees(empRes.data.data || []);
//       })
//       .catch((err) => console.error(err));
//   }, [user]);

//   return (
//     <Layout>
//       <div className="space-y-6">
//         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//           <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
//             <p className="text-xs text-slate-400">Departments</p>
//             <p className="text-2xl font-semibold mt-1">{departments.length}</p>
//           </div>
//           <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
//             <p className="text-xs text-slate-400">Employees</p>
//             <p className="text-2xl font-semibold mt-1">{employees.length}</p>
//           </div>
//         </div>

//         <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
//           <h2 className="text-sm font-medium mb-3">Employee Directory</h2>
//           <div className="divide-y divide-slate-800">
//             {employees.map((emp) => (
//               <div key={emp.id} className="py-2.5 flex items-center justify-between text-sm">
//                 <div>
//                   <p className="font-medium">
//                     {emp.firstName} {emp.lastName}{" "}
//                     <span className="text-xs text-slate-400">({emp.employeeCode})</span>
//                   </p>
//                   <p className="text-xs text-slate-400">
//                     {emp.department?.name} • {emp.designation?.title}
//                   </p>
//                 </div>
//                 <span className="text-xs bg-slate-800 text-slate-200 px-2.5 py-1 rounded-md">
//                   {emp.role?.name}
//                 </span>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </Layout>
//   );
// }


import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";
import Layout from "../components/Layout";
import { hasPermission } from "../utils/permissions";

export default function DashboardPage() {
  const { user } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);

  const canReadDepartments = hasPermission(user, "DEPARTMENTS", "READ");
  const canReadEmployees = hasPermission(user, "EMPLOYEES", "READ");

  useEffect(() => {
    if (!user?.organizationId) return;

    if (canReadDepartments) {
      api
        .get("/departments", { params: { organizationId: user.organizationId } })
        .then((res) => setDepartments(res.data.data || []))
        .catch((err) => console.error(err));
    }

    if (canReadEmployees) {
      api
        .get("/employees", { params: { organizationId: user.organizationId } })
        .then((res) => setEmployees(res.data.data || []))
        .catch((err) => console.error(err));
    }
  }, [user, canReadDepartments, canReadEmployees]);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h1 className="text-lg font-semibold">
            Welcome, {user?.firstName} {user?.lastName}
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {user?.organization?.name} • Role: {user?.role?.name}
          </p>
        </div>

        {(canReadDepartments || canReadEmployees) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {canReadDepartments && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <p className="text-xs text-slate-400">Departments</p>
                <p className="text-2xl font-semibold mt-1">{departments.length}</p>
              </div>
            )}
            {canReadEmployees && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <p className="text-xs text-slate-400">Employees</p>
                <p className="text-2xl font-semibold mt-1">{employees.length}</p>
              </div>
            )}
          </div>
        )}

        {canReadEmployees && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <h2 className="text-sm font-medium mb-3">Employee Directory</h2>
            <div className="divide-y divide-slate-800">
              {employees.map((emp) => (
                <div
                  key={emp.id}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <div>
                    <p className="font-medium">
                      {emp.firstName} {emp.lastName}{" "}
                      <span className="text-xs text-slate-400">
                        ({emp.employeeCode})
                      </span>
                    </p>
                    <p className="text-xs text-slate-400">
                      {emp.department?.name} • {emp.designation?.title}
                    </p>
                  </div>
                  <span className="text-xs bg-slate-800 text-slate-200 px-2.5 py-1 rounded-md">
                    {emp.role?.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}