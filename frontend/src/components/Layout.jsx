import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { hasAnyPermission } from "../utils/permissions";

export default function Layout({ children }) {
  const { user, logout } = useAuth();

  const canSeeEmployees = hasAnyPermission(user, [
    ["EMPLOYEES", "READ"],
    ["EMPLOYEES", "CREATE"],
    ["EMPLOYEES", "UPDATE"],
    ["EMPLOYEES", "DELETE"],
  ]);

  const canSeeOrgSetup = hasAnyPermission(user, [
    ["DEPARTMENTS", "READ"],
    ["DEPARTMENTS", "CREATE"],
    ["DEPARTMENTS", "UPDATE"],
    ["DEPARTMENTS", "DELETE"],
    ["DESIGNATIONS", "READ"],
    ["DESIGNATIONS", "CREATE"],
    ["DESIGNATIONS", "UPDATE"],
    ["DESIGNATIONS", "DELETE"],
    ["ROLES", "READ"],
    ["ROLES", "CREATE"],
    ["ROLES", "UPDATE"],
    ["ROLES", "DELETE"],
    
  ]);

  const canSeeBilling = hasAnyPermission(user, [
    ["BILLING", "READ"],
    ["BILLING", "CREATE"],
    ["BILLING", "UPDATE"],
    ["BILLING", "DELETE"],
  ]);

  const canSeePolicies = hasAnyPermission(user, [
  ["POLICIES", "READ"],
  ["POLICIES", "CREATE"],
  ["POLICIES", "UPDATE"],
  ["POLICIES", "DELETE"],
]);

  const navClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm transition ${
      isActive
        ? "bg-indigo-600 text-white font-medium"
        : "text-slate-300 hover:bg-slate-800"
    }`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/90 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div>
              <span className="font-semibold text-base tracking-tight">
                {user?.organization?.name || "HRMS"}
              </span>
              <span className="ml-2 text-xs text-indigo-400 bg-indigo-950 border border-indigo-800 px-2 py-0.5 rounded">
                {user?.role?.name}
              </span>
            </div>

            <nav className="flex items-center gap-2">
              <NavLink to="/dashboard" className={navClass}>
                Dashboard
              </NavLink>

              {canSeeEmployees && (
                <NavLink to="/employees" className={navClass}>
                  Employees
                </NavLink>
              )}

              {canSeeOrgSetup && (
                <NavLink to="/org-setup" className={navClass}>
                  Org & Roles
                </NavLink>
              )}

              {canSeeBilling && (
                <NavLink to="/billing" className={navClass}>
                  Billing
                </NavLink>
              )}

              {canSeePolicies && (
               <NavLink to="/policies" className={navClass}>
                  Policies
               </NavLink>
              )}

              <NavLink to="/attendance" className={navClass}>
                Attendance
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400">
              {user?.firstName} {user?.lastName}
            </span>
            <button
              onClick={logout}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-1.5 rounded-lg"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">{children}</main>
    </div>
  );
}