import { useState, useMemo, useEffect } from "react";
import { format, subDays } from "date-fns";
import { useSearchParams } from "react-router-dom";
import { KPICard } from "@/components/dashboard/KPICard";
import { DashboardFilters } from "@/components/dashboard/DashboardFilters";
import { CampaignTable } from "@/components/dashboard/CampaignTable";
import { AlertsList } from "@/components/dashboard/AlertsList";
import { PerformanceChart } from "@/components/dashboard/PerformanceChart";
import { getCampaignData, type DateRange, type Platform } from "@/lib/campaign-data";
import { DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { MetricCardsGridSkeleton, ChartSkeleton, TableSkeleton, AlertListSkeleton } from "@/components/ui/loading-skeletons";
import { NoCampaignsEmptyState } from "@/components/ui/empty-states";
import { ErrorBanner } from "@/components/ui/error-states";
import { DashboardService } from "@/services/dashboard.service";
import { useAuth } from "@/lib/auth-context";
import { Input } from "@/components/ui/input";
import { Search, Calendar } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateRangePicker, DateRangeValue } from "@/components/ui/date-range-picker";
import { startOfMonth } from "date-fns";
import { mockCampaigns } from "@/lib/mock-data";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export default function CampaignPerformance() {
  const [searchParams, setSearchParams] = useSearchParams();
  const sourceParam = searchParams.get("source_type");

  const [dateRange, setDateRange] = useState<DateRange>("7days");
  const [platform, setPlatform] = useState<Platform>((sourceParam as Platform) || "all");
  const [selectedCampaign, setSelectedCampaign] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [filters, setFilters] = useState<any[]>([]);
  const { user } = useAuth();

  // Search and Sort states
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [sortBy, setSortBy] = useState(searchParams.get("sort_by") || "spend");
  const [sortOrder, setSortOrder] = useState(searchParams.get("order") || "desc");

  const [startDate, setStartDate] = useState(searchParams.get("start_date") || format(subDays(new Date(), 30), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(searchParams.get("end_date") || format(subDays(new Date(), 1), "yyyy-MM-dd"));

  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const [profiles, setProfiles] = useState<any[]>([]);
  const [sourceType, setSourceType] = useState<string>("");

  const [dateRangeValue, setDateRangeValue] = useState<DateRangeValue>({
    from: new Date(startDate),
    to: new Date(endDate),
  });


  const { toast } = useToast();

  const data = useMemo(() => getCampaignData(dateRange, platform), [dateRange, platform]);

  // Simulate initial loading
  // useEffect(() => {
  //   setIsLoading(true);
  //   setError(null);
  //   const timer = setTimeout(() => {
  //     setIsLoading(false);
  //   }, 1200);
  //   return () => clearTimeout(timer);
  // }, [dateRange, platform, selectedCampaign]);

  const handleCardClick = (metric: string) => {
    toast({
      title: `${metric} Details`,
      description: `Opening detailed breakdown for ${metric}...`,
    });
  };

  const getBudgetBadge = () => {
    if (data.budgetUtilization < 80) return { text: "🟢 On Track", variant: "success" as const };
    if (data.budgetUtilization <= 95) return { text: "🟡 Monitor", variant: "warning" as const };
    return { text: "🔴 Critical", variant: "destructive" as const };
  };

  const getCPLBadge = () => {
    if (data.avgCPL <= data.targetCPL) return { text: "🟢 Below Target", variant: "success" as const };
    return { text: "🟡 Above Target", variant: "warning" as const };
  };

  const getROASBadge = () => {
    if (data.roas >= 2.5) return { text: "🟢 Strong", variant: "success" as const };
    if (data.roas >= 2.0) return { text: "🟡 Average", variant: "warning" as const };
    return { text: "🔴 Weak", variant: "destructive" as const };
  };

  const handleRetry = () => {
    setError(null);
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1200);
  };

  const loadFilters = async () => {
    try {
      const res = await DashboardService.getCampaignFilters();
      setFilters(res.data || []);
      
      // Also load profiles for the dropdown
      const profileRes = await DashboardService.getProfiles();
      setProfiles(profileRes.data || []);
    } catch {
      console.log("filters api failed");
    }
  };

  useEffect(() => {
    loadFilters();
  }, []);


  const loadCampaigns = async (sDate?: string, eDate?: string) => {
    try {
      setIsLoading(true);

      const params: any = {
        sort_by: sortBy,
        order: sortOrder,
      };

      if (sDate && eDate) {
        params.start_date = sDate;
        params.end_date = eDate;
      }

      if (platform !== "all") {
        // Map meta to facebook_ads for API
        params.source_type = platform === "meta" ? "facebook_ads" : platform === "google" ? "google_analytics" : platform;
      }

      const res = await DashboardService.getCampaigns(params);
      const uniqueCampaigns = (res.data || []).reduce((acc: any[], current: any) => {
        const uniqueKey = `${current.campaign_id}-${current.filters?.start_date}-${current.filters?.end_date}`;
        const x = acc.find(item => `${item.campaign_id}-${item.filters?.start_date}-${item.filters?.end_date}` === uniqueKey);
        if (!x) {
          return acc.concat([current]);
        } else {
          return acc;
        }
      }, []);
      setCampaigns(uniqueCampaigns);

      // If we have data but none selected, select the first one
      if (uniqueCampaigns.length > 0 && selectedCampaign === "all") {
        // Option to auto-select if needed
      }
    } catch {
      setError("Failed to load campaigns");
    } finally {
      setIsLoading(false);
    }
  };


  //  useEffect(() => {
  //   loadCampaigns();
  // }, [startDate, endDate]);

  useEffect(() => {
    if (user) {
      loadCampaigns(startDate, endDate);
    }

    // Update URL search params
    const updatedParams = new URLSearchParams(searchParams);

    if (platform === "all") {
      updatedParams.delete("source_type");
    } else {
      updatedParams.set("source_type", platform === "meta" ? "facebook_ads" : platform === "google" ? "google_analytics" : platform);
    }

    if (searchQuery) updatedParams.set("search", searchQuery);
    else updatedParams.delete("search");

    updatedParams.set("sort_by", sortBy);
    updatedParams.set("order", sortOrder);
    updatedParams.set("start_date", startDate);
    updatedParams.set("end_date", endDate);

    setSearchParams(updatedParams);
  }, [platform, user, sortBy, sortOrder, startDate, endDate, searchQuery]);

  const filteredCampaigns = useMemo(() => {
    if (!searchQuery) return campaigns;
    return campaigns.filter(c =>
      c.campaign_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [campaigns, searchQuery]);

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("desc");
    }
  };




  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Campaign Performance</h1>
            <p className="text-muted-foreground">Real-time overview across all platforms</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={selectedProfileId}
              onValueChange={(val) => {
                setSelectedProfileId(val);
                setPlatform("all");
                setSourceType("");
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

            <div className="flex flex-wrap items-center gap-2">
              {/* 
            <Button
              variant={platform === "all" ? "default" : "outline"}
              className={platform === "all" && selectedProfileId ? "bg-[#2d9a94] hover:bg-[#2d9a94]/90" : ""}
              onClick={() => {
                setPlatform("all");
                setSourceType("all");
              }}
              disabled={!selectedProfileId}
            >
              All Platforms
            </Button> 
            */}
              <Button
                variant={platform === "meta" ? "default" : "outline"}
                className={platform === "meta" && selectedProfileId ? "bg-[#00bcd4] hover:bg-[#00bcd4]/90" : ""}
                onClick={() => {
                  setPlatform("meta");
                  setSourceType("facebook_ads");
                }}
                disabled={!selectedProfileId}
              >
                <span className="w-2 h-2 rounded-full bg-white mr-2" />
                Meta
              </Button>
              <Button
                variant={platform === "google" ? "default" : "outline"}
                onClick={() => {
                  setPlatform("google");
                  setSourceType("google_analytics");
                }}
                disabled={!selectedProfileId}
              >
                <span className="w-2 h-2 rounded-full bg-[#4caf50] mr-2" />
                Google
              </Button>
            </div>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-card/50 p-4 rounded-xl border border-border/50">
          <div className="flex flex-col sm:flex-row items-center gap-3 flex-1">
            <div className="relative w-full sm:w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search campaign name..."
                className="pl-9 bg-background"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>


          </div>

          <div className="flex items-center gap-3">
            {/* <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
              <SelectTrigger className="w-full sm:w-[220px] bg-background">
                <SelectValue placeholder="All Campaigns" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Campaigns</SelectItem>
                {campaigns.map((c) => (
                  <SelectItem key={c.campaign_id} value={c.campaign_id}>
                    {c.campaign_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select> */}
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <DateRangePicker
                value={dateRangeValue}
                align="right"
                onChange={(range) => {
                  const s = format(range.from, "yyyy-MM-dd");
                  const e = format(range.to, "yyyy-MM-dd");
                  setDateRangeValue(range);
                  setStartDate(s);
                  setEndDate(e);
                  // loadCampaigns is already reactive to startDate/endDate in useEffect
                }}
                disabled={!sourceType}
                showComparison={false}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      {/* <DashboardFilters
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        platform={platform}
        onPlatformChange={setPlatform}
      /> */}

      {/* <div className="flex items-end gap-3">
        <div>
          <label className="text-sm">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="text-sm">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border rounded px-3 py-2"
          />
        </div>

      <button
  onClick={() => loadCampaigns(startDate, endDate)}
  className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition"
>
  Apply
</button>

      </div> */}

      {/* Error Banner */}
      {/* {error && (
        <ErrorBanner
          title="Failed to load dashboard data"
          description={error}
          onRetry={handleRetry}
          onDismiss={() => setError(null)}
        />
      )} */}

      {/* Campaign Table — always visible, handles its own loading skeleton */}
      <div className="animate-slide-up">
        <CampaignTable
          campaigns={filteredCampaigns}
          isLoading={isLoading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
        />
      </div>
    </div>
  );
}

