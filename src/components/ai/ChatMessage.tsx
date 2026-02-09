import { format } from "date-fns";
import { Sparkles, ThumbsUp, ThumbsDown, TrendingUp, TrendingDown, Minus, Pause, Pencil, FileText, FileSpreadsheet, File } from "lucide-react";
import { Message, RichContent, UploadedFile } from "@/lib/ai-chat-data";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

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
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ChatMessageProps {
  message: Message;
  onAction?: (action: string) => void;
  onFeedback?: (messageId: string, feedback: 'positive' | 'negative') => void;
  isStreaming?: boolean;
}

export function ChatMessage({ message, onAction, onFeedback, isStreaming }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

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
              <RichContentDisplay content={message.richContent} onAction={onAction} />
            )}

            {/* Action Buttons & Feedback Row */}
            <div className="flex items-center justify-between">
              {message.richContent?.actions && message.richContent.actions.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {message.richContent.actions.slice(0, 2).map((action, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      size="sm"
                      onClick={() => onAction?.(action.action)}
                      className="gap-1"
                    >
                      {action.action === 'pause-campaign' && <Pause className="w-3 h-3" />}
                      {action.action === 'adjust-bids' && <Pencil className="w-3 h-3" />}
                      {action.label}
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
                      message.feedback === 'positive' && "text-green-500"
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
                      message.feedback === 'negative' && "text-red-500"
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
  onAction 
}: { 
  content: RichContent; 
  onAction?: (action: string) => void;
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

      {/* Generic Table with "View all" link */}
      {content.table && (
        <Card className="p-4 bg-background/50 overflow-x-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Top Cost Drivers</span>
            <Button variant="link" size="sm" className="text-xs h-auto p-0">
              View all
            </Button>
          </div>
          <table className="w-full text-sm">
            <tbody>
              {content.table.rows.slice(0, 3).map((row, rIdx) => (
                <tr key={rIdx} className="border-b border-border/50 last:border-0">
                  {row.map((cell, cIdx) => (
                    <td 
                      key={cIdx} 
                      className={cn(
                        "py-2", 
                        cIdx === 0 ? "text-left" : "text-right",
                        cIdx === row.length - 1 && typeof cell === 'string' && cell.includes('$') 
                          ? rIdx === 0 ? "text-destructive font-medium" : "text-muted-foreground"
                          : ""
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
    </div>
  );
}
