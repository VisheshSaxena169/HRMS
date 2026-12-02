import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/client";

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const planId = searchParams.get("planId") || "";

  const [selectedPlan, setSelectedPlan] = useState(null);
  const [form, setForm] = useState({
    orgName: "",
    orgCode: "",
    gstin: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const [orderData, setOrderData] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!planId) return;
    api.get("/billing/plans").then((res) => {
      const found = (res.data.data || []).find((p) => p.id === planId);
      setSelectedPlan(found || null);
    });
  }, [planId]);

  async function completeProvisioning(payload) {
    const verifyRes = await api.post("/billing/verify-payment", payload);
    localStorage.setItem("hrms_token", verifyRes.data.token);
    window.location.href = "/dashboard";
  }

  async function handleCreateOrder(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await api.post("/billing/create-order", {
        ...form,
        planId,
      });
      const order = res.data.data;

      if (order.mockMode) {
        setOrderData(order);
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "HRMS Cloud",
        description: `${order.planName} Plan`,
        order_id: order.orderId,
        prefill: {
          name: `${form.firstName} ${form.lastName}`,
          email: form.email,
        },
        handler: async function (response) {
          await completeProvisioning({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
        },
      });
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to initiate checkout");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleMockPaySuccess() {
    setError("");
    setSubmitting(true);
    try {
      await completeProvisioning({
        razorpay_order_id: orderData.orderId,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Payment verification failed");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Create Organization &amp; Pay</h1>
          <Link to="/pricing" className="text-xs text-indigo-400 hover:underline">
            Change Plan
          </Link>
        </div>

        {selectedPlan && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between text-sm">
            <div>
              <p className="font-medium text-indigo-300">{selectedPlan.name} Plan</p>
              <p className="text-xs text-slate-400">
                Up to {selectedPlan.maxEmployees} employees
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold">
                ₹{selectedPlan.priceInr + Math.round(selectedPlan.priceInr * 0.18)}
              </p>
              <p className="text-[11px] text-slate-400">incl. 18% GST</p>
            </div>
          </div>
        )}

        {error && (
          <div className="text-sm bg-red-950/70 border border-red-800 text-red-200 px-3 py-2 rounded-lg">
            {error}
          </div>
        )}

        {!orderData ? (
          <form onSubmit={handleCreateOrder} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Organization Name"
                value={form.orgName}
                onChange={(e) => setForm({ ...form, orgName: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Org Code (e.g. NOVA)"
                value={form.orgCode}
                onChange={(e) => setForm({ ...form, orgCode: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <input
              placeholder="GSTIN (Optional)"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Admin First Name"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Admin Last Name"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <input
              required
              type="email"
              placeholder="Admin Work Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            />

            <input
              required
              type="password"
              placeholder="Create Admin Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            />

            <button
              type="submit"
              disabled={submitting || !planId}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium py-2.5 rounded-xl text-sm"
            >
              {submitting ? "Preparing Checkout..." : "Proceed to Payment"}
            </button>
          </form>
        ) : (
          <div className="bg-slate-950 border border-indigo-800/70 rounded-xl p-4 space-y-3 text-sm">
            <p className="font-medium text-indigo-300">Simulated Payment Gateway</p>
            <p className="text-xs text-slate-400">
              Order ID: <span className="font-mono">{orderData.orderId}</span> • Total:{" "}
              <span className="text-white font-semibold">₹{orderData.totalAmountInr}</span>
            </p>
            <button
              onClick={handleMockPaySuccess}
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 rounded-lg"
            >
              {submitting ? "Provisioning Workspace..." : "Simulate Payment Success"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}