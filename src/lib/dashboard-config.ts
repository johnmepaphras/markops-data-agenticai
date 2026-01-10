// Dashboard configuration and customization types

export type WidgetType = 
  | "kpi-card"
  | "performance-chart"
  | "activity-feed"
  | "campaign-table"
  | "budget-overview"
  | "leads-summary"
  | "alerts-widget"
  | "social-calendar-preview";

export interface DashboardWidget {
  id: string;
  type: WidgetType;
  title: string;
  description: string;
  width: "small" | "medium" | "large" | "full";
  height: "small" | "medium" | "large";
  enabled: boolean;
  order: number;
  config?: Record<string, unknown>;
}

export interface DashboardView {
  id: string;
  name: string;
  description: string;
  widgets: DashboardWidget[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DataSource {
  id: string;
  name: string;
  type: "looker-studio" | "google-sheets";
  connectionStatus: "connected" | "disconnected" | "error";
  lastSync: string | null;
  syncFrequency: "realtime" | "hourly" | "daily" | "weekly";
  sheetId?: string;
  reportId?: string;
  mappedFields: DataFieldMapping[];
}

export interface DataFieldMapping {
  sourceField: string;
  targetMetric: string;
  transformation?: "sum" | "average" | "count" | "latest";
}

// Available metrics that can be displayed
export const AVAILABLE_METRICS = [
  { id: "total_spend", name: "Total Spend", category: "Financial", icon: "dollar-sign" },
  { id: "total_budget", name: "Total Budget", category: "Financial", icon: "wallet" },
  { id: "total_leads", name: "Total Leads", category: "Leads", icon: "users" },
  { id: "conversion_rate", name: "Conversion Rate", category: "Performance", icon: "percent" },
  { id: "cpc", name: "Cost Per Click", category: "Financial", icon: "mouse-pointer" },
  { id: "cpa", name: "Cost Per Acquisition", category: "Financial", icon: "target" },
  { id: "roas", name: "ROAS", category: "Performance", icon: "trending-up" },
  { id: "ctr", name: "Click-Through Rate", category: "Performance", icon: "mouse-pointer-click" },
  { id: "impressions", name: "Impressions", category: "Engagement", icon: "eye" },
  { id: "clicks", name: "Clicks", category: "Engagement", icon: "mouse-pointer" },
  { id: "conversions", name: "Conversions", category: "Performance", icon: "check-circle" },
  { id: "active_campaigns", name: "Active Campaigns", category: "Campaigns", icon: "activity" },
];

// Default widget configurations
export const DEFAULT_WIDGETS: DashboardWidget[] = [
  {
    id: "kpi-spend",
    type: "kpi-card",
    title: "Total Spend",
    description: "Total marketing spend across all campaigns",
    width: "small",
    height: "small",
    enabled: true,
    order: 1,
    config: { metric: "total_spend" },
  },
  {
    id: "kpi-leads",
    type: "kpi-card",
    title: "Total Leads",
    description: "Total leads generated",
    width: "small",
    height: "small",
    enabled: true,
    order: 2,
    config: { metric: "total_leads" },
  },
  {
    id: "kpi-cpc",
    type: "kpi-card",
    title: "Cost Per Click",
    description: "Average cost per click",
    width: "small",
    height: "small",
    enabled: true,
    order: 3,
    config: { metric: "cpc" },
  },
  {
    id: "kpi-campaigns",
    type: "kpi-card",
    title: "Active Campaigns",
    description: "Number of active campaigns",
    width: "small",
    height: "small",
    enabled: true,
    order: 4,
    config: { metric: "active_campaigns" },
  },
  {
    id: "performance-chart",
    type: "performance-chart",
    title: "Performance Over Time",
    description: "Weekly performance metrics chart",
    width: "large",
    height: "medium",
    enabled: true,
    order: 5,
  },
  {
    id: "activity-feed",
    type: "activity-feed",
    title: "Recent Activity",
    description: "Latest platform activity",
    width: "medium",
    height: "medium",
    enabled: true,
    order: 6,
  },
];

// Mock saved views
export const mockDashboardViews: DashboardView[] = [
  {
    id: "default",
    name: "Default View",
    description: "Standard marketing dashboard",
    widgets: DEFAULT_WIDGETS,
    isDefault: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-15T00:00:00Z",
  },
  {
    id: "executive",
    name: "Executive Summary",
    description: "High-level KPIs for leadership",
    widgets: DEFAULT_WIDGETS.filter(w => w.type === "kpi-card"),
    isDefault: false,
    createdAt: "2024-01-10T00:00:00Z",
    updatedAt: "2024-01-10T00:00:00Z",
  },
  {
    id: "performance",
    name: "Performance Focus",
    description: "Detailed performance analytics",
    widgets: DEFAULT_WIDGETS.filter(w => w.type !== "activity-feed"),
    isDefault: false,
    createdAt: "2024-01-12T00:00:00Z",
    updatedAt: "2024-01-12T00:00:00Z",
  },
];

// Mock data sources
export const mockDataSources: DataSource[] = [
  {
    id: "ds-1",
    name: "Marketing Performance Report",
    type: "looker-studio",
    connectionStatus: "connected",
    lastSync: "2024-01-15T10:30:00Z",
    syncFrequency: "daily",
    reportId: "abc123-looker-report",
    mappedFields: [
      { sourceField: "spend", targetMetric: "total_spend", transformation: "sum" },
      { sourceField: "leads", targetMetric: "total_leads", transformation: "sum" },
    ],
  },
  {
    id: "ds-2",
    name: "Campaign Data Sheet",
    type: "google-sheets",
    connectionStatus: "connected",
    lastSync: "2024-01-15T09:00:00Z",
    syncFrequency: "hourly",
    sheetId: "1234567890-gsheet",
    mappedFields: [
      { sourceField: "Column A", targetMetric: "impressions", transformation: "sum" },
      { sourceField: "Column B", targetMetric: "clicks", transformation: "sum" },
    ],
  },
];
