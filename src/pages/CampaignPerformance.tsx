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
import { Search, Calendar, BarChart3, RefreshCw } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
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

  const [startDate, setStartDate] = useState(searchParams.get("start_date") || format(subDays(new Date(), 7), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(searchParams.get("end_date") || format(subDays(new Date(), 1), "yyyy-MM-dd"));

  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const [profiles, setProfiles] = useState<any[]>([]);
  const [sourceType, setSourceType] = useState<string>("");

  const [dateRangeValue, setDateRangeValue] = useState<DateRangeValue>({
    from: new Date(startDate),
    to: new Date(endDate),
  });
  const [hasDateSelected, setHasDateSelected] = useState(searchParams.get("start_date") ? true : false);


  const { toast } = useToast();

  const data = useMemo(() => getCampaignData(dateRange, platform), [dateRange, platform]);

  const [hasRefreshedGoogle, setHasRefreshedGoogle] = useState(false);
  const [isRefreshingLive, setIsRefreshingLive] = useState(false);

  const handleRefreshLive = async () => {
    if (!selectedProfileId || platform !== "google") return;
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
      setHasDateSelected(true);
    } catch (err) {
      console.error("Failed to refresh live data:", err);
    } finally {
      setIsRefreshingLive(false);
    }
  };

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
      const filteredProfiles = profileRes.data.filter((p: any) =>
        p.credentials?.is_google_active || p.credentials?.is_facebook_active
      );
      setProfiles(filteredProfiles || []);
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
        profile_id: selectedProfileId,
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
      
      // Filter out duplicates by name
      const campaignList = res.data || [];
      const seenNames = new Set();
      const uniqueByName = campaignList.filter((c: any) => {
        if (seenNames.has(c.campaign_name)) return false;
        seenNames.add(c.campaign_name);
        return true;
      });

      const uniqueCampaigns = uniqueByName.reduce((acc: any[], current: any) => {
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
    if (user && selectedProfileId && hasDateSelected) {
      if (platform === "google" && !hasRefreshedGoogle) {
          setCampaigns([]);
          setIsLoading(false);
      } else {
          loadCampaigns(startDate, endDate);
      }
    } else {
      setCampaigns([]);
      setIsLoading(false);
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
  }, [platform, user, sortBy, sortOrder, startDate, endDate, searchQuery, hasRefreshedGoogle]);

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
                setHasRefreshedGoogle(false);
                if (val && sourceType) setHasDateSelected(true);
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
                setPlatform(val === "facebook_ads" ? "meta" : val === "google_analytics" ? "google" : "all");
                setSourceType(val);
                setHasRefreshedGoogle(false);
                if (selectedProfileId && val) setHasDateSelected(true);
              }}
              disabled={!selectedProfileId}
            >
              <SelectTrigger className="w-[180px] h-9">
                <SelectValue placeholder="Select Platform" />
              </SelectTrigger>
              <SelectContent>
                {selectedProfileId && profiles.find(p => p.id === selectedProfileId) ? (
                  <>
                    <SelectItem value="all">All Platforms</SelectItem>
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

            {platform === "google" && (
              <Button 
                variant="outline" 
                size="icon"
                onClick={handleRefreshLive} 
                disabled={isRefreshingLive || !selectedProfileId}
                className="h-9 w-9"
                title="Refresh Live Data"
              >
                <RefreshCw className={cn("w-4 h-4", isRefreshingLive && "animate-spin")} />
              </Button>
            )}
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
            <div className="flex flex-col gap-1.5 min-w-[200px]">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Date Selection</span>
              <DateRangePicker
                value={dateRangeValue}
                align="right"
                onChange={(range) => {
                  const s = format(range.from, "yyyy-MM-dd");
                  const e = format(range.to, "yyyy-MM-dd");
                  setDateRangeValue(range);
                  setStartDate(s);
                  setEndDate(e);
                  setHasDateSelected(true);
                  // loadCampaigns is already reactive to conditions in useEffect
                }}
                disabled={!selectedProfileId || (platform === "google" && !hasRefreshedGoogle)}
                showComparison={false}
              />
            </div>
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

      {/* Campaign List */}
      {!hasDateSelected || !selectedProfileId || (platform === "google" && !hasRefreshedGoogle) ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-muted-foreground gap-4 animate-fade-in bg-card rounded-xl border border-dashed p-12 mt-6">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <BarChart3 className="w-8 h-8 opacity-20" />
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-foreground">No Data Available</p>
            <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto flex flex-col gap-1">
              {platform === "google" && !hasRefreshedGoogle ? (
                <>Please click <span className="text-primary font-medium">Refresh Live Data</span> to sync and view your campaigns.</>
              ) : (
                <>
                  <span>Please select a <span className="text-primary font-medium">client</span> and</span>
                  <span><span className="text-primary font-medium">date range</span> to see your campaigns.</span>
                </>
              )}
            </p>
          </div>
        </div>
      ) : (
        <div className="animate-slide-up mt-6">
          <CampaignTable
            campaigns={filteredCampaigns}
            isLoading={isLoading}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
          />
        </div>
      )}
    </div>
  );
}

