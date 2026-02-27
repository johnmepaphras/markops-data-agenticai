import { useState, useEffect } from "react";
import { format, subDays } from "date-fns";
import {
  Calendar as CalendarIcon,
  Loader2,
  Check,
  Download,
  Mail,
  Search,
  ChevronRight,
  BarChart2,
  MousePointer,
  DollarSign,
  TrendingUp,
  Users,
  Target,
  Hash,
  Tag,
  FileText,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ReportTemplate } from "@/lib/reports-data";
import { ReportContent } from "@/services/report.service";
import { ReportViewModal } from "@/components/reports/ReportViewModal";
import { cn } from "@/lib/utils";
import { ReportService } from "@/services/report.service";
import { DashboardService } from "@/services/dashboard.service";
import { generateWordDocument, downloadDocument } from "@/utils/word-generator";

interface GenerateReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: ReportTemplate | null;
  onGenerate: (options: any) => void;
}

type GenerationStep = 'options' | 'generating' | 'complete';

// Metric pills definition - mirrors the reference image style
const METRIC_PILLS = [
  { label: "Impressions", icon: BarChart2, color: "from-emerald-400 to-teal-400", border: "border-emerald-400/50" },
  { label: "Clicks", icon: MousePointer, color: "from-emerald-400 to-teal-400", border: "border-emerald-400/50" },
  { label: "Ad Spend", icon: DollarSign, color: "from-blue-500 to-indigo-500", border: "border-blue-400/60" },
  { label: "CTR", icon: TrendingUp, color: "from-blue-500 to-indigo-500", border: "border-blue-400/60" },
  { label: "CPC", icon: DollarSign, color: "from-blue-500 to-indigo-500", border: "border-blue-400/60" },
  { label: "Leads", icon: Users, color: "from-violet-500 to-purple-500", border: "border-violet-400/60" },
  { label: "Campaign Name", icon: Hash, color: "from-violet-500 to-purple-500", border: "border-violet-400/60" },
  { label: "Ad Name", icon: Tag, color: "from-blue-500 to-indigo-500", border: "border-blue-400/60" },
  { label: "Conversions", icon: Target, color: "from-violet-500 to-purple-500", border: "border-violet-400/60" },
  { label: "ROAS", icon: TrendingUp, color: "from-emerald-400 to-teal-400", border: "border-emerald-400/50" },
];

const USE_CASES = ["Campaign Analysis", "Performance Review", "Budget Optimization", "Lead Attribution"];

export function GenerateReportModal({
  open,
  onOpenChange,
  template,
  onGenerate,
}: GenerateReportModalProps) {
  const [step, setStep] = useState<GenerationStep>('options');
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [generatedBlob, setGeneratedBlob] = useState<Blob | null>(null);
  const [reportData, setReportData] = useState<ReportContent | null>(null);
  const [showViewer, setShowViewer] = useState(false);
  const [reportFormat, setReportFormat] = useState<'pdf' | 'docx' | 'xl'>('xl');

  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [selectedCampaignKeys, setSelectedCampaignKeys] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingCampaigns, setIsLoadingCampaigns] = useState(false);

  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });

  useEffect(() => {
    if (open) {
      loadCampaigns();
    }
  }, [open]);

  const loadCampaigns = async () => {
    setIsLoadingCampaigns(true);
    try {
      const res = await DashboardService.getCampaigns({
        start_date: format(subDays(new Date(), 90), "yyyy-MM-dd"),
        end_date: format(new Date(), "yyyy-MM-dd"),
      });
      setCampaigns(res.data || []);
    } catch (err) {
      console.error("Failed to load campaigns", err);
    } finally {
      setIsLoadingCampaigns(false);
    }
  };

  // Build a map of uniqueKey -> campaign info for the API payload
  const campaignMap = campaigns.reduce((acc, c, idx) => {
    const uniqueKey = `${c.campaign_id}-${c.filters?.start_date || idx}`;
    acc[uniqueKey] = { campaign_id: c.campaign_id, campaign_name: c.campaign_name };
    return acc;
  }, {} as Record<string, { campaign_id: string; campaign_name: string }>);

  const handleGenerate = async () => {
    if (selectedCampaignKeys.length === 0) return;

    setStep('generating');
    setProgress(5);
    setProgressMessage('Connecting to AI...');

    try {
      const data = await ReportService.generateReportData(
        {
          campaignIds: selectedCampaignKeys,
          campaignMap,
          dateRange,
          format: reportFormat,
        },
        (pct, msg) => {
          setProgress(pct);
          setProgressMessage(msg);
        }
      );

      setReportData(data);
      setProgress(96);
      setProgressMessage("Generating Word document...");

      const blob = await generateWordDocument(data);
      setGeneratedBlob(blob);

      setProgress(100);
      setProgressMessage("Done!");
      setStep('complete');

      onGenerate({ templateId: template?.id, dateRange, format: reportFormat, campaignIds: selectedCampaignKeys });
    } catch (err) {
      console.error("Generation failed", err);
      setStep('options');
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

  const handleDownload = () => {
    if (generatedBlob) {
      if (reportFormat === 'xl') {
        const summary = reportData.summaryMetrics ? [
          [formatCsvValue("EXECUTIVE PERFORMANCE SUMMARY")],
          ["Total Spend", "Total Leads", "Avg CAC"].map(formatCsvValue),
          [
            formatCurrency(reportData.summaryMetrics.total_spend || 0),
            reportData.summaryMetrics.total_leads || 0,
            formatCurrency(reportData.summaryMetrics.cac || 0)
          ].map(formatCsvValue),
          []
        ] : [];

        const graphDataRows: any[][] = [];
        reportData.campaigns.forEach(c => {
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

        const csvContent = reportData ? [
          ...summary,
          ["DETAILED CAMPAIGN PERFORMANCE"].map(formatCsvValue),
          ["Campaign Name", "ID", "Platform", "Spend (₹)", "Leads", "CTR (%)", "CPC (₹)", "Conv. Rate (%)", "ROAS", "CAC (₹)", "CPM (₹)", "AOV (₹)", "Analysis"].map(formatCsvValue),
          ...reportData.campaigns.map(c => [
            c.campaign_name,
            c.campaign_id,
            c.source_type || 'N/A',
            c.metrics.total_spend || 0,
            c.metrics.total_leads || 0,
            c.metrics.ctr || 0,
            c.metrics.cpc || c.metrics.cost_per_click || 0,
            c.metrics.conversion_rate || 0,
            c.metrics.roas || 0,
            c.metrics.cac || 0,
            c.metrics.cpm || 0,
            c.metrics.aov || 0,
            c.analysis || ""
          ].map(formatCsvValue)),
          [],
          [formatCsvValue("AGGREGATED AI ANALYSIS SUMMARY")],
          [formatCsvValue(reportData.response || "")],
          ...graphDataRows
        ].map(row => row.join(",")).join("\n") : "";

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `${template?.name?.replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
      }
      const ext = reportFormat === 'pdf' ? 'docx' : 'docx'; // default to docx
      const fileName = `${template?.name?.replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd')}.${ext}`;
      downloadDocument(generatedBlob, fileName);
    }
  };

  const handleSaveToBackend = async () => {
    if (!generatedBlob) return;
    setIsSaving(true);
    try {
      const fileName = `${template?.name?.replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd')}.docx`;
      const url = await ReportService.saveReportBlob(generatedBlob, fileName);
      setDownloadUrl(url);
    } catch (err) {
      console.error("Save failed", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setTimeout(() => {
      setStep('options');
      setProgress(0);
      setProgressMessage('');
      setGeneratedBlob(null);
      setReportData(null);
      setDownloadUrl(null);
      setSelectedCampaignKeys([]);
    }, 200);
  };

  const filteredCampaigns = campaigns.filter(c =>
    c.campaign_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleCampaign = (uniqueKey: string) => {
    setSelectedCampaignKeys(prev =>
      prev.includes(uniqueKey) ? prev.filter(k => k !== uniqueKey) : [...prev, uniqueKey]
    );
  };

  if (!template) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col p-0">
          {/* Header */}
          <DialogHeader className="px-6 pt-5 pb-4 border-b bg-muted/30">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <FileText className="w-5 h-5 text-primary" />
              {step === 'complete' ? 'Report Generated!' : `Generate: ${template.name}`}
            </DialogTitle>
            {step === 'options' && (
              <DialogDescription className="text-sm">
                Select campaigns and date range, then generate your AI-powered report.
              </DialogDescription>
            )}
          </DialogHeader>

          <ScrollArea className="flex-1 overflow-y-auto">
            {/* ── OPTIONS STEP ─────────────────────────────────────── */}
            {step === 'options' && (
              <div className="p-6 space-y-6">

                {/* Metrics & Dimensions — pills section */}
                <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
                  {/* Data Source */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                      Suggested data sources
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border bg-card text-sm font-medium shadow-sm">
                        <span className="text-blue-600 font-bold text-base leading-none">∞</span>
                        Campaign Ads
                      </span>
                    </div>
                  </div>

                  {/* Use Cases */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                      Use cases
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {USE_CASES.map(uc => (
                        <span key={uc} className="px-3 py-1 rounded-full border text-xs font-medium bg-card text-foreground shadow-sm">
                          {uc}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Metrics */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                      Metrics &amp; dimensions included
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {METRIC_PILLS.map((m) => {
                        const Icon = m.icon;
                        return (
                          <span
                            key={m.label}
                            className={cn(
                              "flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium bg-card shadow-sm",
                              m.border
                            )}
                          >
                            <span className={cn("inline-flex items-center justify-center w-4 h-4 rounded-full bg-gradient-to-br text-white", m.color)}>
                              <Icon className="w-2.5 h-2.5" />
                            </span>
                            {m.label}
                          </span>
                        );
                      })}
                    </div>
                    <p className="text-xs text-muted-foreground mt-3">
                      MarkOps AI will analyze and generate insights across these dimensions.
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Date Range + Format */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Date Range</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal text-sm h-9"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                          {dateRange.from && dateRange.to ? (
                            `${format(dateRange.from, "MMM d")} – ${format(dateRange.to, "MMM d, yyyy")}`
                          ) : (
                            <span className="text-muted-foreground">Pick a date range</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          initialFocus
                          mode="range"
                          defaultMonth={dateRange?.from}
                          selected={dateRange}
                          onSelect={(range) => {
                            if (range?.from && range?.to) {
                              setDateRange({ from: range.from, to: range.to });
                            }
                          }}
                          numberOfMonths={2}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Output Format</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["xl", "docx", "pdf"] as const).map(f => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setReportFormat(f)}
                          className={cn(
                            "h-9 rounded-lg border text-[10px] font-black tracking-widest transition-all flex flex-col items-center justify-center leading-none",
                            reportFormat === f
                              ? "border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm"
                              : "border-border bg-card hover:bg-accent text-foreground"
                          )}
                        >
                          <span className="uppercase">{f === 'xl' ? 'Excel' : f === 'docx' ? 'Word' : 'PDF'}</span>
                          {f === 'xl' && <span className="text-[8px] opacity-60 font-bold mt-0.5">(.CSV)</span>}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Campaign Selection */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">
                      Select Campaigns
                      {selectedCampaignKeys.length > 0 && (
                        <Badge variant="secondary" className="ml-2 text-xs">
                          {selectedCampaignKeys.length} selected
                        </Badge>
                      )}
                    </Label>
                    {selectedCampaignKeys.length > 0 && (
                      <button
                        className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                        onClick={() => setSelectedCampaignKeys([])}
                      >
                        Clear all
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search campaigns..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 h-9 text-sm"
                    />
                  </div>

                  <ScrollArea className="h-[220px] w-full border rounded-xl bg-muted/20">
                    <div className="p-2 space-y-1">
                      {isLoadingCampaigns ? (
                        <div className="flex items-center justify-center h-40 gap-2 text-muted-foreground text-sm">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Loading campaigns...
                        </div>
                      ) : filteredCampaigns.length === 0 ? (
                        <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
                          No campaigns found
                        </div>
                      ) : (
                        filteredCampaigns.map((c, idx) => {
                          const uniqueKey = `${c.campaign_id}-${c.filters?.start_date || idx}`;
                          const isSelected = selectedCampaignKeys.includes(uniqueKey);
                          return (
                            <div
                              key={uniqueKey}
                              className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all select-none",
                                isSelected
                                  ? "bg-primary/10 border border-primary/20 text-primary"
                                  : "hover:bg-accent border border-transparent"
                              )}
                              onClick={() => toggleCampaign(uniqueKey)}
                            >
                              <Checkbox
                                checked={isSelected}
                                className={cn(isSelected && "border-primary")}
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{c.campaign_name}</p>
                                <p className="text-[10px] text-muted-foreground">
                                  ID: {c.campaign_id}
                                  {c.filters?.start_date && ` · ${c.filters.start_date} – ${c.filters.end_date}`}
                                </p>
                              </div>
                              {isSelected && <Check className="w-4 h-4 flex-shrink-0" />}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </ScrollArea>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-1">
                  <Button variant="outline" className="flex-1" onClick={handleClose}>
                    Cancel
                  </Button>
                  <Button
                    className="flex-1 gap-2"
                    onClick={handleGenerate}
                    disabled={selectedCampaignKeys.length === 0}
                  >
                    Generate Report
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* ── GENERATING STEP ──────────────────────────────────── */}
            {step === 'generating' && (
              <div className="py-16 px-6 space-y-8 max-w-sm mx-auto flex flex-col items-center">
                <div className="relative w-24 h-24">
                  <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" />
                  <div className="relative w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                    <Loader2 className="w-10 h-10 text-primary animate-spin" />
                  </div>
                </div>
                <div className="text-center space-y-1 w-full">
                  <h3 className="font-semibold text-lg">Generating AI Report</h3>
                  <p className="text-sm text-muted-foreground">{progressMessage}</p>
                </div>
                <div className="w-full space-y-2">
                  <Progress value={progress} className="h-2" />
                  <p className="text-right text-xs text-muted-foreground font-mono">{progress}%</p>
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {METRIC_PILLS.slice(0, 5).map(m => (
                    <Badge key={m.label} variant="outline" className="text-xs animate-pulse">
                      {m.label}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* ── COMPLETE STEP ───────────────────────────────────── */}
            {step === 'complete' && (
              <div className="py-10 px-6 space-y-8 max-w-md mx-auto">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center animate-in zoom-in duration-300">
                    <Check className="w-10 h-10 text-green-500" />
                  </div>
                  <div className="text-center space-y-1">
                    <h3 className="text-xl font-bold">Report Ready!</h3>
                    <p className="text-sm text-muted-foreground">
                      AI-powered report for <strong>{selectedCampaignKeys.length} campaign{selectedCampaignKeys.length !== 1 ? 's' : ''}</strong> is ready to download.
                    </p>
                    {reportData && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(reportData.generatedAt), "MMM d, yyyy 'at' h:mm a")}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <Button
                    className="w-full h-12 text-base shadow-lg gap-2"
                    onClick={() => setShowViewer(true)}
                  >
                    <FileText className="w-5 h-5" />
                    View Full Report
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    onClick={handleDownload}
                  >
                    <Download className="w-4 h-4" />
                    {reportFormat === 'xl' ? 'Download Excel (.csv)' : 'Download Word (.docx)'}
                  </Button>

                  <div className="p-4 rounded-xl border bg-muted/30 border-dashed space-y-3">
                    <p className="text-xs text-center text-muted-foreground uppercase tracking-wider font-semibold">
                      Cloud Storage &amp; Sharing
                    </p>

                    {downloadUrl ? (
                      <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                        <div className="flex items-center gap-2">
                          <Input
                            readOnly
                            value={downloadUrl}
                            className="h-8 bg-muted/50 font-mono text-[10px]"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigator.clipboard.writeText(downloadUrl)}
                          >
                            Copy
                          </Button>
                        </div>
                        <p className="text-[10px] text-center text-muted-foreground italic">
                          Anyone with this link can download the report.
                        </p>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={handleSaveToBackend}
                        disabled={isSaving}
                      >
                        {isSaving ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Mail className="w-4 h-4 mr-2" />
                        )}
                        Save to Cloud &amp; Get Shareable Link
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex justify-center">
                  <Button variant="ghost" size="sm" onClick={handleClose}>
                    Back to Dashboard
                  </Button>
                </div>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <ReportViewModal
        open={showViewer}
        onOpenChange={setShowViewer}
        report={reportData}
        blob={generatedBlob}
        templateName={template?.name}
      />
    </>);
}
