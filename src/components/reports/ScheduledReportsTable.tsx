import { format } from "date-fns";
import { Calendar, Play, Pause, Pencil, Trash2, MoreVertical, Users } from "lucide-react";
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
import { ScheduledReport, getTemplateName } from "@/lib/reports-data";
import { toast } from "@/hooks/use-toast";

interface ScheduledReportsTableProps {
  reports: ScheduledReport[];
}

export function ScheduledReportsTable({ reports }: ScheduledReportsTableProps) {
  const handleRunNow = (report: ScheduledReport) => {
    toast({
      title: "Running report",
      description: `Generating ${report.name} now...`,
    });
  };

  const handleToggleStatus = (report: ScheduledReport) => {
    const newStatus = report.status === 'active' ? 'paused' : 'active';
    toast({
      title: `Schedule ${newStatus}`,
      description: `${report.name} is now ${newStatus}.`,
    });
  };

  const handleEdit = (report: ScheduledReport) => {
    toast({
      title: "Edit schedule",
      description: "Schedule editor would open here",
    });
  };

  const handleDelete = (report: ScheduledReport) => {
    toast({
      title: "Schedule deleted",
      description: `${report.name} schedule has been removed.`,
      variant: "destructive",
    });
  };

  const getFrequencyLabel = (frequency: string) => {
    switch (frequency) {
      case 'daily': return 'Daily';
      case 'weekly': return 'Weekly';
      case 'monthly': return 'Monthly';
      case 'custom': return 'Custom';
      default: return frequency;
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          Scheduled Reports
        </CardTitle>
        <Button variant="ghost" size="sm">Manage All</Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Next Run</TableHead>
                <TableHead>Recipients</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell>
                    <p className="font-medium">{report.name}</p>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {getTemplateName(report.templateId)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {getFrequencyLabel(report.frequency)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">
                      {format(new Date(report.nextRun), 'MMM d, yyyy')}
                    </span>
                    <br />
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(report.nextRun), 'h:mm a')}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">{report.recipients.length}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={report.status === 'active' ? 'default' : 'secondary'}
                      className={report.status === 'active' 
                        ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20' 
                        : ''
                      }
                    >
                      {report.status === 'active' ? '● Active' : '⏸ Paused'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleToggleStatus(report)}
                      >
                        {report.status === 'active' ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleRunNow(report)}
                      >
                        <Play className="w-4 h-4 text-primary" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(report)}>
                            <Pencil className="w-4 h-4 mr-2" />
                            Edit Schedule
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRunNow(report)}>
                            <Play className="w-4 h-4 mr-2" />
                            Run Now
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
        </div>
      </CardContent>
    </Card>
  );
}
