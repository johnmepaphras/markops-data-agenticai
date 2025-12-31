import { useState, useEffect } from "react";
import { Plus, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReportTemplateCard } from "@/components/reports/ReportTemplateCard";
import { GenerateReportModal } from "@/components/reports/GenerateReportModal";
import { ScheduleReportModal } from "@/components/reports/ScheduleReportModal";
import { ReportPreviewModal } from "@/components/reports/ReportPreviewModal";
import { RecentReportsTable } from "@/components/reports/RecentReportsTable";
import { ScheduledReportsTable } from "@/components/reports/ScheduledReportsTable";
import { ReportTemplateCardSkeleton, TableSkeleton } from "@/components/ui/loading-skeletons";
import { NoReportsEmptyState } from "@/components/ui/empty-states";
import {
  reportTemplates,
  mockRecentReports,
  mockScheduledReports,
  ReportTemplate,
} from "@/lib/reports-data";
import { toast } from "@/hooks/use-toast";

export default function Reports() {
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handlePreview = (template: ReportTemplate) => {
    setSelectedTemplate(template);
    setPreviewModalOpen(true);
  };

  const handleGenerate = (template: ReportTemplate) => {
    setSelectedTemplate(template);
    setGenerateModalOpen(true);
  };

  const handleSchedule = (template: ReportTemplate) => {
    setSelectedTemplate(template);
    setScheduleModalOpen(true);
  };

  const handleReportGenerated = (options: any) => {
    toast({
      title: "Report generated",
      description: `${selectedTemplate?.name} has been created.`,
    });
  };

  const handleCreateCustom = () => {
    toast({
      title: "Custom Report Builder",
      description: "The drag-and-drop report builder would open here.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            Reports
          </h1>
          <p className="text-muted-foreground">
            Generate executive-ready reports with one click
          </p>
        </div>
        <Button onClick={handleCreateCustom}>
          <Plus className="w-4 h-4 mr-2" />
          Create Custom Report
        </Button>
      </div>

      {/* Report Templates */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Report Templates
        </h2>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
            {Array.from({ length: 6 }).map((_, i) => (
              <ReportTemplateCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
            {reportTemplates.map((template) => (
              <ReportTemplateCard
                key={template.id}
                template={template}
                onPreview={() => handlePreview(template)}
                onGenerate={() => handleGenerate(template)}
                onSchedule={() => handleSchedule(template)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Reports Tables */}
      <Tabs defaultValue="recent" className="space-y-4">
        <TabsList>
          <TabsTrigger value="recent">Recent Reports</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="recent">
          {isLoading ? (
            <div className="rounded-lg border border-border overflow-hidden animate-fade-in">
              <TableSkeleton rows={5} columns={5} />
            </div>
          ) : mockRecentReports.length === 0 ? (
            <NoReportsEmptyState onAction={() => setGenerateModalOpen(true)} />
          ) : (
            <div className="animate-fade-in">
              <RecentReportsTable reports={mockRecentReports} />
            </div>
          )}
        </TabsContent>

        <TabsContent value="scheduled">
          {isLoading ? (
            <div className="rounded-lg border border-border overflow-hidden animate-fade-in">
              <TableSkeleton rows={5} columns={5} />
            </div>
          ) : (
            <div className="animate-fade-in">
              <ScheduledReportsTable reports={mockScheduledReports} />
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <GenerateReportModal
        open={generateModalOpen}
        onOpenChange={setGenerateModalOpen}
        template={selectedTemplate}
        onGenerate={handleReportGenerated}
      />

      <ScheduleReportModal
        open={scheduleModalOpen}
        onOpenChange={setScheduleModalOpen}
        template={selectedTemplate}
      />

      <ReportPreviewModal
        open={previewModalOpen}
        onOpenChange={setPreviewModalOpen}
        template={selectedTemplate}
      />
    </div>
  );
}
