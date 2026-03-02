import { useState, useEffect } from "react";
import { startOfMonth } from "date-fns";
import { DateRangeValue } from "@/components/ui/date-range-picker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Check, Settings, History, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

import { AlertStatCards } from "@/components/alerts/AlertStatCards";
import { AlertFilters } from "@/components/alerts/AlertFilters";
import { AlertCard } from "@/components/alerts/AlertCard";
import { AlertDetailsModal } from "@/components/alerts/AlertDetailsModal";
import { AlertRulesSection } from "@/components/alerts/AlertRulesSection";
import { CreateRuleModal } from "@/components/alerts/CreateRuleModal";
import { MetricCardsGridSkeleton, AlertListSkeleton, SettingsSectionSkeleton } from "@/components/ui/loading-skeletons";
import { NoAlertsEmptyState } from "@/components/ui/empty-states";
import { AlertService } from "@/services/alert.service";
import { getAlertStats, AlertRule, Alert } from "@/lib/alerts-data";

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [rules, setRules] = useState<AlertRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState<DateRangeValue>({
    from: new Date("2020-01-01"),
    to: new Date(),
    label: "All time"
  });
  const [activeTab, setActiveTab] = useState("active");
  const [createRuleOpen, setCreateRuleOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<AlertRule | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    setIsLoading(true);
    try {
      const data = await AlertService.getAlerts();
      const mappedAlerts = Array.isArray(data) ? data.map((item: any) => {
        const baseAlert = item.alert || item;

        // Map API severity to UI severity and impactLevel
        const apiSeverity = String(baseAlert.severity || "info").toLowerCase();
        let uiSeverity: 'critical' | 'warning' | 'info' = 'info' as any;
        let impactLevel: 'high' | 'medium' | 'low' = 'low' as any;

        if (apiSeverity === 'critical' || apiSeverity === 'high') {
          uiSeverity = 'critical';
          impactLevel = 'high';
        } else if (apiSeverity === 'warning' || apiSeverity === 'medium') {
          uiSeverity = 'warning';
          impactLevel = 'medium';
        }

        return {
          ...baseAlert,
          id: baseAlert.id || item.id,
          title: baseAlert.title || "Unknown Alert",
          description: baseAlert.description || "",
          severity: uiSeverity,
          impactLevel: impactLevel,
          category: baseAlert.category || "campaign",
          status: (baseAlert.status || item.alert_action || "open").toLowerCase(),
          createdAt: baseAlert.createdAt || item.created_at || new Date().toISOString(),
          recommendations: baseAlert.recommendations || [],
          quickActions: baseAlert.quickActions || [],
          // Metadata items for better UI display
          metric: baseAlert.metric,
          currentValue: baseAlert.current_value,
          previousValue: baseAlert.previous_value,
          changePercentage: baseAlert.change_percentage,
          campaignId: item.campaign_id,
          profileId: item.profile_id
        };
      }) : [];

      setAlerts(mappedAlerts);
    } catch (err) {
      toast.error("Failed to fetch alerts");
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate stats
  const stats = getAlertStats(alerts as any);

  // Filter alerts
  const filteredAlerts = alerts.filter((alert) => {
    const matchesSearch =
      alert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = severityFilter === "all" || alert.severity === severityFilter;
    const matchesCategory = categoryFilter === "all" || alert.category === categoryFilter;
    const matchesStatus = statusFilter === "all" || alert.status === statusFilter;

    // Date filter
    let matchesDate = true;
    if (dateFilter.label !== "All time" && dateFilter.from && dateFilter.to) {
      const alertDate = new Date(alert.createdAt);
      matchesDate = alertDate >= dateFilter.from && alertDate <= dateFilter.to;
    }

    return matchesSearch && matchesSeverity && matchesCategory && matchesStatus && matchesDate;
  });

  // Separate active and history alerts
  const activeAlerts = filteredAlerts.filter((a) => a.status === "open" || a.status === "acknowledged");
  const historyAlerts = filteredAlerts.filter((a) => a.status === "resolved" || a.status === "dismissed");

  // Alert actions
  const handleAcknowledge = async (id: string) => {
    try {
      await AlertService.updateAlertStatus(id, "acknowledged");
      await fetchAlerts();
      toast.success("Alert acknowledged");
    } catch (err) {
      toast.error("Failed to update alert status");
    }
  };

  const handleDismiss = async (id: string) => {
    try {
      await AlertService.updateAlertStatus(id, "dismissed");
      await fetchAlerts();
      toast.success("Alert dismissed");
    } catch (err) {
      toast.error("Failed to update alert status");
    }
  };

  const handleSnooze = (id: string, hours: number) => {
    toast.success(`Alert snoozed for ${hours} hour${hours > 1 ? "s" : ""}`);
  };

  const handleReopen = async (id: string) => {
    try {
      await AlertService.updateAlertStatus(id, "open");
      await fetchAlerts();
      toast.success("Alert marked as unread");
    } catch (err) {
      toast.error("Failed to update alert status");
    }
  };

  const handleMarkAllRead = () => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.status === "open"
          ? { ...a, status: "acknowledged" as const, acknowledgedAt: new Date().toISOString() }
          : a
      )
    );
    toast.success("All alerts marked as read");
  };

  const handleExport = () => {
    toast.success("Alerts exported to CSV");
  };

  const handleViewDetails = async (alert: Alert) => {
    try {
      // Use the API to get fresh details if needed, though the list logic already has most data
      const freshAlert = await AlertService.getAlertById(alert.id);

      // Ensure the fresh data is mapped correctly (similar to fetchAlerts logic)
      const baseAlert = (freshAlert as any).alert || freshAlert;
      const apiSeverity = String(baseAlert.severity || "info").toLowerCase();
      let uiSeverity: 'critical' | 'warning' | 'info' = 'info' as any;
      let impactLevel: 'high' | 'medium' | 'low' = 'low' as any;

      if (apiSeverity === 'critical' || apiSeverity === 'high') {
        uiSeverity = 'critical';
        impactLevel = 'high';
      } else if (apiSeverity === 'warning' || apiSeverity === 'medium') {
        uiSeverity = 'warning';
        impactLevel = 'medium';
      }

      setSelectedAlert({
        ...baseAlert,
        id: baseAlert.id || (freshAlert as any).id,
        severity: uiSeverity,
        impactLevel: impactLevel,
        status: baseAlert.status || (freshAlert as any).alert_action || "open",
        createdAt: baseAlert.createdAt || (freshAlert as any).created_at || new Date().toISOString(),
        campaignId: (freshAlert as any).campaign_id,
        profileId: (freshAlert as any).profile_id,
        currentValue: baseAlert.current_value,
        metric: baseAlert.metric,
        recommendations: baseAlert.recommendations || [],
        quickActions: baseAlert.quickActions || [],
        metadata: baseAlert.metadata || {}
      });
      setDetailsOpen(true);
    } catch (err) {
      // Fallback to the alert data we already have if API fails
      setSelectedAlert(alert);
      setDetailsOpen(true);
    }
  };

  // Rule actions
  const handleToggleRule = (id: string, enabled: boolean) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled } : r)));
    toast.success(`Rule ${enabled ? "enabled" : "disabled"}`);
  };

  const handleEditRule = (rule: AlertRule) => {
    setEditingRule(rule);
    setCreateRuleOpen(true);
  };

  const handleDeleteRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
    toast.success("Rule deleted");
  };

  const handleTestRule = (id: string) => {
    toast.success("Test alert sent!");
  };

  const handleCreateRule = (ruleData: Omit<AlertRule, "id">) => {
    if (editingRule) {
      setRules((prev) =>
        prev.map((r) => (r.id === editingRule.id ? { ...r, ...ruleData } : r))
      );
      toast.success("Rule updated");
    } else {
      const newRule: AlertRule = {
        ...ruleData,
        id: `rule-${Date.now()}`,
      };
      setRules((prev) => [...prev, newRule]);
      toast.success("Rule created");
    }
    setEditingRule(null);
  };

  const openCreateRule = () => {
    setEditingRule(null);
    setCreateRuleOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Alert Center</h1>
          <p className="text-muted-foreground">
            Manage proactive notifications and configure alert rules
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
            <Check className="w-4 h-4 mr-2" />
            Mark All Read
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Preferences
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <AlertStatCards stats={stats} />

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="active" className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Active Alerts
            {stats.critical + stats.warning > 0 && (
              <Badge variant="critical" className="ml-1 h-5">
                {stats.critical + stats.warning}
              </Badge>
            )}
          </TabsTrigger>
          {/* <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="w-4 h-4" />
            History
          </TabsTrigger>
          <TabsTrigger value="rules" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Rules
          </TabsTrigger> */}
        </TabsList>

        {/* Active Alerts */}
        <TabsContent value="active" className="space-y-4">
          <AlertFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            severityFilter={severityFilter}
            onSeverityChange={setSeverityFilter}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            dateFilter={dateFilter}
            onDateChange={setDateFilter}
            onExport={handleExport}
          />

          <div className="space-y-3">
            {isLoading ? (
              <AlertListSkeleton count={5} />
            ) : activeAlerts.length > 0 ? (
              activeAlerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert as any}
                  onAcknowledge={handleAcknowledge}
                  onDismiss={handleDismiss}
                  onSnooze={handleSnooze}
                  onReopen={handleReopen}
                  onViewDetails={handleViewDetails}
                />
              ))
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-medium text-foreground mb-1">No alerts found</h3>
                  <p className="text-sm text-muted-foreground">
                    {searchQuery || severityFilter !== "all" || categoryFilter !== "all"
                      ? "Try adjusting your filters"
                      : "You're all caught up!"}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* History */}
        {/* <TabsContent value="history" className="space-y-4">
          ...
        </TabsContent> */}

        {/* Rules */}
        {/* <TabsContent value="rules">
          ...
        </TabsContent> */}
      </Tabs>

      {/* Create/Edit Rule Modal */}
      <CreateRuleModal
        open={createRuleOpen}
        onOpenChange={(open) => {
          setCreateRuleOpen(open);
          if (!open) setEditingRule(null);
        }}
        onCreateRule={handleCreateRule}
        editingRule={editingRule}
      />

      {/* Alert Details Modal */}
      <AlertDetailsModal
        alert={selectedAlert}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onAcknowledge={(id) => {
          handleAcknowledge(id);
          setDetailsOpen(false);
        }}
        onDismiss={(id) => {
          handleDismiss(id);
          setDetailsOpen(false);
        }}
      />
    </div>
  );
}
