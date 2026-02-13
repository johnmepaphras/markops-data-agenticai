import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  PanelLeftClose,
  PanelLeft,
  Download,
  Share2,
  TrendingUp,
  TrendingDown,
  ArrowLeft,
  Zap,
  BarChart3,
  Target,
  DollarSign,
  Users,
  MousePointer,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChatMessage } from "@/components/ai/ChatMessage";
import { ChatInput } from "@/components/ai/ChatInput";
import { ConversationSidebar } from "@/components/ai/ConversationSidebar";
import { SuggestedQueries } from "@/components/ai/SuggestedQueries";
import { useAIChat } from "@/hooks/useAIChat";
import { suggestedQueries } from "@/lib/ai-chat-data";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { AnalyticsService } from "@/services/analytics.service";

// Quick suggestion chips shown above input
const quickSuggestions = [
  "Compare Q3 vs Q4",
  "Analyze audience demographics",
  "Set CPA alert",
];

// Mock report data for the right panel with more colorful data
const mockReportData = {
  title: "LinkedIn Performance Report",
  period: "Last 7 Days",
  comparison: "Compared to Previous Period",
  metrics: [
    { label: "Total Spend", value: "$4,250", change: 12.5, trend: "up" as const, icon: DollarSign, color: "from-emerald-500 to-teal-500" },
    { label: "Avg. CTR", value: "1.45%", change: 2.1, trend: "up" as const, icon: MousePointer, color: "from-blue-500 to-indigo-500" },
    { label: "Avg. CPA", value: "$49.05", change: -8.2, trend: "down" as const, icon: Target, color: "from-violet-500 to-purple-500" },
  ],
  chartData: [
    { name: "Mon", spend: 450, cpa: 42, clicks: 320, impressions: 8500 },
    { name: "Tue", spend: 580, cpa: 45, clicks: 410, impressions: 9200 },
    { name: "Wed", spend: 980, cpa: 52, clicks: 650, impressions: 14500 },
    { name: "Thu", spend: 620, cpa: 48, clicks: 480, impressions: 11200 },
    { name: "Fri", spend: 550, cpa: 47, clicks: 390, impressions: 9800 },
    { name: "Sat", spend: 480, cpa: 50, clicks: 340, impressions: 8100 },
    { name: "Sun", spend: 590, cpa: 51, clicks: 420, impressions: 10500 },
  ],
  platformData: [
    { name: "Meta", value: 35, color: "#3b82f6" },
    { name: "Google", value: 30, color: "#22c55e" },
    { name: "LinkedIn", value: 20, color: "#0ea5e9" },
    { name: "TikTok", value: 15, color: "#ec4899" },
  ],
  campaigns: [
    { name: "Enterprise - Q4 Awareness", spend: "$1,245.50", impressions: "85,200", clicks: "1,240", ctr: "1.46%" },
    { name: "Retargeting - eBook", spend: "$849.00", impressions: "43,150", clicks: "958", ctr: "2.22%" },
    { name: "Brand Awareness", spend: "$672.25", impressions: "62,400", clicks: "892", ctr: "1.43%" },
  ],
};

export default function AIAssistant() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [reportPanelOpen, setReportPanelOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    conversations,
    activeConversation,
    activeConversationId,
    isTyping,
    streamingMessageId,
    createNewConversation,
    selectConversation,
    deleteConversation,
    exportConversation,
    sendMessage,
    provideFeedback,
  } = useAIChat();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages, isTyping]);

  const handleAction = (action: string, payload?: any) => {
    switch (action) {
      case "view-dashboard":
        navigate("/dashboard");
        break;
      case "view-campaigns":
      case "view-details":
        navigate("/campaigns");
        break;
      case "view-leads":
      case "assign-leads":
        navigate("/leads");
        break;
      case "view-calendar":
      case "schedule-post":
        navigate("/social-calendar");
        break;
      case "increase-budget":
      case "adjust-budget":
      case "redistribute":
        navigate("/budget");
        break;
      case "generate-report":
      case "generate-exec-report":
      case "custom-report":
        navigate("/reports");
        break;
      case "manage-alerts":
      case "create-alert":
      case "set-alert":
        navigate("/alerts");
        break;
      case "pause-campaign":
        toast({
          title: "Campaign Paused",
          description: "The campaign has been paused successfully.",
        });
        break;
      case "adjust-bids":
        toast({
          title: "Bid Adjustment",
          description: "Opening bid adjustment settings...",
        });
        break;
      case "compare":
        sendMessage("Compare Meta vs Google performance this month");
        break;
      case "analytics-result":
        sendMessage(payload?.text || "Analytics result", payload?.richContent);
        break;
      case "get-recommendations":
        sendMessage("What should I do to improve my marketing performance?");
        break;
      default:
        toast({
          title: "Action triggered",
          description: `Action: ${action}`,
        });
    }
  };

  const handleSuggestedQuery = (query: string) => {
    sendMessage(query);
  };

  const handleExportReport = () => {
    toast({
      title: "Exporting Report",
      description: "Your report is being prepared for download...",
    });
  };

  const handleShareReport = () => {
    toast({
      title: "Share Report",
      description: "Opening share options...",
    });
  };

  return (
    <div className="h-screen flex bg-gradient-to-br from-background via-background to-primary/5 relative overflow-hidden">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/3 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      {/* Conversation Sidebar */}
      {sidebarOpen && (
        <ConversationSidebar
          conversations={conversations}
          activeConversationId={activeConversationId}
          onSelectConversation={selectConversation}
          onNewConversation={createNewConversation}
          onDeleteConversation={deleteConversation}
          onExportConversation={exportConversation}
        />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50 bg-background/80 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/dashboard")}
              className="hover:bg-primary/10"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hover:bg-primary/10"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-5 h-5" />
              ) : (
                <PanelLeft className="w-5 h-5" />
              )}
            </Button>

            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary via-accent to-violet-500 shadow-lg shadow-primary/30">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-primary via-accent to-violet-500 bg-clip-text text-transparent">
                  Markops AI
                </h1>
                <p className="text-xs text-muted-foreground">
                  {activeConversation?.title || "Your intelligent marketing assistant"}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="hidden xl:flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-success/10 border border-success/20">
              <Zap className="w-4 h-4 text-success" />
              <span className="text-sm font-medium text-success">+23% ROI Today</span>
            </div>
            <span className="text-sm text-muted-foreground">
              {format(new Date(), "'Today,' h:mm a")}
            </span>
          </div>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 p-6">
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <div className="max-w-4xl mx-auto">
              {/* Welcome Hero */}
              <div className="text-center mb-8 py-8">
                <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-primary/20 via-accent/20 to-violet-500/20 mb-4">
                  <Sparkles className="w-12 h-12 text-primary" />
                </div>
                <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary via-accent to-violet-500 bg-clip-text text-transparent">
                  Welcome to Markops AI
                </h2>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Your intelligent marketing assistant. Ask me anything about your campaigns, budgets, or performance metrics.
                </p>
              </div>
              <SuggestedQueries
                queries={suggestedQueries}
                onSelect={handleSuggestedQuery}
              />
            </div>
          ) : (
            <div className="space-y-6 max-w-4xl mx-auto">
              {activeConversation.messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  onAction={handleAction}
                  onFeedback={(id, feedback) =>
                    provideFeedback(id, feedback === "up" ? "positive" : "negative")
                  }
                  isStreaming={message.id === streamingMessageId}
                />

              ))}

              {isTyping && !streamingMessageId && (
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-accent to-violet-500 flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div className="p-4 rounded-2xl rounded-bl-md bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        Analyzing your data
                      </span>
                      <span className="flex gap-1">
                        <span
                          className="w-2 h-2 rounded-full bg-gradient-to-r from-primary to-accent animate-bounce"
                          style={{ animationDelay: "0ms" }}
                        />
                        <span
                          className="w-2 h-2 rounded-full bg-gradient-to-r from-accent to-violet-500 animate-bounce"
                          style={{ animationDelay: "150ms" }}
                        />
                        <span
                          className="w-2 h-2 rounded-full bg-gradient-to-r from-violet-500 to-primary animate-bounce"
                          style={{ animationDelay: "300ms" }}
                        />
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>

        {/* Quick Suggestions - shown above input when there's a conversation */}
        {activeConversation && activeConversation.messages.length > 0 && (
          <div className="px-6 pb-2 flex gap-2 flex-wrap">
            {quickSuggestions.map((suggestion, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                onClick={() => handleSuggestedQuery(suggestion)}
                className="text-xs bg-background/50 hover:bg-primary/10 hover:border-primary/50 transition-all"
              >
                {suggestion}
              </Button>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="px-6 pb-6">
          <ChatInput onSend={sendMessage} disabled={isTyping} />
        </div>
      </div>

      {/* Report Panel (Right) - Colorful Insights */}
      {reportPanelOpen && activeConversation && activeConversation.messages.length > 0 && (
        <div className="w-96 xl:w-[420px] border-l border-border/50 bg-background/50 backdrop-blur-xl flex flex-col shrink-0 hidden lg:flex relative z-10">
          <ScrollArea className="flex-1">
            <div className="p-5 space-y-5">
              {/* Report Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/20">
                    <BarChart3 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-bold text-foreground">{mockReportData.title}</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {mockReportData.period} • {mockReportData.comparison}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleExportReport} className="h-8">
                    <Download className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="sm" onClick={handleShareReport} className="h-8 bg-gradient-to-r from-primary to-accent hover:opacity-90">
                    <Share2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* Colorful Metrics Grid */}
              <div className="grid grid-cols-3 gap-3">
                {mockReportData.metrics.map((metric, idx) => (
                  <Card key={idx} className="relative overflow-hidden border-0 bg-gradient-to-br from-background to-muted/50 shadow-lg">
                    <div className={`absolute inset-0 bg-gradient-to-br ${metric.color} opacity-10`} />
                    <CardContent className="p-3 relative">
                      <div className="flex items-center gap-1.5 mb-2">
                        <div className={`p-1.5 rounded-lg bg-gradient-to-br ${metric.color}`}>
                          <metric.icon className="w-3 h-3 text-white" />
                        </div>
                      </div>
                      <p className="text-lg font-bold">{metric.value}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground">{metric.label}</span>
                        <Badge
                          className={`text-[10px] h-4 px-1.5 ${metric.trend === "up"
                              ? "bg-success/20 text-success border-success/30"
                              : "bg-destructive/20 text-destructive border-destructive/30"
                            }`}
                          variant="outline"
                        >
                          {metric.trend === "up" ? (
                            <TrendingUp className="w-2.5 h-2.5 mr-0.5" />
                          ) : (
                            <TrendingDown className="w-2.5 h-2.5 mr-0.5" />
                          )}
                          {metric.change > 0 ? "+" : ""}{metric.change}%
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Performance Chart with Gradient */}
              <Card className="border-0 bg-gradient-to-br from-background to-muted/30 shadow-lg overflow-hidden">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold">Performance Trend</CardTitle>
                    <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary border-primary/20">
                      Last 7 Days
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pb-4">
                  <div className="h-[160px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={mockReportData.chartData}>
                        <defs>
                          <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="clicksGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "12px",
                            fontSize: "12px",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="spend"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          fill="url(#spendGradient)"
                          name="Spend ($)"
                        />
                        <Area
                          type="monotone"
                          dataKey="clicks"
                          stroke="hsl(var(--accent))"
                          strokeWidth={2}
                          fill="url(#clicksGradient)"
                          name="Clicks"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-6 mt-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                      <span className="text-xs text-muted-foreground">Spend</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-accent" />
                      <span className="text-xs text-muted-foreground">Clicks</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Platform Distribution */}
              <Card className="border-0 bg-gradient-to-br from-background to-muted/30 shadow-lg">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">Platform Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={mockReportData.platformData}
                            cx="50%"
                            cy="50%"
                            innerRadius={28}
                            outerRadius={42}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {mockReportData.platformData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex-1 space-y-2">
                      {mockReportData.platformData.map((platform, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: platform.color }}
                            />
                            <span className="text-xs font-medium">{platform.name}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">{platform.value}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Campaign Breakdown Table */}
              <Card className="border-0 bg-gradient-to-br from-background to-muted/30 shadow-lg">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold">Top Campaigns</CardTitle>
                    <Button variant="link" size="sm" className="text-xs h-auto p-0 text-primary">
                      View All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pb-4">
                  <div className="space-y-3">
                    {mockReportData.campaigns.map((campaign, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                        <div className="flex items-start justify-between mb-2">
                          <span className="text-sm font-medium line-clamp-1">{campaign.name}</span>
                          <Badge variant="outline" className="text-[10px] bg-success/10 text-success border-success/20">
                            {campaign.ctr} CTR
                          </Badge>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <p className="text-muted-foreground">Spend</p>
                            <p className="font-semibold">{campaign.spend}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Impressions</p>
                            <p className="font-semibold">{campaign.impressions}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Clicks</p>
                            <p className="font-semibold">{campaign.clicks}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}