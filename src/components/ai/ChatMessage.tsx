import { useState } from "react";
import { format } from "date-fns";
import { 
  Sparkles, 
  ThumbsUp, 
  ThumbsDown, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Pause, 
  Pencil, 
  FileText, 
  FileSpreadsheet, 
  File,
  ChevronDown,
  ChevronUp,
  Download,
  Share2,
  BarChart3,
  Target,
  DollarSign,
  Eye,
  MousePointer,
} from "lucide-react";
import { Message, RichContent, UploadedFile } from "@/lib/ai-chat-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileIcon = (fileName: string) => {
  if (fileName.endsWith('.pdf')) return FileText;
  if (fileName.endsWith('.csv') || fileName.endsWith('.xls') || fileName.endsWith('.xlsx')) return FileSpreadsheet;
  return File;
};

// Mock data for inline report
const mockFullReportData = {
  summary: {
    period: "Jan 1 - Jan 31, 2026",
    totalSpend: "$45,280",
    totalImpressions: "1.2M",
    totalClicks: "48,350",
    totalConversions: "2,847",
    avgCTR: "4.03%",
    avgCPA: "$15.90",
    roas: "4.2x",
  },
  performanceByWeek: [
    { week: "Week 1", spend: 10200, conversions: 580, cpa: 17.59 },
    { week: "Week 2", spend: 11500, conversions: 720, cpa: 15.97 },
    { week: "Week 3", spend: 12800, conversions: 890, cpa: 14.38 },
    { week: "Week 4", spend: 10780, conversions: 657, cpa: 16.41 },
  ],
  channelBreakdown: [
    { name: "Meta", value: 38, color: "#3b82f6" },
    { name: "Google", value: 32, color: "#22c55e" },
    { name: "LinkedIn", value: 18, color: "#0ea5e9" },
    { name: "TikTok", value: 12, color: "#ec4899" },
  ],
  topPerformers: [
    { campaign: "Brand Awareness Q4", spend: "$12,450", conversions: 892, cpa: "$13.96", roas: "5.2x" },
    { campaign: "Retargeting - Cart", spend: "$8,920", conversions: 723, cpa: "$12.34", roas: "6.1x" },
    { campaign: "Lead Gen Enterprise", spend: "$15,200", conversions: 847, cpa: "$17.95", roas: "3.8x" },
  ],
};

const mockCampaignDetails = [
  {
    name: "Brand Awareness Q4",
    status: "Active",
    platform: "Meta",
    budget: "$15,000",
    spent: "$12,450",
    impressions: "425,000",
    clicks: "18,275",
    ctr: "4.30%",
    conversions: 892,
    cpa: "$13.96",
    roas: "5.2x",
    trend: "up" as const,
  },
  {
    name: "Retargeting - Cart Abandon",
    status: "Active",
    platform: "Google",
    budget: "$10,000",
    spent: "$8,920",
    impressions: "187,000",
    clicks: "9,350",
    ctr: "5.00%",
    conversions: 723,
    cpa: "$12.34",
    roas: "6.1x",
    trend: "up" as const,
  },
  {
    name: "Lead Gen - Enterprise",
    status: "Active",
    platform: "LinkedIn",
    budget: "$20,000",
    spent: "$15,200",
    impressions: "312,500",
    clicks: "12,500",
    ctr: "4.00%",
    conversions: 847,
    cpa: "$17.95",
    roas: "3.8x",
    trend: "neutral" as const,
  },
  {
    name: "Product Launch - Beta",
    status: "Paused",
    platform: "TikTok",
    budget: "$8,000",
    spent: "$5,710",
    impressions: "275,500",
    clicks: "8,225",
    ctr: "2.99%",
    conversions: 385,
    cpa: "$14.83",
    roas: "2.9x",
    trend: "down" as const,
  },
];

interface ChatMessageProps {
  message: Message;
  onAction?: (action: string) => void;
  onFeedback?: (messageId: string, feedback: 'positive' | 'negative') => void;
  isStreaming?: boolean;
}

export function ChatMessage({ message, onAction, onFeedback, isStreaming }: ChatMessageProps) {
  const [showFullReport, setShowFullReport] = useState(false);
  const [showCampaignDetails, setShowCampaignDetails] = useState(false);
  
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';
  const hasFileAttachments = message.attachments && message.attachments.length > 0;

  const handleInlineAction = (action: string) => {
    if (action === 'generate-report') {
      setShowFullReport(!showFullReport);
      setShowCampaignDetails(false);
    } else if (action === 'view-campaigns') {
      setShowCampaignDetails(!showCampaignDetails);
      setShowFullReport(false);
    } else {
      onAction?.(action);
    }
  };

  const handleExportReport = () => {
    toast({
      title: "Report Exported",
      description: "Your full report has been downloaded as PDF.",
    });
  };

  const handleShareReport = () => {
    toast({
      title: "Share Link Copied",
      description: "Report link copied to clipboard.",
    });
  };

  if (isSystem) {
    return (
      <div className="flex justify-center">
        <span className="text-sm text-muted-foreground italic">{message.content}</span>
      </div>
    );
  }

  return (
    <div className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4 text-primary-foreground" />
        </div>
      )}
      
      <div className={cn("max-w-[85%] space-y-3", isUser && "order-first")}>
        {/* User message bubble */}
        {isUser && (
          <div className="p-4 rounded-2xl bg-primary text-primary-foreground rounded-br-md">
            {/* Attached Files */}
            {message.attachments && message.attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3 pb-3 border-b border-primary-foreground/20">
                {message.attachments.map((file) => {
                  const FileIcon = getFileIcon(file.name);
                  return (
                    <div
                      key={file.id}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary-foreground/20"
                    >
                      <FileIcon className="w-4 h-4" />
                      <div className="flex flex-col">
                        <span className="text-sm font-medium truncate max-w-[150px]">
                          {file.name}
                        </span>
                        <span className="text-[10px] opacity-80">
                          {formatFileSize(file.size)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="text-sm leading-relaxed whitespace-pre-wrap">
              {message.content}
            </div>
          </div>
        )}

        {/* Assistant message */}
        {!isUser && (
          <div className="space-y-3">
            {/* Text content with highlighted values */}
            <div className="p-4 rounded-2xl bg-secondary/80 border border-border/50 rounded-bl-md">
              <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border/30">
                <span className="text-sm font-medium text-foreground">AI Assistant</span>
                {isStreaming && (
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                  </span>
                )}
              </div>
              
              <div className="text-sm leading-relaxed whitespace-pre-wrap">
                {/* Parse content for highlighted values */}
                {message.content.split(/(\d+\.?\d*%|\$\d+[\d,.]*)/).map((part, idx) => {
                  if (/^\d+\.?\d*%$/.test(part) || /^\$\d+[\d,.]*$/.test(part)) {
                    return (
                      <span key={idx} className="text-primary font-semibold">
                        {part}
                      </span>
                    );
                  }
                  return part;
                })}
              </div>
            </div>

            {/* Rich Content */}
            {message.richContent && (
              <RichContentDisplay 
                content={message.richContent} 
                onAction={handleInlineAction}
                showFullReport={showFullReport}
                showCampaignDetails={showCampaignDetails}
                hasFileAttachments={hasFileAttachments}
                onExportReport={handleExportReport}
                onShareReport={handleShareReport}
              />
            )}

            {/* Action Buttons & Feedback Row */}
            <div className="flex items-center justify-between">
              {message.richContent?.actions && message.richContent.actions.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {message.richContent.actions.map((action, idx) => (
                    <Button
                      key={idx}
                      variant={
                        (action.action === 'generate-report' && showFullReport) ||
                        (action.action === 'view-campaigns' && showCampaignDetails)
                          ? "default"
                          : "outline"
                      }
                      size="sm"
                      onClick={() => handleInlineAction(action.action)}
                      className="gap-1"
                    >
                      {action.action === 'pause-campaign' && <Pause className="w-3 h-3" />}
                      {action.action === 'adjust-bids' && <Pencil className="w-3 h-3" />}
                      {action.action === 'generate-report' && <BarChart3 className="w-3 h-3" />}
                      {action.action === 'view-campaigns' && <Target className="w-3 h-3" />}
                      {action.label}
                      {(action.action === 'generate-report' || action.action === 'view-campaigns') && (
                        showFullReport || showCampaignDetails ? 
                          <ChevronUp className="w-3 h-3 ml-1" /> : 
                          <ChevronDown className="w-3 h-3 ml-1" />
                      )}
                    </Button>
                  ))}
                </div>
              )}

              {onFeedback && (
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-7 w-7",
                      message.feedback === 'positive' && "text-success"
                    )}
                    onClick={() => onFeedback(message.id, 'positive')}
                  >
                    <ThumbsUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-7 w-7",
                      message.feedback === 'negative' && "text-destructive"
                    )}
                    onClick={() => onFeedback(message.id, 'negative')}
                  >
                    <ThumbsDown className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Timestamp */}
        <div className={cn("flex items-center gap-2", isUser ? "justify-end" : "justify-start")}>
          <span className="text-xs text-muted-foreground">
            {format(new Date(message.timestamp), 'h:mm a')}
          </span>
        </div>
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 text-xs font-medium">
          You
        </div>
      )}
    </div>
  );
}

function RichContentDisplay({ 
  content, 
  onAction,
  showFullReport,
  showCampaignDetails,
  hasFileAttachments,
  onExportReport,
  onShareReport,
}: { 
  content: RichContent; 
  onAction?: (action: string) => void;
  showFullReport?: boolean;
  showCampaignDetails?: boolean;
  hasFileAttachments?: boolean;
  onExportReport?: () => void;
  onShareReport?: () => void;
}) {
  return (
    <div className="space-y-3">
      {/* Metrics Grid */}
      {content.metrics && content.metrics.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {content.metrics.map((metric, idx) => (
            <Card key={idx} className="p-3 bg-background/50">
              <div className="text-xs text-muted-foreground mb-1">{metric.label}</div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold">{metric.value}</span>
                {metric.change !== undefined && (
                  <Badge 
                    variant={metric.trend === 'up' ? 'default' : metric.trend === 'down' ? 'destructive' : 'secondary'}
                    className="text-xs"
                  >
                    {metric.trend === 'up' && <TrendingUp className="w-3 h-3 mr-1" />}
                    {metric.trend === 'down' && <TrendingDown className="w-3 h-3 mr-1" />}
                    {metric.trend === 'neutral' && <Minus className="w-3 h-3 mr-1" />}
                    {metric.change > 0 ? '+' : ''}{metric.change}%
                  </Badge>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Chart */}
      {content.chartData && content.chartData.length > 0 && (
        <Card className="p-4 bg-background/50">
          <div className="h-[150px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={content.chartData}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }} 
                />
                <Bar dataKey="previous" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* Comparison Table */}
      {content.comparison && (
        <Card className="p-4 bg-background/50 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 font-medium">Platform</th>
                {Object.keys(content.comparison.items[0].metrics).map(key => (
                  <th key={key} className="text-right py-2 font-medium capitalize">{key}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {content.comparison.items.map((item, idx) => (
                <tr key={idx} className="border-b border-border/50 last:border-0">
                  <td className="py-2 font-medium">{item.name}</td>
                  {Object.values(item.metrics).map((value, vIdx) => (
                    <td key={vIdx} className="text-right py-2">{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Generic Table - Campaign Performance from uploaded file */}
      {content.table && (
        <Card className="p-4 bg-background/50 overflow-x-auto">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">Campaign Performance</span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {content.table.headers.map((header, idx) => (
                  <th key={idx} className={cn("py-2 font-medium", idx === 0 ? "text-left" : "text-right")}>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {content.table.rows.map((row, rIdx) => (
                <tr key={rIdx} className="border-b border-border/50 last:border-0">
                  {row.map((cell, cIdx) => (
                    <td 
                      key={cIdx} 
                      className={cn(
                        "py-2", 
                        cIdx === 0 ? "text-left font-medium" : "text-right",
                      )}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Recommendations */}
      {content.recommendations && content.recommendations.length > 0 && (
        <Card className="p-4 bg-background/50">
          <div className="text-sm font-medium mb-2">💡 Recommendations</div>
          <ul className="space-y-2">
            {content.recommendations.map((rec, idx) => (
              <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span dangerouslySetInnerHTML={{ __html: rec.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Inline Full Report */}
      {showFullReport && hasFileAttachments && (
        <InlineFullReport 
          data={mockFullReportData} 
          onExport={onExportReport}
          onShare={onShareReport}
        />
      )}

      {/* Inline Campaign Details */}
      {showCampaignDetails && hasFileAttachments && (
        <InlineCampaignDetails campaigns={mockCampaignDetails} />
      )}
    </div>
  );
}

function InlineFullReport({ 
  data, 
  onExport, 
  onShare 
}: { 
  data: typeof mockFullReportData;
  onExport?: () => void;
  onShare?: () => void;
}) {
  return (
    <Card className="bg-gradient-to-br from-background to-muted/30 border-primary/20 overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent">
              <BarChart3 className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <CardTitle className="text-base">Full Marketing Report</CardTitle>
              <p className="text-xs text-muted-foreground">{data.summary.period}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onExport}>
              <Download className="w-3.5 h-3.5 mr-1" />
              Export
            </Button>
            <Button size="sm" onClick={onShare} className="bg-gradient-to-r from-primary to-accent hover:opacity-90">
              <Share2 className="w-3.5 h-3.5 mr-1" />
              Share
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        {/* Summary Metrics */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "Total Spend", value: data.summary.totalSpend, icon: DollarSign, color: "from-emerald-500 to-teal-500" },
            { label: "Impressions", value: data.summary.totalImpressions, icon: Eye, color: "from-blue-500 to-indigo-500" },
            { label: "Conversions", value: data.summary.totalConversions, icon: Target, color: "from-violet-500 to-purple-500" },
            { label: "ROAS", value: data.summary.roas, icon: TrendingUp, color: "from-orange-500 to-amber-500" },
          ].map((metric, idx) => (
            <div key={idx} className="relative p-3 rounded-lg bg-background/80 border border-border/50 overflow-hidden">
              <div className={`absolute inset-0 bg-gradient-to-br ${metric.color} opacity-5`} />
              <div className="relative">
                <div className={`p-1.5 rounded-md bg-gradient-to-br ${metric.color} w-fit mb-2`}>
                  <metric.icon className="w-3 h-3 text-primary-foreground" />
                </div>
                <p className="text-lg font-bold">{metric.value}</p>
                <p className="text-[10px] text-muted-foreground">{metric.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Performance Chart */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="p-3 bg-background/50">
            <p className="text-xs font-medium mb-2">Weekly Performance</p>
            <div className="h-[120px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.performanceByWeek}>
                  <defs>
                    <linearGradient id="convGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="week" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                      fontSize: '11px'
                    }} 
                  />
                  <Area type="monotone" dataKey="conversions" stroke="hsl(var(--primary))" fill="url(#convGradient)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-3 bg-background/50">
            <p className="text-xs font-medium mb-2">Channel Breakdown</p>
            <div className="h-[120px] flex items-center">
              <ResponsiveContainer width="50%" height="100%">
                <PieChart>
                  <Pie
                    data={data.channelBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={25}
                    outerRadius={45}
                    dataKey="value"
                  >
                    {data.channelBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-1.5">
                {data.channelBreakdown.map((channel, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: channel.color }} />
                    <span>{channel.name}</span>
                    <span className="font-medium">{channel.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Top Performers */}
        <Card className="p-3 bg-background/50">
          <p className="text-xs font-medium mb-2">Top Performing Campaigns</p>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-1.5 font-medium">Campaign</th>
                <th className="text-right py-1.5 font-medium">Spend</th>
                <th className="text-right py-1.5 font-medium">Conv.</th>
                <th className="text-right py-1.5 font-medium">CPA</th>
                <th className="text-right py-1.5 font-medium">ROAS</th>
              </tr>
            </thead>
            <tbody>
              {data.topPerformers.map((campaign, idx) => (
                <tr key={idx} className="border-b border-border/30 last:border-0">
                  <td className="py-1.5 font-medium">{campaign.campaign}</td>
                  <td className="text-right py-1.5">{campaign.spend}</td>
                  <td className="text-right py-1.5">{campaign.conversions}</td>
                  <td className="text-right py-1.5">{campaign.cpa}</td>
                  <td className="text-right py-1.5 text-success font-medium">{campaign.roas}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </CardContent>
    </Card>
  );
}

function InlineCampaignDetails({ campaigns }: { campaigns: typeof mockCampaignDetails }) {
  return (
    <Card className="bg-gradient-to-br from-background to-muted/30 border-primary/20 overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gradient-to-br from-accent to-primary">
            <Target className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <CardTitle className="text-base">Campaign Details</CardTitle>
            <p className="text-xs text-muted-foreground">{campaigns.length} campaigns from report</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4 space-y-3">
        {campaigns.map((campaign, idx) => (
          <Card key={idx} className="p-3 bg-background/80 border-border/50">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-sm">{campaign.name}</h4>
                  <Badge 
                    variant={campaign.status === 'Active' ? 'default' : 'secondary'}
                    className="text-[10px] h-5"
                  >
                    {campaign.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{campaign.platform}</p>
              </div>
              <div className="flex items-center gap-1">
                {campaign.trend === 'up' && <TrendingUp className="w-4 h-4 text-success" />}
                {campaign.trend === 'down' && <TrendingDown className="w-4 h-4 text-destructive" />}
                {campaign.trend === 'neutral' && <Minus className="w-4 h-4 text-muted-foreground" />}
              </div>
            </div>
            
            <div className="grid grid-cols-5 gap-2 text-xs">
              <div className="text-center p-2 rounded bg-muted/50">
                <p className="text-muted-foreground mb-0.5">Spent</p>
                <p className="font-semibold">{campaign.spent}</p>
                <p className="text-[10px] text-muted-foreground">of {campaign.budget}</p>
              </div>
              <div className="text-center p-2 rounded bg-muted/50">
                <p className="text-muted-foreground mb-0.5">Impressions</p>
                <p className="font-semibold">{campaign.impressions}</p>
              </div>
              <div className="text-center p-2 rounded bg-muted/50">
                <p className="text-muted-foreground mb-0.5">CTR</p>
                <p className="font-semibold">{campaign.ctr}</p>
              </div>
              <div className="text-center p-2 rounded bg-muted/50">
                <p className="text-muted-foreground mb-0.5">CPA</p>
                <p className="font-semibold">{campaign.cpa}</p>
              </div>
              <div className="text-center p-2 rounded bg-primary/10">
                <p className="text-muted-foreground mb-0.5">ROAS</p>
                <p className="font-semibold text-primary">{campaign.roas}</p>
              </div>
            </div>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}