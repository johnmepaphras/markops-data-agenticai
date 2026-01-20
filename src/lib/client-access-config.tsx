import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

// Types for client access configuration
export interface DashboardSection {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

export interface ClientAccessConfig {
  id: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  // Dashboard sections visibility
  dashboardSections: {
    kpiCards: boolean;
    performanceChart: boolean;
    activityFeed: boolean;
    budgetOverview: boolean;
  };
  // Which KPI metrics to show
  visibleMetrics: string[];
  // Additional pages access
  pageAccess: {
    campaigns: boolean;
    budgetTracker: boolean;
    reports: boolean;
    leads: boolean;
  };
  // Reports configuration
  reportAccess: {
    canViewReports: boolean;
    canDownloadReports: boolean;
    visibleReportTypes: string[];
  };
  // Campaign visibility
  campaignAccess: {
    canViewCampaigns: boolean;
    visibleCampaignIds: string[] | "all";
    canViewSpend: boolean;
    canViewLeads: boolean;
    canViewConversions: boolean;
  };
  // Budget visibility
  budgetAccess: {
    canViewBudget: boolean;
    canViewSpendDetails: boolean;
    canViewAlerts: boolean;
  };
  updatedAt: string;
  updatedBy: string;
}

// Available metrics that can be shown to clients
export const CLIENT_VISIBLE_METRICS = [
  { id: "total_spend", name: "Total Spend", category: "Financial" },
  { id: "total_budget", name: "Total Budget", category: "Financial" },
  { id: "total_leads", name: "Total Leads", category: "Leads" },
  { id: "conversion_rate", name: "Conversion Rate", category: "Performance" },
  { id: "cpc", name: "Cost Per Click", category: "Financial" },
  { id: "cpa", name: "Cost Per Acquisition", category: "Financial" },
  { id: "roas", name: "ROAS", category: "Performance" },
  { id: "ctr", name: "Click-Through Rate", category: "Performance" },
  { id: "impressions", name: "Impressions", category: "Engagement" },
  { id: "clicks", name: "Clicks", category: "Engagement" },
  { id: "conversions", name: "Conversions", category: "Performance" },
  { id: "active_campaigns", name: "Active Campaigns", category: "Campaigns" },
];

// Available report types
export const REPORT_TYPES = [
  { id: "daily-brief", name: "Daily Brief" },
  { id: "weekly-summary", name: "Weekly Summary" },
  { id: "monthly-dashboard", name: "Monthly Dashboard" },
  { id: "campaign-performance", name: "Campaign Performance" },
  { id: "budget-analysis", name: "Budget Analysis" },
  { id: "lead-generation", name: "Lead Generation" },
];

// Default configuration for new clients
export const DEFAULT_CLIENT_ACCESS: Omit<ClientAccessConfig, "id" | "clientId" | "clientName" | "clientEmail" | "updatedAt" | "updatedBy"> = {
  dashboardSections: {
    kpiCards: true,
    performanceChart: true,
    activityFeed: false,
    budgetOverview: true,
  },
  visibleMetrics: ["total_spend", "total_leads", "conversion_rate", "roas"],
  pageAccess: {
    campaigns: false,
    budgetTracker: false,
    reports: false,
    leads: false,
  },
  reportAccess: {
    canViewReports: false,
    canDownloadReports: false,
    visibleReportTypes: [],
  },
  campaignAccess: {
    canViewCampaigns: false,
    visibleCampaignIds: [],
    canViewSpend: true,
    canViewLeads: true,
    canViewConversions: true,
  },
  budgetAccess: {
    canViewBudget: false,
    canViewSpendDetails: false,
    canViewAlerts: false,
  },
};

// Mock client configurations
export const mockClientConfigs: ClientAccessConfig[] = [
  {
    id: "config-1",
    clientId: "user_003",
    clientName: "Emily Davis",
    clientEmail: "client@markops.ai",
    dashboardSections: {
      kpiCards: true,
      performanceChart: true,
      activityFeed: false,
      budgetOverview: true,
    },
    visibleMetrics: ["total_spend", "total_leads", "conversion_rate", "roas"],
    pageAccess: {
      campaigns: false,
      budgetTracker: false,
      reports: false,
      leads: false,
    },
    reportAccess: {
      canViewReports: false,
      canDownloadReports: false,
      visibleReportTypes: [],
    },
    campaignAccess: {
      canViewCampaigns: false,
      visibleCampaignIds: [],
      canViewSpend: true,
      canViewLeads: true,
      canViewConversions: true,
    },
    budgetAccess: {
      canViewBudget: false,
      canViewSpendDetails: false,
      canViewAlerts: false,
    },
    updatedAt: "2024-01-15T10:00:00Z",
    updatedBy: "Sarah Chen",
  },
];

// Context for client access configuration
interface ClientAccessContextType {
  configs: ClientAccessConfig[];
  getConfigForClient: (clientId: string) => ClientAccessConfig | null;
  updateClientConfig: (config: ClientAccessConfig) => void;
  createClientConfig: (clientId: string, clientName: string, clientEmail: string) => ClientAccessConfig;
}

const ClientAccessContext = createContext<ClientAccessContextType | undefined>(undefined);

export function ClientAccessProvider({ children }: { children: ReactNode }) {
  const [configs, setConfigs] = useState<ClientAccessConfig[]>(() => {
    const stored = localStorage.getItem("markops_client_configs");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return mockClientConfigs;
      }
    }
    return mockClientConfigs;
  });

  useEffect(() => {
    localStorage.setItem("markops_client_configs", JSON.stringify(configs));
  }, [configs]);

  const getConfigForClient = (clientId: string): ClientAccessConfig | null => {
    return configs.find((c) => c.clientId === clientId) || null;
  };

  const updateClientConfig = (config: ClientAccessConfig) => {
    setConfigs((prev) =>
      prev.map((c) => (c.id === config.id ? config : c))
    );
  };

  const createClientConfig = (clientId: string, clientName: string, clientEmail: string): ClientAccessConfig => {
    const newConfig: ClientAccessConfig = {
      id: `config-${Date.now()}`,
      clientId,
      clientName,
      clientEmail,
      ...DEFAULT_CLIENT_ACCESS,
      updatedAt: new Date().toISOString(),
      updatedBy: "Admin",
    };
    setConfigs((prev) => [...prev, newConfig]);
    return newConfig;
  };

  return (
    <ClientAccessContext.Provider value={{ configs, getConfigForClient, updateClientConfig, createClientConfig }}>
      {children}
    </ClientAccessContext.Provider>
  );
}

export function useClientAccess() {
  const context = useContext(ClientAccessContext);
  if (context === undefined) {
    throw new Error("useClientAccess must be used within a ClientAccessProvider");
  }
  return context;
}
