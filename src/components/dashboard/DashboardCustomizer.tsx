import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  GripVertical,
  Plus,
  Trash2,
  Save,
  LayoutGrid,
  Settings2,
  Database,
  Link2,
  RefreshCw,
  Check,
  AlertCircle,
  FileSpreadsheet,
  BarChart3,
} from "lucide-react";
import {
  DashboardWidget,
  DashboardView,
  DataSource,
  AVAILABLE_METRICS,
  mockDashboardViews,
  mockDataSources,
} from "@/lib/dashboard-config";
import { cn } from "@/lib/utils";

interface DashboardCustomizerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentView: DashboardView;
  onSaveView: (view: DashboardView) => void;
  availableMetrics?: { id: string; name: string; category: string; icon?: string }[];
  onMetricToggle?: (metricId: string) => void;
  initialSelectedMetrics?: string[];
}

export function DashboardCustomizer({
  open,
  onOpenChange,
  currentView,
  onSaveView,
  availableMetrics = AVAILABLE_METRICS,
  onMetricToggle,
  initialSelectedMetrics,
}: DashboardCustomizerProps) {
  const [activeTab, setActiveTab] = useState("metrics");
  const [widgets, setWidgets] = useState<DashboardWidget[]>(currentView.widgets);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(
    widgets
      .filter((w) => w.type === "kpi-card" && w.config?.metric)
      .map((w) => w.config?.metric as string)
  );
  const [viewName, setViewName] = useState(currentView.name);
  const [dataSources, setDataSources] = useState<DataSource[]>(mockDataSources);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);

  // Sync state when dialog opens or currentView changes
  useEffect(() => {
    if (open) {
      setWidgets(currentView.widgets);
      // Prioritize explicit initialSelectedMetrics if provided, otherwise fallback to widgets
      if (initialSelectedMetrics && initialSelectedMetrics.length > 0) {
        setSelectedMetrics(initialSelectedMetrics);
      } else {
        setSelectedMetrics(
          currentView.widgets
            .filter((w) => w.type === "kpi-card" && w.enabled && w.config?.metric)
            .map((w) => w.config?.metric as string)
        );
      }
      setViewName(currentView.name);
    }
  }, [open, currentView, initialSelectedMetrics]);

  const handleToggleWidget = (widgetId: string, enabled: boolean) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === widgetId ? { ...w, enabled } : w))
    );
  };

  const handleToggleMetric = (metricId: string) => {
    setSelectedMetrics((prev) =>
      prev.includes(metricId)
        ? prev.filter((m) => m !== metricId)
        : [...prev, metricId]
    );

    if (onMetricToggle) {
      onMetricToggle(metricId);
    }
  };

  const handleSyncDataSource = async (sourceId: string) => {
    setIsSyncing(sourceId);
    // Simulate sync
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setDataSources((prev) =>
      prev.map((ds) =>
        ds.id === sourceId
          ? { ...ds, lastSync: new Date().toISOString() }
          : ds
      )
    );
    setIsSyncing(null);
  };

  const handleSave = () => {
    // Update widgets based on selected metrics
    const updatedWidgets = [...widgets];

    // 1. Update existing kpi-card widgets
    const finalWidgets = updatedWidgets.map(w => {
      if (w.type === "kpi-card" && w.config?.metric) {
        return {
          ...w,
          enabled: selectedMetrics.includes(w.config.metric as string)
        };
      }
      return w;
    });

    // 2. Add new metrics that don't have a widget yet
    selectedMetrics.forEach(metricId => {
      const exists = finalWidgets.some(w => w.type === "kpi-card" && w.config?.metric === metricId);
      if (!exists) {
        const metricInfo = availableMetrics.find(m => m.id === metricId);
        finalWidgets.push({
          id: `kpi-${metricId}`,
          type: "kpi-card",
          title: metricInfo?.name || metricId,
          description: `Key metric: ${metricInfo?.name || metricId}`,
          enabled: true,
          width: "small",
          height: "small",
          order: finalWidgets.length + 1,
          config: { metric: metricId }
        });
      }
    });

    const updatedView: DashboardView = {
      ...currentView,
      name: viewName,
      widgets: finalWidgets,
      updatedAt: new Date().toISOString(),
    };
    onSaveView(updatedView);
    onOpenChange(false);
  };

  const getStatusIcon = (status: DataSource["connectionStatus"]) => {
    switch (status) {
      case "connected":
        return <Check className="w-4 h-4 text-alert-success" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-destructive" />;
      default:
        return <AlertCircle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings2 className="w-5 h-5" />
            Customize Dashboard
          </DialogTitle>
          <DialogDescription>
            Configure widgets, select metrics, and manage data sources
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
          <TabsList className="grid w-full grid-cols-1">
            {/* <TabsTrigger value="widgets" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Widgets
            </TabsTrigger> */}
            <TabsTrigger value="metrics" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Metrics
            </TabsTrigger>
            {/* <TabsTrigger value="data-sources" className="flex items-center gap-2">
              <Database className="w-4 h-4" />
              Data Sources
            </TabsTrigger> */}
          </TabsList>

          <ScrollArea className="h-[450px] mt-4">
            {/* <TabsContent value="widgets" className="space-y-4 mt-0">
              <div className="space-y-2">
                <Label htmlFor="view-name">View Name</Label>
                <Input
                  id="view-name"
                  value={viewName}
                  onChange={(e) => setViewName(e.target.value)}
                  placeholder="My Custom View"
                />
              </div>

              <div className="space-y-2">
                <Label>Toggle Widgets</Label>
                <div className="space-y-2">
                  {widgets.map((widget) => (
                    <div
                      key={widget.id}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-lg border transition-colors",
                        widget.enabled
                          ? "bg-accent/50 border-border"
                          : "bg-muted/30 border-border/50"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                        <div>
                          <p className="font-medium text-sm">{widget.title}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={widget.enabled}
                          onCheckedChange={(checked) =>
                          handleToggleWidget(widget.id, checked)
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent> */}

            <TabsContent value="metrics" className="space-y-4 mt-0">
              <p className="text-sm text-muted-foreground">
                Select which metrics to display on your KPI cards
              </p>

              <div className="grid grid-cols-2 gap-3">
                {availableMetrics.map((metric) => {
                  const isSelected = selectedMetrics.includes(metric.id);
                  return (
                    <button
                      key={metric.id}
                      onClick={() => handleToggleMetric(metric.id)}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-lg border text-left transition-all",
                        isSelected
                          ? "bg-primary/10 border-primary"
                          : "bg-card border-border hover:border-primary/50"
                      )}
                    >
                      <div
                        className={cn(
                          "flex items-center justify-center w-8 h-8 rounded-lg",
                          isSelected ? "bg-primary/20" : "bg-muted"
                        )}
                      >
                        {isSelected && <Check className="w-4 h-4 text-primary" />}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{metric.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {metric.category}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </TabsContent>

            {/* <TabsContent value="data-sources" className="space-y-4 mt-0">
 ...
            </TabsContent> */}
          </ScrollArea>
        </Tabs>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            <Select defaultValue={currentView.id}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Load saved view" />
              </SelectTrigger>
              <SelectContent>
                {mockDashboardViews.map((view) => (
                  <SelectItem key={view.id} value={view.id}>
                    {view.name}
                    {view.isDefault && (
                      <Badge variant="secondary" className="ml-2 text-xs">
                        Default
                      </Badge>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" />
              Save View
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
