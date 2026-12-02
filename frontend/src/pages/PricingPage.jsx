import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";

export default function PricingPage() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/billing/plans")
      .then((res) => setPlans(res.data.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-6 py-12">
      <div className="max-w-5xl mx-auto space-y-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-sm text-slate-400 hover:text-white">
            &larr; Back to Home
          </Link>
          <Link to="/login" className="text-sm text-indigo-400 hover:underline">
            Already have an account? Sign In
          </Link>
        </div>

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Choose Your Plan</h1>
          <p className="text-slate-400 text-sm">
            Instant workspace setup. Upgrade anytime as your team grows.
          </p>
        </div>

        {loading ? (
          <p className="text-center text-slate-400">Loading plans...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">{plan.name}</h2>
                    <span className="text-xs font-mono bg-slate-800 px-2 py-0.5 rounded">
                      Up to {plan.maxEmployees} staff
                    </span>
                  </div>

                  <div>
                    <span className="text-3xl font-bold">₹{plan.priceInr}</span>
                    <span className="text-xs text-slate-400"> / month + GST</span>
                  </div>

                  <ul className="space-y-2 text-sm text-slate-300 border-t border-slate-800 pt-4">
                    <li>&#10003; Up to {plan.maxEmployees} active employees</li>
                    {plan.features.map((feat) => (
                      <li key={feat}>&#10003; {feat.replace("_", " ")}</li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => navigate(`/checkout?planId=${plan.id}`)}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl text-sm transition"
                >
                  Select {plan.name}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}