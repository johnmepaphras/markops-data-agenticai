import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, PanelLeftClose, PanelLeft, Download, Share2 } from "lucide-react";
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
} from "recharts";
import { TrendingUp, TrendingDown } from "lucide-react";

// Quick suggestion chips shown above input
const quickSuggestions = [
  "Compare Q3 vs Q4",
  "Analyze audience demographics",
  "Set CPA alert",
];

// Mock report data for the right panel
const mockReportData = {
  title: "LinkedIn Performance Report",
  period: "Last 7 Days",
  comparison: "Compared to Previous Period",
  metrics: [
    { label: "Total Spend", value: "$4,250.00", change: 12.5, trend: "up" as const },
    { label: "Avg. CTR", value: "1.45%", change: 2.1, trend: "up" as const },
    { label: "Avg. CPA", value: "$49.05", change: 15.4, trend: "up" as const },
  ],
  chartData: [
    { name: "Mon", spend: 450, cpa: 42 },
    { name: "Tue", spend: 580, cpa: 45 },
    { name: "Wed", spend: 980, cpa: 52 },
    { name: "Thu", spend: 620, cpa: 48 },
    { name: "Fri", spend: 550, cpa: 47 },
    { name: "Sat", spend: 480, cpa: 50 },
    { name: "Sun", spend: 590, cpa: 51 },
  ],
  campaigns: [
    { name: "Enterprise - Q4 Awareness", spend: "$1,245.50", impressions: "85,200", clicks: "1,240" },
    { name: "Retargeting - eBook", spend: "$849.00", clicks: "43,150", impressions: "958" },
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

  const handleAction = (action: string) => {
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
    <div className="h-[calc(100vh-120px)] flex">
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
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-background/50">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-5 h-5" />
              ) : (
                <PanelLeft className="w-5 h-5" />
              )}
            </Button>

            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary to-primary/60">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">AI Assistant</h1>
                <p className="text-xs text-muted-foreground">
                  {activeConversation?.title || "Start a new conversation"}
                </p>
              </div>
            </div>
          </div>
          
          {/* Timestamp */}
          <span className="text-xs text-muted-foreground">
            {format(new Date(), "'Today,' h:mm a")}
          </span>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 p-4">
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <SuggestedQueries
              queries={suggestedQueries}
              onSelect={handleSuggestedQuery}
            />
          ) : (
            <div className="space-y-6 max-w-4xl mx-auto">
              {activeConversation.messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  onAction={handleAction}
                  onFeedback={provideFeedback}
                  isStreaming={message.id === streamingMessageId}
                />
              ))}

              {isTyping && !streamingMessageId && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div className="p-4 rounded-2xl rounded-bl-md bg-secondary/80 border border-border/50">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        Analyzing your data
                      </span>
                      <span className="flex gap-1">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
                          style={{ animationDelay: "0ms" }}
                        />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
                          style={{ animationDelay: "150ms" }}
                        />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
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
          <div className="px-4 pb-2 flex gap-2 flex-wrap">
            {quickSuggestions.map((suggestion, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                onClick={() => handleSuggestedQuery(suggestion)}
                className="text-xs"
              >
                {suggestion}
              </Button>
            ))}
          </div>
        )}

        {/* Input Area */}
        <ChatInput onSend={sendMessage} disabled={isTyping} />
      </div>

      {/* Report Panel (Right) */}
      {reportPanelOpen && activeConversation && activeConversation.messages.length > 0 && (
        <div className="w-80 xl:w-96 border-l border-border bg-secondary/20 flex flex-col shrink-0 hidden lg:flex">
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4">
              {/* Report Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-foreground">{mockReportData.title}</h2>
                    <p className="text-xs text-muted-foreground">
                      Analysis Period: {mockReportData.period}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {mockReportData.comparison}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleExportReport}>
                    <Download className="w-4 h-4 mr-1" />
                    Export
                  </Button>
                  <Button size="sm" onClick={handleShareReport}>
                    <Share2 className="w-4 h-4 mr-1" />
                    Share
                  </Button>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-3 gap-2">
                {mockReportData.metrics.map((metric, idx) => (
                  <Card key={idx} className="p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">{metric.label}</span>
                      <Badge
                        variant={metric.trend === "up" ? "default" : "destructive"}
                        className="text-xs h-5"
                      >
                        {metric.trend === "up" ? (
                          <TrendingUp className="w-3 h-3 mr-1" />
                        ) : (
                          <TrendingDown className="w-3 h-3 mr-1" />
                        )}
                        +{metric.change}%
                      </Badge>
                    </div>
                    <p className="text-lg font-bold">{metric.value}</p>
                  </Card>
                ))}
              </div>

              {/* Spend vs CPA Chart */}
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">Spend vs. CPA Trend</CardTitle>
                    <Badge variant="secondary" className="text-xs">
                      Last 7 Days
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={mockReportData.chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          yAxisId="left"
                          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => `$${value}`}
                        />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                            fontSize: "12px",
                          }}
                        />
                        <Bar
                          yAxisId="left"
                          dataKey="spend"
                          fill="hsl(var(--primary))"
                          radius={[4, 4, 0, 0]}
                          name="Spend ($)"
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="cpa"
                          stroke="hsl(var(--destructive))"
                          strokeWidth={2}
                          dot={{ fill: "hsl(var(--destructive))", strokeWidth: 2 }}
                          name="CPA ($)"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 mt-2">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-primary" />
                      <span className="text-xs text-muted-foreground">Spend ($)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-destructive" />
                      <span className="text-xs text-muted-foreground">CPA ($)</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Campaign Breakdown Table */}
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">Campaign Breakdown</CardTitle>
                    <Button variant="link" size="sm" className="text-xs h-auto p-0">
                      View Full Report
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 font-medium text-muted-foreground">
                          CAMPAIGN NAME
                        </th>
                        <th className="text-right py-2 font-medium text-muted-foreground">
                          SPEND
                        </th>
                        <th className="text-right py-2 font-medium text-muted-foreground">
                          IMPR.
                        </th>
                        <th className="text-right py-2 font-medium text-muted-foreground">
                          CLICKS
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {mockReportData.campaigns.map((campaign, idx) => (
                        <tr key={idx} className="border-b border-border/50 last:border-0">
                          <td className="py-2 font-medium">{campaign.name}</td>
                          <td className="text-right py-2">{campaign.spend}</td>
                          <td className="text-right py-2">{campaign.impressions}</td>
                          <td className="text-right py-2">{campaign.clicks}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
