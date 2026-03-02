import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReportTemplateCard } from "@/components/reports/ReportTemplateCard";
import { GenerateReportModal } from "@/components/reports/GenerateReportModal";
import { ScheduleReportModal } from "@/components/reports/ScheduleReportModal";
import { ReportPreviewModal } from "@/components/reports/ReportPreviewModal";
import { ReportViewModal } from "@/components/reports/ReportViewModal";
import { RecentReportsTable } from "@/components/reports/RecentReportsTable";
import { ScheduledReportsTable } from "@/components/reports/ScheduledReportsTable";
import { ReportTemplateCardSkeleton, TableSkeleton } from "@/components/ui/loading-skeletons";
import { NoReportsEmptyState } from "@/components/ui/empty-states";
import {
  reportTemplates,
  mockScheduledReports,
  ReportTemplate,
} from "@/lib/reports-data";
import { ReportService } from "@/services/report.service";
import { toast } from "@/hooks/use-toast";

export default function Reports() {
  const navigate = useNavigate();
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reports, setReports] = useState<any[]>([]);


  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const data = await ReportService.getReports();
      // Map the API response if it's nested under report objects
      const mappedReports = Array.isArray(data) ? data.map(item => ({
        ...item,
        id: item.id || item.report_id,
        name: item.name || item.report?.data?.campaign_name || item.report?.title || "Untitled Report",
        generatedAt: item.generatedAt || item.created_at || new Date().toISOString(),
        generatedBy: item.generatedBy || "AI Agent",
        templateId: item.templateId || "executive-summary"
      })) : [];
      setReports(mappedReports);
    } catch (err) {
      console.error("Failed to fetch reports:", err);
    } finally {
      setIsLoading(false);
    }
  };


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
        {/* <Button onClick={handleCreateCustom}>
          <Plus className="w-4 h-4 mr-2" />
          Create Custom Report
        </Button> */}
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
        {/* <TabsList>
          <TabsTrigger value="recent">Recent Reports</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled Reports</TabsTrigger>
        </TabsList> */}

        <TabsContent value="recent">
          {isLoading ? (
            <div className="rounded-lg border border-border overflow-hidden animate-fade-in">
              <TableSkeleton rows={5} columns={5} />
            </div>
          ) : reports.length === 0 ? (
            <NoReportsEmptyState onAction={() => setGenerateModalOpen(true)} />
          ) : (
            <div className="animate-fade-in">
              <RecentReportsTable
                reports={reports}
                onDelete={async (id) => {
                  if (window.confirm("Are you sure you want to delete this report? This action cannot be undone.")) {
                    try {
                      await ReportService.deleteReport(id);
                      await fetchReports();
                      toast({ title: "Success", description: "Report deleted" });
                    } catch (err) {
                      toast({ title: "Error", description: "Failed to delete report" });
                    }
                  }
                }}
                onView={(report) => {
                  navigate(`/reports/${report.id}`);
                }}

                onDownloadWord={async (report) => {
                  setIsLoading(true);
                  try {
                    const fullReport = await ReportService.getReportById(report.id);
                    const { generateWordDocument, downloadDocument } = await import("@/utils/word-generator");
                    const blob = await generateWordDocument(fullReport);
                    const fileName = `${fullReport.title.replace(/\s+/g, "_")}.docx`;
                    downloadDocument(blob, fileName);
                  } catch (err) {
                    toast({ title: "Error", description: "Failed to download Word document" });
                  } finally {
                    setIsLoading(false);
                  }
                }}
                onDownloadExcel={async (report) => {
                  setIsLoading(true);
                  try {
                    const fullReport = await ReportService.getReportById(report.id);
                    setSelectedReport(fullReport);
                    // Open modal which has the Excel download logic
                    setViewModalOpen(true);
                  } catch (err) {
                    toast({ title: "Error", description: "Failed to prepare Excel download" });
                  } finally {
                    setIsLoading(false);
                  }
                }}
              />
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

      <ReportViewModal
        open={viewModalOpen}
        onOpenChange={setViewModalOpen}
        report={selectedReport}
      />
    </div>
  );
}
