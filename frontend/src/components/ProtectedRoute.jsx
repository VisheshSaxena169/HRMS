import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { hasAnyPermission } from "../utils/permissions";

export default function ProtectedRoute({ children, anyOf }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center">
        Loading session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (Array.isArray(anyOf) && anyOf.length > 0 && !hasAnyPermission(user, anyOf)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}