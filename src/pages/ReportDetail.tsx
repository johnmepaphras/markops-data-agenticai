import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, FileSpreadsheet, FileText, Download, ArrowLeft, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ReportService, ReportContent } from "@/services/report.service";
import PremiumReport from "@/components/reports/PremiumReport";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";

export default function ReportDetail() {
    const { reportId } = useParams<{ reportId: string }>();
    const navigate = useNavigate();
    const [report, setReport] = useState<ReportContent | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (reportId) {
            fetchReport(reportId);
        }
    }, [reportId]);

    const fetchReport = async (id: string) => {
        setIsLoading(true);
        try {
            const res = await ReportService.getReportById(id);
            const rawData = res as any;

            // Correctly map the nested API response
            const mappedReport: ReportContent = {
                ...(rawData.report?.data || {}),
                title: rawData.report?.data?.campaign_name || "Performance Report",
                subtitle: rawData.report?.data?.filters
                    ? `${rawData.report.data.filters.start_date} – ${rawData.report.data.filters.end_date}`
                    : "Campaign Performance Analysis",
                dateRange: rawData.report?.data?.filters
                    ? `${rawData.report.data.filters.start_date} to ${rawData.report.data.filters.end_date}`
                    : "Period N/A",
                generatedAt: rawData.created_at || new Date().toISOString(),
                response: rawData.content || "",
                campaigns: [{
                    ...(rawData.report?.data || {}),
                    analysis: rawData.content || ""
                }]
            };
            setReport(mappedReport);
        } catch (err) {
            console.error("Failed to fetch report:", err);
            toast.error("Failed to load report details");
        } finally {
            setIsLoading(false);
        }
    };

    const handleExcelDownload = () => {
        if (!report) return;

        const formatCurrency = (val: number) => {
            return new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 0
            }).format(val);
        };

        const formatCsvValue = (val: any) => {
            if (val === null || val === undefined) return '""';
            const str = String(val).replace(/"/g, '""').replace(/\n/g, ' ');
            return `"${str}"`;
        };

        const summary = report.summaryMetrics ? [
            [formatCsvValue("EXECUTIVE PERFORMANCE SUMMARY")],
            ["Total Spend", "Total Leads", "Avg CAC"].map(formatCsvValue),
            [
                formatCurrency(report.summaryMetrics.total_spend || 0),
                report.summaryMetrics.total_leads || 0,
                formatCurrency(report.summaryMetrics.cac || 0)
            ].map(formatCsvValue),
            []
        ] : [];

        const graphDataRows: any[][] = [];
        report.campaigns.forEach(c => {
            if (c.graphs && c.graphs.length > 0) {
                graphDataRows.push([]);
                graphDataRows.push([formatCsvValue(`GRAPH DATA: ${c.campaign_name}`)]);
                c.graphs.forEach(g => {
                    if (g.x && g.x.length > 0) {
                        graphDataRows.push([formatCsvValue(`${g.metric} (${g.type})`)]);
                        graphDataRows.push([formatCsvValue("Timeline"), ...g.x.map(formatCsvValue)]);
                        graphDataRows.push([formatCsvValue("Values"), ...g.y!.map(formatCsvValue)]);
                    }
                });
            }
        });

        const headers = [
            "Campaign Name", "ID", "Platform",
            "Spend (₹)", "Leads", "CTR (%)", "CPC (₹)", "Conv. Rate (%)",
            "ROAS", "CAC (₹)", "CPM (₹)", "AOV (₹)", "Analysis"
        ].map(formatCsvValue);

        const rows = report.campaigns.map(c => {
            const m = c.metrics || {};
            return [
                c.campaign_name,
                c.campaign_id,
                c.source_type || 'N/A',
                m.total_spend || 0,
                m.total_leads || 0,
                m.ctr || 0,
                m.cpc || m.cost_per_click || 0,
                m.conversion_rate || 0,
                m.roas || 0,
                m.cac || 0,
                m.cpm || 0,
                m.aov || 0,
                c.analysis || ""
            ].map(formatCsvValue);
        });

        const csvRows = [
            ...summary,
            ["DETAILED CAMPAIGN PERFORMANCE"].map(formatCsvValue),
            headers,
            ...rows,
            [],
            [formatCsvValue("AGGREGATED AI ANALYSIS SUMMARY")],
            [formatCsvValue(report.response || "")],
            ...graphDataRows
        ];

        const csvContent = csvRows.map(row => row.join(",")).join("\n");
        const csvBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(csvBlob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `${report.title.replace(/\s+/g, "_")}_${format(new Date(), "yyyyMMdd")}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleWordDownload = async () => {
        if (!report) return;
        setIsLoading(true);
        try {
            const { generateWordDocument, downloadDocument } = await import("@/utils/word-generator");
            const blob = await generateWordDocument(report);
            const fileName = `${report.title.replace(/\s+/g, "_")}_${format(new Date(), "yyyyMMdd")}.docx`;
            downloadDocument(blob, fileName);
        } catch (err) {
            console.error("Word download error:", err);
            toast.error("Failed to download Word document");
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#F0F2F9]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-10 w-10 animate-spin text-[#4F46E5]" />
                    <p className="text-[#64748B] font-bold animate-pulse">Analyzing Campaign Data...</p>
                </div>
            </div>
        );
    }

    if (!report) {
        return (
            <div className="flex h-screen flex-col items-center justify-center space-y-6 bg-[#F0F2F9]">
                <div className="bg-white p-8 rounded-[32px] shadow-xl border border-[#E2E8F0] flex flex-col items-center text-center max-w-md">
                    <h2 className="text-2xl font-black text-[#1E293B] mb-2">Report Not Found</h2>
                    <p className="text-[#64748B] mb-6">We couldn't find the intelligence report you're looking for. It might have been deleted or the link is invalid.</p>
                    <Button
                        onClick={() => navigate("/reports")}
                        className="bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold px-8 py-6 rounded-2xl shadow-lg"
                    >
                        Return to Reports
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F0F2F9]">
            <PremiumReport
                report={report}
                onBack={() => navigate("/reports")}
                onDownloadExcel={handleExcelDownload}
                onDownloadWord={handleWordDownload}
            />
        </div>
    );
}
