import { RichContent } from "@/lib/ai-chat-data";

export function mapAnalyticsToRichContent(apiData: any): RichContent {
  return {
    metrics: apiData.summary
      ? Object.entries(apiData.summary).map(([key, value]: any) => ({
          label: key.replace(/_/g, " ").toUpperCase(),
          value: value.current ?? value,
          change: value.change_percent,
          trend:
            value.change_percent > 0
              ? "up"
              : value.change_percent < 0
              ? "down"
              : "neutral",
        }))
      : [],

    chartData: apiData.trends?.map((item: any) => ({
      name: item.label,
      value: item.current,
      previous: item.previous,
    })),

    table: apiData.campaigns?.length
      ? {
          headers: Object.keys(apiData.campaigns[0]),
          rows: apiData.campaigns.map((c: any) => Object.values(c)),
        }
      : undefined,

    recommendations: apiData.recommendations ?? [],

    // ✅ THESE TWO WERE MISSING IN TYPE
    fullReport: apiData.full_report,
    campaigns: apiData.campaign_details,

    actions: [
      { label: "Generate Full Report", action: "generate-report" },
      { label: "View Campaigns", action: "view-campaigns" },
    ],
  };
}
