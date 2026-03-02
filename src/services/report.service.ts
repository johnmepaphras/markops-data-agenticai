import api from "./api";
import { format } from "date-fns";

export interface ReportGenerationOptions {
    campaignIds: string[];
    campaignMap: Record<string, { campaign_id: string; campaign_name: string }>;
    dateRange: { from: Date; to: Date };
    format: string;
}

export interface ParsedMetrics {
    total_spend?: number;
    total_leads?: number;
    cpc?: number;
    ctr?: number;
    conversion_rate?: number;
    cac?: number;
    cpm?: number;
    active_campaigns?: number;
    [key: string]: any;
}

export interface CampaignResult {
    campaign_id: string;
    campaign_name: string;
    /** The AI-written markdown analysis from response.content or response text */
    analysis: string;
    /** Parsed raw metrics from the metrics data */
    metrics: ParsedMetrics;
    /** Graphs data for charts */
    graphs?: Array<{
        type: string;
        metric: string;
        bins?: number[];
        counts?: number[];
        x?: string[];
        y?: number[];
    }>;
    start_date: string;
    end_date: string;
    source_type?: string;
}

export interface ReportContent {
    title: string;
    subtitle: string;
    dateRange: string;
    campaigns: CampaignResult[];
    response?: string;
    summaryMetrics?: ParsedMetrics;
    generatedAt: string;
}

export interface PremiumReportData {
    reportId: string;
    generatedAt: string;
    filters: {
        dataSource: string;
        accountName: string;
        dateRange: string;
    };
    blendedMetrics: {
        adSpend: { value: number; change: number; history: number[] };
        clicks: { value: number; change: number; history: number[] };
        ctr: { value: number; change: number; goal: number };
        impressions: { value: number; change: number; goal: number; breakdown: number[] };
        conversions: { value: number; change: number; history: number[] };
        cpa: { value: number; change: number; history: number[] };
        conversionRate: { value: number; change: number; history: number[] };
    };
    funnel: {
        visibility: { name: string; value: number; subMetrics: { label: string; value: string; change: string }[] };
        engagement: { name: string; value: number; subMetrics: { label: string; value: string; change: string }[] };
        conversion: { name: string; value: number; subMetrics: { label: string; value: string; change: string }[] };
    };
    channelPerformance: Array<{
        channel: string;
        logo: string;
        adSpend: number;
        clicks: number;
        conversions: number;
        impressions: number;
        color: string;
    }>;
    campaignPerformance: Array<{
        name: string;
        adSpend: number;
        clicks: number;
        conversions: number;
        impressions: number;
    }>;
    charts: {
        spendOverTime: Array<{ date: string;[source: string]: number | string }>;
        distribution: Array<{ name: string; value: number; color: string }>;
        spendVsConversions: Array<{ name: string; spend: number; conversions: number; impressions: number }>;
    };
}

/** Parse metrics from the input_content markdown text sent to the AI as fallback */
function parseMetricsFromInputContent(inputContent: string): ParsedMetrics {
    const metrics: ParsedMetrics = {};
    if (!inputContent) return metrics;
    const pattern = /\*\*([^*]+)\*\*:\s*([^\n]+)/g;
    let match;
    while ((match = pattern.exec(inputContent)) !== null) {
        const key = match[1].trim().toLowerCase().replace(/\s+/g, "_");
        const rawVal = match[2].trim();
        const num = parseFloat(rawVal);
        if (!isNaN(num)) {
            metrics[key] = num;
        } else {
            metrics[key] = rawVal;
        }
    }
    return metrics;
}

export class ReportService {
    static async generateReportData(
        options: ReportGenerationOptions,
        onProgress?: (percent: number, message: string) => void
    ): Promise<ReportContent> {
        const startDate = format(options.dateRange.from, "yyyy-MM-dd");
        const endDate = format(options.dateRange.to, "yyyy-MM-dd");

        const total = options.campaignIds.length;
        const results: CampaignResult[] = [];

        for (let i = 0; i < options.campaignIds.length; i++) {
            const uniqueKey = options.campaignIds[i];
            const campaignInfo = options.campaignMap[uniqueKey];
            const campaignId = campaignInfo?.campaign_id ?? uniqueKey.split("-")[0];
            const campaignName = campaignInfo?.campaign_name ?? `Campaign ${campaignId}`;

            const pct = Math.round(15 + ((i / total) * 70));
            onProgress?.(pct, `Analyzing "${campaignName}"... (${i + 1}/${total})`);

            try {
                const res = await api.post("/ai/ask", {
                    campaign_id: campaignId,
                    start_date: startDate,
                    end_date: endDate,
                });

                // Handle the new response structure
                const responseData = res.data;
                const analysisContent: string = responseData.response || "No analysis returned.";
                const data = responseData.data || {};
                const metrics = data.metrics || parseMetricsFromInputContent(responseData.input?.input_content || "");
                const graphs = data.graphs || [];

                results.push({
                    campaign_id: campaignId,
                    campaign_name: data.campaign_name || campaignName,
                    analysis: analysisContent,
                    metrics,
                    graphs,
                    start_date: data.filters?.start_date || startDate,
                    end_date: data.filters?.end_date || endDate,
                    source_type: data.source_type
                });
            } catch (err: any) {
                const msg = err?.response?.data?.message ?? err?.message ?? "API error";
                results.push({
                    campaign_id: campaignId,
                    campaign_name: campaignName,
                    analysis: `⚠️ Analysis unavailable: ${msg}`,
                    metrics: {},
                    start_date: startDate,
                    end_date: endDate,
                });
            }
        }

        // Calculate Summary Metrics
        const summaryMetrics: ParsedMetrics = {
            total_spend: results.reduce((sum, r) => sum + (r.metrics.total_spend || 0), 0),
            total_leads: results.reduce((sum, r) => sum + (r.metrics.total_leads || 0), 0),
            total_clicks: results.reduce((sum, r) => sum + (r.metrics.total_clicks || r.metrics.clicks || 0), 0),
        };

        // Derived metrics
        if (summaryMetrics.total_clicks > 0) {
            summaryMetrics.cpc = summaryMetrics.total_spend / summaryMetrics.total_clicks;
        }
        if (summaryMetrics.total_leads > 0) {
            summaryMetrics.cac = summaryMetrics.total_spend / summaryMetrics.total_leads;
        }

        onProgress?.(95, "Building report...");

        return {
            title: "Performance Report",
            subtitle: `${format(options.dateRange.from, "MMM d, yyyy")} – ${format(options.dateRange.to, "MMM d, yyyy")}`,
            dateRange: `${startDate} to ${endDate}`,
            campaigns: results,
            response: results.map(r => r.analysis).join("\n\n"),
            summaryMetrics,
            generatedAt: new Date().toISOString(),
        };
    }

    static async saveReportBlob(blob: Blob, fileName: string): Promise<string> {
        await new Promise(resolve => setTimeout(resolve, 1500));
        return `https://api.markops.ai/reports/download/${Math.random().toString(36).substring(7)}/${fileName}`;
    }

    static async getPremiumReportData(): Promise<PremiumReportData> {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 800));

        return {
            reportId: "REP-" + Math.random().toString(36).substring(7).toUpperCase(),
            generatedAt: new Date().toISOString(),
            filters: {
                dataSource: "Mix (Google, Meta, LinkedIn)",
                accountName: "MarkOps Global",
                dateRange: "Jul 10, 2024 - Oct 8, 2024"
            },
            blendedMetrics: {
                adSpend: { value: 41400000, change: 1578.7, history: [10, 15, 12, 25, 18, 22, 35, 28, 41] },
                clicks: { value: 2200000, change: 12.5, history: [1.2, 1.5, 1.4, 1.8, 1.6, 1.9, 2.2, 2.0, 2.2] },
                ctr: { value: 5.96, change: 0.96, goal: 5 },
                impressions: { value: 37500000, change: 5, goal: 5, breakdown: [40, 30, 25, 35, 45] },
                conversions: { value: 9000, change: 8.4, history: [5, 6, 5.5, 7, 6.5, 8, 9, 8.5, 9] },
                cpa: { value: 78900000, change: 12.2, history: [60, 65, 62, 70, 68, 75, 78, 76, 78] },
                conversionRate: { value: 0.4, change: -4.6, history: [0.5, 0.45, 0.48, 0.42, 0.41, 0.39, 0.4, 0.41, 0.4] }
            },
            funnel: {
                visibility: {
                    name: "VISIBILITY",
                    value: 37500000,
                    subMetrics: [
                        { label: "Blended impressions", value: "37.5M", change: "+37.5M" },
                        { label: "Blended CPM", value: "1.1K", change: "▲ 1.1K" }
                    ]
                },
                engagement: {
                    name: "ENGAGEMENT",
                    value: 2200000,
                    subMetrics: [
                        { label: "Blended Clicks", value: "2.2M", change: "▲ 2.2M" },
                        { label: "Blended CPC", value: "18.5", change: "▲ 18.5" },
                        { label: "Blended CTR", value: "6.0%", change: "▲ 0.96%" }
                    ]
                },
                conversion: {
                    name: "CONVERSION",
                    value: 9000,
                    subMetrics: [
                        { label: "Blended Conversions", value: "9.0K", change: "▲ 9.0K" },
                        { label: "Blended CPA", value: "78.9M", change: "▲ 78.9M" },
                        { label: "Conversion rate", value: "0.4%", change: "▼ -4.60%" }
                    ]
                }
            },
            channelPerformance: [
                { channel: "Tiktok Ads", logo: "tiktok", adSpend: 40500000, clicks: 2100000, conversions: 1, impressions: 20300000, color: "#000000" },
                { channel: "Meta Ads", logo: "facebook", adSpend: 840900, clicks: 95900, conversions: 0, impressions: 10300000, color: "#1877F2" },
                { channel: "LinkedIn Ads", logo: "linkedin", adSpend: 37900, clicks: 13200, conversions: 8800, impressions: 1300000, color: "#0077b5" },
                { channel: "Google Ads", logo: "google", adSpend: 26100, clicks: 1800, conversions: 154, impressions: 32600, color: "#4285F4" },
                { channel: "X Ads", logo: "x", adSpend: 2400, clicks: 37700, conversions: 0, impressions: 5800, color: "#000000" }
            ],
            campaignPerformance: [
                { name: "enron_tk_traffic_tofu_alwaysOn_v4", adSpend: 19400000, clicks: 964300, conversions: 0, impressions: 9400000 },
                { name: "deutscheBank_tk_traffic_retention_january_v2", adSpend: 17700000, clicks: 674400, conversions: 0, impressions: 7800000 },
                { name: "weWork_tk_leadGeneration_mofu_spring_v2", adSpend: 10500000, clicks: 573500, conversions: 0, impressions: 5300000 },
                { name: "deutscheBank_tk_sales_mofu_may_v4", adSpend: 7400000, clicks: 588400, conversions: 1, impressions: 4300000 },
                { name: "valeant_tk_engagement_tofu_thanksgiving_v4", adSpend: 6100000, clicks: 385000, conversions: 0, impressions: 3400000 }
            ],
            charts: {
                spendOverTime: [
                    { date: "Jul 2024", "Tiktok Ads": 5200000, "Meta Ads": 2800000, "X Ads": 1200000, "LinkedIn Ads": 300000, "Google Ads": 100000 },
                    { date: "Aug 2024", "Tiktok Ads": 7800000, "Meta Ads": 3200000, "X Ads": 1800000, "LinkedIn Ads": 400000, "Google Ads": 150000 },
                    { date: "Sep 2024", "Tiktok Ads": 4800000, "Meta Ads": 3500000, "X Ads": 2200000, "LinkedIn Ads": 450000, "Google Ads": 200000 },
                    { date: "Oct 2024", "Tiktok Ads": 2200000, "Meta Ads": 1200000, "X Ads": 600000, "LinkedIn Ads": 200000, "Google Ads": 50000 }
                ],
                distribution: [
                    { name: "Tiktok Ads", value: 54.1, color: "#FF0050" },
                    { name: "Meta Ads", value: 27.5, color: "#1877F2" },
                    { name: "X Ads", value: 14.8, color: "#000000" },
                    { name: "LinkedIn Ads", value: 2.2, color: "#0077b5" },
                    { name: "Google Ads", value: 1.4, color: "#4285F4" }
                ],
                spendVsConversions: [
                    { name: "Tiktok Ads", spend: 40500000, conversions: 1, impressions: 20300000 },
                    { name: "Meta Ads", spend: 840900, conversions: 0, impressions: 10300000 },
                    { name: "X Ads", spend: 2400, conversions: 0, impressions: 5800 },
                    { name: "LinkedIn Ads", spend: 37900, conversions: 8800, impressions: 1300000 },
                    { name: "Google Ads", spend: 26100, conversions: 154, impressions: 32600 }
                ]
            }
        };
    }

    static async getReports(): Promise<any[]> {
        const res = await api.get("/ai/reports");
        return res.data;
    }

    static async getReportById(id: string): Promise<ReportContent> {
        const res = await api.get(`/ai/reports/${id}`);
        return res.data;
    }

    static async deleteReport(id: string): Promise<void> {
        await api.delete(`/ai/reports/${id}`);
    }
}
