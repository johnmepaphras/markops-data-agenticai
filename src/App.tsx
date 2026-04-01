import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { AuthProvider } from "@/lib/auth-context";
import { ClientAccessProvider } from "@/lib/client-access-config";

// Pages
import Login from "./pages/Login";
import MarketingDashboard from "./pages/MarketingDashboard";
import CampaignPerformance from "./pages/CampaignPerformance";
import NotFound from "./pages/NotFound";
import BudgetTracker from "./pages/BudgetTracker";
import Leads from "./pages/Leads";
import SocialCalendar from "./pages/SocialCalendar";
import Reports from "./pages/Reports";
import Alerts from "./pages/Alerts";
import AIAssistant from "./pages/AIAssistant";
import SettingsPage from "./pages/Settings";
import Connectors from "./pages/Connectors";
import Signup from "./pages/Signup";
import CampaignDetailsPerformance from "./pages/CampaignDetails";
import ReportDetail from "./pages/ReportDetail";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <ClientAccessProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Protected Routes with App Layout */}
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<MarketingDashboard />} />
                <Route path="/campaigns" element={<CampaignPerformance />} />
                <Route path="/budget" element={<BudgetTracker />} />
                <Route path="/leads" element={<Leads />} />
                <Route path="/social-calendar" element={<SocialCalendar />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/alerts" element={<Alerts />} />
                <Route path="/ai-assistant" element={<AIAssistant />} />
                <Route path="/connectors" element={<Connectors />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/campaigns/:campaignId/:start/:end" element={<CampaignDetailsPerformance />} />
                <Route path="/reports/:reportId" element={<ReportDetail />} />
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </ClientAccessProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
