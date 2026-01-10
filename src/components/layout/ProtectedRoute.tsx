import { Navigate, useLocation } from "react-router-dom";
import { useAuth, UserRole, ROUTE_ACCESS } from "@/lib/auth-context";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Get allowed roles from route config if not explicitly provided
  const roles = allowedRoles || ROUTE_ACCESS[location.pathname] || [];

  // Check if user has access
  if (roles.length > 0 && user && !roles.includes(user.role)) {
    // Redirect to dashboard if user doesn't have access
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
