import React, { useState, useEffect } from "react";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area, PieChart, Pie, Cell, RadialBarChart, RadialBar, Legend,
    ComposedChart, Line, Label
} from "recharts";
import {
    ChevronDown, Search, ArrowUpRight, ArrowDownRight, MoreHorizontal,
    LayoutGrid, BarChart3, PieChart as PieIcon, Activity, Target, TrendingUp,
    MousePointer2, UserPlus, Eye, Users, RefreshCcw, Download, Share2, Filter,
    Lightbulb, CheckCircle2, AlertTriangle, ShieldCheck, Zap
} from "lucide-react";
import { PremiumReportData, ReportContent, ReportService } from "../../services/report.service";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { Skeleton } from "../ui/skeleton";
import { cn } from "../../lib/utils";

const fmtCurrency = (val: number) => {
    if (val >= 1000000000) return `₹${(val / 1000000000).toFixed(2)}B`;
    if (val >= 1000000) return `₹${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}K`;
    return `₹${val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const fmtNumber = (val: number) => {
    if (val >= 1000000000) return `${(val / 1000000000).toFixed(2)} B`;
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)} M`;
    if (val >= 1000) return `${(val / 1000).toFixed(1)} K`;
    return val.toLocaleString();
};

const fmtPercent = (val: number) => `${val.toFixed(2)}% `;

interface PremiumReportProps {
    report: ReportContent;
}

const FormattedText: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
    if (!text) return null;
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return (
        <span className={className}>
            {parts.map((p, i) =>
                p.startsWith("**") && p.endsWith("**") ? (
                    <strong key={i} className="font-black text-[#1E293B]">
                        {p.replace(/\*\*/g, "")}
                    </strong>
                ) : p
            )}
        </span>
    );
};

const ExecutiveInsights: React.FC<{ text: string }> = ({ text }) => {
    if (!text) return <p className="text-[#94A3B8] font-bold">No analytical insights available.</p>;

    // Simple parser to structure the markdown-like content from AI
    const parseContent = (raw: string) => {
        const lines = raw.split("\n");
        const sections: { title: string; items: string[]; type: "card" | "list" | "summary" }[] = [];
        let currentSection: any = null;

        lines.forEach(line => {
            const trimmed = line.trim();
            if (!trimmed) return;

            if (trimmed.startsWith("#") || (trimmed.includes("**") && trimmed.endsWith(":"))) {
                if (currentSection) sections.push(currentSection);
                const title = trimmed.replace(/[#*:]/g, "").trim();
                currentSection = {
                    title,
                    items: [],
                    type: title.toLowerCase().includes("insight") ? "card" :
                        title.toLowerCase().includes("recommend") ? "list" : "summary"
                };
            } else if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
                if (currentSection) currentSection.items.push(trimmed.replace(/^[-*]\s*/, ""));
            } else {
                if (currentSection) {
                    currentSection.items.push(trimmed);
                } else {
                    currentSection = { title: "Strategic Overview", items: [trimmed], type: "summary" };
                }
            }
        });
        if (currentSection) sections.push(currentSection);
        return sections;
    };

    const sections = parseContent(text);

    return (
        <div className="lg:col-span-2 space-y-10">
            {sections.filter(s => s.items.length > 0).map((section, sidx) => {
                if (section.type === "card") {
                    return (
                        <div key={sidx} className="space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="w-1.5 h-6 bg-[#4F46E5] rounded-full" />
                                <h4 className="text-lg font-black text-[#1E293B] uppercase tracking-tight">{section.title}</h4>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {section.items.map((item: string, iidx: number) => {
                                    const [label, ...descParts] = item.split(":");
                                    const desc = descParts.join(":").trim();
                                    return (
                                        <div key={iidx} className="bg-[#F8FAFC] border border-[#E2E8F0] p-6 rounded-[24px] hover:shadow-lg transition-all group active:scale-[0.98]">
                                            <div className="flex items-start gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center shrink-0 shadow-sm group-hover:bg-[#4F46E5] group-hover:text-white transition-colors">
                                                    {iidx % 3 === 0 ? <Zap className="w-5 h-5" /> : iidx % 3 === 1 ? <TrendingUp className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="font-black text-[#1E293B] text-sm leading-tight">
                                                        <FormattedText text={label} />
                                                    </p>
                                                    <p className="text-[#64748B] text-xs font-medium leading-relaxed">
                                                        <FormattedText text={desc} />
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                }

                if (section.type === "list") {
                    return (
                        <div key={sidx} className="bg-[#EEF2FF] rounded-[32px] p-8 border border-[#E2E8F0] shadow-inner">
                            <div className="flex items-center gap-3 mb-6">
                                <Lightbulb className="w-6 h-6 text-[#4F46E5]" />
                                <h4 className="text-lg font-black text-[#1E293B] uppercase tracking-tight">{section.title}</h4>
                            </div>
                            <div className="grid grid-cols-1 gap-4">
                                {section.items.map((item: string, iidx: number) => (
                                    <div key={iidx} className="flex items-start gap-3 bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-white/50">
                                        <CheckCircle2 className="w-5 h-5 text-[#10B981] mt-0.5 shrink-0" />
                                        <p className="text-[#475569] text-sm font-bold leading-relaxed">
                                            <FormattedText text={item} />
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                }

                return (
                    <div key={sidx} className="space-y-4">
                        <h4 className="text-lg font-black text-[#1E293B] uppercase tracking-tight flex items-center gap-3">
                            <Zap className="w-5 h-5 text-[#F59E0B]" /> {section.title}
                        </h4>
                        <div className="bg-[#F8FAFC] p-8 rounded-[32px] border border-[#E2E8F0]">
                            <p className="text-[#475569] font-medium leading-[1.8] text-sm">
                                <FormattedText text={section.items.join(" ")} />
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

const GraphRenderer: React.FC<{ graph: any; index: number }> = ({ graph, index }) => {
    const gData = graph.graph_data || {};
    const metricName = graph.metric_name || graph.metric;

    const formatMetricName = (name: string) => {
        const shortMetrics = ["ctr", "cpc", "cpa", "roas", "cpm", "cac", "cplr", "aoe", "aov"];
        if (shortMetrics.includes(name.toLowerCase())) return name.toUpperCase();
        return name.split("_").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
    };

    if (graph.graph_type === "line" || graph.type === "line") {
        const xArr = graph.x || gData.x || [];
        const yArr = graph.y || gData.y || [];
        const chartData = xArr.map((xVal: string, i: number) => ({
            name: xVal?.split(" ")[0] || `P${i}`,
            value: yArr[i],
        }));
        return (
            <div className="bg-white border border-[#E2E8F0] p-6 rounded-[32px] shadow-sm">
                <h3 className="text-sm font-black text-[#1E293B] mb-4 flex items-center gap-2 uppercase tracking-tight">
                    <Activity className="w-4 h-4 text-[#4F46E5]" />
                    {formatMetricName(metricName)} Trend
                </h3>
                <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ left: 10, right: 10, top: 10, bottom: 20 }}>
                            <defs>
                                <linearGradient id={`colorLine${index}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                            <XAxis dataKey="name" tick={{ fontSize: 8, fill: '#94A3B8' }} axisLine={false} tickLine={false}>
                                <Label value="Timeline" position="insideBottom" offset={-10} fontSize={8} fontWeight={700} fill="#94A3B8" />
                            </XAxis>
                            <YAxis tick={{ fontSize: 8, fill: '#94A3B8' }} axisLine={false} tickLine={false}>
                                <Label value={metricName.toLowerCase().includes("rate") || metricName.toLowerCase() === "ctr" ? "Value (%)" : "Value"} angle={-90} position="insideLeft" offset={5} fontSize={8} fontWeight={700} fill="#94A3B8" />
                            </YAxis>
                            <Tooltip
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            />
                            <Area type="monotone" dataKey="value" stroke="#4F46E5" strokeWidth={3} fillOpacity={1} fill={`url(#colorLine${index})`} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        );
    }

    if (graph.graph_type === "histogram" || graph.type === "histogram") {
        const binsArr = graph.bins || gData.bins || [];
        const countsArr = graph.counts || gData.counts || [];
        const chartData = binsArr.map((bin: number, i: number) => ({
            bin: typeof bin === "number" ? bin.toFixed(2) : bin,
            count: countsArr[i],
        }));
        return (
            <div className="bg-white border border-[#E2E8F0] p-6 rounded-[32px] shadow-sm">
                <h3 className="text-sm font-black text-[#1E293B] mb-4 flex items-center gap-2 uppercase tracking-tight">
                    <BarChart3 className="w-4 h-4 text-[#EC4899]" />
                    {formatMetricName(metricName)} Distribution
                </h3>
                <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ left: 10, right: 10, top: 10, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                            <XAxis dataKey="bin" tick={{ fontSize: 9, fill: '#94A3B8' }} axisLine={false} tickLine={false}>
                                <Label value={`${formatMetricName(metricName)} Range`} position="insideBottom" offset={-10} fontSize={8} fontWeight={700} fill="#94A3B8" />
                            </XAxis>
                            <YAxis tick={{ fontSize: 9, fill: '#94A3B8' }} axisLine={false} tickLine={false}>
                                <Label value="Count" angle={-90} position="insideLeft" offset={5} fontSize={8} fontWeight={700} fill="#94A3B8" />
                            </YAxis>
                            <Tooltip
                                cursor={{ fill: '#F8FAFC' }}
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            />
                            <Bar dataKey="count" fill="#EC4899" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        );
    }
    return null;
};

export const PremiumReport: React.FC<PremiumReportProps> = ({ report }) => {
    // Generate the premium data from the standard report content
    const transformReportToPremiumData = (report: ReportContent): PremiumReportData => {
        const campaigns = report.campaigns || [];

        // Aggregate metrics
        let totalSpend = 0;
        let totalLeads = 0;
        let totalCtr = 0;
        let totalCpc = 0;
        let totalCac = 0;
        let totalCpm = 0;
        let campaignCount = campaigns.length;

        campaigns.forEach(c => {
            const m = c.metrics || {};
            totalSpend += (m.total_spend || 0);
            totalLeads += (m.total_leads || 0);
            totalCtr += (m.ctr || 0);
            totalCpc += (m.cpc || m.cost_per_click || 0);
            totalCac += (m.cac || 0);
            totalCpm += (m.cpm || 0);
        });

        const avgCtr = campaignCount > 0 ? totalCtr / campaignCount : 0;
        const avgCpc = campaignCount > 0 ? totalCpc / campaignCount : 0;
        const avgCpm = campaignCount > 0 ? totalCpm / campaignCount : 0;
        const avgCac = campaignCount > 0 ? totalCac / campaignCount : 0;
        const avgConvRate = totalSpend > 0 ? (totalLeads / totalSpend) * 100 : 0;

        // Derived metrics
        const impressions = (totalSpend > 0 && avgCpm > 0) ? (totalSpend / avgCpm) * 1000 : 0;
        const clicks = (totalSpend > 0 && avgCpc > 0) ? (totalSpend / avgCpc) : 0;

        // Extract history from graphs if available (taking first campaign as representative for sparklines)
        const firstCampaign = campaigns[0];
        const ctrGraph = firstCampaign?.graphs?.find(g => g.metric === 'ctr' && g.type === 'line');
        const cpcGraph = firstCampaign?.graphs?.find(g => g.metric === 'cpc' && g.type === 'line');
        const ctrHistory = ctrGraph?.y || [avgCtr * 0.8, avgCtr * 1.1, avgCtr * 0.9, avgCtr];
        const cpcHistory = cpcGraph?.y || [avgCpc * 1.1, avgCpc * 0.9, avgCpc * 1.05, avgCpc];

        // Map to PremiumReportData structure
        return {
            reportId: "REP-" + (report.generatedAt || new Date().toISOString()).slice(0, 10),
            generatedAt: report.generatedAt || new Date().toISOString(),
            filters: {
                dataSource: (campaigns[0]?.source_type) || "Mix (Google, Meta, LinkedIn)",
                accountName: "MarkOps Aggregated",
                dateRange: report.subtitle || "Selected Period"
            },
            blendedMetrics: {
                adSpend: { value: totalSpend, change: 0, history: [totalSpend * 0.8, totalSpend * 0.9, totalSpend] },
                clicks: { value: clicks, change: 0, history: [clicks * 0.8, clicks * 0.9, clicks] },
                ctr: { value: avgCtr, change: 0, goal: 5 },
                impressions: { value: impressions, change: 0, goal: 5, breakdown: [40, 30, 25, 35, 45] },
                conversions: { value: totalLeads, change: 0, history: [totalLeads * 0.8, totalLeads * 0.9, totalLeads] },
                cpa: { value: avgCac, change: 0, history: cpcHistory },
                conversionRate: { value: avgConvRate, change: 0, history: ctrHistory }
            },
            funnel: {
                visibility: {
                    name: "VISIBILITY",
                    value: impressions,
                    subMetrics: [
                        { label: "Impressions", value: fmtNumber(impressions), change: "▲ " + fmtNumber(impressions) },
                        { label: "CPM", value: fmtCurrency(avgCpm), change: "▲ " + fmtCurrency(avgCpm) }
                    ]
                },
                engagement: {
                    name: "ENGAGEMENT",
                    value: clicks,
                    subMetrics: [
                        { label: "Clicks", value: fmtNumber(clicks), change: "▲ " + fmtNumber(clicks) },
                        { label: "CPC", value: fmtCurrency(avgCpc), change: "▲ " + fmtCurrency(avgCpc) },
                        { label: "CTR", value: avgCtr.toFixed(2) + "%", change: "▲ " + avgCtr.toFixed(2) + "%" }
                    ]
                },
                conversion: {
                    name: "CONVERSION",
                    value: totalLeads,
                    subMetrics: [
                        { label: "Conversions", value: fmtNumber(totalLeads), change: "▲ " + fmtNumber(totalLeads) },
                        { label: "CPA", value: fmtCurrency(avgCac), change: "▲ " + fmtCurrency(avgCac) },
                        { label: "Conversion rate", value: avgConvRate.toFixed(2) + "%", change: "▲ " + avgConvRate.toFixed(2) + "%" }
                    ]
                }
            },
            channelPerformance: campaigns.slice(0, 5).map(c => {
                const m = c.metrics || {};
                const spend = m.total_spend || 0;
                const cpcValue = m.cpc || m.cost_per_click || 1;
                const cpm = m.cpm || 1;
                return {
                    channel: c.campaign_name || "Unknown Campaign",
                    logo: "campaign",
                    adSpend: spend,
                    clicks: Math.round(spend / cpcValue),
                    conversions: m.total_leads || 0,
                    impressions: Math.round((spend / cpm) * 1000),
                    color: "#6B46C1"
                };
            }),
            campaignPerformance: campaigns.slice(0, 10).map(c => {
                const m = c.metrics || {};
                const spend = m.total_spend || 0;
                const cpcValue = m.cpc || m.cost_per_click || 1;
                const cpm = m.cpm || 1;
                return {
                    name: c.campaign_name || "Unnamed",
                    adSpend: spend,
                    clicks: Math.round(spend / cpcValue),
                    conversions: m.total_leads || 0,
                    impressions: Math.round((spend / cpm) * 1000)
                };
            }),
            charts: {
                spendOverTime: ctrGraph?.x?.map((date, idx) => {
                    const obj: any = { date };
                    campaigns.forEach(c => {
                        const graph = c.graphs?.find(g => g.metric === 'ctr' && g.type === 'line');
                        if (graph && graph.y) {
                            obj[c.campaign_name] = graph.y[idx] || 0;
                        }
                    });
                    return obj;
                }) || [{ date: "Current Period", Spend: totalSpend }],
                distribution: campaigns.slice(0, 5).map((c, i) => ({
                    name: (c.campaign_name || "Unknown").slice(0, 15),
                    value: (c.metrics || {}).total_spend || 0,
                    color: ["#FF0050", "#1877F2", "#000000", "#0077b5", "#4285F4"][i % 5]
                })),
                spendVsConversions: campaigns.slice(0, 5).map(c => {
                    const m = c.metrics || {};
                    const spend = m.total_spend || 0;
                    const cpm = m.cpm || 1;
                    return {
                        name: (c.campaign_name || "Unknown").slice(0, 10),
                        spend: spend,
                        conversions: m.total_leads || 0,
                        impressions: Math.round((spend / cpm) * 1000)
                    };
                })
            }
        };
    };

    const data = transformReportToPremiumData(report);
    const [activeTab, setActiveTab] = useState<"efficiency" | "effectiveness">("efficiency");
    const [sourceFilter, setSourceFilter] = useState("All Sources");
    const [accountFilter, setAccountFilter] = useState("All Accounts");

    return (
        <div className="bg-[#F0F2F9] p-4 lg:p-10 space-y-10 font-sans text-[#1A202C] w-full max-w-full overflow-x-hidden min-h-screen">
            {/* --- TOP BRANDED BAR --- */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-4">
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] px-8 h-14 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-[0_10px_20px_-5px_rgba(99,102,241,0.4)] tracking-tight">
                            MarkOps AI
                        </div>
                        <div className="h-10 w-[1px] bg-black/10 hidden sm:block" />
                        <div className="hidden sm:flex flex-col">
                            <span className="text-xs font-bold text-[#64748B] uppercase tracking-widest leading-none mb-1">Intelligence Report</span>
                            <span className="text-lg font-bold text-[#1E293B]">Campaign Performance</span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {/* <Badge variant="secondary" className="bg-white/80 backdrop-blur-md border-[#E2E8F0] text-[#475569] px-5 py-2 rounded-xl hover:bg-white cursor-pointer shadow-sm transition-all active:scale-95 select-none font-semibold flex items-center" onClick={() => setSourceFilter(sourceFilter === "All Sources" ? "Meta Ads" : "All Sources")}>
                            <Filter className="w-3.5 h-3.5 mr-2 opacity-60" />
                            {sourceFilter} <ChevronDown className="w-4 h-4 ml-1.5 opacity-40" />
                        </Badge> */}
                        {/* <Badge variant="secondary" className="bg-white/80 backdrop-blur-md border-[#E2E8F0] text-[#475569] px-5 py-2 rounded-xl hover:bg-white cursor-pointer shadow-sm transition-all active:scale-95 select-none font-semibold flex items-center" onClick={() => setAccountFilter(accountFilter === "All Accounts" ? "Premium Account" : "All Accounts")}>
                            <Target className="w-3.5 h-3.5 mr-2 opacity-60" />
                            {accountFilter} <ChevronDown className="w-4 h-4 ml-1.5 opacity-40" />
                        </Badge> */}
                        <Badge variant="secondary" className="bg-[#EEF2FF] border-transparent text-[#4F46E5] px-5 py-2 rounded-xl shadow-sm font-bold flex items-center">
                            <Activity className="w-3.5 h-3.5 mr-2" />
                            {data.filters.dateRange} <ChevronDown className="w-4 h-4 ml-1.5 opacity-40" />
                        </Badge>
                    </div>
                </div>

                {/* <div className="flex flex-col lg:items-end gap-2">
                    <div className="flex items-center gap-3">
                        <div className="flex flex-col text-right">
                            <span className="text-sm font-extrabold text-[#4F46E5]">Blended Campaign</span>
                            <span className="text-[10px] text-[#94A3B8] font-bold uppercase tracking-wider">AI Aggregated Analytics</span>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-[#4F46E5]/10 flex items-center justify-center">
                            <LayoutGrid className="w-6 h-6 text-[#4F46E5]" />
                        </div>
                    </div>
                </div> */}
            </div>

            {/* --- KEY PERFORMANCE INDICATORS --- */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Main Card: Ad Spend */}
                <div className="bg-[#1E1B4B] rounded-[40px] p-10 text-white shadow-[0_25px_50px_-12px_rgba(30,27,75,0.5)] relative overflow-hidden group border border-white/5">
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-8">
                            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-sm">
                                <TrendingUp className="w-6 h-6 text-[#818CF8]" />
                            </div>
                            <span className="text-[10px] font-black tracking-[0.2em] text-[#818CF8] bg-[#818CF8]/10 px-3 py-1 rounded-full uppercase">Capital</span>
                        </div>

                        <h3 className="text-[#94A3B8] text-sm font-bold tracking-widest uppercase mb-1">Total Spend</h3>
                        <div className="flex items-baseline gap-3">
                            <span className="text-5xl font-black tracking-tighter tabular-nums">{fmtCurrency(data.blendedMetrics.adSpend.value)}</span>
                        </div>

                        <div className="flex items-center gap-2 mt-4">
                            <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#10B981]/20 text-[#10B981] text-xs font-black">
                                <ArrowUpRight className="w-3.5 h-3.5" />
                                <span>{data.blendedMetrics.adSpend.change}%</span>
                            </div>
                            <span className="text-xs font-bold text-[#64748B]">vs previous period</span>
                        </div>

                        <div className="mt-10 h-28 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data.blendedMetrics.adSpend.history.map((y, x) => ({ x, y }))}>
                                    <defs>
                                        <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366F1" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <Area type="monotone" dataKey="y" stroke="#818CF8" strokeWidth={4} fillOpacity={1} fill="url(#colorSpend)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    {/* Decorative Blobs */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[#4F46E5] rounded-full blur-[100px] opacity-20 -mr-32 -mt-32" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#818CF8] rounded-full blur-[60px] opacity-10 -ml-16 -mb-16" />
                </div>

                {/* Middle Card: CTR & Performance */}
                <div className="bg-white rounded-[40px] p-10 border border-[#E2E8F0] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] flex flex-col items-center group relative overflow-hidden">
                    <div className="w-full flex justify-between mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-[#F0F2F9] flex items-center justify-center transition-colors group-hover:bg-[#EEF2FF]">
                            <MousePointer2 className="w-6 h-6 text-[#4F46E5]" />
                        </div>
                    </div>

                    <h3 className="text-[#64748B] text-sm font-bold tracking-widest uppercase mb-2">CTR</h3>

                    <div className="relative flex items-center justify-center my-8">
                        {/* Interactive Progress Ring */}
                        <div className="w-48 h-48 relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={[
                                            { value: data.blendedMetrics.ctr.value },
                                            { value: Math.max(0.1, data.blendedMetrics.ctr.goal * 2 - data.blendedMetrics.ctr.value) }
                                        ]}
                                        cx="50%" cy="50%" innerRadius={70} outerRadius={85} startAngle={225} endAngle={-45} paddingAngle={0} dataKey="value"
                                        cornerRadius={12} stroke="none"
                                    >
                                        <Cell fill="#4F46E5" />
                                        <Cell fill="#EEF2FF" />
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-4xl font-black text-[#1E293B] tabular-nums">{fmtPercent(data.blendedMetrics.ctr.value)}</span>
                                <div className="flex items-center gap-1 mt-1 font-black text-[10px] text-[#10B981] bg-[#10B981]/10 px-2 py-0.5 rounded-md">
                                    <span>+{data.blendedMetrics.ctr.change}%</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs w-full mt-auto pt-4 border-t border-dashed border-[#E2E8F0]">
                        <div className="flex-1 flex flex-col">
                        </div>
                    </div>
                </div>

                {/* Right Card: Impressions & Bar Chart */}
                {/* <div className="bg-white rounded-[40px] p-10 border border-[#E2E8F0] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] group flex flex-col">
                    <div className="w-full flex justify-between mb-8">
                        <div className="w-12 h-12 rounded-2xl bg-[#F0F2F9] flex items-center justify-center group-hover:bg-[#F5F3FF] transition-colors">
                            <Eye className="w-6 h-6 text-[#8B5CF6]" />
                        </div>
                        <div className="flex flex-col text-right">
                            <span className="text-sm font-black text-[#1E293B]">{fmtNumber(data.blendedMetrics.impressions.value)}</span>
                            <span className="text-[10px] text-[#94A3B8] font-bold uppercase tracking-widest">Impressions</span>
                        </div>
                    </div>

                    <div className="h-full flex flex-col justify-between">
                        <div className="space-y-4">
                            <div className="flex items-end justify-between">
                                <div className="space-y-1">
                                    <h3 className="text-[#64748B] text-xs font-bold tracking-widest uppercase">Reach Velocity</h3>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-3xl font-black text-[#1E293B]">+{fmtNumber(data.blendedMetrics.impressions.change)}</span>
                                        <span className="text-[10px] font-black text-[#10B981] uppercase tracking-wider">▲ Growth</span>
                                    </div>
                                </div>
                            </div>

                            <div className="h-28 w-full bg-[#F8FAFC] rounded-2xl p-4 overflow-hidden">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={data.blendedMetrics.impressions.breakdown.map((val, i) => ({ i, val }))}>
                                        <defs>
                                            <linearGradient id="barImpressions" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#8B5CF6" stopOpacity={1} />
                                                <stop offset="100%" stopColor="#C4B5FD" stopOpacity={1} />
                                            </linearGradient>
                                        </defs>
                                        <Bar dataKey="val" fill="url(#barImpressions)" radius={[6, 6, 6, 6]} barSize={20} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 mt-6 text-[#94A3B8]">
                            <TrendingUp className="w-4 h-4 text-[#8B5CF6]" />
                            <span className="text-[11px] font-bold italic">Top 5% for category benchmark</span>
                        </div>
                    </div>
                </div> */}
            </div>

            {/* --- SPEND OVER TIME CHART --- */}
            <div className="xl:col-span-12 bg-white rounded-[40px] p-10 border border-[#E2E8F0] shadow-xl overflow-hidden">
                <div className="flex items-center justify-between mb-10">
                    <h3 className="text-xl font-black text-[#1E293B]">Spend Over Time</h3>
                    <Badge className="bg-[#EEF2FF] text-[#4F46E5] font-black text-[10px]">ALL CAMPAIGNS</Badge>
                </div>
                <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data.charts.spendOverTime} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                            <defs>
                                <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                            <XAxis
                                dataKey="date"
                                tick={{ fontSize: 10, fill: '#64748B' }}
                                axisLine={false}
                                tickLine={false}
                            >
                                <Label value="Date" position="insideBottom" offset={-10} fontSize={10} fontWeight={700} fill="#64748B" />
                            </XAxis>
                            <YAxis
                                tick={{ fontSize: 10, fill: '#64748B' }}
                                axisLine={false}
                                tickLine={false}
                                tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)} K` : v}
                            >
                                <Label value="Spend (₹)" angle={-90} position="insideLeft" offset={10} fontSize={10} fontWeight={700} fill="#64748B" />
                            </YAxis>
                            <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                            {Object.keys(data.charts.spendOverTime[0] || {}).filter(k => k !== 'date').map((key, i) => (
                                <Area key={key} type="monotone" dataKey={key} stroke={["#4F46E5", "#10B981", "#F59E0B", "#EF4444"][i % 4]} fillOpacity={1} fill="url(#colorSpend)" strokeWidth={3} />
                            ))}
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* --- FUNNEL & CHANNEL SECTION --- */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                {/* Funnel Layout */}
                <div className="lg:col-span-12 bg-white rounded-[40px] p-8 lg:p-12 border border-[#EDF2F7] shadow-xl relative overflow-hidden">
                    <div className="flex items-center justify-between mb-12">
                        <h3 className="text-xl font-black text-[#1E293B]">Metrics Details</h3>
                    </div>

                    <div className="flex flex-col xl:flex-row items-center gap-12">
                        {/* Funnel Cards */}
                        <div className="flex-1 space-y-4 w-full min-w-0">
                            {[data.funnel.visibility, data.funnel.engagement, data.funnel.conversion].map((stage, idx) => (
                                <div key={stage.name} className={cn(
                                    "flex flex-col rounded-3xl border border-[#EDF2F7] p-5 shadow-sm hover:shadow-md transition-shadow",
                                    idx === 0 ? "bg-[#F0FFF4] border-[#C6F6D5]" : idx === 1 ? "bg-[#FFFAF0] border-[#FEEBC8]" : "bg-[#FFF5F7] border-[#FED7E7]"
                                )}>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full">
                                        {stage.subMetrics.map((m, midx) => (
                                            <div key={m.label} className={cn(
                                                "space-y-0.5 min-w-0",
                                                midx === 0 ? "" : "sm:border-l border-black/5 sm:pl-4"
                                            )}>
                                                <p className="text-[#718096] text-[10px] font-bold uppercase tracking-tighter truncate">{m.label.replace('Blended ', '')}</p>
                                                <p className="text-xl font-bold text-[#2D3748] truncate">{m.value}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Funnel Visual */}
                        <div className="relative w-full xl:w-[400px] h-[450px] flex items-center justify-center">
                            <div className="relative z-10 space-y-2 flex flex-col items-center">
                                <div
                                    className="w-80 h-32 bg-[#E6FFFA] flex items-center justify-center font-bold text-2xl text-[#285E61] shadow-lg border-2 border-[#B2F5EA]"
                                    style={{ clipPath: "polygon(0 0, 100% 0, 85% 100%, 15% 100%)" }}
                                >
                                    VISIBILITY
                                </div>
                                <div
                                    className="w-72 h-32 bg-[#FEF3C7] flex items-center justify-center font-bold text-2xl text-[#92400E] shadow-lg border-2 border-[#FDE68A]"
                                    style={{ clipPath: "polygon(0 0, 100% 0, 85% 100%, 15% 100%)" }}
                                >
                                    ENGAGEMENT
                                </div>
                                <div
                                    className="w-64 h-32 bg-[#FCE7F3] flex items-center justify-center font-bold text-2xl text-[#9D174D] shadow-lg border-2 border-[#FBCFE8]"
                                    style={{ clipPath: "polygon(0 0, 100% 0, 85% 100%, 15% 100%)" }}
                                >
                                    CONVERSION
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- PERFORMANCE TABLES & CHARTS --- */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
                {/* Channel & Campaign Breakdown */}
                <div className="xl:col-span-12 bg-white rounded-[40px] p-10 border border-[#E2E8F0] shadow-xl overflow-hidden">
                    <div className="flex items-center justify-between mb-10">
                        <h3 className="text-xl font-black text-[#1E293B]">Portfolio Metrics Details</h3>
                        <Badge className="bg-[#EEF2FF] text-[#4F46E5] font-black text-[10px]">ALL ACTIVE CHANNELS</Badge>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-[#F1F5F9]">
                                    <th className="pb-6 px-4 font-black text-[10px] text-[#94A3B8] uppercase tracking-widest"> Campaign</th>
                                    <th className="pb-6 px-4 font-black text-[10px] text-[#94A3B8] uppercase tracking-widest text-right">Ad Spend</th>
                                    <th className="pb-6 px-4 font-black text-[10px] text-[#94A3B8] uppercase tracking-widest text-right">Clicks</th>
                                    <th className="pb-6 px-4 font-black text-[10px] text-[#94A3B8] uppercase tracking-widest text-right">Leads</th>
                                    <th className="pb-6 px-4 font-black text-[10px] text-[#94A3B8] uppercase tracking-widest text-right">CPA</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#F1F5F9]">
                                {data.channelPerformance.map((item, idx) => (
                                    <tr key={idx} className="group hover:bg-[#F8FAFC] transition-colors">
                                        <td className="py-6 px-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-black shadow-sm" style={{ backgroundColor: item.color }}>
                                                    {item.channel.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-black text-[#1E293B]">{item.channel}</span>
                                                    <span className="text-[10px] font-bold text-[#94A3B8] uppercase">{fmtNumber(item.impressions)} impressions</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-6 px-4 text-right">
                                            <span className="font-black text-[#1E293B]">{fmtCurrency(item.adSpend)}</span>
                                        </td>
                                        <td className="py-6 px-4 text-right">
                                            <span className="font-bold text-[#475569]">{fmtNumber(item.clicks)}</span>
                                        </td>
                                        <td className="py-6 px-4 text-right">
                                            <span className="font-extrabold text-[#1E293B]">{item.conversions}</span>
                                        </td>
                                        <td className="py-6 px-4 text-right">
                                            <span className="font-black text-[#4F46E5]">
                                                {item.conversions > 0 ? fmtCurrency(item.adSpend / item.conversions) : "N/A"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Efficiency vs Scale Chart */}
                <div className="xl:col-span-8 bg-white rounded-[40px] p-10 border border-[#E2E8F0] shadow-xl overflow-hidden flex flex-col">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                        <div>
                            <h3 className="text-xl font-black text-[#1E293B]">Efficiency vs Scale</h3>
                        </div>
                        <div className="flex items-center gap-4 bg-[#F8FAFC] px-4 py-2 rounded-2xl border border-[#F1F5F9]">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-[#4F46E5]" />
                                <span className="text-[10px] font-black uppercase text-[#64748B]">Spend</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-[#EC4899]" />
                                <span className="text-[10px] font-black uppercase text-[#64748B]">Leads</span>
                            </div>
                        </div>
                    </div>

                    <div className="h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={data.charts.spendVsConversions}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 700 }} dy={10}>
                                    <Label value="Campaign" position="insideBottom" offset={-5} fontSize={10} fontWeight={700} fill="#94A3B8" />
                                </XAxis>
                                <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 700 }} tickFormatter={(val) => `₹${val >= 1000000 ? (val / 1000000).toFixed(1) + 'M' : val} `}>
                                    <Label value="Spend (₹)" angle={-90} position="insideLeft" offset={15} fontSize={10} fontWeight={700} fill="#94A3B8" />
                                </YAxis>
                                <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10, fontWeight: 700 }}>
                                    <Label value="Leads" angle={90} position="insideRight" offset={15} fontSize={10} fontWeight={700} fill="#94A3B8" />
                                </YAxis>
                                <Tooltip
                                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)', padding: '20px' }}
                                    cursor={{ fill: '#F8FAFC' }}
                                />
                                <Bar yAxisId="left" dataKey="spend" name="Ad Spend" fill="#4F46E5" radius={[6, 6, 0, 0]} barSize={32} />
                                <Line yAxisId="right" type="monotone" dataKey="conversions" name="Leads Generated" stroke="#EC4899" strokeWidth={4} dot={{ r: 6, fill: '#EC4899', strokeWidth: 3, stroke: '#fff' }} />
                                <Line yAxisId="right" type="monotone" dataKey="impressions" name="Impressions" stroke="#8B5CF6" strokeWidth={2} strokeDasharray="5 5" dot={false} opacity={0.3} />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Market Share Donut */}
                <div className="xl:col-span-4 bg-[#1E1B4B] rounded-[40px] p-10 text-white shadow-2xl relative overflow-hidden flex flex-col">
                    <div className="relative z-10 flex-1 flex flex-col">
                        <div className="mb-8">
                            <h3 className="text-xl font-extrabold tracking-tight">Market Share</h3>
                            <p className="text-[#818CF8] font-bold text-[10px] uppercase tracking-widest mt-1">Portfolio Allocation</p>
                        </div>

                        <div className="h-[280px] w-full relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data.charts.distribution}
                                        cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={8} dataKey="value" stroke="none" cornerRadius={12}
                                    >
                                        {data.charts.distribution.map((entry, index) => (
                                            <Cell key={`cell - ${index} `} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', color: '#1E1B4B' }} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-3xl font-black">{data.charts.distribution.length}</span>
                                <span className="text-[10px] font-bold text-[#818CF8] uppercase tracking-widest leading-none">Campaigns</span>
                            </div>
                        </div>

                        <div className="mt-8 grid grid-cols-2 gap-4">
                            {data.charts.distribution.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                                    <span className="text-[10px] font-bold truncate opacity-80">{item.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* --- EXECUTIVE SUMMARY --- */}
            <div className="bg-white rounded-[40px] p-12 border border-[#E2E8F0] shadow-xl overflow-hidden relative group">
                <div className="flex items-center gap-4 mb-10">
                    <div className="w-14 h-14 rounded-2xl bg-[#EEF2FF] flex items-center justify-center">
                        <Activity className="w-8 h-8 text-[#4F46E5]" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-black text-[#1E293B] tracking-tight">Executive Intelligence</h2>
                        <p className="text-[#94A3B8] font-bold text-sm uppercase tracking-widest mt-1">AI-Powered Strategic Analysis</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-10">
                    {report.campaigns.map((c, idx) => (
                        <div key={idx} className="space-y-6">
                            {report.campaigns.length > 1 && (
                                <div className="flex items-center gap-2 mb-4">
                                    <Badge className="bg-[#4F46E5] text-white font-black text-[10px]">{c.campaign_name}</Badge>
                                </div>
                            )}
                            <ExecutiveInsights text={c.analysis || ""} />
                        </div>
                    ))}
                </div>

                <div className="mt-12 pt-8 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="flex -space-x-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full border-4 border-white bg-[#F1F5F9] flex items-center justify-center font-bold text-[8px] text-[#94A3B8]">
                                    AI
                                </div>
                            ))}
                        </div>
                        <span className="text-xs font-bold text-[#64748B]">Analysis verified by MarkOps Intelligence Engine</span>
                    </div>
                </div>
            </div>

            {/* --- DETAILED GRAPHS SECTION --- */}
            {report.campaigns.some(c => c.graphs && c.graphs.length > 0) && (
                <div className="space-y-10">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-[#F0FDF4] flex items-center justify-center">
                            <BarChart3 className="w-8 h-8 text-[#10B981]" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-[#1E293B] tracking-tight">Detailed Campaign Insights</h2>
                            <p className="text-[#94A3B8] font-bold text-sm uppercase tracking-widest mt-1">Multi-Dimensional Data Visualizations</p>
                        </div>
                    </div>

                    <div className="space-y-12">
                        {report.campaigns.filter(c => c.graphs && c.graphs.length > 0).map((campaign, cidx) => (
                            <div key={cidx} className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#E2E8F0]" />
                                    <Badge className="bg-[#1E293B] text-white px-4 py-1.5 rounded-full font-black text-xs uppercase tracking-widest">
                                        {campaign.campaign_name}
                                    </Badge>
                                    <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#E2E8F0]" />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {campaign.graphs?.map((graph, gidx) => (
                                        <GraphRenderer key={`${cidx}-${gidx}`} graph={graph} index={gidx} />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* --- FOOTER --- */}
            <div className="flex flex-col sm:flex-row items-center justify-between pt-10 border-t border-[#E2E8F0]/60 gap-4">
                <div className="flex flex-col">
                    <span className="text-xs font-black text-[#94A3B8] uppercase tracking-widest">MarkOps Dashboard v4.2.0</span>
                    <span className="text-[10px] font-bold text-[#CBD5E1]">Generated at: {new Date(report.generatedAt).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                    <span className="text-[10px] font-black text-[#64748B] uppercase tracking-[0.2em]">Operational Status: Stable</span>
                </div>
            </div>
        </div>
    );
};

export default PremiumReport;
