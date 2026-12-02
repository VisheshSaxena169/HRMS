import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-lg font-bold tracking-tight text-indigo-400">
            HRMS Cloud
          </span>
          <div className="flex items-center gap-3">
            <Link
              to="/pricing"
              className="text-sm text-slate-300 hover:text-white px-3 py-1.5"
            >
              Pricing
            </Link>
            <Link
              to="/login"
              className="text-sm bg-slate-800 hover:bg-slate-700 px-4 py-1.5 rounded-lg"
            >
              Sign In
            </Link>
            <Link
              to="/pricing"
              className="text-sm bg-indigo-600 hover:bg-indigo-500 font-medium px-4 py-1.5 rounded-lg"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-6 py-20 text-center space-y-8">
        <div className="inline-block text-xs font-medium text-indigo-300 bg-indigo-950/80 border border-indigo-800 px-3 py-1 rounded-full">
          Multi-Tenant HR & Workforce Platform
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
          Set up your company&apos;s HR portal in minutes.
        </h1>

        <p className="text-slate-400 max-w-2xl mx-auto text-base sm:text-lg">
          Manage departments, designations, dynamic roles, and employee onboarding from one unified workspace.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/pricing"
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-6 py-3 rounded-xl text-sm"
          >
            View Plans &amp; Create Workspace
          </Link>
          <Link
            to="/login"
            className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-medium px-6 py-3 rounded-xl text-sm"
          >
            Existing Workspace Login
          </Link>
        </div>
      </main>
    </div>
  );
}