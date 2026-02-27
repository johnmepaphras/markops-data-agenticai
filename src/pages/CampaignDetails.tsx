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
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Label,
} from "recharts";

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
            {(data.graphs || []).map((graph: any, index: number) => {
              const gData = graph.graph_data || {};
              const metricName = graph.metric_name || graph.metric;

              if (graph.graph_type === "line" || graph.type === "line") {
                const xArr = gData.x || graph.x || [];
                const yArr = gData.y || graph.y || [];
                const chartData = xArr.map((xVal: string, i: number) => ({
                  name: xVal?.split(" ")[0] || `P${i}`,
                  value: yArr[i],
                }));
                return (
                  <div key={metricName + "line" + index} className="border rounded-xl p-6 bg-card shadow-sm">
                    <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-primary" />
                      {formatMetricName(metricName)}
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={chartData} margin={{ left: 10, right: 10, top: 10, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false}>
                          <Label value="Timeline" position="insideBottom" offset={-15} fontSize={12} />
                        </XAxis>
                        <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false}>
                          <Label
                            value={
                              metricName.toLowerCase().includes("rate") || metricName.toLowerCase() === "ctr" ? "Value (%)"
                                : metricName.toLowerCase().includes("spend") || metricName.toLowerCase() === "cpc" || metricName.toLowerCase() === "aoe" || metricName.toLowerCase() === "aov" || metricName.toLowerCase() === "cac" ? "Amount (₹)"
                                  : "Value"
                            }
                            angle={-90}
                            position="insideLeft"
                            offset={10}
                            fontSize={12}
                          />
                        </YAxis>
                        <Tooltip
                          contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                        />
                        <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2}
                          dot={{ r: 2, fill: "hsl(var(--primary))" }} activeDot={{ r: 4, strokeWidth: 0 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                );
              }

              if (graph.graph_type === "histogram" || graph.type === "histogram") {
                const binsArr = gData.bins || graph.bins || [];
                const countsArr = gData.counts || graph.counts || [];
                const chartData = binsArr.map((bin: number, i: number) => ({
                  bin: typeof bin === "number" ? bin.toFixed(2) : bin,
                  count: countsArr[i],
                }));
                return (
                  <div key={metricName + "hist" + index} className="border rounded-xl p-6 bg-card shadow-sm">
                    <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-accent" />
                      {formatMetricName(metricName)}
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={chartData} margin={{ left: 10, right: 10, top: 10, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis dataKey="bin" tick={{ fontSize: 11 }} axisLine={false} tickLine={false}>
                          <Label
                            value={`${formatMetricName(metricName)} Range ${metricName.toLowerCase().includes("rate") || metricName.toLowerCase() === "ctr" ? "(%)"
                                : metricName.toLowerCase().includes("spend") || metricName.toLowerCase().includes("cost") || metricName.toLowerCase() === "aov" || metricName.toLowerCase() === "cac" ? "(₹)"
                                  : ""
                              }`}
                            position="insideBottom"
                            offset={-15}
                            fontSize={12}
                          />
                        </XAxis>
                        <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false}>
                          <Label value="Frequency" angle={-90} position="insideLeft" offset={10} fontSize={12} />
                        </YAxis>
                        <Tooltip
                          contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                        />
                        <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                );
              }
              return null;
            })}
          </div>
        </>
      )}
    </div>
  );
}
