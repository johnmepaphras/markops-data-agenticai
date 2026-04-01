import {
  X,
  Download,
  Share2,
  Printer,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Minus
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ReportTemplate,
  generateMockReportContent,
  ReportSection
} from "@/lib/reports-data";
import { format, subDays } from "date-fns";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface ReportPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: ReportTemplate | null;
}

export function ReportPreviewModal({
  open,
  onOpenChange,
  template,
}: ReportPreviewModalProps) {
  if (!template) return null;

  const dateRange = {
    start: format(subDays(new Date(), 7), 'MMM d, yyyy'),
    end: format(new Date(), 'MMM d, yyyy'),
  };

  const reportContent = generateMockReportContent(template.id, dateRange);

  const renderSection = (section: ReportSection) => {
    switch (section.type) {
      case 'summary':
        return (
          <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
            <p className="text-sm leading-relaxed">{section.content.text}</p>
          </div>
        );

      case 'metrics':
        return (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {section.content.metrics.map((metric: any, idx: number) => (
              <Card key={idx} className="p-4">
                <p className="text-xs text-muted-foreground mb-1">{metric.label}</p>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold">{metric.value}</span>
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
        );

      case 'chart':
        return (
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={section.content.data}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {section.content.data.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        );

      case 'table':
        return (
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50">
                  {section.content.headers.map((header: string, idx: number) => (
                    <th key={idx} className="text-left py-2 px-3 font-medium">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {section.content.rows.map((row: any[], rowIdx: number) => (
                  <tr key={rowIdx} className="border-t">
                    {row.map((cell, cellIdx) => (
                      <td key={cellIdx} className="py-2 px-3">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'recommendations':
        return (
          <div className="space-y-2">
            {section.content.items.map((item: string, idx: number) => (
              <div key={idx} className="flex items-start gap-2 text-sm">
                <span className="text-primary font-bold">{idx + 1}.</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        );

      case 'image':
        return (
          <div className="space-y-2">
            <div className="border rounded-lg overflow-hidden bg-muted/20">
              <img
                src={section.content.url}
                alt={section.content.caption}
                className="w-full h-auto max-h-[300px] object-cover"
              />
            </div>
            {section.content.caption && (
              <p className="text-xs text-muted-foreground italic text-center">
                {section.content.caption}
              </p>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="p-4 border-b flex flex-row items-center justify-between">
          <div>
            <DialogTitle>{reportContent.title}</DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {reportContent.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Share2 className="w-4 h-4 mr-1" />
              Share
            </Button>
            <Button variant="outline" size="sm">
              <Printer className="w-4 h-4 mr-1" />
              Print
            </Button>
            <Button size="sm">
              <Download className="w-4 h-4 mr-1" />
              Download
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="h-[calc(90vh-120px)]">
          <div className="p-6 space-y-8">
            {/* Report Header */}
            <div className="text-center pb-6 border-b">
              <h1 className="text-2xl font-bold">{reportContent.title}</h1>
              <p className="text-muted-foreground mt-1">{reportContent.dateRange}</p>
              <p className="text-xs text-muted-foreground mt-2">
                Generated on {format(new Date(), 'MMMM d, yyyy')} at {format(new Date(), 'h:mm a')}
              </p>
            </div>

            {/* Report Sections */}
            {reportContent.sections.map((section, idx) => (
              <div key={idx} className="space-y-4">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  {section.title}
                </h2>
                {renderSection(section)}
              </div>
            ))}

            {/* Footer */}
            <div className="pt-6 border-t text-center text-xs text-muted-foreground">
              <p>This report was automatically generated by MarkOps AI Platform</p>
              <p className="mt-1">Confidential - For internal use only</p>
            </div>
          </div>
        </ScrollArea>

        {/* Page Navigation */}
        <div className="p-4 border-t flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Page 1 of {template.estimatedPages}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
