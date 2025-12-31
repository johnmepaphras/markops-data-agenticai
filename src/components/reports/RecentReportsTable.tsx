import { format } from "date-fns";
import { FileText, Download, Share2, Trash2, Eye, MoreVertical } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GeneratedReport } from "@/lib/reports-data";
import { toast } from "@/hooks/use-toast";

interface RecentReportsTableProps {
  reports: GeneratedReport[];
}

export function RecentReportsTable({ reports }: RecentReportsTableProps) {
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

  const getFormatColor = (format: string) => {
    switch (format) {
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
        <Button variant="ghost" size="sm">View All</Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Report Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Generated</TableHead>
              <TableHead>By</TableHead>
              <TableHead>Format</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.map((report) => (
              <TableRow key={report.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-secondary">
                      <FileText className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{report.name}</p>
                      <p className="text-xs text-muted-foreground">{report.size}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    {report.templateName}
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
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
