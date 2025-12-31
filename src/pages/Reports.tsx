import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Download,
  Plus,
  Calendar,
  BarChart3,
  TrendingUp,
  Clock,
  Share2,
} from "lucide-react";

const reportTemplates = [
  {
    id: "1",
    name: "Weekly Performance Summary",
    description: "Key metrics, top campaigns, and week-over-week trends",
    type: "performance",
    lastGenerated: "2 hours ago",
    frequency: "Weekly",
  },
  {
    id: "2",
    name: "Executive Dashboard",
    description: "High-level KPIs and ROI summary for leadership",
    type: "executive",
    lastGenerated: "1 day ago",
    frequency: "Monthly",
  },
  {
    id: "3",
    name: "Campaign Deep Dive",
    description: "Detailed analysis of individual campaign performance",
    type: "campaign",
    lastGenerated: "3 days ago",
    frequency: "On-demand",
  },
  {
    id: "4",
    name: "Lead Attribution Report",
    description: "Source attribution and conversion path analysis",
    type: "leads",
    lastGenerated: "5 days ago",
    frequency: "Weekly",
  },
];

const recentReports = [
  { id: "r1", name: "Weekly Performance - Dec 23-29", date: "Dec 29, 2024", size: "2.4 MB", type: "PDF" },
  { id: "r2", name: "Q4 Executive Summary", date: "Dec 28, 2024", size: "1.8 MB", type: "PDF" },
  { id: "r3", name: "Holiday Campaign Analysis", date: "Dec 26, 2024", size: "3.1 MB", type: "PDF" },
  { id: "r4", name: "Lead Attribution - December", date: "Dec 24, 2024", size: "1.2 MB", type: "XLSX" },
];

export default function Reports() {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case "performance": return <BarChart3 className="w-5 h-5 text-primary" />;
      case "executive": return <TrendingUp className="w-5 h-5 text-success" />;
      case "campaign": return <Calendar className="w-5 h-5 text-info" />;
      case "leads": return <TrendingUp className="w-5 h-5 text-warning" />;
      default: return <FileText className="w-5 h-5 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground">Generate executive-ready reports with one click</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Create Custom Report
        </Button>
      </div>

      {/* Report Templates */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Report Templates</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reportTemplates.map((template) => (
            <Card key={template.id} variant="glass" className="hover:border-primary/30 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-secondary">
                    {getTypeIcon(template.type)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">{template.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{template.description}</p>
                    <div className="flex items-center gap-4 mt-3">
                      <Badge variant="secondary">
                        <Clock className="w-3 h-3 mr-1" />
                        {template.frequency}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Last: {template.lastGenerated}
                      </span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Generate
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Reports */}
      <Card variant="glass">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Recent Reports
          </CardTitle>
          <Button variant="ghost" size="sm">View All</Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {recentReports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 rounded-lg border border-border bg-card/50 hover:bg-card transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-secondary">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{report.name}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{report.date}</span>
                      <span>•</span>
                      <span>{report.size}</span>
                      <Badge variant="outline" className="text-[10px]">{report.type}</Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon">
                    <Share2 className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
