import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { DashboardService } from "@/services/dashboard.service";
import {
  ChevronLeft,
  Calendar as CalendarIcon,
  AlertCircle,
  BarChart3,
  DollarSign,
  Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format, subDays, subMonths, subYears, startOfQuarter, startOfYear } from "date-fns";
import { KPICard } from "@/components/dashboard/KPICard";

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
} from "recharts";

type DatePreset = "today" | "yesterday" | "7days" | "30days" | "qtd" | "ytd" | "custom";

export default function CampaignDetailsPerformance() {
  const { campaignId, start, end } = useParams();
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();
  const platform = searchParams.get("source_type") || "all";

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: start ? new Date(start) : undefined,
    to: end ? new Date(end) : undefined,
  });

  const [dropdownOpen, setDropdownOpen] = useState(false);

  const loadCampaignDetails = async () => {
    try {
      setLoading(true);
      setData(null); // Clear previous data
      if (!campaignId || !start || !end) return;

      const res = await DashboardService.getCampaignDetails(campaignId, start, end);
      if (res.data) {
        // If the campaign's source_type doesn't match the selected platform filter (and it's not "all"),
        // we might want to show "No Data" or clear the data.
        // However, the user said "on click api call filter will happened".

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
      setData(null); // Ensure data is cleared on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (campaignId && start && end) loadCampaignDetails();
  }, [campaignId, start, end, platform]);

  const handleDatePreset = (preset: DatePreset) => {
    const today = new Date();
    let newStart: Date;
    let newEnd: Date = today;

    switch (preset) {
      case "today":
        newStart = today;
        break;
      case "yesterday":
        newStart = subDays(today, 1);
        newEnd = newStart;
        break;
      case "7days":
        newStart = subDays(today, 7);
        break;
      case "30days":
        newStart = subDays(today, 30);
        break;
      case "qtd":
        newStart = subMonths(today, 3);
        break;
      case "ytd":
        newStart = subYears(today, 1);
        break;
      default:
        return;
    }

    const sStr = format(newStart, "yyyy-MM-dd");
    const eStr = format(newEnd, "yyyy-MM-dd");
    navigate(`/campaigns/${campaignId}/${sStr}/${eStr}`);
  };

  const handleCustomDateApply = () => {
    if (date.from && date.to) {
      const sStr = format(date.from, "yyyy-MM-dd");
      const eStr = format(date.to, "yyyy-MM-dd");
      navigate(`/campaigns/${campaignId}/${sStr}/${eStr}`);
      setDropdownOpen(false);
    }
  };

  const hasData = data && (data.metrics || (data.graphs && data.graphs.length > 0));

  const metrics = data?.metrics || {};

  const formatMetricName = (name: string) =>
    name.split("_").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");

  return (
    <div className="space-y-6 animate-fade-in">
      {/* HEADER - ALWAYS VISIBLE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate("/campaigns")} className="shrink-0">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0">
            {loading ? (
              <div className="h-8 w-64 bg-muted animate-pulse rounded-md mb-2" />
            ) : (
              <h1 className="text-2xl font-bold text-foreground truncate">{data?.campaign_name || "Campaign Details"}</h1>
            )}
            <div className="flex flex-wrap items-center gap-2 text-muted-foreground mt-1 text-sm">
              {loading ? (
                <div className="h-5 w-32 bg-muted animate-pulse rounded-md" />
              ) : (
                <>
                  <Badge variant="outline" className="font-mono">ID: {campaignId}</Badge>
                  <span className="hidden sm:inline">•</span>
                </>
              )}
              <div className="flex items-center gap-1.5 text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                <CalendarIcon className="w-3.5 h-3.5" />
                {start} to {end}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={platform === "all" ? "default" : "outline"}
            className={platform === "all" ? "bg-[#2d9a94] hover:bg-[#2d9a94]/90" : ""}
            onClick={() => {
              searchParams.delete("source_type");
              setSearchParams(searchParams);
            }}
          >
            All Platforms
          </Button>
          <Button
            variant={platform === "facebook_ads" ? "default" : "outline"}
            className={platform === "facebook_ads" ? "bg-[#00bcd4] hover:bg-[#00bcd4]/90" : ""}
            onClick={() => {
              searchParams.set("source_type", "facebook_ads");
              setSearchParams(searchParams);
            }}
          >
            <span className="w-2 h-2 rounded-full bg-white mr-2" />
            Meta
          </Button>
          <Button
            variant={platform === "google_analytics" ? "default" : "outline"}
            onClick={() => {
              searchParams.set("source_type", "google_analytics");
              setSearchParams(searchParams);
            }}
          >
            <span className="w-2 h-2 rounded-full bg-[#4caf50] mr-2" />
            Google
          </Button>
          <Button
            variant={platform === "linkedin" ? "default" : "outline"}
            onClick={() => {
              searchParams.set("source_type", "linkedin");
              setSearchParams(searchParams);
            }}
          >
            <span className="w-2 h-2 rounded-full bg-[#2196f3] mr-2" />
            LinkedIn
          </Button>
        </div>


        <div className="flex items-center gap-2">
          <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4" />
                Date Preset
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-56"
            >
              <DropdownMenuItem onClick={() => {
                handleDatePreset("today");
                setDropdownOpen(false);
              }}>Today</DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                handleDatePreset("yesterday");
                setDropdownOpen(false);
              }}>Yesterday</DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                handleDatePreset("7days");
                setDropdownOpen(false);
              }}>Last 7 Days</DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                handleDatePreset("30days");
                setDropdownOpen(false);
              }}>Last 30 Days</DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                handleDatePreset("qtd");
                setDropdownOpen(false);
              }}>Quarter to Date</DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                handleDatePreset("ytd");
                setDropdownOpen(false);
              }}>Year to Date</DropdownMenuItem>
              <div className="h-px bg-muted my-1" />
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="cursor-pointer">
                  <CalendarIcon className="w-4 h-4 mr-2" />
                  Custom Range...
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-auto p-0" alignOffset={-40}>
                  <div className="p-3 border-b">
                    <h4 className="font-medium text-sm">Select Date Range</h4>
                  </div>
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={date.from}
                    selected={{ from: date.from, to: date.to }}
                    onSelect={(range: any) => setDate({ from: range?.from, to: range?.to })}
                    numberOfMonths={1}
                  />
                  <div className="p-3 border-t flex justify-end">
                    <Button size="sm" onClick={handleCustomDateApply}>Apply Range</Button>
                  </div>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button disabled={loading || !hasData}>Export Report</Button>
        </div>
      </div>
      {
        loading ? (
          <div className="flex flex-col items-center justify-center h-[400px] space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="text-muted-foreground animate-pulse">Loading campaign performance...</p>
          </div>
        ) : !hasData ? (
          <div className="flex flex-col items-center justify-center h-[400px] border-2 border-dashed rounded-xl bg-muted/30">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold">No Data Available</h2>
            <p className="text-muted-foreground max-w-sm text-center mt-2">
              We couldn't find any performance data for this campaign in the selected date range ({start} to {end}).
            </p>
            <div className="flex gap-3 mt-6">
              <Button variant="outline" onClick={() => handleDatePreset("30days")}>
                Try Last 30 Days
              </Button>
              <Button variant="outline" onClick={() => handleDatePreset("ytd")}>
                Year to Date
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* KPI CARDS */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(metrics).map(([key, val]: [string, any]) => (
                <KPICard
                  key={key}
                  title={formatMetricName(key)}
                  value={typeof val === 'number' ? (key.includes('spend') || key.includes('cost') || key === 'cpc' ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val) : val.toLocaleString()) : val}
                  badge={key === "active_campaigns" ? { text: "In Progress", variant: "default" } : undefined}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(data.graphs || []).map((graph: any, index: number) => {
                const gData = graph.graph_data || {};
                const metricName = graph.metric_name || graph.metric;

                if (graph.graph_type === "line" || graph.type === "line") {
                  const xArr = gData.x || graph.x || [];
                  const yArr = gData.y || graph.y || [];
                  const chartData = xArr.map((xVal: string, i: number) => ({
                    name: xVal?.split(" ")[0] || `Point ${i}`,
                    value: yArr[i]
                  }));

                  return (
                    <div key={metricName + "line" + index} className="border rounded-xl p-6 bg-card shadow-sm">
                      <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-primary" /> {formatMetricName(metricName)} Trend
                      </h3>
                      <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "hsl(var(--card))",
                                border: "1px solid hsl(var(--border))",
                                borderRadius: "8px"
                              }}
                            />
                            <Line
                              type="monotone"
                              dataKey="value"
                              stroke="hsl(var(--primary))"
                              strokeWidth={2}
                              dot={{ r: 2, fill: "hsl(var(--primary))" }}
                              activeDot={{ r: 4, strokeWidth: 0 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  );
                }

                if (graph.graph_type === "histogram" || graph.type === "histogram") {
                  const binsArr = gData.bins || graph.bins || [];
                  const countsArr = gData.counts || graph.counts || [];
                  const chartData = binsArr.map((bin: number, i: number) => ({
                    bin: typeof bin === 'number' ? bin.toFixed(2) : bin,
                    count: countsArr[i]
                  }));

                  return (
                    <div key={metricName + "hist" + index} className="border rounded-xl p-6 bg-card shadow-sm">
                      <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-accent" /> {formatMetricName(metricName)} Distribution
                      </h3>
                      <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                            <XAxis dataKey="bin" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "hsl(var(--card))",
                                border: "1px solid hsl(var(--border))",
                                borderRadius: "8px"
                              }}
                            />
                            <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  );
                }

                return null;
              })}
            </div>
          </>
        )
      }
    </div>
  );
}
