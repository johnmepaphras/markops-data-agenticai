import { useState } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import {
    Download,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Users,
    MousePointer,
    BarChart2,
    Activity,
    Target,
    ChevronDown,
    ChevronUp,
    AlertTriangle,
    Lightbulb,
    Sparkles,
    CheckCircle2,
    Zap,
    Brain,
    FileSpreadsheet,
    FileText,
    MousePointerClick,
    ExternalLink,
} from "lucide-react";
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ReportContent, CampaignResult } from "@/services/report.service";
import { downloadDocument } from "@/utils/word-generator";
import { cn } from "@/lib/utils";
import PremiumReport from "./PremiumReport";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as ChartTooltip,
    ResponsiveContainer,
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Cell,
} from "recharts";

interface ReportViewModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    report: ReportContent | null;
    blob?: Blob | null;
    templateName?: string;
}

// ── Utility: format metric values ───────────────────────────────────────
function fmt(key: string, val: number): string {
    if (isNaN(val) || val == null) return "—";
    const k = key.toLowerCase();

    // Currencies: Spend, CPC, CPM, CAC, AOE, AOV
    if (k.includes("spend") || k.includes("cpc") || k.includes("cpm") || k.includes("cac") || k.includes("aoe") || k.includes("aov")) {
        if (val >= 1e9) return `₹${(val / 1e9).toFixed(2)}B`;
        if (val >= 1e6) return `₹${(val / 1e6).toFixed(2)}M`;
        if (val >= 1e3) return `₹${(val / 1e3).toFixed(1)}K`;
        return `₹${val.toFixed(2)}`;
    }

    // Percentages
    if (k.includes("rate") || k.includes("ctr") || k === "conversion_rate") return `${val.toFixed(2)}%`;

    // Integers: Active Campaigns
    if (k.includes("active_campaigns") || k === "leads" || k.includes("total_leads")) {
        return Math.round(val).toLocaleString("en-IN");
    }

    if (val >= 1e6) return `${(val / 1e6).toFixed(1)}M`;
    if (val >= 1e3) return `${(val / 1e3).toFixed(1)}K`;
    return val.toLocaleString("en-IN");
}

// ── KPI card config ──────────────────────────────────────────────────────
const METRIC_CFG: Record<string, {
    label: string; icon: React.ElementType;
    gradient: string; text: string; bar: string;
}> = {
    total_spend: { label: "Total Spend", icon: DollarSign, gradient: "from-emerald-500 to-teal-600", text: "text-emerald-600 dark:text-emerald-400", bar: "#10b981" },
    total_leads: { label: "Total Leads", icon: Users, gradient: "from-blue-500 to-indigo-600", text: "text-blue-600 dark:text-blue-400", bar: "#3b82f6" },
    ctr: { label: "CTR", icon: MousePointer, gradient: "from-violet-500 to-purple-600", text: "text-violet-600 dark:text-violet-400", bar: "#8b5cf6" },
    cpc: { label: "Cost Per Click", icon: BarChart2, gradient: "from-orange-500 to-rose-500", text: "text-orange-600 dark:text-orange-400", bar: "#f97316" },
    conversion_rate: { label: "Conv. Rate", icon: TrendingUp, gradient: "from-teal-500 to-cyan-600", text: "text-teal-600 dark:text-teal-400", bar: "#14b8a6" },
    cac: { label: "Acq. Cost", icon: Target, gradient: "from-pink-500 to-rose-600", text: "text-pink-600 dark:text-pink-400", bar: "#ec4899" },
    cpm: { label: "CPM", icon: Activity, gradient: "from-indigo-500 to-blue-600", text: "text-indigo-600 dark:text-indigo-400", bar: "#6366f1" },
    active_campaigns: { label: "Active Campaigns", icon: CheckCircle2, gradient: "from-green-500 to-emerald-600", text: "text-green-600 dark:text-green-400", bar: "#22c55e" },
    aoe: { label: "AOE", icon: DollarSign, gradient: "from-amber-500 to-orange-600", text: "text-amber-600 dark:text-amber-400", bar: "#f59e0b" },
    aov: { label: "AOV", icon: MousePointerClick, gradient: "from-purple-500 to-fuchsia-600", text: "text-purple-600 dark:text-purple-400", bar: "#a855f7" },
};

const CHART_COLORS = ["#6366f1", "#10b981", "#f97316", "#8b5cf6", "#14b8a6", "#ec4899", "#3b82f6", "#22c55e"];

// ── Parse AI markdown into sections ──────────────────────────────────────
interface MdSection { heading: string; body: string; type: "insights" | "trends" | "recommendations" | "other" }

function parseSections(md: string): MdSection[] {
    const out: MdSection[] = [];
    let cur: MdSection | null = null;
    for (const line of md.split("\n")) {
        const m = line.match(/^#{1,3}\s+(.+)/);
        if (m) {
            if (cur) out.push(cur);
            const h = m[1].trim();
            const lo = h.toLowerCase();
            const type: MdSection["type"] =
                lo.includes("insight") ? "insights" :
                    lo.includes("trend") || lo.includes("anomal") ? "trends" :
                        lo.includes("recommend") ? "recommendations" : "other";
            cur = { heading: h, body: "", type };
        } else cur && (cur.body += line + "\n");
    }
    if (cur) out.push(cur);
    return out;
}

// Styles per section type
const SEC_STYLE = {
    insights: { border: "border-l-[3px] border-blue-500", bg: "bg-blue-50/70 dark:bg-blue-950/25", icon: BarChart2, color: "text-blue-500", badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300" },
    trends: { border: "border-l-[3px] border-amber-500", bg: "bg-amber-50/70 dark:bg-amber-950/25", icon: AlertTriangle, color: "text-amber-500", badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300" },
    recommendations: { border: "border-l-[3px] border-emerald-500", bg: "bg-emerald-50/70 dark:bg-emerald-950/25", icon: Lightbulb, color: "text-emerald-500", badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300" },
    other: { border: "border-l-[3px] border-violet-500", bg: "bg-violet-50/70 dark:bg-violet-950/25", icon: Zap, color: "text-violet-500", badge: "bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300" },
};

// Render a bullet list with inline bold
function BulletList({ text }: { text: string }) {
    const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
    return (
        <ul className="space-y-2">
            {lines.map((line, i) => {
                const cleaned = line.replace(/^[-*]\s*/, "");
                const parts = cleaned.split(/(\*\*[^*]+\*\*)/g);
                return (
                    <li key={i} className="flex items-start gap-2 text-sm leading-relaxed">
                        <span className="mt-[6px] w-1.5 h-1.5 rounded-full bg-current flex-shrink-0 opacity-50" />
                        <span>
                            {parts.map((p, j) =>
                                p.startsWith("**") && p.endsWith("**") ? (
                                    <strong key={j} className="font-semibold">{p.slice(2, -2)}</strong>
                                ) : <span key={j}>{p}</span>
                            )}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}

// ── Bar chart data builder ────────────────────────────────────────────────
function buildBarData(metrics: Record<string, any>) {
    return Object.entries(metrics)
        .filter(([k]) => METRIC_CFG[k] && typeof metrics[k] === "number")
        .map(([k, v]) => ({
            name: METRIC_CFG[k].label,
            value: v as number,
            color: METRIC_CFG[k].bar,
        }))
        .slice(0, 6);
}

// ── Radar chart data builder ──────────────────────────────────────────────
function buildRadarData(metrics: Record<string, any>) {
    const keys = ["ctr", "conversion_rate", "total_leads", "active_campaigns"];
    return keys
        .filter(k => typeof metrics[k] === "number")
        .map(k => ({
            metric: METRIC_CFG[k]?.label ?? k,
            value: Math.min(100, Math.abs(metrics[k] as number)),
        }));
}

// Custom bar tooltip
const BarTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-xl border bg-card px-3 py-2 shadow-xl text-xs space-y-1">
            <p className="font-semibold">{payload[0].payload.name}</p>
            <p className="text-primary font-mono">{payload[0].value?.toLocaleString("en-IN")}</p>
        </div>
    );
};

// ── Single campaign card ─────────────────────────────────────────────────
function CampaignCard({ campaign, index }: { campaign: CampaignResult; index: number }) {
    const [open, setOpen] = useState(true);
    const sections = parseSections(campaign.analysis || "");
    const metrics = campaign.metrics || {};
    const metricEntries = Object.entries(metrics).filter(([k]) => METRIC_CFG[k] && typeof metrics[k] === "number");
    const barData = buildBarData(metrics);
    const radarData = buildRadarData(metrics);
    const accentColors = ["from-blue-600 to-indigo-600", "from-violet-600 to-purple-600", "from-emerald-600 to-teal-600", "from-orange-500 to-rose-500"];
    const accent = accentColors[index % accentColors.length];

    return (
        <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
            {/* Campaign header stripe */}
            <div className={cn("h-1 w-full bg-gradient-to-r", accent)} />

            <div
                className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => setOpen(o => !o)}
            >
                <div className="flex items-center gap-3 min-w-0">
                    <div className={cn("w-9 h-9 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0 shadow", accent)}>
                        <Target className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="font-bold text-base truncate">{campaign.campaign_name}</h3>
                        <p className="text-[11px] text-muted-foreground">
                            ID: {campaign.campaign_id} &nbsp;·&nbsp; {campaign.start_date} → {campaign.end_date}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                    <Badge className={cn("text-[10px] bg-gradient-to-r text-white border-0", accent)}>
                        {metricEntries.length} metrics
                    </Badge>
                    <button className="p-1.5 rounded-lg hover:bg-accent transition-colors">
                        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            {open && (
                <div className="px-5 pb-6 space-y-6">
                    {/* ── KPI Grid ── */}
                    {metricEntries.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {metricEntries.slice(0, 8).map(([key, val]) => {
                                const cfg = METRIC_CFG[key];
                                const Icon = cfg.icon;
                                const num = Number(val);
                                return (
                                    <div
                                        key={key}
                                        className="relative overflow-hidden rounded-xl border bg-card p-3 space-y-2 hover:shadow-md transition-all group"
                                    >
                                        <div className={cn("absolute -right-3 -top-3 w-14 h-14 rounded-full bg-gradient-to-br opacity-10 group-hover:opacity-20 transition-opacity", cfg.gradient)} />
                                        <div className="flex items-center gap-1.5">
                                            <div className={cn("w-6 h-6 rounded-md bg-gradient-to-br flex items-center justify-center flex-shrink-0", cfg.gradient)}>
                                                <Icon className="w-3.5 h-3.5 text-white" />
                                            </div>
                                            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider truncate">{cfg.label}</span>
                                        </div>
                                        <p className={cn("text-xl font-bold leading-tight tracking-tight", cfg.text)}>
                                            {fmt(key, num)}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* ── Charts row ── */}
                    {(barData.length > 0 || radarData.length > 1) && (
                        <div className={cn("grid gap-4", barData.length > 0 && radarData.length > 1 ? "grid-cols-1 md:grid-cols-5" : "grid-cols-1")}>
                            {/* Bar Chart */}
                            {barData.length > 0 && (
                                <div className={cn("rounded-xl border bg-muted/20 p-4 space-y-3", radarData.length > 1 ? "md:col-span-3" : "")}>
                                    <div className="flex items-center gap-2">
                                        <BarChart2 className="w-4 h-4 text-primary" />
                                        <p className="text-xs font-semibold">Raw Metric Values</p>
                                    </div>
                                    <ResponsiveContainer width="100%" height={180}>
                                        <BarChart data={barData} barSize={24}>
                                            <defs>
                                                {barData.map((d, i) => (
                                                    <linearGradient key={i} id={`bar-grad-${index}-${i}`} x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%" stopColor={d.color} stopOpacity={0.9} />
                                                        <stop offset="100%" stopColor={d.color} stopOpacity={0.4} />
                                                    </linearGradient>
                                                ))}
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                                            <YAxis hide />
                                            <ChartTooltip content={<BarTooltip />} cursor={{ fill: 'hsl(var(--muted-foreground)/0.05)', radius: 4 }} />
                                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                                {barData.map((d, i) => (
                                                    <Cell key={i} fill={`url(#bar-grad-${index}-${i})`} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}

                            {/* Radar Chart */}
                            {radarData.length > 1 && (
                                <div className={cn("rounded-xl border bg-muted/20 p-4 space-y-3", barData.length > 0 ? "md:col-span-2" : "")}>
                                    <div className="flex items-center gap-2">
                                        <Activity className="w-4 h-4 text-primary" />
                                        <p className="text-xs font-semibold">Performance Radar</p>
                                    </div>
                                    <ResponsiveContainer width="100%" height={180}>
                                        <RadarChart data={radarData}>
                                            <PolarGrid stroke="hsl(var(--border))" />
                                            <PolarAngleAxis dataKey="metric" tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} />
                                            <PolarRadiusAxis tick={false} axisLine={false} />
                                            <Radar name="Performance" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} strokeWidth={2} />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>
                    )}

                    <Separator />

                    {/* ── AI Analysis sections ── */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                                <Brain className="w-3.5 h-3.5 text-white" />
                            </div>
                            <p className="text-xs font-semibold uppercase tracking-widest">AI Analysis</p>
                            <Badge variant="outline" className="text-[10px] ml-1">MarkOps AI</Badge>
                        </div>

                        {sections.length > 0 ? sections.map((sec, si) => {
                            const s = SEC_STYLE[sec.type];
                            const Icon = s.icon;
                            return (
                                <div key={si} className={cn("rounded-xl p-4 space-y-3", s.border, s.bg)}>
                                    <div className="flex items-center gap-2">
                                        <Icon className={cn("w-4 h-4 flex-shrink-0", s.color)} />
                                        <span className={cn("text-xs font-bold px-2 py-0.5 rounded-full", s.badge)}>
                                            {sec.heading}
                                        </span>
                                    </div>
                                    <BulletList text={sec.body} />
                                </div>
                            );
                        }) : (
                            <div className="rounded-xl p-4 border bg-muted/30 text-sm text-muted-foreground">
                                <BulletList text={campaign.analysis} />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Summary bar (aggregate across all campaigns) ─────────────────────────
function SummaryBar({ report }: { report: ReportContent }) {
    const totals: Record<string, number> = {};
    for (const c of report.campaigns) {
        const metrics = c.metrics || {};
        for (const [k, v] of Object.entries(metrics)) {
            if (typeof v === "number") totals[k] = (totals[k] ?? 0) + v;
        }
    }
    const keys = ["total_spend", "total_leads", "ctr", "conversion_rate", "aoe", "aov"].filter(k => totals[k] != null);
    if (keys.length === 0) return null;
    return (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {keys.map(k => {
                const cfg = METRIC_CFG[k];
                const Icon = cfg.icon;
                const avg = k === "ctr" || k === "conversion_rate"
                    ? totals[k] / report.campaigns.length
                    : totals[k];
                return (
                    <div key={k} className={cn("rounded-2xl p-4 text-white bg-gradient-to-br shadow-lg space-y-2", cfg.gradient)}>
                        <div className="flex items-center gap-2 opacity-80">
                            <Icon className="w-4 h-4" />
                            <span className="text-[11px] font-medium uppercase tracking-wider">{cfg.label}</span>
                        </div>
                        <p className="text-2xl font-bold leading-tight tracking-tight">
                            {fmt(k, avg)}
                        </p>
                        <p className="text-[10px] opacity-70">
                            {report.campaigns.length > 1 ? `across ${report.campaigns.length} campaigns` : (report.campaigns[0]?.campaign_name || "Campaign").slice(0, 22)}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}

// ── Main modal ───────────────────────────────────────────────────────────
export function ReportViewModal({ open, onOpenChange, report, blob, templateName }: ReportViewModalProps) {
    const [viewMode, setViewMode] = useState<'standard' | 'premium'>('premium');
    if (!report) return null;
    const safeGeneratedAt = report.generatedAt || (report as any).created_at || new Date().toISOString();

    const safeReport = (report as any).report || report;
    const safeContent = (report as any).content || report.response || "";

    const handleDownload = () => {
        if (blob) {
            const name = `${(templateName ?? "Campaign_Report").replace(/\s+/g, "_")}_${format(new Date(), "yyyyMMdd")}.docx`;
            downloadDocument(blob, name);
        }
    };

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

    const handleExcelDownload = () => {
        if (!report) return;

        // CSV Generation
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

        // Add Analysis row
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

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] w-full max-h-[96vh] flex flex-col p-0 overflow-hidden bg-white">
                {/* ── Branded Header ── */}
                <div className="relative overflow-hidden flex-shrink-0">
                    {/* Purple gradient hero */}
                    <div className="bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700 px-6 pt-5 pb-5 pr-16 text-white">
                        <div className="absolute top-0 right-0 p-4">
                            {/* <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onOpenChange(false)}
                                className="text-white hover:bg-white/20"
                            >
                                ✕
                            </Button> */}
                        </div>
                        {/* Decorative circles */}
                        <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/5" />
                        <div className="absolute -bottom-10 right-20 w-24 h-24 rounded-full bg-white/5" />

                        <div className="relative flex items-start justify-between gap-4">
                            <div className="space-y-1 min-w-0">
                                {/* MarkOps AI brand badge */}
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 backdrop-blur-sm mb-2">
                                    <Sparkles className="w-3 h-3 text-yellow-300" />
                                    <span className="text-[10px] font-bold text-white uppercase tracking-[0.15em]">MarkOps AI Report</span>
                                </div>
                                <h1 className="text-xl font-bold text-white leading-tight">{report.title}</h1>
                                <p className="text-sm text-white/70">{report.subtitle}</p>
                                <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-white/60">
                                    <span>📅 {report.dateRange || "Period N/A"}</span>
                                    <span>🕐 {format(new Date(safeGeneratedAt), "MMM d, yyyy 'at' h:mm a")}</span>
                                    <span>📊 {report.campaigns.length} campaign{report.campaigns.length !== 1 ? "s" : ""}</span>
                                </div>
                            </div>
                            <div className="flex flex-row items-center gap-2 flex-shrink-0 mt-8">
                                <div className="flex items-center gap-3">
                                    <Button
                                        size="sm"
                                        onClick={handleExcelDownload}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-1.5 shadow-lg border-0"
                                    >
                                        <FileSpreadsheet className="w-4 h-4" />
                                        XL Export
                                    </Button>

                                    {blob && (
                                        <Button
                                            size="sm"
                                            onClick={handleDownload}
                                            className="bg-white text-indigo-700 hover:bg-white/90 font-semibold gap-1.5 shadow-lg"
                                        >
                                            <FileText className="w-4 h-4" />
                                            Word Export
                                        </Button>
                                    )}

                                    <TooltipProvider>
                                        <Tooltip>
                                            <div className="flex items-center">
                                                <TooltipTrigger asChild>
                                                    <Button
                                                        size="sm"
                                                        disabled
                                                        className="bg-white/10 text-white/50 cursor-not-allowed border-white/10 gap-1.5"
                                                    >
                                                        <Download className="w-4 h-4" />
                                                        PDF (Soon)
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>PDF export is coming soon!</p>
                                                </TooltipContent>
                                            </div>
                                        </Tooltip>
                                    </TooltipProvider>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Thin rainbow bar at bottom of header */}
                    <div className="h-0.5 bg-gradient-to-r from-blue-400 via-violet-500 to-emerald-400" />
                </div>

                {/* View Switcher Tabs */}
                <div className="bg-white border-b px-6 flex items-center justify-between h-14">
                    <div className="flex bg-muted/50 p-1 rounded-lg border">
                        {/* <button
                            onClick={() => setViewMode('standard')}
                            className={cn(
                                "px-4 py-1.5 rounded-md text-xs font-bold transition-all",
                                viewMode === 'standard' ? "bg-white shadow-sm text-primary" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            CAMPAIGN BREAKDOWN
                        </button> */}
                        <button
                            onClick={() => setViewMode('premium')}
                            className={cn(
                                "px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5",
                                viewMode === 'premium' ? "bg-white shadow-sm text-indigo-600" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <Sparkles className="w-3 h-3 text-indigo-500" />
                            REPORT SUMMARY
                        </button>
                    </div>
                </div>

                {/* ── Content ── */}
                <ScrollArea className="flex-1 overflow-y-auto">
                    {viewMode === 'premium' ? (
                        <PremiumReport report={report} />
                    ) : (
                        <div className="p-6 space-y-6">
                            {/* Summary KPI row (aggregate) */}
                            <SummaryBar report={report} />

                            {/* Individual campaign cards */}
                            {report.campaigns.map((campaign, i) => (
                                <CampaignCard key={campaign.campaign_id} campaign={campaign} index={i} />
                            ))}

                            {/* Footer */}
                            <div className="mt-6 rounded-2xl border bg-gradient-to-r from-muted/50 to-muted/20 p-5 text-center space-y-1">
                                <div className="flex items-center justify-center gap-2 text-sm font-semibold">
                                    <Brain className="w-4 h-4 text-violet-500" />
                                    MarkOps AI · Automated Campaign Intelligence
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    This report was AI-generated using machine learning analysis. Always verify insights with source data before making business decisions.
                                </p>
                            </div>
                        </div>
                    )}
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
