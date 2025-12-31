import { AppHeader } from "@/components/layout/AppHeader";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { CampaignTable } from "@/components/dashboard/CampaignTable";
import { AlertsList } from "@/components/dashboard/AlertsList";
import { PerformanceChart } from "@/components/dashboard/PerformanceChart";
import { mockMetrics } from "@/lib/mock-data";
import {
  DollarSign,
  MousePointerClick,
  Target,
  TrendingUp,
  Users,
  Calendar,
} from "lucide-react";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    compactDisplay: "short",
  }).format(value);
}

export default function Dashboard() {
  const budgetPercent = Math.round(
    (mockMetrics.totalSpend / mockMetrics.totalBudget) * 100
  );
  const leadsChange = Math.round(
    ((mockMetrics.leadsThisMonth - mockMetrics.leadsLastMonth) /
      mockMetrics.leadsLastMonth) *
      100
  );

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader
        title="Dashboard"
        subtitle="Welcome back, Sarah. Here's your marketing performance."
      />

      <div className="flex-1 p-6 space-y-6 overflow-auto">
        {/* Top Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          <MetricCard
            title="Total Spend"
            value={formatCurrency(mockMetrics.totalSpend)}
            change={-8.2}
            changeLabel="vs last month"
            trend="down"
            icon={<DollarSign className="w-5 h-5" />}
          />
          <MetricCard
            title="Conversions"
            value={formatNumber(mockMetrics.totalConversions)}
            change={12.5}
            changeLabel="vs last month"
            trend="up"
            icon={<Target className="w-5 h-5" />}
          />
          <MetricCard
            title="Avg. ROAS"
            value={`${mockMetrics.avgROAS.toFixed(1)}x`}
            change={5.3}
            changeLabel="vs last month"
            trend="up"
            icon={<TrendingUp className="w-5 h-5" />}
          />
          <MetricCard
            title="Avg. CTR"
            value={`${mockMetrics.avgCTR.toFixed(2)}%`}
            change={-2.1}
            changeLabel="vs last month"
            trend="down"
            icon={<MousePointerClick className="w-5 h-5" />}
          />
          <MetricCard
            title="New Leads"
            value={mockMetrics.leadsThisMonth}
            change={leadsChange}
            changeLabel="vs last month"
            trend={leadsChange > 0 ? "up" : "down"}
            icon={<Users className="w-5 h-5" />}
          />
          <MetricCard
            title="Posts This Week"
            value={mockMetrics.postsScheduled}
            icon={<Calendar className="w-5 h-5" />}
          />
        </div>

        {/* Budget Alert Banner */}
        {budgetPercent >= 80 && (
          <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-warning text-warning-foreground animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-warning-foreground/20">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold">
                  Budget Alert: {budgetPercent}% of monthly budget used
                </p>
                <p className="text-sm opacity-90">
                  {formatCurrency(mockMetrics.totalBudget - mockMetrics.totalSpend)}{" "}
                  remaining until end of month
                </p>
              </div>
            </div>
            <button className="px-4 py-2 text-sm font-medium rounded-lg bg-warning-foreground/20 hover:bg-warning-foreground/30 transition-colors">
              Review Budget
            </button>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Performance Chart */}
          <div className="xl:col-span-2">
            <PerformanceChart />
          </div>

          {/* Alerts */}
          <div className="xl:col-span-1">
            <AlertsList />
          </div>
        </div>

        {/* Campaign Table */}
        <CampaignTable />
      </div>
    </div>
  );
}
