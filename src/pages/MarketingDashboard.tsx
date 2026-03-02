import { useState, useEffect } from "react";
import { format, subDays } from "date-fns";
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
  Label,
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
import { KPICard } from "@/components/dashboard/KPICard";
import { formatUSDate } from "@/lib/format-utils";
import { DateRangePicker, DateRangeValue } from "@/components/ui/date-range-picker";
import { startOfMonth } from "date-fns";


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

const formatMetricName = (id: string) => {
  const shortMetrics = ["ctr", "cpc", "cpa", "roas", "cpm", "cac", "cplr", "aoe", "aov"];
  if (shortMetrics.includes(id.toLowerCase())) return id.toUpperCase();
  return id.split("_").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
};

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
  const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [selectedMetricIds, setSelectedMetricIds] = useState<string[]>([
    "total_spend", "total_leads", "cost_per_click", "active_campaigns"
  ]);

  const [dateRangeValue, setDateRangeValue] = useState<DateRangeValue>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });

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

  const [histograms, setHistograms] = useState<any[]>([]);

  const loadDashboard = async (sDate?: string, eDate?: string) => {
    try {
      setIsLoading(true);

      const params: any = {
        source_type: "google_analytics",
      };

      const finalStartDate = sDate || startDate;
      const finalEndDate = eDate || endDate;

      if (finalStartDate && finalEndDate) {
        params.start_date = finalStartDate;
        params.end_date = finalEndDate;
      }

      const res = await DashboardService.getDashboard(params);

      const data = res.data;
      setDashboardData(data);

      const lineGraph = data.graphs.find(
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

      // Extract histograms
      const histGraphs = data.graphs.filter(
        (g: any) => (g.graph_type === "histogram" || g.type === "histogram")
      );
      setHistograms(histGraphs);
    } catch (err) {
      console.error("Dashboard load failed", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Map metrics from API
  const kpiCards = selectedMetricIds
    .filter(metricId => {
      if (!dashboardData?.metrics) return true;
      // If it's an array (old format), use some
      if (Array.isArray(dashboardData.metrics)) {
        return dashboardData.metrics.some((m: any) => m.metric_name === metricId);
      }
      // If it's an object (new format), check if key exists
      return dashboardData.metrics[metricId] !== undefined;
    })
    .map(metricId => {
      let value = 0;
      if (Array.isArray(dashboardData?.metrics)) {
        const m = dashboardData.metrics.find((m: any) => m.metric_name === metricId);
        value = m?.metric_value ?? 0;
      } else if (dashboardData?.metrics) {
        value = (dashboardData.metrics as any)[metricId] ?? 0;
      }
      const name = metricId;

      const title = formatMetricName(name);
      const isMonetary = name.includes("spend") || name.includes("cost") || name.includes("budget") || name === "cost_per_click" || name === "cpc" || name === "cac" || name === "aoe" || name === "aov";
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
        <div>
          <h1 className="text-2xl font-bold text-foreground">Marketing Overview</h1>
          <div className="flex items-center gap-3 mt-2">
            <DateRangePicker
              value={dateRangeValue}
              onChange={(range) => {
                const s = format(range.from, "yyyy-MM-dd");
                const e = format(range.to, "yyyy-MM-dd");
                setDateRangeValue(range);
                setStartDate(s);
                setEndDate(e);
                loadDashboard(s, e);
              }}
            />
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
            {kpiCards}
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-slide-up">
            {/* Performance Chart */}
            {hasPerformanceChart && (
              <Card className="xl:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Performance Over Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full flex items-center justify-center">
                    {chartData && chartData.length > 0 ? (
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
                            tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(val) => formatUSDate(val)}
                            angle={-45}
                            textAnchor="end"
                            height={60}
                            interval={0}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                          >
                            <Label
                              value={
                                dashboardData?.graphs?.find((g: any) => g.graph_type === "line")?.metric_name?.toLowerCase()?.includes("rate") ? "Performance (%)"
                                  : "Value"
                              }
                              angle={-90}
                              position="insideLeft"
                              offset={-5}
                              fill="hsl(var(--muted-foreground))"
                              fontSize={14}
                              fontWeight={600}
                            />
                          </YAxis>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "hsl(var(--card))",
                              border: "1px solid hsl(var(--border))",
                              borderRadius: "8px",
                              boxShadow: "var(--shadow-lg)",
                            }}
                            labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                            formatter={(value: any) => {
                              const numValue = Number(value);
                              return [numValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), "Value"];
                            }}
                            labelFormatter={(label) => formatUSDate(label)}
                          />
                          <Bar
                            dataKey="value"
                            fill="hsl(var(--primary))"
                            radius={[4, 4, 0, 0]}
                            barSize={30}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-muted-foreground gap-2 animate-fade-in">
                        <Activity className="w-10 h-10 opacity-20" />
                        <p className="text-sm font-medium">No performance data available for this period</p>
                      </div>
                    )}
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

            {/* Histograms Section */}
            {histograms.length > 0 && (
              <div className="xl:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {histograms.map((hist, idx) => {
                  const mName = hist.metric_name || hist.metric;
                  const shortMetrics = ["ctr", "cpc", "cpa", "roas", "cpm", "cac", "cplr", "aoe"];
                  const displayTitle = shortMetrics.includes(mName.toLowerCase())
                    ? mName.toUpperCase() : mName === "budget" ? "Budget"
                      : mName.split("_").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");

                  const unit = mName.toLowerCase().includes("rate") || mName.toLowerCase() === "ctr" ? "(%)"
                    : mName.toLowerCase().includes("spend") || mName.toLowerCase() === "cpc" || mName.toLowerCase() === "aoe" || mName.toLowerCase() === "cac" ? "(₹)"
                      : "(Count)";

                  const hData = hist.graph_data || hist;
                  const binsArr = hData?.bins || [];
                  const countsArr = hData?.counts || [];

                  const chartData = Array.isArray(binsArr) ? binsArr.map((bin: number, i: number) => ({
                    bin: typeof bin === "number" ? bin.toFixed(2) : String(bin || i),
                    count: Array.isArray(countsArr) ? countsArr[i] : 0,
                  })) : [];

                  if (chartData.length === 0) return null;


                  return (
                    <Card key={idx}>
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <BarChart3 className="w-4 h-4 text-primary" />
                          {displayTitle}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[200px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                              <XAxis dataKey="bin" tick={{ fontSize: 9 }} axisLine={false} tickLine={false}>
                                <Label
                                  value={`${formatMetricName(hist.metric_name || hist.metric)} Range ${(hist.metric_name || hist.metric).toLowerCase().includes("rate") || (hist.metric_name || hist.metric).toLowerCase() === "ctr" ? "(%)"
                                    : (hist.metric_name || hist.metric).toLowerCase().includes("spend") || (hist.metric_name || hist.metric).toLowerCase().includes("cost") || (hist.metric_name || hist.metric).toLowerCase() === "aov" || (hist.metric_name || hist.metric).toLowerCase() === "cac" ? "(₹)"
                                      : ""
                                    }`}
                                  position="insideBottom"
                                  offset={-5}
                                  fontSize={10}
                                />
                              </XAxis>
                              <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false}>
                                <Label value="Frequency" angle={-90} position="insideLeft" fontSize={10} offset={10} />
                              </YAxis>
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: "hsl(var(--card))",
                                  border: "1px solid hsl(var(--border))",
                                  borderRadius: "8px",
                                  fontSize: "12px"
                                }}
                              />
                              <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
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
          ? dashboardData.metrics.map((m: any) => {
            const shortMetrics = ["ctr", "cpc", "cpa", "roas", "cpm", "aoe", "cac", "aov"];
            const formattedName = shortMetrics.includes(m.metric_name.toLowerCase())
              ? m.metric_name.toUpperCase()
              : m.metric_name.split("_").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
            return {
              id: m.metric_name,
              name: formattedName,
              category: "Performance"
            };
          })
          : AVAILABLE_METRICS
        }
      />
    </div>
  );
}
