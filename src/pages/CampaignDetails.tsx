import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { DashboardService } from "@/services/dashboard.service";
import { KPICard } from "@/components/dashboard/KPICard";
import { DollarSign } from "lucide-react";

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

export default function CampaignDetailsPerformance() {
  const { campaignId, start, end } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadCampaignDetails = async () => {
    try {
      setLoading(true);

      // Verify start and end are valid before calling
      if (!campaignId || !start || !end) {
        console.error("Missing required parameters");
        return;
      }

      const res = await DashboardService.getCampaignDetails(
        campaignId,
        start,
        end
      );

      setData(res.data);
    } catch (err) {
      console.log("details error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (campaignId && start && end) loadCampaignDetails();
  }, [campaignId, start, end]);

  if (loading) {
    return <div className="p-6">Loading campaign details...</div>;
  }

  if (!data) return null;

  const metrics = data.metrics || {};

  /* ---------------- GRAPH PARSING ---------------- */

  const impressionsLine = data.graphs?.find(
    (g: any) => g.type === "line" && g.metric === "impressions"
  );

  const impressionsHistogram = data.graphs?.find(
    (g: any) => g.type === "histogram" && g.metric === "impressions"
  );

  const lineChartData =
    impressionsLine?.x?.map((date: string, i: number) => ({
      date: date.split(" ")[0],
      value: impressionsLine.y[i],
    })) || [];

  const histogramData =
    impressionsHistogram?.bins?.map((b: number, i: number) => ({
      bin: b,
      count: impressionsHistogram.counts[i],
    })) || [];

  /* ------------------------------------------------ */

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">{data.campaign_name}</h1>
          <div className="flex items-center gap-2 text-muted-foreground mt-1">
            <p>Campaign ID: {data.campaign_id}</p>
            <span>•</span>
            <p className="text-sm bg-muted px-2 py-0.5 rounded">
              Date Range: {start} to {end}
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate("/campaigns")}
          className="px-4 py-2 border rounded-lg hover:bg-muted transition" // Added hover effect
        >
          Back
        </button>
      </div>

      {/* KPI CARDS */}
      <div className="grid gap-4 md:grid-cols-4">
        <KPICard title="Total Spend" value={metrics.total_spend} />
        <KPICard title="Total Leads" value={metrics.total_leads} />
        <KPICard title="Cost Per Click" value={metrics.cost_per_click} />
        <KPICard title="Active Campaigns" value={metrics.active_campaigns} />
      </div>

      {/* LINE CHART */}
      <div className="border rounded-xl p-4 bg-background">
        <div className="font-semibold mb-2">Impressions Trend</div>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={lineChartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="value" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* HISTOGRAM */}
      <div className="border rounded-xl p-4 bg-background">
        <div className="font-semibold mb-2">Impressions Distribution</div>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={histogramData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="bin" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* FILE INFO */}
      {/* <div className="border rounded-xl p-4 bg-muted/40">
        <div className="font-medium">File Info</div>
        <div className="text-sm text-muted-foreground">
          Rows: {data.file_info?.row_count}
        </div>

        <a
          href={data.file_info?.blob_url}
          target="_blank"
          className="text-primary text-sm underline"
        >
          Download Uploaded File
        </a>
      </div> */}
    </div>
  );
}
