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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 30), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"));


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
    } catch {
      console.log("filters api failed");
    }
  };


  const loadCampaigns = async (sDate?: string, eDate?: string) => {
    try {
      setIsLoading(true);

      const params: any = {
        sort_by: "spend",
        order: "desc",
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

    // Update URL search params when platform changes
    if (platform === "all") {
      searchParams.delete("source_type");
    } else {
      searchParams.set("source_type", platform === "meta" ? "facebook_ads" : platform === "google" ? "google_analytics" : platform);
    }
    setSearchParams(searchParams);
  }, [platform, user]);




  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Campaign Performance</h1>
          <p className="text-muted-foreground">Real-time overview across all platforms</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={platform === "all" ? "default" : "outline"}
            className={platform === "all" ? "bg-[#2d9a94] hover:bg-[#2d9a94]/90" : ""}
            onClick={() => setPlatform("all")}
          >
            All Platforms
          </Button>
          <Button
            variant={platform === "meta" ? "default" : "outline"}
            className={platform === "meta" ? "bg-[#00bcd4] hover:bg-[#00bcd4]/90" : ""}
            onClick={() => setPlatform("meta")}
          >
            <span className="w-2 h-2 rounded-full bg-white mr-2" />
            Meta
          </Button>
          <Button
            variant={platform === "google" ? "default" : "outline"}
            onClick={() => setPlatform("google")}
          >
            <span className="w-2 h-2 rounded-full bg-[#4caf50] mr-2" />
            Google
          </Button>
          <Button
            variant={platform === "linkedin" ? "default" : "outline"}
            onClick={() => setPlatform("linkedin")}
          >
            <span className="w-2 h-2 rounded-full bg-[#2196f3] mr-2" />
            LinkedIn
          </Button>
        </div>

        {/* Campaign Selector */}
        <div className="flex items-center gap-3">
          <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Select campaign" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Campaigns</SelectItem>
              {campaigns.map((c) => (
                <SelectItem key={c.campaign_id} value={c.campaign_id}>
                  {c.campaign_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
        <CampaignTable campaigns={campaigns} isLoading={isLoading} />
      </div>
    </div>
  );
}

