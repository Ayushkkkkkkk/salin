import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function AdminRoute() {
  const { token, user } = useAuth();
  if (!token) {
    return <Navigate to="/login/admin" replace />;
  }
  if (user?.role !== "ADMIN") {
    return <Navigate to="/menu" replace />;
  }
  return <Outlet />;
}
