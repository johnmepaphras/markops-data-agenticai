import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { DashboardService } from "@/services/dashboard.service";
import {
  ChevronLeft,
  AlertCircle,
  BarChart3,
  Activity,
  Clock,
  Calendar as CalendarIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format, subDays, subMonths, startOfMonth, endOfMonth, startOfYear, endOfYear, subYears } from "date-fns";
import { KPICard } from "@/components/dashboard/KPICard";
import { ComparisonKPICard } from "@/components/dashboard/ComparisonKPICard";
import { ComparisonBarChart } from "@/components/dashboard/ComparisonBarChart";
import { DateRangePicker, DateRangeValue } from "@/components/ui/date-range-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
} from "recharts";
import { formatUSDate } from "@/lib/format-utils";

const calculatePreviousPeriod = (startDate: string, endDate: string, mode: string) => {
  const currentEnd = subDays(new Date(), 1);
  let s = new Date(startDate);
  let e = new Date(endDate);
  let ps = subDays(s, 7);
  let pe = subDays(e, 7);

  const now = new Date();

  if (mode === "today") {
    s = now;
    e = now;
    ps = subDays(now, 1);
    pe = subDays(now, 1);
  } else if (mode === "7days") {
    s = subDays(currentEnd, 6);
    e = currentEnd;
    ps = subDays(s, 7);
    pe = subDays(e, 7);
  } else if (mode === "14days") {
    s = subDays(currentEnd, 13);
    e = currentEnd;
    ps = subDays(s, 14);
    pe = subDays(e, 14);
  } else if (mode === "month") {
    s = subDays(currentEnd, 29);
    e = currentEnd;
    ps = subDays(s, 30);
    pe = subDays(e, 30);
  } else if (mode === "year") {
    s = subDays(currentEnd, 364);
    e = currentEnd;
    ps = subDays(s, 365);
    pe = subDays(e, 365);
  } else {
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

const SingleGraphRenderer: React.FC<{ graph: any; index: string | number }> = ({ graph, index }) => {
  const gData = graph.graph_data || graph;
  const metricName = graph.metric_name || graph.metric;

  const isRate = metricName.toLowerCase().includes("rate") || metricName.toLowerCase() === "ctr";
  const isMoney = ['spend', 'cpc', 'cpm', 'cac', 'aov', 'cost', 'cpl'].some(k => metricName.toLowerCase().includes(k));

  const formatMetricName = (name: string) => {
    const shortMetrics = ["ctr", "cpc", "cpa", "roas", "cpm", "cac", "cplr", "aoe", "aov", "cpl"];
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

const GroupedGraphRenderer: React.FC<{ metricName: string; graphs: any[]; index: number }> = ({ metricName, graphs, index }) => {
  if (!graphs || graphs.length === 0) return null;

  const formatMetricName = (name: string) => {
    const shortMetrics = ["ctr", "cpc", "cpa", "roas", "cpm", "cac", "cplr", "aoe", "aov", "cpl"];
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
      <div className="flex flex-col gap-8">
        {graphs.map((graph, gIdx) => (
          <div key={gIdx} className="w-full">
            <SingleGraphRenderer graph={graph} index={`${index}-${gIdx}`} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default function CampaignDetailsPerformance() {
  const { campaignId, start, end } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const platform = searchParams.get("source_type") || "all";

  const [data, setData] = useState<any>(null);
  const [comparisonData, setComparisonData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [comparisonMode, setComparisonMode] = useState<string>("none");

  const [dateRange, setDateRange] = useState<DateRangeValue>({
    from: start ? new Date(start) : subDays(new Date(), 7),
    to: end ? new Date(end) : subDays(new Date(), 1),
  });

  const loadBaseline = async (sDate: string, eDate: string) => {
    if (!campaignId) return;
    try {
      setLoading(true);
      const res = await DashboardService.getCampaignDetails(campaignId, sDate, eDate);
      if (res.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error("Baseline details fetch error", err);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const loadComparison = async (sDate: string, eDate: string) => {
    if (!campaignId || comparisonMode === "none") {
      setComparisonData(null);
      return;
    }

    try {
      const calculated = calculatePreviousPeriod(sDate, eDate, comparisonMode);
      const actualStart = calculated.start_date;
      const actualEnd = calculated.end_date;
      const prevStart = calculated.previous_start_date;
      const prevEnd = calculated.previous_end_date;

      const compRes = await DashboardService.getCampaignComparison(
        campaignId,
        actualStart,
        actualEnd,
        prevStart,
        prevEnd
      );
      setComparisonData(compRes.data);
    } catch (err) {
      console.error("Comparison details fetch error", err);
      setComparisonData(null);
    }
  };

  useEffect(() => {
    if (campaignId) {
      const s = start || format(dateRange.from, "yyyy-MM-dd");
      const e = end || format(dateRange.to, "yyyy-MM-dd");
      loadBaseline(s, e);
      
      // Sync comparison if active
      if (comparisonMode !== "none") {
        loadComparison(s, e);
      } else {
        setComparisonData(null);
      }

      // If dates are missing in URL, sync them
      if (!start || !end) {
        navigate(`/campaigns/${campaignId}/${s}/${e}`, { replace: true });
      }
    }
  }, [campaignId, start, end]);

  useEffect(() => {
    if (campaignId && start && end && comparisonMode !== "none") {
      loadComparison(start, end);
    } else if (comparisonMode === "none") {
      setComparisonData(null);
    }
  }, [comparisonMode]);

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

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-col sm:flex-row items-end gap-3">
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1 flex items-center gap-1.5">
                <CalendarIcon className="w-3 h-3 text-primary" />
                Main Date Selection
              </span>
              <DateRangePicker 
                value={dateRange} 
                onChange={(range) => {
                  handleDateRangeChange(range);
                }} 
                align="right"
                showComparison={false}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1 flex items-center gap-1.5">
                <Activity className="w-3 h-3 text-blue-500" />
                Comparison Selection
              </span>
              <Select
                value={comparisonMode}
                onValueChange={(val) => {
                  setComparisonMode(val);
                }}
                disabled={loading}
              >
                <SelectTrigger className="w-[180px] h-9">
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
            </div>
          </div>
          
          <div className="h-9 w-px bg-border mx-2 hidden sm:block" />
          
          {/* Redundant comparison box removed as it is now integrated into DateRangePicker */}

          <Button disabled={loading || !hasData} size="sm">Export Report</Button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6 animate-fade-in">
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="border rounded-xl p-4 space-y-3 bg-card">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
          </div>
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
          <Button className="mt-6" variant="outline" onClick={() => handleDateRangeChange({ from: new Date(Date.now() - 30 * 86400000), to: new Date(), label: "Last 30 days" })}>
            Try Last 30 Days
          </Button>
        </div>
      ) : (
        <>
          <div className="space-y-8">
            {(() => {
              const platformType = data?.source_type || "google_analytics";
              const currencySymbol = (data?.currency === "USD" ? "$" : "₹");
              
              const categories = [
                {
                  title: "Spend & Delivery Metrics",
                  metrics: platformType === "google_analytics" 
                    ? ["total_spend", "daily_avg_spend", "total_impressions"]
                    : ["total_spend", "daily_avg_spend", "total_impressions", "total_reach", "frequency"]
                },
                {
                  title: "Engagement Metrics",
                  metrics: platformType === "google_analytics"
                    ? ["total_clicks", "ctr", "cpc"]
                    : ["total_clicks", "ctr", "cpm", "cpc"]
                },
                {
                  title: "Conversion Metrics",
                  metrics: platformType === "google_analytics"
                    ? ["conversions", "cost_per_conversion", "conversion_rate"]
                    : ["total_leads", "cpl", "conversion_rate"]
                }
              ];

              const getMetricValue = (key: string) => {
                const backendKeyMap: Record<string, string> = {
                  "conversions": "total_leads",
                  "cost_per_conversion": "cpl",
                  "daily_avg_spend": "daily_avg_spend",
                };
                const bKey = backendKeyMap[key] || key;
                return metrics[bKey] || 0;
              };

              const getLabel = (key: string) => {
                if (platformType === "google_analytics") {
                   if (key === "conversions") return "Total Conversions";
                   if (key === "cost_per_conversion") return "Cost Per Conversion";
                   if (key === "total_leads") return "Total Conversions";
                }
                return formatMetricName(key);
              };

              return categories.map((cat, idx) => (
                <div key={idx} className="space-y-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <div className="w-1 h-6 bg-primary rounded-full" />
                    {cat.title}
                  </h2>
                  <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {cat.metrics.map(mKey => {
                      const val = getMetricValue(mKey);
                      const isMonetary = mKey.includes("spend") || mKey.includes("cost") || mKey === "cpc" || mKey === "cpl" || mKey === "cpm" || mKey === "cost_per_conversion";
                      const isPercent = mKey.includes("rate") || mKey === "ctr" || mKey === "conversion_rate";
                      
                      return (
                        <KPICard
                          key={mKey}
                          title={getLabel(mKey)}
                          value={val}
                          prefix={isMonetary ? currencySymbol : ""}
                          suffix={isPercent ? "%" : ""}
                        />
                      );
                    })}
                  </div>
                </div>
              ));
            })()}
          </div>


          {/* Comparison Metrics Section */}
          {comparisonMode !== "none" && comparisonData?.comparison_metrics && (
            <div className="space-y-4 pt-8 border-t">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <div className="w-1 h-6 bg-primary rounded-full" />
                Performance Comparison ({comparisonMode})
              </h2>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(comparisonData.comparison_metrics).map(([key, cData]: [string, any]) => {
                  const isMonetary = key === "spend" || key === "cpl";
                  const isPercent = key === "ctr";
                  const currencySymbol = (comparisonData?.currency === "USD" ? "$" : "₹");

                  const normalizedKey = key === "leads" ? "total_leads" : 
                                      key === "spend" ? "total_spend" : 
                                      key === "impressions" ? "total_impressions" :
                                      key === "clicks" ? "total_clicks" :
                                      key;

                  return (
                    <ComparisonKPICard
                      key={key}
                      title={key === "leads" ? (comparisonData?.source_type === "google_analytics" ? "Conversions" : "Leads") : formatMetricName(normalizedKey)}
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

          {/* Graphs Section - Specialized comparison comparison view */}
          {comparisonMode !== "none" && comparisonData?.comparison_graphs && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8 animate-slide-up">
              {(comparisonData.comparison_graphs || []).map((cGraph: any, idx: number) => {
                const isMonetary = cGraph.metric_name === "spend" || cGraph.metric_name === "cpl";
                const isPercent = cGraph.metric_name === "ctr";
                const currencySymbol = (comparisonData?.currency === "USD" ? "$" : "₹");
                
                return (
                  <ComparisonBarChart
                    key={idx}
                    title={`${cGraph.metric_name === "leads" ? (comparisonData?.source_type === "google_analytics" ? "Conversions" : "Leads") : formatMetricName(cGraph.metric_name)} Comparison`}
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
              {Object.entries(...)}
            </div>
          ) : (
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8 animate-slide-up">
               {... Comparison Graphs ...}
             </div>
          )}
          */}
        </>
      )}
    </div>
  );
}
