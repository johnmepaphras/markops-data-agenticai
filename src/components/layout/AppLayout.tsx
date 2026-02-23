import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation, Navigate } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { AppHeader } from "./AppHeader";
import { QuickActionsFAB } from "./QuickActionsFAB";
import { useAuth, ROUTE_ACCESS } from "@/lib/auth-context";
import { FullPageSpinner } from "../ui/loading-spinner";

export function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Hide sidebar on AI Assistant page for immersive experience
  const isAIAssistantPage = location.pathname === "/ai-assistant";

  // Check authentication
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/login");
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Check route access based on role
  const allowedRoles = ROUTE_ACCESS[location.pathname];
  if (user && allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  if (isLoading) {
    return <FullPageSpinner />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {!isAIAssistantPage && (
        <AppSidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      )}
      <div className="flex-1 flex flex-col overflow-hidden">
        {!isAIAssistantPage && <AppHeader />}
        <main className={`flex-1 overflow-auto ${isAIAssistantPage ? '' : 'p-6 pb-24'}`}>
          <Outlet />
        </main>
      </div>
      {!isAIAssistantPage && <QuickActionsFAB />}
    </div>
  );
}
