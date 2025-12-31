import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DollarSign,
  TrendingUp,
  Users,
  Share2,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Bell,
  Mail,
  MessageSquare,
  Smartphone,
  Play,
} from "lucide-react";
import { AlertRule } from "@/lib/alerts-data";
import { cn } from "@/lib/utils";

interface AlertRulesSectionProps {
  rules: AlertRule[];
  onToggleRule: (id: string, enabled: boolean) => void;
  onEditRule: (rule: AlertRule) => void;
  onDeleteRule: (id: string) => void;
  onTestRule: (id: string) => void;
  onCreateRule: () => void;
}

export function AlertRulesSection({
  rules,
  onToggleRule,
  onEditRule,
  onDeleteRule,
  onTestRule,
  onCreateRule,
}: AlertRulesSectionProps) {
  const categories = ['budget', 'campaign', 'lead', 'social', 'system'];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'budget':
        return <DollarSign className="w-4 h-4" />;
      case 'campaign':
        return <TrendingUp className="w-4 h-4" />;
      case 'lead':
        return <Users className="w-4 h-4" />;
      case 'social':
        return <Share2 className="w-4 h-4" />;
      case 'system':
        return <Settings className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <Badge variant="critical">Critical</Badge>;
      case 'warning':
        return <Badge variant="warning">Warning</Badge>;
      case 'info':
        return <Badge variant="info">Info</Badge>;
      default:
        return null;
    }
  };

  const formatTrigger = (trigger: AlertRule['trigger']) => {
    const operatorMap: Record<string, string> = {
      'greater_than': '>',
      'less_than': '<',
      'equals': '=',
      'not_equals': '≠',
    };
    return `${trigger.entity} ${trigger.metric} ${operatorMap[trigger.operator] || trigger.operator} ${trigger.value}${typeof trigger.value === 'number' && trigger.metric.includes('utilization') ? '%' : ''}`;
  };

  const RuleCard = ({ rule }: { rule: AlertRule }) => (
    <div
      className={cn(
        "border rounded-lg p-4 transition-all duration-200",
        rule.enabled ? "bg-card" : "bg-muted/30 opacity-70"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            {getCategoryIcon(rule.category)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-medium text-foreground">{rule.name}</h4>
              {getSeverityBadge(rule.severity)}
            </div>
            <p className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded inline-block">
              {formatTrigger(rule.trigger)}
            </p>
            {rule.conditions.length > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                + {rule.conditions.length} condition{rule.conditions.length > 1 ? 's' : ''}
              </p>
            )}
          </div>
        </div>

        <Switch
          checked={rule.enabled}
          onCheckedChange={(checked) => onToggleRule(rule.id, checked)}
        />
      </div>

      {/* Notification Channels */}
      <div className="flex items-center gap-3 mt-4 pt-3 border-t border-border">
        <span className="text-xs text-muted-foreground">Notify via:</span>
        <div className="flex items-center gap-2">
          {rule.notifications.inApp && (
            <div className="p-1.5 rounded bg-muted" title="In-app">
              <Bell className="w-3 h-3 text-muted-foreground" />
            </div>
          )}
          {rule.notifications.email && (
            <div className="p-1.5 rounded bg-muted" title="Email">
              <Mail className="w-3 h-3 text-muted-foreground" />
            </div>
          )}
          {rule.notifications.slack && (
            <div className="p-1.5 rounded bg-muted" title="Slack">
              <MessageSquare className="w-3 h-3 text-muted-foreground" />
            </div>
          )}
          {rule.notifications.sms && (
            <div className="p-1.5 rounded bg-muted" title="SMS">
              <Smartphone className="w-3 h-3 text-muted-foreground" />
            </div>
          )}
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onTestRule(rule.id)}>
            <Play className="w-3 h-3" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEditRule(rule)}>
            <Pencil className="w-3 h-3" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => onDeleteRule(rule.id)}>
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            Alert Rules
          </CardTitle>
          <CardDescription>Configure when and how you want to be notified</CardDescription>
        </div>
        <Button onClick={onCreateRule}>
          <Plus className="w-4 h-4 mr-2" />
          Add Custom Rule
        </Button>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="budget" className="w-full">
          <TabsList className="mb-4">
            {categories.map((cat) => (
              <TabsTrigger key={cat} value={cat} className="capitalize">
                <span className="flex items-center gap-1.5">
                  {getCategoryIcon(cat)}
                  {cat}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map((cat) => (
            <TabsContent key={cat} value={cat} className="space-y-3">
              {rules.filter((r) => r.category === cat).length > 0 ? (
                rules
                  .filter((r) => r.category === cat)
                  .map((rule) => <RuleCard key={rule.id} rule={rule} />)
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No {cat} rules configured</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={onCreateRule}>
                    <Plus className="w-4 h-4 mr-1" />
                    Create Rule
                  </Button>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
