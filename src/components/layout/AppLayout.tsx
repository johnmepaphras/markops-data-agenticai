import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { AppHeader } from "./AppHeader";
import { QuickActionsFAB } from "./QuickActionsFAB";

export function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Hide sidebar on AI Assistant page for immersive experience
  const isAIAssistantPage = location.pathname === "/ai-assistant";

  // Check authentication
  useEffect(() => {
    const session = localStorage.getItem("markops_session");
    if (!session) {
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {!isAIAssistantPage && (
        <AppSidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      )}
      <div className="flex-1 flex flex-col overflow-hidden">
        {!isAIAssistantPage && <AppHeader />}
        <main className={`flex-1 overflow-auto ${isAIAssistantPage ? '' : 'p-6'}`}>
          <Outlet />
        </main>
      </div>
      {!isAIAssistantPage && <QuickActionsFAB />}
    </div>
  );
}
