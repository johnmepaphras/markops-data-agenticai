import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { DashboardService } from "@/services/dashboard.service";
import {
  ChevronLeft,
  AlertCircle,
  BarChart3,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { KPICard } from "@/components/dashboard/KPICard";
import { DateRangePicker, DateRangeValue } from "@/components/ui/date-range-picker";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Label,
  LineChart,
  Line,
} from "recharts";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { formatUSDate } from "@/lib/format-utils";

const SingleGraphRenderer: React.FC<{ graph: any; index: string | number }> = ({ graph, index }) => {
  const gData = graph.graph_data || graph;
  const metricName = graph.metric_name || graph.metric;

  const isRate = metricName.toLowerCase().includes("rate") || metricName.toLowerCase() === "ctr";
  const isMoney = ['spend', 'cpc', 'cpm', 'cac', 'aov', 'cost'].some(k => metricName.toLowerCase().includes(k));

  const formatMetricName = (name: string) => {
    const shortMetrics = ["ctr", "cpc", "cpa", "roas", "cpm", "cac", "cplr", "aoe", "aov"];
    if (shortMetrics.includes(name.toLowerCase())) return name.toUpperCase();
    return name.split("_").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
  };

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
    const binsArr = gData.bins || graph.bins || [];
    const countsArr = gData.counts || graph.counts || [];

    const chartData = Array.isArray(binsArr) ? binsArr.map((bin: number, i: number) => ({
      bin: bin,
      count: Array.isArray(countsArr) ? countsArr[i] : 0,
    })) : [];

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

const GroupedGraphRenderer: React.FC<{ metricName: string; graphs: any[]; index: number }> = ({ metricName, graphs, index }) => {
  if (!graphs || graphs.length === 0) return null;

  const formatMetricName = (name: string) => {
    const shortMetrics = ["ctr", "cpc", "cpa", "roas", "cpm", "cac", "cplr", "aoe", "aov"];
    if (shortMetrics.includes(name.toLowerCase())) return name.toUpperCase();
    return name.split("_").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
  };

  return (
    <div className="border rounded-xl p-6 bg-card shadow-sm h-full">
      <div className="flex items-center gap-2 mb-4">
        {graphs.some(g => g.type === "line" || g.graph_type === "line") ? (
          <Activity className="w-4 h-4 text-primary" />
        ) : (
          <BarChart3 className="w-4 h-4 text-accent" />
        )}
        <h3 className="text-base font-semibold">{formatMetricName(metricName)}</h3>
      </div>
      <Carousel className="w-full">
        <CarouselContent>
          {graphs.map((graph, gIdx) => (
            <CarouselItem key={gIdx}>
              <SingleGraphRenderer graph={graph} index={`${index}-${gIdx}`} />
            </CarouselItem>
          ))}
        </CarouselContent>
        {graphs.length > 1 && (
          <div className="flex items-center justify-center gap-2 mt-4">
            <CarouselPrevious className="static translate-y-0 h-6 w-6" />
            <CarouselNext className="static translate-y-0 h-6 w-6" />
          </div>
        )}
      </Carousel>
    </div>
  );
};

export default function CampaignDetailsPerformance() {
  const { campaignId, start, end } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const platform = searchParams.get("source_type") || "all";

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Date range state — driven by URL params
  const [dateRange, setDateRange] = useState<DateRangeValue>({
    from: start ? new Date(start) : new Date(),
    to: end ? new Date(end) : new Date(),
  });

  const loadCampaignDetails = async (sDate: string, eDate: string) => {
    if (!campaignId) return;
    try {
      setLoading(true);
      setData(null);
      const res = await DashboardService.getCampaignDetails(campaignId, sDate, eDate);
      if (res.data) {
        const campaignPlatform = res.data.source_type;
        const currentFilter = platform === "all" ? null : platform;
        if (currentFilter && campaignPlatform !== currentFilter) {
          setData(null);
        } else {
          setData(res.data);
        }
      }
    } catch (err) {
      console.error("details error", err);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (campaignId && start && end) {
      loadCampaignDetails(start, end);
    }
  }, [campaignId, start, end, platform]);

  const handleDateRangeChange = (range: DateRangeValue) => {
    setDateRange(range);
    const sStr = format(range.from, "yyyy-MM-dd");
    const eStr = format(range.to, "yyyy-MM-dd");
    navigate(`/campaigns/${campaignId}/${sStr}/${eStr}`);
  };

  const hasData = data && (data.metrics || (data.graphs && data.graphs.length > 0));
  const metrics = data?.metrics || {};

  const formatMetricName = (name: string) => {
    const shortMetrics = ["ctr", "cpc", "cpa", "roas", "cpm", "cac", "cplr", "aoe", "aov"];
    if (shortMetrics.includes(name.toLowerCase())) return name.toUpperCase();
    return name.split("_").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
  };


  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── HEADER ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate("/campaigns")} className="shrink-0">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0">
            {loading ? (
              <Skeleton className="h-8 w-64 mb-2" />
            ) : (
              <h1 className="text-2xl font-bold text-foreground truncate">
                {data?.campaign_name || "Campaign Details"}
              </h1>
            )}
            <div className="flex flex-wrap items-center gap-2 text-muted-foreground mt-1 text-sm">
              {loading ? (
                <Skeleton className="h-5 w-32" />
              ) : (
                <Badge variant="outline" className="font-mono">ID: {campaignId}</Badge>
              )}
            </div>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Platform filter pills */}
          {/* {(["all", "facebook_ads", "google_analytics", "linkedin"] as const).map(p => (
            <Button
              key={p}
              size="sm"
              variant={platform === p ? "default" : "outline"}
              className={platform === p
                ? p === "all" ? "bg-[#2d9a94] hover:bg-[#2d9a94]/90"
                  : p === "facebook_ads" ? "bg-[#00bcd4] hover:bg-[#00bcd4]/90"
                    : p === "google_analytics" ? "bg-[#4caf50] hover:bg-[#4caf50]/90"
                      : "bg-[#2196f3] hover:bg-[#2196f3]/90"
                : ""}
              onClick={() => {
                if (p === "all") {
                  searchParams.delete("source_type");
                } else {
                  searchParams.set("source_type", p);
                }
                setSearchParams(searchParams);
              }}
            >
              {p === "all" ? "All" : p === "facebook_ads" ? "Meta" : p === "google_analytics" ? "Google" : "LinkedIn"}
            </Button>
          ))} */}

          {/* Google Ads-style date picker */}
          <DateRangePicker value={dateRange} onChange={handleDateRangeChange} align="right" />

          <Button disabled={loading || !hasData} size="sm">Export</Button>
        </div>
      </div>

      {/* ── CONTENT ── */}
      {loading ? (
        /* Per-section skeleton (not full page spinner) */
        <div className="space-y-6 animate-fade-in">
          {/* KPI skeleton row */}
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="border rounded-xl p-4 space-y-3 bg-card">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
          </div>
          {/* Chart skeleton row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[300, 300].map((h, i) => (
              <div key={i} className="border rounded-xl p-6 bg-card space-y-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className={`h-[${h}px] w-full rounded-lg`} style={{ height: h }} />
              </div>
            ))}
          </div>
        </div>
      ) : !hasData ? (
        <div className="flex flex-col items-center justify-center h-[400px] border-2 border-dashed rounded-xl bg-muted/30">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold">No Data Available</h2>
          <p className="text-muted-foreground max-w-sm text-center mt-2">
            We couldn't find performance data for this campaign in the selected date range
            ({start} → {end}).
          </p>
          <div className="flex gap-3 mt-6">
            <Button variant="outline" onClick={() => handleDateRangeChange({ from: new Date(Date.now() - 30 * 86400000), to: new Date(), label: "Last 30 days" })}>
              Try Last 30 Days
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(metrics).map(([key, val]: [string, any]) => {
              const isMonetary = key.includes("spend") || key.includes("cost") || key === "cpc" || key === "cac" || key === "cpm" || key === "budget" || key === "aoe" || key === "aov";
              const isPercent = key.includes("rate") || key === "ctr" || key.includes("conversion_rate");
              const currencySymbol = data?.currency_symbol || data?.currency === "USD" ? "$" : "₹";

              // Handle integer format for active campaigns
              const decimals = key.includes("active_campaigns") ? 0 : 2;

              return (
                <KPICard
                  key={key}
                  title={formatMetricName(key)}
                  value={val}
                  prefix={isMonetary ? currencySymbol : ""}
                  suffix={isPercent ? "%" : key === "roas" ? "x" : ""}
                  badge={key === "active_campaigns" ? { text: "In Progress", variant: "default" } : undefined}
                />
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(
              (data.graphs || []).reduce((acc: any, graph: any) => {
                const name = graph.metric_name || graph.metric;
                if (!acc[name]) acc[name] = [];
                acc[name].push(graph);
                return acc;
              }, {})
            ).map(([mName, graphs], idx) => (
              <GroupedGraphRenderer key={mName} metricName={mName} graphs={graphs as any[]} index={idx} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
