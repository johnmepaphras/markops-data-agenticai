import { useState, useEffect } from "react";
import { format, subDays, subMonths, startOfMonth, endOfMonth, startOfYear, endOfYear, subYears } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  Users,
  MousePointerClick,
  Activity,
  Clock,
  TrendingUp,
  TrendingDown,
  Settings2,
  LayoutGrid,
  Percent,
  Target,
  Eye,
  MousePointer,
  CheckCircle,
  BarChart3,
  Megaphone,
  Calendar,
  RefreshCw,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Label,
  Cell,
} from "recharts";
import { MetricCardsGridSkeleton, ChartSkeleton } from "@/components/ui/loading-skeletons";
import { mockCampaigns } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";
import { DashboardCustomizer } from "@/components/dashboard/DashboardCustomizer";
import { DashboardView, AVAILABLE_METRICS, DEFAULT_WIDGETS } from "@/lib/dashboard-config";
import { useClientAccess, CLIENT_VISIBLE_METRICS } from "@/lib/client-access-config";
import { DashboardService } from "@/services/dashboard.service";
import { KPICard } from "@/components/dashboard/KPICard";
import { formatUSDate } from "@/lib/format-utils";
import { DateRangePicker, DateRangeValue } from "@/components/ui/date-range-picker";
import { ComparisonKPICard } from "@/components/dashboard/ComparisonKPICard";
import { ComparisonBarChart } from "@/components/dashboard/ComparisonBarChart";


const weeklyPerformanceData = [
  { name: "Week 1", value: 180 },
  { name: "Week 2", value: 220 },
  { name: "Week 3", value: 260 },
  { name: "Week 4", value: 290 },
  { name: "Week 5", value: 340 },
];

const recentActivity = [
  {
    id: "1",
    icon: Activity,
    iconBg: "bg-primary/20 text-primary",
    text: 'Jane Doe created a new campaign',
    link: "Summer Sale 2024",
    time: "2 hours ago",
  },
  {
    id: "2",
    icon: Activity,
    iconBg: "bg-accent/20 text-accent",
    text: "MarkOps AI optimized budget allocation for",
    link: "Retargeting Q3",
    time: "5 hours ago",
  },
  {
    id: "3",
    icon: DollarSign,
    iconBg: "bg-alert-warning/20 text-alert-warning",
    text: 'Budget alert:',
    link: "Brand Awareness",
    suffix: " reached 90% of monthly cap.",
    time: "1 day ago",
  },
];

const formatMetricName = (id: string, platform: string = "google_analytics") => {
  if (platform === "google_analytics" && id === "total_leads") return "Conversions";
  if (platform === "facebook_ads" && id === "cpl") return "Cost per Lead";

  if (id === "total_spend") return "Total Spend";
  if (id === "total_leads") return "Total Leads";
  if (id === "total_impressions" || id === "impressions") return "Impressions";
  if (id === "total_clicks" || id === "clicks") return "Clicks";
  if (id === "total_reach" || id === "reach") return "Reach";

  const shortMetrics = ["ctr", "cpc", "cpa", "roas", "cpm", "cac", "cplr", "aoe", "aov", "cpl"];
  if (shortMetrics.includes(id.toLowerCase())) return id.toUpperCase();
  return id.split("_").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
};

const calculatePreviousPeriod = (startDate: string, endDate: string, mode: string) => {
  const currentEnd = subDays(new Date(), 1); // Standard: up to yesterday

  let s = new Date(startDate);
  let e = new Date(endDate);
  let ps = subDays(s, 7);
  let pe = subDays(e, 7);

  const now = new Date();

  if (mode === "today") {
    // Current: Today vs Previous: Yesterday
    s = now;
    e = now;
    ps = subDays(now, 1);
    pe = subDays(now, 1);
  } else if (mode === "7days") {
    s = subDays(currentEnd, 6); // Last 7 days ending yesterday
    e = currentEnd;
    ps = subDays(s, 7);
    pe = subDays(e, 7);
  } else if (mode === "14days") {
    s = subDays(currentEnd, 13);
    e = currentEnd;
    ps = subDays(s, 14);
    pe = subDays(e, 14);
  } else if (mode === "month") {
    s = startOfMonth(currentEnd);
    e = currentEnd;
    const lastMonth = subMonths(s, 1);
    ps = startOfMonth(lastMonth);
    pe = endOfMonth(lastMonth);
  } else if (mode === "year") {
    s = startOfYear(currentEnd);
    e = currentEnd;
    const lastYear = subYears(s, 1);
    ps = startOfYear(lastYear);
    pe = endOfYear(lastYear);
  } else {
    // Default: comparison shift by same duration
    const diff = e.getTime() - s.getTime();
    ps = new Date(s.getTime() - diff - 86400000);
    pe = new Date(s.getTime() - 86400000);
  }

  return {
    start_date: format(s, "yyyy-MM-dd"),
    end_date: format(e, "yyyy-MM-dd"),
    previous_start_date: format(ps, "yyyy-MM-dd"),
    previous_end_date: format(pe, "yyyy-MM-dd")
  };
};

function formatCurrency(value: number): string {
  if (value >= 1000000) return `₹${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
  return `₹${value.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;
}

const SingleGraphRenderer: React.FC<{ graph: any; index: string | number }> = ({ graph, index }) => {
  const gData = graph.graph_data || graph;
  const metricName = graph.metric_name || graph.metric;

  const isRate = metricName.toLowerCase().includes("rate") || metricName.toLowerCase() === "ctr";
  const isMoney = ['spend', 'cpc', 'cpm', 'cac', 'aov', 'cost'].some(k => metricName.toLowerCase().includes(k));

  const isInteger = ['impressions', 'clicks', 'reach', 'leads', 'conversions', 'active_campaigns'].some(k => metricName.toLowerCase().includes(k));

  const formatValue = (val: any) => {
    const num = parseFloat(val);
    if (isNaN(num)) return val;
    if (isRate) return `${(num * 100).toFixed(1)}%`;
    if (isMoney) return `₹${num.toLocaleString()}`;
    if (isInteger) return num.toLocaleString(undefined, { maximumFractionDigits: 0 });
    return num.toLocaleString();
  };

  if (graph.type === "line" || graph.graph_type === "line") {
    const xArr = graph.x || gData.x || [];
    const yArr = graph.y || gData.y || [];
    const chartData = Array.isArray(xArr) ? xArr.map((xVal: string, i: number) => ({
      name: xVal?.split(" ")[0] || `P${i}`,
      value: Array.isArray(yArr) ? yArr[i] : 0,
    })) : [];

    if (chartData.length === 0) return null;

    return (
      <div className="h-full w-full">
        <div className="h-[250px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 25, bottom: 40 }}>
              <defs>
                <linearGradient id={`grad-${index}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => formatUSDate(val)}
                angle={-45}
                textAnchor="end"
                height={50}
              >
                <Label value="Timeline" position="insideBottom" offset={-15} fontSize={10} fontWeight={600} fill="hsl(var(--muted-foreground))" />
              </XAxis>
              <YAxis
                tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatValue}
              >
                <Label
                  value={isRate ? "Rate (%)" : isMoney ? "Value (₹)" : "Value"}
                  angle={-90}
                  position="insideLeft"
                  fontSize={10}
                  offset={-15}
                  fontWeight={600}
                  fill="hsl(var(--muted-foreground))"
                />
              </YAxis>
              <Tooltip
                contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "11px" }}
                formatter={(val: any) => [formatValue(val), "Value"]}
                labelFormatter={(label) => formatUSDate(label)}
              />
              <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} fill={`url(#grad-${index})`} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (graph.type === "histogram" || graph.graph_type === "histogram") {
    const binsArr = gData.bins || [];
    const countsArr = gData.counts || [];

    let chartData = Array.isArray(binsArr) ? binsArr.map((bin: number, i: number) => ({
      bin: bin,
      count: Array.isArray(countsArr) ? countsArr[i] : 0,
    })) : [];

    // Filter out 0 bin for better visualization
    if (chartData.length > 0) {
      const firstValidIndex = chartData.findIndex(d => d.bin !== 0);
      if (firstValidIndex > 0) {
        chartData = chartData.slice(firstValidIndex);
      } else if (firstValidIndex === -1) {
        // If all bins are 0, might as well clear it or keep empty
        chartData = [];
      }
    }

    if (chartData.length === 0) return null;

    return (
      <div className="h-full w-full">
        <div className="h-[250px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 25, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="bin" tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={formatValue}>
                <Label
                  value={`${formatMetricName(metricName)} Range ${isRate ? "(%)" : isMoney ? "(₹)" : ""}`}
                  position="insideBottom"
                  offset={-10}
                  fontSize={10}
                  fontWeight={600}
                  fill="hsl(var(--muted-foreground))"
                />
              </XAxis>
              <YAxis tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false}>
                <Label
                  value="Count"
                  angle={-90}
                  position="insideLeft"
                  fontSize={10}
                  offset={-15}
                  fontWeight={600}
                  fill="hsl(var(--muted-foreground))"
                />
              </YAxis>
              <Tooltip
                contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "11px" }}
                formatter={(value: any, name: any, props: any) => [value, "Frequency", `Range: ${formatValue(props.payload.bin)}`]}
              />
              <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return null;
};

const DashboardGraphRenderer: React.FC<{ metricName: string; graphs: any[]; index: number; sourceType: string }> = ({ metricName, graphs, index, sourceType }) => {
  if (!graphs || graphs.length === 0) return null;

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          {graphs.some(g => g.type === "line" || g.graph_type === "line") ? (
            <Activity className="w-4 h-4 text-primary" />
          ) : (
            <BarChart3 className="w-4 h-4 text-accent" />
          )}
          {formatMetricName(metricName, sourceType)}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-6 pb-6">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {graphs.map((graph, gIdx) => (
            <div key={gIdx} className="w-full h-full">
              <SingleGraphRenderer graph={graph} index={`${index}-${gIdx}`} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default function MarketingDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState("30days");
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [currentView, setCurrentView] = useState<DashboardView>({
    id: "default",
    name: "Overview",
    description: "Standard marketing dashboard",
    widgets: DEFAULT_WIDGETS,
    isDefault: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  const [savedViews, setSavedViews] = useState<DashboardView[]>([]);
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 7), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(format(subDays(new Date(), 1), "yyyy-MM-dd"));
  const [sourceType, setSourceType] = useState("");
  const [comparisonMode, setComparisonMode] = useState<string>("none");
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [comparisonData, setComparisonData] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [selectedMetricIds, setSelectedMetricIds] = useState<string[]>([
    "total_spend", "total_leads", "total_impressions", "total_clicks", "cost_per_click", "cpl"
  ]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const [hasSearched, setHasSearched] = useState(false);

  const [dateRangeValue, setDateRangeValue] = useState<DateRangeValue>({
    from: subDays(new Date(), 7),
    to: subDays(new Date(), 1),
  });

  const navigate = useNavigate();
  const { user } = useAuth();
  const { getConfigForClient } = useClientAccess();

  // Check if user is a client (limited view)
  const isClient = user?.role === "client";
  const clientConfig = isClient && user ? getConfigForClient(user.id) : null;

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    try {
      const res = await DashboardService.getProfiles();
      const filteredProfiles = res.data.filter((p: any) =>
        p.credentials?.is_google_active || p.credentials?.is_facebook_active
      );
      setProfiles(filteredProfiles);
    } catch (err) {
      console.error("Failed to fetch profiles", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveView = (view: DashboardView) => {
    setSavedViews((prev) => {
      const existing = prev.findIndex((v) => v.id === view.id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = view;
        return updated;
      }
      return [...prev, view];
    });
    setCurrentView(view);

    // Update selected metrics from the saved view's widgets
    const metricWidgetsIds = view.widgets
      .filter(w => w.type === "kpi-card" && w.enabled && w.config?.metric)
      .map(w => w.config?.metric as string);

    setSelectedMetricIds(metricWidgetsIds);
  };

  const handleMetricToggle = (metricId: string) => {
    setSelectedMetricIds((prev) =>
      prev.includes(metricId)
        ? prev.filter((id) => id !== metricId)
        : [...prev, metricId]
    );
    // User requested to call dashboard api on each select/unselect case
    if (hasSearched) loadBaseline();
  };

  const [isRefreshingLive, setIsRefreshingLive] = useState(false);
  const [hasRefreshedGoogle, setHasRefreshedGoogle] = useState(false);

  const handleRefreshLive = async () => {
    if (!selectedProfileId || !sourceType) return;
    try {
      setIsRefreshingLive(true);
      await DashboardService.requestLiveGoogleData();
      
      const newEndDate = new Date();
      const formattedEndDate = format(newEndDate, "yyyy-MM-dd");
      
      setDateRangeValue({
        from: dateRangeValue.from,
        to: newEndDate
      });
      setEndDate(formattedEndDate);
      setHasRefreshedGoogle(true);
      
      await loadBaseline(startDate, formattedEndDate, sourceType, selectedProfileId);
      if (comparisonMode !== "none") {
        await loadComparison(startDate, formattedEndDate, sourceType, selectedProfileId);
      }
    } catch (err) {
      console.error("Failed to refresh live data:", err);
    } finally {
      setIsRefreshingLive(false);
    }
  };

  const handleLoadView = (viewId: string) => {
    const view = savedViews.find((v) => v.id === viewId);
    if (view) {
      setCurrentView(view);
      const metricWidgets = view.widgets.filter(w => w.type === "kpi-card" && w.enabled && w.config?.metric);
      if (metricWidgets.length > 0) {
        setSelectedMetricIds(metricWidgets.map(w => w.config?.metric as string));
      }
    }
  };

  // Get enabled widgets for admin/manager
  const enabledWidgets = currentView.widgets.filter((w) => w.enabled);
  const kpiWidgets = enabledWidgets.filter((w) => w.type === "kpi-card");
  const hasPerformanceChart = isClient
    ? clientConfig?.dashboardSections.performanceChart ?? true
    : enabledWidgets.some((w) => w.type === "performance-chart");
  const hasActivityFeed = isClient
    ? clientConfig?.dashboardSections.activityFeed ?? false
    : enabledWidgets.some((w) => w.type === "activity-feed");

  // Icon mapping for metrics
  const metricIcons: Record<string, React.ElementType> = {
    total_spend: DollarSign,
    total_budget: DollarSign,
    total_leads: Users,
    conversions: CheckCircle,
    total_impressions: Eye,
    impressions: Eye,
    total_clicks: MousePointerClick,
    clicks: MousePointerClick,
    total_reach: Megaphone,
    reach: Megaphone,
    conversion_rate: Percent,
    cost_per_click: MousePointerClick,
    cpc: MousePointerClick,
    cpa: Target,
    roas: TrendingUp,
    ctr: MousePointer,
    cpm: DollarSign,
    active_campaigns: Activity,
  };

  const [allGraphs, setAllGraphs] = useState<any[]>([]);

  const loadBaseline = async (sDate?: string, eDate?: string, sType?: string, pId?: string) => {
    try {
      const targetProfileId = pId || selectedProfileId;
      const targetSourceType = sType || sourceType;
      if (!targetProfileId) return;

      setIsLoading(true);
      setHasSearched(true);

      const params: any = {
        source_type: targetSourceType,
        profile_id: targetProfileId,
        start_date: sDate || startDate,
        end_date: eDate || endDate,
      };

      const res = await DashboardService.getDashboardByProfile(params);
      setDashboardData(res.data);
      setAllGraphs(res.data.graphs || []);
    } catch (err) {
      console.error("Baseline fetch failed", err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadComparison = async (sDate?: string, eDate?: string, sType?: string, pId?: string) => {
    if (comparisonMode === "none") {
      setComparisonData(null);
      return;
    }

    try {
      const calculated = calculatePreviousPeriod(
        sDate || startDate,
        eDate || endDate,
        comparisonMode
      );
      
      const actualStart = calculated.start_date;
      const actualEnd = calculated.end_date;
      const prevStart = calculated.previous_start_date;
      const prevEnd = calculated.previous_end_date;

      // If the mode forced a specific baseline period (like "today" or "7days"), 
      // we should use those for the API call to match the user's intent.
      const compRes = await DashboardService.getDashboardComparison({
        source_type: sType || sourceType,
        profile_id: pId || selectedProfileId,
        start_date: actualStart,
        end_date: actualEnd,
        previous_start_date: prevStart,
        previous_end_date: prevEnd,
      });
      setComparisonData(compRes.data);
    } catch (err) {
      console.error("Comparison fetch failed", err);
      setComparisonData(null);
    }
  };

  // Effect to update chartData when dashboardData changes
  useEffect(() => {
    if (dashboardData?.graphs) {
      const lineGraph = dashboardData.graphs.find(
        (g: any) => (g.graph_type === "line" || g.type === "line")
      );

      if (lineGraph) {
        const gData = lineGraph.graph_data || lineGraph;
        if (gData.x && gData.y) {
          const formatted = gData.x.map(
            (date: string, i: number) => ({
              name: date.split(" ")[0],
              value: gData.y[i],
            })
          );
          setChartData(formatted);
        }
      }
    }
  }, [dashboardData]);

  useEffect(() => {
    if (selectedProfileId && sourceType) {
      if (sourceType === "facebook_ads" || (sourceType === "google_analytics" && hasRefreshedGoogle)) {
        loadBaseline();
        
        // Sync comparison if active
        if (comparisonMode !== "none") {
          loadComparison();
        } else {
          setComparisonData(null);
        }
      } else if (sourceType === "google_analytics" && !hasRefreshedGoogle) {
        setDashboardData(null);
        setChartData([]);
        setComparisonData(null);
        setHasSearched(false);
      }

      // If no metrics are selected, set defaults
      if (selectedMetricIds.length === 0) {
        if (sourceType === "google_analytics") {
          setSelectedMetricIds(["total_spend", "total_leads", "total_impressions", "total_clicks", "cost_per_click", "active_campaigns", "ctr", "cpm", "cpl"]);
        } else if (sourceType === "facebook_ads") {
          setSelectedMetricIds(["total_spend", "total_leads", "total_impressions", "total_reach", "total_clicks", "cpc", "active_campaigns", "ctr", "cpm", "cpl"]);
        }
      }
    }
  }, [sourceType, selectedProfileId, hasRefreshedGoogle]);

  useEffect(() => {
    if (selectedProfileId && sourceType && comparisonMode !== "none") {
      loadComparison();
    } else if (comparisonMode === "none") {
      setComparisonData(null);
    }
  }, [comparisonMode, startDate, endDate]);

  // Map metrics from API
  const kpiCards = selectedMetricIds
    .map(metricId => {
      let value = 0;
      if (Array.isArray(dashboardData?.metrics)) {
        const m = dashboardData.metrics.find((m: any) => m.metric_name === metricId);
        value = m?.metric_value ?? 0;
      } else if (dashboardData?.metrics) {
        value = (dashboardData.metrics as any)[metricId] ?? 0;
      }
      const name = metricId;

      const title = formatMetricName(name, sourceType);
      const isMonetary = name.includes("spend") || name.includes("cost") || name.includes("budget") || name === "cost_per_click" || name === "cpc" || name === "cac" || name === "aoe" || name === "aov" || name === "cpl";
      const isPercent = name.includes("rate") || name === "ctr";

      // Find sparkline data for this metric if available in graphs
      const metricGraph = dashboardData?.graphs?.find((g: any) => g.metric_name === name || g.metric === name);
      const sparklineData = metricGraph?.graph_data?.y || metricGraph?.y || [];

      return (
        <KPICard
          key={name}
          title={title}
          value={value}
          prefix={isMonetary ? "₹" : ""}
          suffix={isPercent ? "%" : name === "roas" ? "x" : ""}
          sparklineData={sparklineData.length > 0 ? sparklineData : undefined}
          badge={name === "active_campaigns" ? { text: "Active", variant: "default" } : undefined}
          animateValue={true}
          className="h-full"
        />
      );
    });



  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1 w-full">
          <h1 className="text-2xl font-bold text-foreground">Marketing Overview</h1>
          <div className="flex flex-col gap-4 mt-3">
            <div className="flex flex-wrap items-center justify-between gap-3 w-full">
              <div className="flex flex-wrap items-center gap-3">
                <Select
                  value={selectedProfileId}
                  onValueChange={(val) => {
                    setSelectedProfileId(val);
                    setSourceType(""); // Reset platform when profile changes
                  }}
                >
                  <SelectTrigger className="w-[200px] h-9">
                    <SelectValue placeholder="Select Client" />
                  </SelectTrigger>
                  <SelectContent>
                    {profiles.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={sourceType}
                  onValueChange={(val) => {
                    setSourceType(val);
                    setHasRefreshedGoogle(false);
                    if (val === "google_analytics") {
                      setSelectedMetricIds(["total_spend", "total_leads", "active_campaigns", "cost_per_click", "total_impressions", "total_clicks", "ctr", "cpm", "cpl"]);
                    } else if (val === "facebook_ads") {
                      setSelectedMetricIds(["total_spend", "total_leads", "active_campaigns", "cpc", "total_impressions", "total_reach", "total_clicks", "ctr", "cpm", "cpl"]);
                    }
                  }}
                  disabled={!selectedProfileId}
                >
                  <SelectTrigger className="w-[180px] h-9">
                    <SelectValue placeholder="Select Platform" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedProfileId && profiles.find(p => p.id === selectedProfileId) ? (
                      <>
                        {profiles.find(p => p.id === selectedProfileId)?.credentials?.is_google_active && (
                          <SelectItem value="google_analytics">Google Ads</SelectItem>
                        )}
                        {profiles.find(p => p.id === selectedProfileId)?.credentials?.is_facebook_active && (
                          <SelectItem value="facebook_ads">Facebook Ads</SelectItem>
                        )}
                      </>
                    ) : (
                      <SelectItem value="_no_platform" disabled>No platforms available</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              {!isClient && (
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={() => setCustomizerOpen(true)} className="h-9">
                    <Settings2 className="w-4 h-4 mr-2" />
                    Customize
                  </Button>
                  {sourceType === "google_analytics" && (
                    <Button 
                      variant="outline" 
                      onClick={handleRefreshLive} 
                      disabled={isRefreshingLive || !selectedProfileId || !sourceType}
                      className="h-9"
                      title="Refresh Live Data"
                    >
                      <RefreshCw className={cn("w-4 h-4", isRefreshingLive && "animate-spin")} />
                    </Button>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5 w-full sm:w-auto">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1 flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-primary" />
                Metrics Period (Normal Date)
              </span>
              <DateRangePicker
                value={dateRangeValue}
                onChange={(range) => {
                  setDateRangeValue(range);
                  const s = format(range.from, "yyyy-MM-dd");
                  const e = format(range.to, "yyyy-MM-dd");
                  setStartDate(s);
                  setEndDate(e);

                  if (selectedProfileId && sourceType) {
                    loadBaseline(s, e, sourceType, selectedProfileId);
                  }
                }}
                disabled={!sourceType || (sourceType === "google_analytics" && !hasRefreshedGoogle)}
                showComparison={false}
              />
            </div>
          </div>

          <p className="text-muted-foreground mt-4">
            {isClient
              ? "Performance summary for your marketing campaigns."
              : "Real-time performance analytics for your active campaigns."}
          </p>
        </div>
      </div>

      {/* Client Notice - Hidden for now */}
      {/* {isClient && ( ... )} */}

      {isLoading ? (
        <div className="space-y-6 animate-fade-in">
          <MetricCardsGridSkeleton count={4} />
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <ChartSkeleton height={350} />
            </div>
            <div className="xl:col-span-1">
              <ChartSkeleton height={350} />
            </div>
          </div>
        </div>
      ) : !hasSearched ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-muted-foreground gap-4 animate-fade-in bg-card rounded-xl border border-dashed p-12">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <BarChart3 className="w-8 h-8 opacity-20" />
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-foreground">No Data Available</p>
            <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto flex items-center justify-center flex-wrap gap-1">
              {sourceType === "google_analytics" && !hasRefreshedGoogle ? (
                <>Please click <span className="text-primary font-medium">Refresh Live Data</span> to sync and view your metrics.</>
              ) : (
                <>
                  Please select a <span className="text-primary font-medium">client</span>, 
                  then choose a <span className="text-primary font-medium">platform</span> and
                  <span className="text-primary font-medium">date range</span> to see your performance metrics.
                </>
              )}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Cards & Comparison Metrics */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 animate-fade-in">
              {kpiCards}
            </div>

            {/* Comparison Selection moved below cards */}
            <div className="flex flex-col gap-1.5 p-4 bg-muted/40 rounded-xl border border-dashed w-full sm:w-[250px]">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1 flex items-center gap-1.5">
                <Activity className="w-3 h-3 text-blue-500" />
                Select Comparison
              </span>
              <Select
                value={comparisonMode}
                onValueChange={(val) => {
                  setComparisonMode(val);
                }}
                disabled={!sourceType}
              >
                <SelectTrigger className="h-9 bg-background">
                  <SelectValue placeholder="No Comparison" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Comparison</SelectItem>
                  <SelectItem value="today">Today v/s Yesterday</SelectItem>
                  <SelectItem value="7days">Last 7 Days v/s Previous 7 Days</SelectItem>
                  <SelectItem value="14days">Last 14 Days v/s Previous 14 Days</SelectItem>
                  <SelectItem value="month">This Month v/s Last Month</SelectItem>
                  <SelectItem value="year">This Year v/s Last Year</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground mt-1 px-1">
                Select a period to compare your performance data.
              </p>
            </div>

            {/* Comparison Metrics Section */}
            {comparisonMode !== "none" && comparisonData?.comparison_metrics && (
              <div className="space-y-4 pt-6 border-t animate-slide-up">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Activity className="w-4 h-4 text-primary" />
                    Performance Comparison ({comparisonMode})
                  </h3>
                </div>
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                  {Object.entries(comparisonData.comparison_metrics)
                    .filter(([key]) => {
                      const normalizedKey = key === "leads" ? "total_leads" :
                        key === "spend" ? "total_spend" :
                          key === "impressions" ? "total_impressions" :
                            key === "clicks" ? "total_clicks" :
                              key;
                      return selectedMetricIds.includes(normalizedKey);
                    })
                    .map(([key, cData]: [string, any]) => {
                      const isMonetary = key === "spend" || key === "cpl";
                      const isPercent = key === "ctr";
                      const currencySymbol = comparisonData?.currency_symbol || (comparisonData?.currency === "USD" ? "$" : "₹");

                      return (
                        <ComparisonKPICard
                          key={key}
                          title={key === "leads" ? (sourceType === "google_analytics" ? "Conversions" : "Leads") : formatMetricName(key)}
                          currentValue={cData.current}
                          previousValue={cData.previous}
                          change={cData.change}
                          prefix={isMonetary ? currencySymbol : ""}
                          suffix={isPercent ? "%" : ""}
                        />
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          {/* Charts Content - Comparison specialized view */}
          {comparisonMode !== "none" && comparisonData?.comparison_graphs && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up">
              {(comparisonData.comparison_graphs || []).map((cGraph: any, idx: number) => {
                const isMonetary = cGraph.metric_name === "spend" || cGraph.metric_name === "cpl";
                const isPercent = cGraph.metric_name === "ctr";
                const currencySymbol = comparisonData?.currency_symbol || (comparisonData?.currency === "USD" ? "$" : "₹");

                return (
                  <ComparisonBarChart
                    key={idx}
                    title={`${cGraph.metric_name === "leads" ? (sourceType === "google_analytics" ? "Conversions" : "Leads") : formatMetricName(cGraph.metric_name)} Comparison`}
                    metric={formatMetricName(cGraph.metric_name)}
                    current={cGraph.graph_data.current}
                    previous={cGraph.graph_data.previous}
                    prefix={isMonetary ? currencySymbol : ""}
                    suffix={isPercent ? "%" : ""}
                  />
                );
              })}
            </div>
          )}

          {/* 
          {comparisonMode === "none" ? (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-slide-up">
              ... Performance Chart & Activity Feed ...
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up">
              ... Comparison Graphs ...
            </div>
          )} 
          */}
        </div>
      )}

      {/* Dashboard Customizer Modal */}
      <DashboardCustomizer
        open={customizerOpen}
        onOpenChange={setCustomizerOpen}
        currentView={currentView}
        onSaveView={handleSaveView}
        onMetricToggle={handleMetricToggle}
        initialSelectedMetrics={selectedMetricIds}
        availableMetrics={
          sourceType === "google_analytics"
            ? [
              { id: "total_spend", name: "Total Spend", category: "Performance", icon: "dollar-sign" },
              { id: "total_leads", name: "Conversions", category: "Performance", icon: "check-circle" },
              { id: "total_impressions", name: "Impressions", category: "Performance", icon: "eye" },
              { id: "total_clicks", name: "Clicks", category: "Performance", icon: "mouse-pointer-click" },
              { id: "cost_per_click", name: "Cost Per Click", category: "Performance", icon: "mouse-pointer" },
              { id: "cpl", name: "Cost Per Conversion", category: "Performance", icon: "target" },
              { id: "active_campaigns", name: "Active Campaigns", category: "Performance", icon: "activity" },
              { id: "ctr", name: "CTR", category: "Performance", icon: "mouse-pointer" },
              { id: "cpm", name: "CPM", category: "Performance", icon: "dollar-sign" },
            ]
            : [
              { id: "total_spend", name: "Total Spend", category: "Performance", icon: "dollar-sign" },
              { id: "total_leads", name: "Total Leads", category: "Performance", icon: "users" },
              { id: "cpc", name: "CPC", category: "Performance", icon: "mouse-pointer" },
              { id: "cpl", name: "Cost Per Lead", category: "Performance", icon: "target" },
              { id: "total_impressions", name: "Impressions", category: "Performance", icon: "eye" },
              { id: "total_reach", name: "Reach", category: "Performance", icon: "megaphone" },
              { id: "total_clicks", name: "Clicks", category: "Performance", icon: "mouse-pointer-click" },
              { id: "active_campaigns", name: "Active Campaigns", category: "Performance", icon: "activity" },
              { id: "ctr", name: "CTR", category: "Performance", icon: "mouse-pointer" },
              { id: "cpm", name: "CPM", category: "Performance", icon: "dollar-sign" },
            ]
        }
      />
    </div>
  );
}
