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
  if (value >= 1000000) return `₹${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
  return `₹${value.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;
}

const SingleGraphRenderer: React.FC<{ graph: any; index: string | number }> = ({ graph, index }) => {
  const gData = graph.graph_data || graph;
  const metricName = graph.metric_name || graph.metric;

  const isRate = metricName.toLowerCase().includes("rate") || metricName.toLowerCase() === "ctr";
  const isMoney = ['spend', 'cpc', 'cpm', 'cac', 'aov', 'cost'].some(k => metricName.toLowerCase().includes(k));

  const formatValue = (val: any) => {
    const num = parseFloat(val);
    if (isNaN(num)) return val;
    if (isRate) return `${(num * 100).toFixed(1)}%`;
    if (isMoney) return `₹${num.toLocaleString()}`;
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

const DashboardGraphRenderer: React.FC<{ metricName: string; graphs: any[]; index: number }> = ({ metricName, graphs, index }) => {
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
          {formatMetricName(metricName)}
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
  const [currentView, setCurrentView] = useState<DashboardView>(mockDashboardViews[0]);
  const [savedViews, setSavedViews] = useState<DashboardView[]>(mockDashboardViews);
  const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [sourceType, setSourceType] = useState("google_analytics");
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

  const [allGraphs, setAllGraphs] = useState<any[]>([]);

  const loadDashboard = async (sDate?: string, eDate?: string, sType?: string) => {
    try {
      setIsLoading(true);

      const params: any = {
        source_type: sType || sourceType,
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

      // Update all graphs
      setAllGraphs(data.graphs || []);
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
            <Select
              value={sourceType}
              onValueChange={(val) => {
                setSourceType(val);
                loadDashboard(undefined, undefined, val);
              }}
            >
              <SelectTrigger className="w-[180px] h-9">
                <SelectValue placeholder="Select Platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="google_analytics">Google Analytics</SelectItem>
                <SelectItem value="facebook_ads">Facebook Ads</SelectItem>
              </SelectContent>
            </Select>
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
                  <div>
                    <CardTitle>Performance Over Time</CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">
                      Aggregated daily performance trend for your selected platform and date range.
                    </p>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full flex items-center justify-center">
                    {chartData && chartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={chartData}
                          margin={{ top: 10, right: 10, left: 50, bottom: 40 }}
                        >
                          <defs>
                            <linearGradient id="colorPerf" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                            </linearGradient>
                          </defs>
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
                          >
                            <Label value="Timeline" position="bottom" offset={0} fontSize={12} fontWeight={700} fill="hsl(var(--muted-foreground))" />
                          </XAxis>
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                            tickFormatter={(val) => {
                              const metric = dashboardData?.graphs?.find((g: any) => g.graph_type === "line" || g.type === "line")?.metric_name?.toLowerCase() || '';
                              const isRate = metric.includes('rate') || metric === 'ctr';
                              const isMoney = ['spend', 'cpc', 'cpm', 'cac', 'aov', 'cost'].some(k => metric.includes(k));
                              if (isRate) return `${(val * 100).toFixed(1)}%`;
                              if (isMoney) return val >= 1000 ? `₹${(val / 1000).toFixed(1)}K` : `₹${val}`;
                              return val;
                            }}
                          >
                            <Label
                              value={(() => {
                                const metric = dashboardData?.graphs?.find((g: any) => g.graph_type === "line" || g.type === "line")?.metric_name || 'Performance';
                                const isRate = metric.toLowerCase().includes('rate') || metric.toLowerCase() === 'ctr';
                                const isMoney = ['spend', 'cpc', 'cpm', 'cac', 'aov', 'cost'].some(k => metric.toLowerCase().includes(k));
                                return `${formatMetricName(metric)} ${isRate ? '(%)' : isMoney ? '(₹)' : ''}`;
                              })()}
                              angle={-90}
                              position="insideLeft"
                              offset={-35}
                              fill="hsl(var(--muted-foreground))"
                              fontSize={11}
                              fontWeight={700}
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
                              const metric = dashboardData?.graphs?.find((g: any) => g.graph_type === "line" || g.type === "line")?.metric_name?.toLowerCase() || '';
                              const numValue = Number(value);
                              if (metric.includes('rate') || metric === 'ctr') return [`${(numValue * 100).toFixed(2)}%`, "Value"];
                              if (['spend', 'cpc', 'cpm', 'cac', 'aov', 'cost'].some(k => metric.includes(k))) return [`₹${numValue.toLocaleString()}`, "Value"];
                              return [numValue.toLocaleString(), "Value"];
                            }}
                            labelFormatter={(label) => formatUSDate(label)}
                          />
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke="hsl(var(--primary))"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorPerf)"
                          />
                        </AreaChart>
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

            {/* All Graphs Section */}
            {allGraphs.length > 0 && (
              <div className="xl:col-span-3 grid grid-cols-1 gap-6">
                {Object.entries(
                  allGraphs.reduce((acc: any, graph: any) => {
                    const name = graph.metric_name || graph.metric;
                    if (!acc[name]) acc[name] = [];
                    acc[name].push(graph);
                    return acc;
                  }, {})
                ).map(([mName, graphs], idx) => (
                  <DashboardGraphRenderer key={mName} metricName={mName} graphs={graphs as any[]} index={idx} />
                ))}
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
