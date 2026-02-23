import { useState, useEffect } from "react";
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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MetricCardsGridSkeleton, ChartSkeleton } from "@/components/ui/loading-skeletons";
import { mockCampaigns } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";
import { DashboardCustomizer } from "@/components/dashboard/DashboardCustomizer";
import { mockDashboardViews, DashboardView, AVAILABLE_METRICS } from "@/lib/dashboard-config";
import { useClientAccess, CLIENT_VISIBLE_METRICS } from "@/lib/client-access-config";
import { DashboardService } from "@/services/dashboard.service";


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

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export default function MarketingDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState("30days");
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [currentView, setCurrentView] = useState<DashboardView>(mockDashboardViews[0]);
  const [savedViews, setSavedViews] = useState<DashboardView[]>(mockDashboardViews);
  const [startDate, setStartDate] = useState("2024-04-01");
  const [endDate, setEndDate] = useState("2024-06-10");
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [selectedMetricIds, setSelectedMetricIds] = useState<string[]>([
    "total_spend", "total_leads", "cost_per_click", "active_campaigns"
  ]);

  const navigate = useNavigate();
  const { user } = useAuth();
  const { getConfigForClient } = useClientAccess();

  // Check if user is a client (limited view)
  const isClient = user?.role === "client";
  const clientConfig = isClient && user ? getConfigForClient(user.id) : null;

  useEffect(() => {
    if (user) {
      loadDashboard();
    }
  }, [user]);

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
    loadDashboard();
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
    conversion_rate: Percent,
    cost_per_click: MousePointerClick,
    cpa: Target,
    roas: TrendingUp,
    ctr: MousePointer,
    impressions: Eye,
    clicks: MousePointerClick,
    conversions: CheckCircle,
    active_campaigns: Activity,
  };

  const loadDashboard = async () => {
    try {
      setIsLoading(true);

      const res = await DashboardService.getDashboard({
        source_type: "google_analytics",
        start_date: startDate,
        end_date: endDate,
      });

      const data = res.data;
      setDashboardData(data);

      const lineGraph = data.graphs.find(
        (g: any) => g.graph_type === "line"
      );

      if (lineGraph) {
        const formatted = lineGraph.graph_data.x.map(
          (date: string, i: number) => ({
            name: date.split(" ")[0],
            value: lineGraph.graph_data.y[i],
          })
        );

        setChartData(formatted);
      }
    } catch (err) {
      console.error("Dashboard load failed", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Map metrics from API - strictly match with dashboard response as requested
  const kpiCards = selectedMetricIds
    .filter(metricId => {
      if (!dashboardData?.metrics) return true;
      return dashboardData.metrics.some((m: any) => m.metric_name === metricId);
    })
    .map(metricId => {
      const m = (dashboardData?.metrics || []).find((m: any) => m.metric_name === metricId);

      // Fallback if data not yet loaded or metric missing
      const value = m?.metric_value ?? 0;
      const name = metricId;

      let displayValue = value.toLocaleString();
      if (name.includes("spend") || name.includes("cost") || name.includes("budget") || name === "cost_per_click" || name === "cpc") {
        displayValue = formatCurrency(Number(value));
      } else if (name.includes("rate") || name === "ctr") {
        displayValue = `${Number(value).toFixed(2)}%`;
      } else if (name === "roas") {
        displayValue = `${Number(value).toFixed(1)}x`;
      }

      return {
        id: name,
        title: name.split("_").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" "),
        value: displayValue,
        icon: metricIcons[name] || Activity,
        badge: name === "active_campaigns" ? "Active" : undefined,
        change: undefined
      };
    });



  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Marketing Overview</h1>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border rounded px-2 py-1 text-sm"
            />

            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border rounded px-2 py-1 text-sm"
            />

            <Button onClick={loadDashboard}>Apply</Button>
          </div>

          <p className="text-muted-foreground">
            {isClient
              ? "Performance summary for your marketing campaigns."
              : "Real-time performance analytics for your active campaigns."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!isClient && (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <LayoutGrid className="w-4 h-4 mr-2" />
                    {currentView.name}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {savedViews.map((view) => (
                    <DropdownMenuItem
                      key={view.id}
                      onClick={() => handleLoadView(view.id)}
                      className={cn(
                        "cursor-pointer",
                        currentView.id === view.id && "bg-accent"
                      )}
                    >
                      {view.name}
                      {view.isDefault && (
                        <Badge variant="secondary" className="ml-2 text-xs">
                          Default
                        </Badge>
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="outline" onClick={() => setCustomizerOpen(true)}>
                <Settings2 className="w-4 h-4 mr-2" />
                Customize
              </Button>
            </>
          )}
          <Button>Export Report</Button>
        </div>
      </div>

      {/* Client Notice */}
      {isClient && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-primary/10 border border-primary/20">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/20">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-medium text-foreground">Client View</p>
            <p className="text-sm text-muted-foreground">
              You're viewing a summary dashboard. Contact your account manager for detailed analytics.
            </p>
          </div>
        </div>
      )}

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
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 animate-fade-in">
            {kpiCards.map((kpi) => (
              <Card key={kpi.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10">
                      <kpi.icon className="w-6 h-6 text-primary" />
                    </div>
                    {kpi.change !== undefined ? (
                      <Badge
                        variant={kpi.change >= 0 ? "success" : "destructive"}
                        className="flex items-center gap-1"
                      >
                        {kpi.change >= 0 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        {Math.abs(kpi.change)}%
                      </Badge>
                    ) : kpi.badge ? (
                      <Badge variant="secondary">{kpi.badge}</Badge>
                    ) : null}
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">{kpi.title}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{kpi.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-slide-up">
            {/* Performance Chart */}
            {hasPerformanceChart && (
              <Card className="xl:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Performance Over Time</CardTitle>
                  <Select value={dateRange} onValueChange={setDateRange}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7days">Last 7 Days</SelectItem>
                      <SelectItem value="30days">Last 30 Days</SelectItem>
                      <SelectItem value="90days">Last 90 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chartData}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="hsl(var(--border))"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                          cursor={{ fill: "hsl(var(--muted))", opacity: 0.3 }}
                          formatter={(value: number) => [value, "Conversions"]}
                        />
                        <Bar
                          dataKey="value"
                          fill="hsl(var(--primary))"
                          radius={[4, 4, 0, 0]}
                          maxBarSize={60}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Recent Activity */}
            {hasActivityFeed && !isClient && (
              <Card className="xl:col-span-1">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <div className={cn(
                        "flex items-center justify-center w-8 h-8 rounded-full shrink-0",
                        activity.iconBg
                      )}>
                        <activity.icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground">
                          {activity.text}{" "}
                          <span className="text-primary hover:underline cursor-pointer">
                            "{activity.link}"
                          </span>
                          {activity.suffix}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    className="w-full mt-4"
                    onClick={() => navigate("/alerts")}
                  >
                    View All Activity
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </>
      )}

      {/* Dashboard Customizer Modal */}
      <DashboardCustomizer
        open={customizerOpen}
        onOpenChange={setCustomizerOpen}
        currentView={currentView}
        onSaveView={handleSaveView}
        onMetricToggle={handleMetricToggle}
        initialSelectedMetrics={selectedMetricIds}
        availableMetrics={(dashboardData?.metrics || []).length > 0
          ? dashboardData.metrics.map((m: any) => ({
            id: m.metric_name,
            name: m.metric_name.split("_").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" "),
            category: "Performance"
          }))
          : AVAILABLE_METRICS
        }
      />
    </div>
  );
}
