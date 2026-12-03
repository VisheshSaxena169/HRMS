import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import { hasPermission } from "../utils/permissions";

function formatTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDuration(mins) {
  if (!mins && mins !== 0) return "—";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

function toDateTimeLocalValue(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate()
  )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getCurrentCoords() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by this browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (err) => {
        reject(
          new Error(
            err.message ||
              "Unable to fetch location. Please allow location access."
          )
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

export default function AttendancePage() {
  const { user } = useAuth();
  const canViewOrg = hasPermission(user, "ATTENDANCE", "READ");
  const canUpdateAttendance = hasPermission(user, "ATTENDANCE", "UPDATE");

  const [todayRecord, setTodayRecord] = useState(null);
  const [history, setHistory] = useState([]);
  const [orgRecords, setOrgRecords] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [loadingAction, setLoadingAction] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingRecord, setEditingRecord] = useState(null);
  const [editForm, setEditForm] = useState({
    checkIn: "",
    checkOut: "",
    status: "PRESENT",
    remarks: "",
    reason: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  async function loadMyAttendance() {
    const res = await api.get("/attendance/me");
    setTodayRecord(res.data.data?.today || null);
    setHistory(res.data.data?.history || []);
  }

  async function loadOrgAttendance(dateStr) {
    if (!canViewOrg) return;
    const [orgRes, logsRes] = await Promise.all([
      api.get("/attendance/org", { params: { date: dateStr } }),
      api.get("/attendance/logs", { params: { date: dateStr } }),
    ]);
    setOrgRecords(orgRes.data.data || []);
    setAuditLogs(logsRes.data.data || []);
  }

  useEffect(() => {
    loadMyAttendance().catch((err) =>
      setError(err.response?.data?.message || "Failed to load attendance")
    );
  }, []);

  useEffect(() => {
    loadOrgAttendance(selectedDate).catch(() => {});
  }, [selectedDate, canViewOrg]);

  async function handlePunch(type) {
    setError("");
    setSuccess("");
    setLoadingAction(true);
    try {
      const coords = await getCurrentCoords();
      const res = await api.post(`/attendance/${type}`, coords);
      const dist =
        type === "check-in"
          ? res.data.data?.checkInDistanceMeters
          : res.data.data?.checkOutDistanceMeters;

      setSuccess(
        type === "check-in"
          ? `Checked in (${dist ?? 0}m from office).`
          : `Checked out (${dist ?? 0}m from office).`
      );
      await loadMyAttendance();
      if (canViewOrg) await loadOrgAttendance(selectedDate);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Attendance punch failed"
      );
    } finally {
      setLoadingAction(false);
    }
  }

  function startEditRecord(rec) {
    setError("");
    setSuccess("");
    setEditingRecord(rec);
    setEditForm({
      checkIn: toDateTimeLocalValue(rec.checkIn),
      checkOut: toDateTimeLocalValue(rec.checkOut),
      status: rec.status || "PRESENT",
      remarks: rec.remarks || "",
      reason: "",
    });
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingRecord) return;
    setError("");
    setSuccess("");
    setSavingEdit(true);
    try {
      await api.patch(`/attendance/${editingRecord.id}`, {
        checkIn: editForm.checkIn ? new Date(editForm.checkIn).toISOString() : null,
        checkOut: editForm.checkOut ? new Date(editForm.checkOut).toISOString() : null,
        status: editForm.status,
        remarks: editForm.remarks,
        reason: editForm.reason,
      });
      setEditingRecord(null);
      setSuccess("Attendance updated and recorded in audit log.");
      await loadOrgAttendance(selectedDate);
      await loadMyAttendance();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update attendance");
    } finally {
      setSavingEdit(false);
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div>
            <h1 className="text-xl font-semibold">
              Geofenced Attendance (500m Radius)
            </h1>
            <p className="text-sm text-slate-400">
              Today: Check-in{" "}
              <span className="text-slate-200 font-medium">
                {formatTime(todayRecord?.checkIn)}
              </span>{" "}
              - Check-out{" "}
              <span className="text-slate-200 font-medium">
                {formatTime(todayRecord?.checkOut)}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handlePunch("check-in")}
              disabled={loadingAction || Boolean(todayRecord?.checkIn)}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-sm font-medium px-4 py-2 rounded-lg"
            >
              {loadingAction ? "Checking GPS..." : "Check In"}
            </button>
            <button
              onClick={() => handlePunch("check-out")}
              disabled={
                loadingAction ||
                !todayRecord?.checkIn ||
                Boolean(todayRecord?.checkOut)
              }
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-medium px-4 py-2 rounded-lg"
            >
              {loadingAction ? "Checking GPS..." : "Check Out"}
            </button>
          </div>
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

        {editingRecord && canUpdateAttendance && (
          <form
            onSubmit={handleSaveEdit}
            className="bg-slate-900 border border-indigo-500/40 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-indigo-300">
                Edit Attendance: {editingRecord.employee?.firstName}{" "}
                {editingRecord.employee?.lastName} (
                {editingRecord.employee?.employeeCode})
              </h2>
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Check In
                </label>
                <input
                  type="datetime-local"
                  value={editForm.checkIn}
                  onChange={(e) =>
                    setEditForm({ ...editForm, checkIn: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Check Out
                </label>
                <input
                  type="datetime-local"
                  value={editForm.checkOut}
                  onChange={(e) =>
                    setEditForm({ ...editForm, checkOut: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Status
                </label>
                <select
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm({ ...editForm, status: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="PRESENT">PRESENT</option>
                  <option value="HALF_DAY">HALF_DAY</option>
                  <option value="ABSENT">ABSENT</option>
                  <option value="ON_LEAVE">ON_LEAVE</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                placeholder="Remarks (optional)"
                value={editForm.remarks}
                onChange={(e) =>
                  setEditForm({ ...editForm, remarks: e.target.value })
                }
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Reason for edit (required for audit log)"
                value={editForm.reason}
                onChange={(e) =>
                  setEditForm({ ...editForm, reason: e.target.value })
                }
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingEdit}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-sm font-medium px-4 py-2 rounded-lg"
            >
              {savingEdit ? "Saving..." : "Save & Log Edit"}
            </button>
          </form>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800">
            <h2 className="text-sm font-medium">My Recent Attendance</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-slate-400 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Check In</th>
                <th className="px-4 py-3">In Dist.</th>
                <th className="px-4 py-3">Check Out</th>
                <th className="px-4 py-3">Out Dist.</th>
                <th className="px-4 py-3">Worked</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {history.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3">
                    {new Date(row.date).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3">{formatTime(row.checkIn)}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {row.checkInDistanceMeters != null
                      ? `${row.checkInDistanceMeters}m`
                      : "—"}
                  </td>
                  <td className="px-4 py-3">{formatTime(row.checkOut)}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {row.checkOutDistanceMeters != null
                      ? `${row.checkOutDistanceMeters}m`
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {formatDuration(row.totalMinutes)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-slate-800 px-2.5 py-0.5 rounded">
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {canViewOrg && (
          <>
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                <h2 className="text-sm font-medium">Team Daily Attendance</h2>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs"
                />
              </div>
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 text-slate-400 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Check In</th>
                    <th className="px-4 py-3">Check Out</th>
                    <th className="px-4 py-3">Worked</th>
                    <th className="px-4 py-3">Status</th>
                    {canUpdateAttendance && (
                      <th className="px-4 py-3 text-right">Action</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {orgRecords.map((rec) => {
                    const isOwnRecord = rec.employeeId === user?.id;
                    return (
                      <tr key={rec.id}>
                        <td className="px-4 py-3">
                          <span className="font-medium">
                            {rec.employee?.firstName} {rec.employee?.lastName}
                          </span>{" "}
                          <span className="text-xs text-slate-400">
                            ({rec.employee?.employeeCode})
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {rec.employee?.department?.name}
                        </td>
                        <td className="px-4 py-3">{formatTime(rec.checkIn)}</td>
                        <td className="px-4 py-3">{formatTime(rec.checkOut)}</td>
                        <td className="px-4 py-3">
                          {formatDuration(rec.totalMinutes)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs bg-slate-800 px-2.5 py-0.5 rounded">
                            {rec.status}
                          </span>
                        </td>
                        {canUpdateAttendance && (
                          <td className="px-4 py-3 text-right">
                            {!isOwnRecord && (
                              <button
                                type="button"
                                onClick={() => startEditRecord(rec)}
                                className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded"
                              >
                                Edit
                              </button>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
              <div className="px-4 py-3 border-b border-slate-800">
                <h2 className="text-sm font-medium">
                  Attendance Edit Audit Logs
                </h2>
              </div>
              <div className="divide-y divide-slate-800 text-sm">
                {auditLogs.length === 0 ? (
                  <p className="px-4 py-4 text-xs text-slate-400">
                    No manual attendance edits logged for this date.
                  </p>
                ) : (
                  auditLogs.map((log) => (
                    <div key={log.id} className="px-4 py-3 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-200">
                          {log.attendance?.employee?.firstName}{" "}
                          {log.attendance?.employee?.lastName} (
                          {log.attendance?.employee?.employeeCode})
                        </span>
                        <span className="text-slate-400">
                          Edited by {log.editedBy?.firstName}{" "}
                          {log.editedBy?.lastName} •{" "}
                          {new Date(log.createdAt).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <p className="text-xs text-indigo-300">
                        Reason: {log.reason}
                      </p>
                      <p className="text-xs text-slate-400 font-mono">
                        Status: {log.previousValues?.status} →{" "}
                        {log.newValues?.status} | In:{" "}
                        {formatTime(log.previousValues?.checkIn)} →{" "}
                        {formatTime(log.newValues?.checkIn)} | Out:{" "}
                        {formatTime(log.previousValues?.checkOut)} →{" "}
                        {formatTime(log.newValues?.checkOut)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}