import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loading from "./Loading";

// Only logged-in users can see these pages. (The backend checks too - this is just for the UI.)
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loading full />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}

// Only admins can see these pages.
export function AdminRoute() {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}

// Login / register pages: if already logged in, go to the dashboard.
export function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loading full />;
  if (user) return <Navigate to="/" replace />;
  return <Outlet />;
}
