import { useEffect, useState } from "react";
import api from "../api/client";

function getCurrentLocationCoords() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by this browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      (err) => {
        reject(
          new Error(
            err?.message ||
              "Could not read current location. Check browser/device permissions."
          )
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

export function OfficeGeofenceCard() {
  const [officeLatitude, setOfficeLatitude] = useState("");
  const [officeLongitude, setOfficeLongitude] = useState("");
  const [geofenceRadiusMeters, setGeofenceRadiusMeters] = useState(500);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchingGps, setFetchingGps] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/organizations")
      .then((res) => {
        if (!active) return;
        const org = Array.isArray(res.data?.data)
          ? res.data.data[0]
          : res.data?.data;
        if (org) {
          if (org.officeLatitude != null) {
            setOfficeLatitude(String(org.officeLatitude));
          }
          if (org.officeLongitude != null) {
            setOfficeLongitude(String(org.officeLongitude));
          }
          if (org.geofenceRadiusMeters != null) {
            setGeofenceRadiusMeters(org.geofenceRadiusMeters);
          }
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message || "Failed to load office location."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleUseCurrentLocation() {
    setError("");
    setSuccess("");
    setFetchingGps(true);
    try {
      const coords = await getCurrentLocationCoords();
      setOfficeLatitude(String(coords.latitude));
      setOfficeLongitude(String(coords.longitude));
      setSuccess("Current GPS coordinates filled. Click Save Geofence to apply.");
    } catch (err) {
      setError(err?.message || "Unable to fetch current location.");
    } finally {
      setFetchingGps(false);
    }
  }

  async function handleSaveGeofence(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const res = await api.patch("/organizations/location", {
        officeLatitude: Number(officeLatitude),
        officeLongitude: Number(officeLongitude),
        geofenceRadiusMeters: Number(geofenceRadiusMeters) || 500,
      });
      const updated = res.data?.data;
      if (updated) {
        setOfficeLatitude(String(updated.officeLatitude ?? officeLatitude));
        setOfficeLongitude(String(updated.officeLongitude ?? officeLongitude));
        setGeofenceRadiusMeters(updated.geofenceRadiusMeters ?? 500);
      }
      setSuccess("Office geofence saved successfully.");
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to save office geofence."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Office Geofence Settings</h2>
          <p className="text-xs text-slate-400">
            Set office coordinates and allowed check-in radius (default 500m).
          </p>
        </div>
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={fetchingGps || loading}
          className="bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-medium px-3 py-2 rounded-lg border border-slate-700"
        >
          {fetchingGps ? "Fetching GPS..." : "Use Current Location"}
        </button>
      </div>

      {error && (
        <div className="bg-red-950/70 border border-red-800 text-red-200 text-xs px-3.5 py-2 rounded-lg">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-emerald-950/70 border border-emerald-800 text-emerald-200 text-xs px-3.5 py-2 rounded-lg">
          {success}
        </div>
      )}

      <form
        onSubmit={handleSaveGeofence}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div>
          <label className="block text-xs text-slate-400 mb-1">
            Office Latitude
          </label>
          <input
            type="number"
            step="any"
            required
            value={officeLatitude}
            onChange={(e) => setOfficeLatitude(e.target.value)}
            placeholder="e.g. 28.3670"
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">
            Office Longitude
          </label>
          <input
            type="number"
            step="any"
            required
            value={officeLongitude}
            onChange={(e) => setOfficeLongitude(e.target.value)}
            placeholder="e.g. 79.4304"
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">
            Geofence Radius (meters)
          </label>
          <input
            type="number"
            min="50"
            max="10000"
            required
            value={geofenceRadiusMeters}
            onChange={(e) => setGeofenceRadiusMeters(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div className="md:col-span-3 flex justify-end">
          <button
            type="submit"
            disabled={saving || loading}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-medium px-4 py-2 rounded-lg"
          >
            {saving ? "Saving..." : "Save Geofence"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default OfficeGeofenceCard;