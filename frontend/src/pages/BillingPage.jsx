import { useEffect, useState } from "react";
import api from "../api/client";
import Layout from "../components/Layout";

export default function BillingPage() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/billing/summary")
      .then((res) => setSummary(res.data.data))
      .catch((err) =>
        setError(err.response?.data?.message || "Failed to load billing details")
      );
  }, []);

  const sub = summary?.subscription;
  const usage = summary?.usage;
  const transactions = summary?.transactions || [];

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold">Subscription &amp; Billing</h1>
          <p className="text-sm text-slate-400">
            View your active plan, seat usage, renewal date, and payment history.
          </p>
        </div>

        {error && (
          <div className="bg-red-950/70 border border-red-800 text-red-200 text-sm px-4 py-2.5 rounded-lg">
            {error}
          </div>
        )}

        {sub && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400">Active Plan</p>
              <p className="text-xl font-semibold mt-1 text-indigo-400">
                {sub.plan?.name}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Status: <span className="text-emerald-400">{sub.status}</span>
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400">Employee Seats Used</p>
              <p className="text-xl font-semibold mt-1">
                {usage?.currentEmployees ?? 0} / {usage?.maxEmployees ?? "—"}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                ₹{sub.plan?.priceInr} / month + GST
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400">Current Period Ends</p>
              <p className="text-xl font-semibold mt-1">
                {new Date(sub.currentPeriodEnd).toLocaleDateString("en-IN")}
              </p>
            </div>
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-800">
            <h2 className="text-sm font-medium">Payment Transactions</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-slate-400 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Payment ID</th>
                <th className="px-4 py-3">Amount (incl. GST)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="px-4 py-3 font-mono text-xs">{tx.gatewayOrderId}</td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {tx.gatewayPaymentId || "—"}
                  </td>
                  <td className="px-4 py-3">₹{tx.amountInr}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded">
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">
                    {new Date(tx.createdAt).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}