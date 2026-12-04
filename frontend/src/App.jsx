import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import OrgSetupPage from "./pages/OrgSetupPage";
import EmployeesPage from "./pages/EmployeesPage";
import LandingPage from "./pages/LandingPages";
import PricingPage from "./pages/PricingPage";
import CheckoutPage from "./pages/CheckoutPage";
import BillingPage from "./pages/BillingPage";
import AttendancePage from "./pages/AttendancePage";
import PoliciesPage from "./pages/PoliciesPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/billing"
            element={
              <ProtectedRoute
                anyOf={[
                  ["BILLING", "READ"],
                  ["BILLING", "CREATE"],
                  ["BILLING", "UPDATE"],
                  ["BILLING", "DELETE"],
                ]}
              >
                <BillingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/org-setup"
            element={
              <ProtectedRoute
                anyOf={[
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
                  ["ORGANIZATION", "READ"],
                  ["ORGANIZATION", "UPDATE"],
                ]}
              >
                <OrgSetupPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employees"
            element={
              <ProtectedRoute>
                <EmployeesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/attendance"
            element={
              <ProtectedRoute
                anyOf={[
                  ["EMPLOYEES", "READ"],
                  ["EMPLOYEES", "CREATE"],
                  ["EMPLOYEES", "UPDATE"],
                  ["EMPLOYEES", "DELETE"],
                ]}
              >
                <AttendancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/policies"
            element={
              <ProtectedRoute
                anyOf={[
                  ["POLICIES", "READ"],
                  ["POLICIES", "CREATE"],
                  ["POLICIES", "UPDATE"],
                  ["POLICIES", "DELETE"],
                ]}
              >
                <PoliciesPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}