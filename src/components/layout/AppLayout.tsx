import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { AppHeader } from "./AppHeader";
import { QuickActionsFAB } from "./QuickActionsFAB";

export function AppLayout() {
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Check authentication
  useEffect(() => {
    const session = localStorage.getItem("markops_session");
    if (!session) {
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <AppSidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AppHeader />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
      <QuickActionsFAB />
    </div>
  );
}
