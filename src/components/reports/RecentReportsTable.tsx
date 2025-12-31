import { useState } from "react";
import { format } from "date-fns";
import { FileText, Download, Share2, Trash2, Eye, MoreVertical, Search, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GeneratedReport, getTemplateName, formatFileSize } from "@/lib/reports-data";
import { toast } from "@/hooks/use-toast";

interface RecentReportsTableProps {
  reports: GeneratedReport[];
}

export function RecentReportsTable({ reports }: RecentReportsTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [formatFilter, setFormatFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.generatedBy.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFormat = formatFilter === "all" || report.format === formatFilter;
    const matchesType = typeFilter === "all" || report.templateId === typeFilter;
    return matchesSearch && matchesFormat && matchesType;
  });

  const handleView = (report: GeneratedReport) => {
    toast({
      title: "Opening report",
      description: `Viewing ${report.name}`,
    });
  };

  const handleDownload = (report: GeneratedReport) => {
    toast({
      title: "Downloading",
      description: `${report.name}.${report.format.toLowerCase()}`,
    });
  };

  const handleShare = (report: GeneratedReport) => {
    toast({
      title: "Share report",
      description: "Share dialog would open here",
    });
  };

  const handleDelete = (report: GeneratedReport) => {
    toast({
      title: "Report deleted",
      description: `${report.name} has been removed.`,
      variant: "destructive",
    });
  };

  const getFormatColor = (reportFormat: string) => {
    switch (reportFormat) {
      case 'PDF': return 'bg-red-500/10 text-red-500';
      case 'PPTX': return 'bg-orange-500/10 text-orange-500';
      case 'XLSX': return 'bg-green-500/10 text-green-500';
      case 'HTML': return 'bg-blue-500/10 text-blue-500';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          Recent Reports
        </CardTitle>
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 w-48 h-8"
            />
          </div>

          {/* Format Filter */}
          <Select value={formatFilter} onValueChange={setFormatFilter}>
            <SelectTrigger className="w-24 h-8">
              <SelectValue placeholder="Format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="PDF">PDF</SelectItem>
              <SelectItem value="PPTX">PPTX</SelectItem>
              <SelectItem value="XLSX">XLSX</SelectItem>
              <SelectItem value="HTML">HTML</SelectItem>
            </SelectContent>
          </Select>

          {/* Type Filter */}
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-36 h-8">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="daily-brief">Daily Brief</SelectItem>
              <SelectItem value="weekly-summary">Weekly Summary</SelectItem>
              <SelectItem value="monthly-dashboard">Monthly Dashboard</SelectItem>
              <SelectItem value="executive-summary">Executive Summary</SelectItem>
              <SelectItem value="campaign-postmortem">Campaign Post-Mortem</SelectItem>
              <SelectItem value="budget-utilization">Budget Utilization</SelectItem>
              <SelectItem value="lead-generation">Lead Generation</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Generated</TableHead>
                <TableHead>By</TableHead>
                <TableHead>Format</TableHead>
                <TableHead>Size</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-secondary">
                        <FileText className="w-4 h-4 text-primary" />
                      </div>
                      <p className="font-medium">{report.name}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {getTemplateName(report.templateId)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">
                      {format(new Date(report.generatedAt), 'MMM d, yyyy')}
                    </span>
                    <br />
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(report.generatedAt), 'h:mm a')}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{report.generatedBy}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={getFormatColor(report.format)}>
                      {report.format}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {formatFileSize(report.fileSize)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleView(report)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDownload(report)}>
                        <Download className="w-4 h-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleShare(report)}>
                            <Share2 className="w-4 h-4 mr-2" />
                            Share
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={() => handleDelete(report)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredReports.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No reports found matching your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
