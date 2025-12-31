import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Check, Settings, History, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

import { AlertStatCards } from "@/components/alerts/AlertStatCards";
import { AlertFilters } from "@/components/alerts/AlertFilters";
import { AlertCard } from "@/components/alerts/AlertCard";
import { AlertRulesSection } from "@/components/alerts/AlertRulesSection";
import { CreateRuleModal } from "@/components/alerts/CreateRuleModal";
import { MetricCardsGridSkeleton, AlertListSkeleton, SettingsSectionSkeleton } from "@/components/ui/loading-skeletons";
import { NoAlertsEmptyState } from "@/components/ui/empty-states";
import { mockAlertsData, mockAlertRules, getAlertStats, Alert, AlertRule } from "@/lib/alerts-data";

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>(mockAlertsData);
  const [rules, setRules] = useState<AlertRule[]>(mockAlertRules);
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("active");
  const [createRuleOpen, setCreateRuleOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<AlertRule | null>(null);

  // Calculate stats
  const stats = getAlertStats(alerts);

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
    if (dateFilter !== "all") {
      const alertDate = new Date(alert.createdAt);
      const now = new Date();
      if (dateFilter === "today") {
        matchesDate = alertDate.toDateString() === now.toDateString();
      } else if (dateFilter === "week") {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        matchesDate = alertDate >= weekAgo;
      } else if (dateFilter === "month") {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        matchesDate = alertDate >= monthAgo;
      }
    }

    return matchesSearch && matchesSeverity && matchesCategory && matchesStatus && matchesDate;
  });

  // Separate active and history alerts
  const activeAlerts = filteredAlerts.filter((a) => a.status === "open" || a.status === "acknowledged");
  const historyAlerts = filteredAlerts.filter((a) => a.status === "resolved" || a.status === "dismissed");

  // Alert actions
  const handleAcknowledge = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: "acknowledged" as const, acknowledgedAt: new Date().toISOString() }
          : a
      )
    );
    toast.success("Alert acknowledged");
  };

  const handleDismiss = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "dismissed" as const } : a))
    );
    toast.success("Alert dismissed");
  };

  const handleSnooze = (id: string, hours: number) => {
    toast.success(`Alert snoozed for ${hours} hour${hours > 1 ? "s" : ""}`);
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
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="w-4 h-4" />
            History
          </TabsTrigger>
          <TabsTrigger value="rules" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Rules
          </TabsTrigger>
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
            {activeAlerts.length > 0 ? (
              activeAlerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onAcknowledge={handleAcknowledge}
                  onDismiss={handleDismiss}
                  onSnooze={handleSnooze}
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
        <TabsContent value="history" className="space-y-4">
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
            {historyAlerts.length > 0 ? (
              historyAlerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onAcknowledge={handleAcknowledge}
                  onDismiss={handleDismiss}
                  onSnooze={handleSnooze}
                />
              ))
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <History className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-medium text-foreground mb-1">No history yet</h3>
                  <p className="text-sm text-muted-foreground">
                    Resolved and dismissed alerts will appear here
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Rules */}
        <TabsContent value="rules">
          <AlertRulesSection
            rules={rules}
            onToggleRule={handleToggleRule}
            onEditRule={handleEditRule}
            onDeleteRule={handleDeleteRule}
            onTestRule={handleTestRule}
            onCreateRule={openCreateRule}
          />
        </TabsContent>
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
    </div>
  );
}
