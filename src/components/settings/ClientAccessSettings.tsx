import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Users,
  Eye,
  EyeOff,
  LayoutDashboard,
  BarChart3,
  DollarSign,
  FileText,
  Settings2,
  Save,
  RefreshCw,
} from "lucide-react";
import { 
  useClientAccess, 
  ClientAccessConfig, 
  CLIENT_VISIBLE_METRICS, 
  REPORT_TYPES,
  DEFAULT_CLIENT_ACCESS
} from "@/lib/client-access-config";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function ClientAccessSettings() {
  const { configs, updateClientConfig } = useClientAccess();
  const [selectedClient, setSelectedClient] = useState<ClientAccessConfig | null>(
    configs.length > 0 ? configs[0] : null
  );
  const [editedConfig, setEditedConfig] = useState<ClientAccessConfig | null>(
    configs.length > 0 ? { ...configs[0] } : null
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSelectClient = (config: ClientAccessConfig) => {
    if (hasChanges) {
      // Could add confirmation dialog here
    }
    setSelectedClient(config);
    setEditedConfig({ ...config });
    setHasChanges(false);
  };

  const handleToggleDashboardSection = (section: keyof ClientAccessConfig["dashboardSections"]) => {
    if (!editedConfig) return;
    setEditedConfig({
      ...editedConfig,
      dashboardSections: {
        ...editedConfig.dashboardSections,
        [section]: !editedConfig.dashboardSections[section],
      },
    });
    setHasChanges(true);
  };

  const handleToggleMetric = (metricId: string) => {
    if (!editedConfig) return;
    const metrics = editedConfig.visibleMetrics.includes(metricId)
      ? editedConfig.visibleMetrics.filter((m) => m !== metricId)
      : [...editedConfig.visibleMetrics, metricId];
    setEditedConfig({ ...editedConfig, visibleMetrics: metrics });
    setHasChanges(true);
  };

  const handleTogglePageAccess = (page: keyof ClientAccessConfig["pageAccess"]) => {
    if (!editedConfig) return;
    setEditedConfig({
      ...editedConfig,
      pageAccess: {
        ...editedConfig.pageAccess,
        [page]: !editedConfig.pageAccess[page],
      },
    });
    setHasChanges(true);
  };

  const handleToggleReportAccess = (field: keyof ClientAccessConfig["reportAccess"], value?: boolean | string[]) => {
    if (!editedConfig) return;
    if (field === "visibleReportTypes" && Array.isArray(value)) {
      setEditedConfig({
        ...editedConfig,
        reportAccess: { ...editedConfig.reportAccess, visibleReportTypes: value },
      });
    } else if (typeof value === "boolean") {
      setEditedConfig({
        ...editedConfig,
        reportAccess: { ...editedConfig.reportAccess, [field]: value },
      });
    }
    setHasChanges(true);
  };

  const handleToggleReportType = (reportId: string) => {
    if (!editedConfig) return;
    const types = editedConfig.reportAccess.visibleReportTypes.includes(reportId)
      ? editedConfig.reportAccess.visibleReportTypes.filter((t) => t !== reportId)
      : [...editedConfig.reportAccess.visibleReportTypes, reportId];
    handleToggleReportAccess("visibleReportTypes", types);
  };

  const handleToggleCampaignAccess = (field: keyof ClientAccessConfig["campaignAccess"]) => {
    if (!editedConfig) return;
    if (field === "visibleCampaignIds") return; // Handle separately
    setEditedConfig({
      ...editedConfig,
      campaignAccess: {
        ...editedConfig.campaignAccess,
        [field]: !editedConfig.campaignAccess[field],
      },
    });
    setHasChanges(true);
  };

  const handleToggleBudgetAccess = (field: keyof ClientAccessConfig["budgetAccess"]) => {
    if (!editedConfig) return;
    setEditedConfig({
      ...editedConfig,
      budgetAccess: {
        ...editedConfig.budgetAccess,
        [field]: !editedConfig.budgetAccess[field],
      },
    });
    setHasChanges(true);
  };

  const handleSave = () => {
    if (!editedConfig) return;
    const updatedConfig = {
      ...editedConfig,
      updatedAt: new Date().toISOString(),
      updatedBy: "Admin", // Would come from auth context in real app
    };
    updateClientConfig(updatedConfig);
    setSelectedClient(updatedConfig);
    setHasChanges(false);
    toast.success("Client access settings saved successfully");
  };

  const handleReset = () => {
    if (!editedConfig) return;
    setEditedConfig({
      ...editedConfig,
      ...DEFAULT_CLIENT_ACCESS,
      updatedAt: new Date().toISOString(),
    });
    setHasChanges(true);
    setConfirmResetOpen(false);
    toast.info("Settings reset to defaults. Click Save to apply.");
  };

  if (configs.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Users className="w-12 h-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Clients Configured</h3>
          <p className="text-muted-foreground text-center max-w-sm">
            Client access configurations will appear here once you have clients with the "client" role.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Client Access Configuration
              </CardTitle>
              <CardDescription>
                Control what your clients can see in their dashboards
              </CardDescription>
            </div>
            {hasChanges && (
              <Badge variant="secondary" className="animate-pulse">
                Unsaved Changes
              </Badge>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Client List Sidebar */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Clients</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[400px]">
              {configs.map((config) => (
                <button
                  key={config.id}
                  onClick={() => handleSelectClient(config)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors border-l-2",
                    selectedClient?.id === config.id
                      ? "bg-muted/50 border-l-primary"
                      : "border-l-transparent"
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{config.clientName}</p>
                    <p className="text-xs text-muted-foreground truncate">{config.clientEmail}</p>
                  </div>
                </button>
              ))}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Configuration Panel */}
        {editedConfig && (
          <Card className="lg:col-span-3">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{editedConfig.clientName}</CardTitle>
                  <CardDescription>
                    Last updated: {new Date(editedConfig.updatedAt).toLocaleDateString()} by {editedConfig.updatedBy}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setConfirmResetOpen(true)}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                  <Button size="sm" onClick={handleSave} disabled={!hasChanges}>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="dashboard" className="space-y-4">
                <TabsList className="grid grid-cols-4 w-full">
                  <TabsTrigger value="dashboard" className="gap-1">
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="hidden sm:inline">Dashboard</span>
                  </TabsTrigger>
                  <TabsTrigger value="campaigns" className="gap-1">
                    <BarChart3 className="w-4 h-4" />
                    <span className="hidden sm:inline">Campaigns</span>
                  </TabsTrigger>
                  <TabsTrigger value="budget" className="gap-1">
                    <DollarSign className="w-4 h-4" />
                    <span className="hidden sm:inline">Budget</span>
                  </TabsTrigger>
                  <TabsTrigger value="reports" className="gap-1">
                    <FileText className="w-4 h-4" />
                    <span className="hidden sm:inline">Reports</span>
                  </TabsTrigger>
                </TabsList>

                {/* Dashboard Tab */}
                <TabsContent value="dashboard" className="space-y-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-3">Dashboard Sections</h4>
                      <div className="grid gap-3">
                        {[
                          { key: "kpiCards" as const, label: "KPI Cards", desc: "Show key performance indicator cards" },
                          { key: "performanceChart" as const, label: "Performance Chart", desc: "Show weekly performance chart" },
                          { key: "activityFeed" as const, label: "Activity Feed", desc: "Show recent activity updates" },
                          { key: "budgetOverview" as const, label: "Budget Overview", desc: "Show budget summary information" },
                        ].map((section) => (
                          <div
                            key={section.key}
                            className="flex items-center justify-between p-3 rounded-lg border bg-card"
                          >
                            <div className="flex items-center gap-3">
                              {editedConfig.dashboardSections[section.key] ? (
                                <Eye className="w-4 h-4 text-primary" />
                              ) : (
                                <EyeOff className="w-4 h-4 text-muted-foreground" />
                              )}
                              <div>
                                <Label className="font-medium">{section.label}</Label>
                                <p className="text-xs text-muted-foreground">{section.desc}</p>
                              </div>
                            </div>
                            <Switch
                              checked={editedConfig.dashboardSections[section.key]}
                              onCheckedChange={() => handleToggleDashboardSection(section.key)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-medium mb-3">Visible Metrics</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        Select which KPI metrics the client can see on their dashboard
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {CLIENT_VISIBLE_METRICS.map((metric) => (
                          <div
                            key={metric.id}
                            className={cn(
                              "flex items-center gap-2 p-2 rounded-md border cursor-pointer transition-colors",
                              editedConfig.visibleMetrics.includes(metric.id)
                                ? "bg-primary/10 border-primary/50"
                                : "hover:bg-muted/50"
                            )}
                            onClick={() => handleToggleMetric(metric.id)}
                          >
                            <Checkbox
                              checked={editedConfig.visibleMetrics.includes(metric.id)}
                              onCheckedChange={() => handleToggleMetric(metric.id)}
                            />
                            <span className="text-sm">{metric.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-medium mb-3">Additional Page Access</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        Grant access to additional pages beyond the main dashboard
                      </p>
                      <div className="grid gap-3">
                        {[
                          { key: "campaigns" as const, label: "Campaigns", desc: "Allow viewing campaign performance page" },
                          { key: "budgetTracker" as const, label: "Budget Tracker", desc: "Allow viewing budget tracking page" },
                          { key: "reports" as const, label: "Reports", desc: "Allow viewing and downloading reports" },
                          { key: "leads" as const, label: "Leads", desc: "Allow viewing leads management page" },
                        ].map((page) => (
                          <div
                            key={page.key}
                            className="flex items-center justify-between p-3 rounded-lg border bg-card"
                          >
                            <div>
                              <Label className="font-medium">{page.label}</Label>
                              <p className="text-xs text-muted-foreground">{page.desc}</p>
                            </div>
                            <Switch
                              checked={editedConfig.pageAccess[page.key]}
                              onCheckedChange={() => handleTogglePageAccess(page.key)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* Campaigns Tab */}
                <TabsContent value="campaigns" className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
                      <div>
                        <Label className="font-medium">Can View Campaigns</Label>
                        <p className="text-sm text-muted-foreground">
                          Allow client to see campaign performance data
                        </p>
                      </div>
                      <Switch
                        checked={editedConfig.campaignAccess.canViewCampaigns}
                        onCheckedChange={() => handleToggleCampaignAccess("canViewCampaigns")}
                      />
                    </div>

                    {editedConfig.campaignAccess.canViewCampaigns && (
                      <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="metrics">
                          <AccordionTrigger>Campaign Metrics Visibility</AccordionTrigger>
                          <AccordionContent className="space-y-3 pt-2">
                            {[
                              { key: "canViewSpend" as const, label: "Spend Data", desc: "Show campaign spending information" },
                              { key: "canViewLeads" as const, label: "Lead Data", desc: "Show lead generation metrics" },
                              { key: "canViewConversions" as const, label: "Conversions", desc: "Show conversion tracking data" },
                            ].map((item) => (
                              <div
                                key={item.key}
                                className="flex items-center justify-between p-3 rounded-lg border"
                              >
                                <div>
                                  <Label>{item.label}</Label>
                                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                                </div>
                                <Switch
                                  checked={editedConfig.campaignAccess[item.key]}
                                  onCheckedChange={() => handleToggleCampaignAccess(item.key)}
                                />
                              </div>
                            ))}
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    )}
                  </div>
                </TabsContent>

                {/* Budget Tab */}
                <TabsContent value="budget" className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
                      <div>
                        <Label className="font-medium">Can View Budget</Label>
                        <p className="text-sm text-muted-foreground">
                          Allow client to see budget tracking information
                        </p>
                      </div>
                      <Switch
                        checked={editedConfig.budgetAccess.canViewBudget}
                        onCheckedChange={() => handleToggleBudgetAccess("canViewBudget")}
                      />
                    </div>

                    {editedConfig.budgetAccess.canViewBudget && (
                      <div className="space-y-3 pl-4 border-l-2 border-primary/30">
                        {[
                          { key: "canViewSpendDetails" as const, label: "Spend Details", desc: "Show detailed spending breakdown" },
                          { key: "canViewAlerts" as const, label: "Budget Alerts", desc: "Show budget alert notifications" },
                        ].map((item) => (
                          <div
                            key={item.key}
                            className="flex items-center justify-between p-3 rounded-lg border"
                          >
                            <div>
                              <Label>{item.label}</Label>
                              <p className="text-xs text-muted-foreground">{item.desc}</p>
                            </div>
                            <Switch
                              checked={editedConfig.budgetAccess[item.key]}
                              onCheckedChange={() => handleToggleBudgetAccess(item.key)}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                {/* Reports Tab */}
                <TabsContent value="reports" className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
                      <div>
                        <Label className="font-medium">Can View Reports</Label>
                        <p className="text-sm text-muted-foreground">
                          Allow client to access generated reports
                        </p>
                      </div>
                      <Switch
                        checked={editedConfig.reportAccess.canViewReports}
                        onCheckedChange={(checked) => handleToggleReportAccess("canViewReports", checked)}
                      />
                    </div>

                    {editedConfig.reportAccess.canViewReports && (
                      <>
                        <div className="flex items-center justify-between p-4 rounded-lg border bg-card">
                          <div>
                            <Label className="font-medium">Can Download Reports</Label>
                            <p className="text-sm text-muted-foreground">
                              Allow client to download report files
                            </p>
                          </div>
                          <Switch
                            checked={editedConfig.reportAccess.canDownloadReports}
                            onCheckedChange={(checked) => handleToggleReportAccess("canDownloadReports", checked)}
                          />
                        </div>

                        <div>
                          <h4 className="font-medium mb-3">Visible Report Types</h4>
                          <div className="grid grid-cols-2 gap-2">
                            {REPORT_TYPES.map((report) => (
                              <div
                                key={report.id}
                                className={cn(
                                  "flex items-center gap-2 p-3 rounded-md border cursor-pointer transition-colors",
                                  editedConfig.reportAccess.visibleReportTypes.includes(report.id)
                                    ? "bg-primary/10 border-primary/50"
                                    : "hover:bg-muted/50"
                                )}
                                onClick={() => handleToggleReportType(report.id)}
                              >
                                <Checkbox
                                  checked={editedConfig.reportAccess.visibleReportTypes.includes(report.id)}
                                  onCheckedChange={() => handleToggleReportType(report.id)}
                                />
                                <span className="text-sm">{report.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Reset Confirmation Dialog */}
      <Dialog open={confirmResetOpen} onOpenChange={setConfirmResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset to Default Settings?</DialogTitle>
            <DialogDescription>
              This will reset all access settings for {editedConfig?.clientName} to their default values.
              You'll need to click Save to apply the changes.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReset}>
              Reset Settings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
