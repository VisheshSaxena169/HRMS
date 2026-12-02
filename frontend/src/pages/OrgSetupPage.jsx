import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import { OfficeGeofenceCard } from "../components/OfficeGeofenceCard";

export default function OrgSetupPage() {
  const { user } = useAuth();
  const orgId = user?.organizationId;

  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form states
  const [deptForm, setDeptForm] = useState({ name: "", code: "" });
  const [desgForm, setDesgForm] = useState({ departmentId: "", title: "", level: "" });
  const [roleForm, setRoleForm] = useState({ name: "", code: "", description: "" });

  async function fetchAll() {
    if (!orgId) return;
    const [deptRes, desgRes, roleRes] = await Promise.all([
      api.get("/departments", { params: { organizationId: orgId } }),
      api.get("/designations", { params: { organizationId: orgId } }),
      api.get("/roles", { params: { organizationId: orgId } }),
    ]);
    setDepartments(deptRes.data.data || []);
    setDesignations(desgRes.data.data || []);
    setRoles(roleRes.data.data || []);
  }

  useEffect(() => {
    fetchAll().catch((err) => setError(err.response?.data?.message || "Failed to load setup data"));
  }, [orgId]);

  async function handleCreateDepartment(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/departments", { ...deptForm, organizationId: orgId });
      setDeptForm({ name: "", code: "" });
      setSuccess("Department created.");
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create department");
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
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create designation");
    }
  }

  async function handleCreateRole(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/roles", { ...roleForm, organizationId: orgId });
      setRoleForm({ name: "", code: "", description: "" });
      setSuccess("Custom role created.");
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create role");
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold">Organization Structure & Dynamic Roles</h1>
          <p className="text-sm text-slate-400">
            Configure departments, designations, and custom access roles for your organization.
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
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
            <h2 className="font-medium text-sm text-indigo-300">1. Departments</h2>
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
              <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-sm font-medium py-2 rounded-lg">
                Add Department
              </button>
            </form>

            <ul className="divide-y divide-slate-800 text-sm">
              {departments.map((d) => (
                <li key={d.id} className="py-2 flex justify-between">
                  <span>{d.name}</span>
                  <span className="text-xs text-slate-400 font-mono">{d.code}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 2. Designations */}
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
            <h2 className="font-medium text-sm text-indigo-300">2. Designations</h2>
            <form onSubmit={handleCreateDesignation} className="space-y-2.5">
              <select
                required
                value={desgForm.departmentId}
                onChange={(e) => setDesgForm({ ...desgForm, departmentId: e.target.value })}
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
              <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-sm font-medium py-2 rounded-lg">
                Add Designation
              </button>
            </form>

            <ul className="divide-y divide-slate-800 text-sm">
              {designations.map((desg) => (
                <li key={desg.id} className="py-2">
                  <div className="flex justify-between">
                    <span>{desg.title}</span>
                    {desg.level && <span className="text-xs text-slate-400">{desg.level}</span>}
                  </div>
                  <p className="text-xs text-slate-500">{desg.department?.name}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. Dynamic Roles */}
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
            <h2 className="font-medium text-sm text-indigo-300">3. Dynamic Roles</h2>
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
                onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-sm font-medium py-2 rounded-lg">
                Add Custom Role
              </button>
            </form>

            <ul className="divide-y divide-slate-800 text-sm">
              {roles.map((r) => (
                <li key={r.id} className="py-2 flex items-center justify-between">
                  <div>
                    <p>{r.name}</p>
                    {r.description && <p className="text-xs text-slate-500">{r.description}</p>}
                  </div>
                  <span className="text-xs font-mono bg-slate-800 px-2 py-0.5 rounded">
                    {r.code}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
   <OfficeGeofenceCard />     
      </div>
    </Layout>
  );
}