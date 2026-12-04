import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import { hasPermission } from "../utils/permissions";

const DAYS_OF_WEEK = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

const CATEGORIES = ["WEEKLY_OFF", "ATTENDANCE", "LEAVE", "GENERAL"];

const DEFAULT_CONFIGS = {
  WEEKLY_OFF: {
    weeklyOffDays: ["SUNDAY"],
    weeklyOffPattern: "EVERY_WEEK",
  },
  ATTENDANCE: {
    workHoursPerDay: 8,
    shiftStartTime: "09:30",
    shiftEndTime: "18:30",
    lateGraceMinutes: 15,
    halfDayThresholdMinutes: 240,
    geofenceRadiusMeters: 500,
    allowRemoteCheckIn: false,
  },
  LEAVE: {
    annualLeaveQuota: 18,
    sickLeaveQuota: 6,
    casualLeaveQuota: 6,
    maxCarryForwardDays: 10,
    probationPeriodDays: 90,
    allowLeaveInProbation: false,
    sandwichRuleEnabled: false,
  },
  GENERAL: {
    noticePeriodDays: 30,
    wfhDaysPerMonth: 4,
    expenseApprovalLimitInr: 5000,
    requiresManagerApproval: true,
    customRulesText: "",
  },
};

function getInitialForm(category = "WEEKLY_OFF") {
  return {
    title: "",
    category,
    description: "",
    isActive: true,
    config: { ...DEFAULT_CONFIGS[category] },
  };
}

function PolicyConfigFields({ category, config, onChange }) {
  function setField(key, value) {
    onChange({ ...config, [key]: value });
  }

  function toggleDay(day) {
    const current = Array.isArray(config.weeklyOffDays) ? config.weeklyOffDays : [];
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day];
    setField("weeklyOffDays", next);
  }

  if (category === "WEEKLY_OFF") {
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-300">
            Weekly Off Days
          </span>
          <select
            value={config.weeklyOffPattern || "EVERY_WEEK"}
            onChange={(e) => setField("weeklyOffPattern", e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs"
          >
            <option value="EVERY_WEEK">Every Week</option>
            <option value="ALTERNATE_SATURDAYS">
              Selected Days + Alternate Saturdays
            </option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          {DAYS_OF_WEEK.map((day) => {
            const active = (config.weeklyOffDays || []).includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition ${
                  active
                    ? "bg-indigo-600 border-indigo-500 text-white"
                    : "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (category === "ATTENDANCE") {
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3">
        <p className="text-xs font-medium text-slate-300">
          Attendance & Shift Rules
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Work Hours / Day</label>
            <input
              type="number"
              min="1"
              max="24"
              step="0.5"
              value={config.workHoursPerDay ?? 8}
              onChange={(e) => setField("workHoursPerDay", Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Shift Start Time</label>
            <input
              type="time"
              value={config.shiftStartTime || "09:30"}
              onChange={(e) => setField("shiftStartTime", e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Shift End Time</label>
            <input
              type="time"
              value={config.shiftEndTime || "18:30"}
              onChange={(e) => setField("shiftEndTime", e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">
              Late Grace (Minutes)
            </label>
            <input
              type="number"
              min="0"
              value={config.lateGraceMinutes ?? 15}
              onChange={(e) => setField("lateGraceMinutes", Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">
              Half-Day Threshold (Mins)
            </label>
            <input
              type="number"
              min="0"
              value={config.halfDayThresholdMinutes ?? 240}
              onChange={(e) =>
                setField("halfDayThresholdMinutes", Number(e.target.value))
              }
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">
              Geofence Radius (Meters)
            </label>
            <input
              type="number"
              min="0"
              value={config.geofenceRadiusMeters ?? 500}
              onChange={(e) =>
                setField("geofenceRadiusMeters", Number(e.target.value))
              }
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(config.allowRemoteCheckIn)}
            onChange={(e) => setField("allowRemoteCheckIn", e.target.checked)}
            className="accent-indigo-500"
          />
          Allow remote check-in (geofence override)
        </label>
      </div>
    );
  }

  if (category === "LEAVE") {
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3">
        <p className="text-xs font-medium text-slate-300">
          Leave & Holiday Rules
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">
              Annual Leave Quota (Days)
            </label>
            <input
              type="number"
              min="0"
              value={config.annualLeaveQuota ?? 18}
              onChange={(e) => setField("annualLeaveQuota", Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">
              Sick Leave Quota (Days)
            </label>
            <input
              type="number"
              min="0"
              value={config.sickLeaveQuota ?? 6}
              onChange={(e) => setField("sickLeaveQuota", Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">
              Casual Leave Quota (Days)
            </label>
            <input
              type="number"
              min="0"
              value={config.casualLeaveQuota ?? 6}
              onChange={(e) => setField("casualLeaveQuota", Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">
              Max Carry-Forward (Days)
            </label>
            <input
              type="number"
              min="0"
              value={config.maxCarryForwardDays ?? 10}
              onChange={(e) =>
                setField("maxCarryForwardDays", Number(e.target.value))
              }
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">
              Probation Period (Days)
            </label>
            <input
              type="number"
              min="0"
              value={config.probationPeriodDays ?? 90}
              onChange={(e) =>
                setField("probationPeriodDays", Number(e.target.value))
              }
              className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-6 text-xs text-slate-300">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(config.allowLeaveInProbation)}
              onChange={(e) =>
                setField("allowLeaveInProbation", e.target.checked)
              }
              className="accent-indigo-500"
            />
            Allow paid leave during probation
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(config.sandwichRuleEnabled)}
              onChange={(e) => setField("sandwichRuleEnabled", e.target.checked)}
              className="accent-indigo-500"
            />
            Enable sandwich rule (count intervening weekends/holidays)
          </label>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3">
      <p className="text-xs font-medium text-slate-300">
        General HR & Organization Rules
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="block text-slate-400 mb-1">
            Notice Period (Days)
          </label>
          <input
            type="number"
            min="0"
            value={config.noticePeriodDays ?? 30}
            onChange={(e) => setField("noticePeriodDays", Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-slate-400 mb-1">WFH Days / Month</label>
          <input
            type="number"
            min="0"
            value={config.wfhDaysPerMonth ?? 4}
            onChange={(e) => setField("wfhDaysPerMonth", Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-slate-400 mb-1">
            Auto Expense Limit (INR)
          </label>
          <input
            type="number"
            min="0"
            value={config.expenseApprovalLimitInr ?? 5000}
            onChange={(e) =>
              setField("expenseApprovalLimitInr", Number(e.target.value))
            }
            className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-sm"
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
        <input
          type="checkbox"
          checked={
            config.requiresManagerApproval === undefined
              ? true
              : Boolean(config.requiresManagerApproval)
          }
          onChange={(e) => setField("requiresManagerApproval", e.target.checked)}
          className="accent-indigo-500"
        />
        Require reporting manager approval
      </label>
      <div>
        <label className="block text-xs text-slate-400 mb-1">
          Custom Policy Rules / Guidelines
        </label>
        <textarea
          rows={3}
          placeholder="Write custom company policy rules, eligibility criteria, or compliance notes..."
          value={config.customRulesText || ""}
          onChange={(e) => setField("customRulesText", e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm"
        />
      </div>
    </div>
  );
}

function PolicySummary({ policy }) {
  const c = policy.config || {};
  if (policy.category === "WEEKLY_OFF") {
    return (
      <p className="text-xs text-slate-300 font-mono">
        Days: {(c.weeklyOffDays || []).join(", ") || "SUNDAY"} • Pattern:{" "}
        {c.weeklyOffPattern || "EVERY_WEEK"}
      </p>
    );
  }
  if (policy.category === "ATTENDANCE") {
    return (
      <p className="text-xs text-slate-300 font-mono">
        Shift: {c.shiftStartTime || "09:30"}–{c.shiftEndTime || "18:30"} (
        {c.workHoursPerDay ?? 8}h/day) • Grace: {c.lateGraceMinutes ?? 15}m •
        Half-day: {c.halfDayThresholdMinutes ?? 240}m • Geofence:{" "}
        {c.geofenceRadiusMeters ?? 500}m
        {c.allowRemoteCheckIn ? " (Remote Allowed)" : ""}
      </p>
    );
  }
  if (policy.category === "LEAVE") {
    return (
      <p className="text-xs text-slate-300 font-mono">
        Quotas: Annual {c.annualLeaveQuota ?? 18}d, Sick {c.sickLeaveQuota ?? 6}d,
        Casual {c.casualLeaveQuota ?? 6}d • Carry-Forward:{" "}
        {c.maxCarryForwardDays ?? 10}d • Probation:{" "}
        {c.probationPeriodDays ?? 90}d
        {c.sandwichRuleEnabled ? " • Sandwich Rule ON" : ""}
      </p>
    );
  }
  return (
    <div className="space-y-1">
      <p className="text-xs text-slate-300 font-mono">
        Notice: {c.noticePeriodDays ?? 30}d • WFH: {c.wfhDaysPerMonth ?? 4}
        d/mo • Expense Limit: ₹{c.expenseApprovalLimitInr ?? 5000}
        {c.requiresManagerApproval ? " • Manager Approval Required" : ""}
      </p>
      {c.customRulesText && (
        <p className="text-xs text-slate-400 whitespace-pre-line">
          {c.customRulesText}
        </p>
      )}
    </div>
  );
}

export default function PoliciesPage() {
  const { user } = useAuth();
  const orgId = user?.organizationId;

  const canCreate = hasPermission(user, "POLICIES", "CREATE");
  const canRead = hasPermission(user, "POLICIES", "READ");
  const canUpdate = hasPermission(user, "POLICIES", "UPDATE");
  const canDelete = hasPermission(user, "POLICIES", "DELETE");

  const [policies, setPolicies] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState(() => getInitialForm("WEEKLY_OFF"));
  const [editingPolicyId, setEditingPolicyId] = useState(null);
  const [editForm, setEditForm] = useState(null);

  async function loadPolicies() {
    if (!orgId || !canRead) return;
    const res = await api.get("/policies", { params: { organizationId: orgId } });
    setPolicies(res.data?.data || []);
  }

  useEffect(() => {
    loadPolicies().catch((err) =>
      setError(err.response?.data?.message || "Failed to load policies")
    );
  }, [orgId, canRead]);

  function handleCategoryChange(nextCategory) {
    setForm((prev) => ({
      ...prev,
      category: nextCategory,
      config: { ...DEFAULT_CONFIGS[nextCategory] },
    }));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/policies", {
        organizationId: orgId,
        title: form.title,
        category: form.category,
        description: form.description,
        config: form.config,
        isActive: form.isActive,
      });

      setForm(getInitialForm(form.category));
      setSuccess("Policy saved.");
      await loadPolicies();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create policy");
    }
  }

  function startEdit(policy) {
    setError("");
    setSuccess("");
    setEditingPolicyId(policy.id);
    setEditForm({
      title: policy.title || "",
      category: policy.category || "GENERAL",
      description: policy.description || "",
      isActive: Boolean(policy.isActive),
      config: {
        ...DEFAULT_CONFIGS[policy.category || "GENERAL"],
        ...(policy.config || {}),
      },
    });
  }

  async function handleSaveEdit(e, id) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.patch(`/policies/${id}`, {
        title: editForm.title,
        category: editForm.category,
        description: editForm.description,
        config: editForm.config,
        isActive: editForm.isActive,
      });
      setEditingPolicyId(null);
      setEditForm(null);
      setSuccess("Policy updated.");
      await loadPolicies();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update policy");
    }
  }

  async function handleToggleActive(policy) {
    setError("");
    setSuccess("");
    try {
      await api.patch(`/policies/${policy.id}`, {
        isActive: !policy.isActive,
      });
      setSuccess("Policy status updated.");
      await loadPolicies();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update policy");
    }
  }

  async function handleDelete(id) {
    setError("");
    setSuccess("");
    try {
      await api.delete(`/policies/${id}`);
      if (editingPolicyId === id) {
        setEditingPolicyId(null);
        setEditForm(null);
      }
      setSuccess("Policy deleted.");
      await loadPolicies();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete policy");
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold">Organization Policies</h1>
          <p className="text-sm text-slate-400">
            Configure dynamic weekly-off, attendance & shift, leave & holiday, and general HR policies.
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

        {canCreate && (
          <form
            onSubmit={handleCreate}
            className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
          >
            <h2 className="text-sm font-medium text-indigo-300">Create Policy</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                required
                placeholder="Policy Title (e.g. Standard Shift & Attendance)"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <select
                value={form.category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <input
              placeholder="Description (optional)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            />

            <PolicyConfigFields
              category={form.category}
              config={form.config}
              onChange={(nextConfig) => setForm({ ...form, config: nextConfig })}
            />

            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-sm font-medium px-4 py-2 rounded-lg"
            >
              Save Policy
            </button>
          </form>
        )}

        {canRead && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800">
            {policies.length === 0 ? (
              <p className="p-4 text-xs text-slate-400">No policies configured yet.</p>
            ) : (
              policies.map((p) => (
                <div key={p.id} className="p-4">
                  {editingPolicyId === p.id && editForm && canUpdate ? (
                    <form
                      onSubmit={(e) => handleSaveEdit(e, p.id)}
                      className="space-y-3"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          required
                          value={editForm.title}
                          onChange={(e) =>
                            setEditForm({ ...editForm, title: e.target.value })
                          }
                          className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                        />
                        <select
                          value={editForm.category}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              category: e.target.value,
                              config: { ...DEFAULT_CONFIGS[e.target.value] },
                            })
                          }
                          className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <input
                        placeholder="Description (optional)"
                        value={editForm.description}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            description: e.target.value,
                          })
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                      />

                      <PolicyConfigFields
                        category={editForm.category}
                        config={editForm.config}
                        onChange={(nextConfig) =>
                          setEditForm({ ...editForm, config: nextConfig })
                        }
                      />

                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="bg-emerald-600 hover:bg-emerald-500 text-xs font-medium px-3 py-1.5 rounded-lg"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPolicyId(null);
                            setEditForm(null);
                          }}
                          className="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-lg"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-sm">{p.title}</span>
                          <span className="text-xs font-mono bg-slate-800 text-indigo-300 px-2 py-0.5 rounded">
                            {p.category}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded ${
                              p.isActive
                                ? "bg-emerald-950 text-emerald-300"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {p.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                        {p.description && (
                          <p className="text-xs text-slate-400">{p.description}</p>
                        )}
                        <PolicySummary policy={p} />
                      </div>

                      <div className="flex items-center gap-2">
                        {canUpdate && (
                          <>
                            <button
                              type="button"
                              onClick={() => startEdit(p)}
                              className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleActive(p)}
                              className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded"
                            >
                              {p.isActive ? "Deactivate" : "Activate"}
                            </button>
                          </>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id)}
                            className="text-xs bg-red-950 hover:bg-red-900 text-red-200 px-2.5 py-1 rounded"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}