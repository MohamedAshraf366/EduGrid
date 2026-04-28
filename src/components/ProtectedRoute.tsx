import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/store/useAuth";
import { routeAllowedFor } from "@/lib/nav";
import type { ReactNode } from "react";

export const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (!routeAllowedFor(location.pathname, user.role)) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};
