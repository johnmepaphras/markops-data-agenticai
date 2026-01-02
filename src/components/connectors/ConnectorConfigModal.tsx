import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  Settings2,
  Database,
  Clock,
  Shield,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Trash2,
  ExternalLink,
  Calendar,
  BarChart3,
  Zap,
} from "lucide-react";
import { Connector } from "@/lib/connectors-data";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface ConnectorConfigModalProps {
  connector: Connector | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConnect: (id: string) => void;
  onDisconnect: (id: string) => void;
}

const mockSyncHistory = [
  { id: 1, status: "success", date: "2026-01-02 14:30", records: 12453, duration: "2m 34s" },
  { id: 2, status: "success", date: "2026-01-02 08:00", records: 12401, duration: "2m 28s" },
  { id: 3, status: "warning", date: "2026-01-01 14:30", records: 11982, duration: "4m 12s" },
  { id: 4, status: "success", date: "2026-01-01 08:00", records: 11950, duration: "2m 31s" },
  { id: 5, status: "error", date: "2025-12-31 14:30", records: 0, duration: "-" },
];

const mockDataFields = [
  { name: "campaign_id", type: "string", synced: true },
  { name: "campaign_name", type: "string", synced: true },
  { name: "impressions", type: "number", synced: true },
  { name: "clicks", type: "number", synced: true },
  { name: "spend", type: "currency", synced: true },
  { name: "conversions", type: "number", synced: true },
  { name: "ctr", type: "percentage", synced: true },
  { name: "cpc", type: "currency", synced: true },
  { name: "cpm", type: "currency", synced: false },
  { name: "roas", type: "number", synced: true },
  { name: "reach", type: "number", synced: false },
  { name: "frequency", type: "number", synced: false },
];

export function ConnectorConfigModal({
  connector,
  open,
  onOpenChange,
  onConnect,
  onDisconnect,
}: ConnectorConfigModalProps) {
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [autoSync, setAutoSync] = useState(true);
  const [syncFrequency, setSyncFrequency] = useState("6h");

  if (!connector) return null;

  const apiKey = `${connector.id}_xxxxxxxxxxxxxxxxxxxx`;

  const handleCopyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    toast({ title: "API key copied to clipboard" });
  };

  const handleSync = async () => {
    setIsSyncing(true);
    setSyncProgress(0);
    
    const interval = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSyncing(false);
          toast({ 
            title: "Sync Complete", 
            description: `${connector.name} data has been synchronized successfully.` 
          });
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  const handleDisconnect = () => {
    onDisconnect(connector.id);
    onOpenChange(false);
  };

  const handleConnect = () => {
    onConnect(connector.id);
    toast({
      title: "Authentication Required",
      description: `Please authorize Markops AI to access your ${connector.name} account.`,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "warning":
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg"
              style={{ backgroundColor: connector.color }}
            >
              {connector.icon}
            </div>
            <div>
              <DialogTitle className="text-xl flex items-center gap-3">
                {connector.name}
                {connector.connected ? (
                  <Badge variant="success" className="text-xs">
                    <Check className="w-3 h-3 mr-1" />
                    Connected
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs">Not Connected</Badge>
                )}
              </DialogTitle>
              <DialogDescription>
                Configure your {connector.name} integration settings
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {!connector.connected ? (
          /* Not Connected State */
          <div className="flex-1 flex flex-col items-center justify-center py-12">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-xl mb-6"
              style={{ backgroundColor: connector.color }}
            >
              {connector.icon}
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Connect to {connector.name}
            </h3>
            <p className="text-muted-foreground text-center max-w-md mb-6">
              Authorize Markops AI to access your {connector.name} data. Your credentials are securely stored and encrypted.
            </p>
            <div className="flex flex-col gap-3 items-center">
              <Button size="lg" className="gap-2" onClick={handleConnect}>
                <ExternalLink className="w-4 h-4" />
                Connect {connector.name}
              </Button>
              <p className="text-xs text-muted-foreground">
                You'll be redirected to {connector.name} to authorize access
              </p>
            </div>
          </div>
        ) : (
          /* Connected State - Configuration Tabs */
          <Tabs defaultValue="overview" className="flex-1 overflow-hidden flex flex-col">
            <TabsList className="grid w-full grid-cols-4 shrink-0">
              <TabsTrigger value="overview" className="gap-2">
                <BarChart3 className="w-4 h-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="data" className="gap-2">
                <Database className="w-4 h-4" />
                Data Fields
              </TabsTrigger>
              <TabsTrigger value="sync" className="gap-2">
                <RefreshCw className="w-4 h-4" />
                Sync Settings
              </TabsTrigger>
              <TabsTrigger value="advanced" className="gap-2">
                <Settings2 className="w-4 h-4" />
                Advanced
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-y-auto mt-4">
              {/* Overview Tab */}
              <TabsContent value="overview" className="m-0 space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-foreground">Active</p>
                          <p className="text-sm text-muted-foreground">Connection Status</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Database className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-foreground">12,453</p>
                          <p className="text-sm text-muted-foreground">Records Synced</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                          <Clock className="w-5 h-5 text-accent" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-foreground">2h ago</p>
                          <p className="text-sm text-muted-foreground">Last Sync</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Sync History */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Recent Sync History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {mockSyncHistory.map((sync) => (
                        <div
                          key={sync.id}
                          className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50"
                        >
                          <div className="flex items-center gap-3">
                            {getStatusIcon(sync.status)}
                            <span className="text-sm text-muted-foreground">{sync.date}</span>
                          </div>
                          <div className="flex items-center gap-6 text-sm">
                            <span className="text-muted-foreground">
                              {sync.records.toLocaleString()} records
                            </span>
                            <span className="text-muted-foreground w-16 text-right">
                              {sync.duration}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Data Fields Tab */}
              <TabsContent value="data" className="m-0 space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-base">Available Data Fields</CardTitle>
                        <CardDescription>Select which fields to sync from {connector.name}</CardDescription>
                      </div>
                      <Badge variant="secondary">
                        {mockDataFields.filter(f => f.synced).length}/{mockDataFields.length} enabled
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2">
                      {mockDataFields.map((field) => (
                        <div
                          key={field.name}
                          className={cn(
                            "flex items-center justify-between p-3 rounded-lg border transition-colors",
                            field.synced ? "bg-primary/5 border-primary/20" : "bg-muted/30"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <Switch checked={field.synced} />
                            <div>
                              <p className="text-sm font-medium">{field.name}</p>
                              <p className="text-xs text-muted-foreground">{field.type}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Sync Settings Tab */}
              <TabsContent value="sync" className="m-0 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      Automatic Sync
                    </CardTitle>
                    <CardDescription>Configure automatic data synchronization</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Enable Auto-Sync</p>
                        <p className="text-sm text-muted-foreground">Automatically sync data at regular intervals</p>
                      </div>
                      <Switch checked={autoSync} onCheckedChange={setAutoSync} />
                    </div>

                    {autoSync && (
                      <>
                        <Separator />
                        <div className="space-y-2">
                          <Label>Sync Frequency</Label>
                          <div className="flex gap-2">
                            {["1h", "6h", "12h", "24h"].map((freq) => (
                              <Button
                                key={freq}
                                variant={syncFrequency === freq ? "default" : "outline"}
                                size="sm"
                                onClick={() => setSyncFrequency(freq)}
                              >
                                {freq === "1h" && "Every hour"}
                                {freq === "6h" && "Every 6 hours"}
                                {freq === "12h" && "Twice daily"}
                                {freq === "24h" && "Daily"}
                              </Button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Historical Data
                    </CardTitle>
                    <CardDescription>Configure date range for data sync</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Start Date</Label>
                        <Input type="date" defaultValue="2025-01-01" />
                      </div>
                      <div className="space-y-2">
                        <Label>End Date</Label>
                        <Input type="date" defaultValue="2026-01-02" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Manual Sync */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Manual Sync</p>
                        <p className="text-sm text-muted-foreground">Trigger a sync immediately</p>
                      </div>
                      <Button onClick={handleSync} disabled={isSyncing} className="gap-2">
                        {isSyncing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Syncing...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-4 h-4" />
                            Sync Now
                          </>
                        )}
                      </Button>
                    </div>
                    {isSyncing && (
                      <div className="mt-4 space-y-2">
                        <Progress value={syncProgress} className="h-2" />
                        <p className="text-xs text-muted-foreground text-center">{syncProgress}% complete</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Advanced Tab */}
              <TabsContent value="advanced" className="m-0 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      API Credentials
                    </CardTitle>
                    <CardDescription>Manage your API keys and authentication</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>API Key</Label>
                      <div className="flex gap-2">
                        <div className="flex-1 relative">
                          <Input
                            type={showApiKey ? "text" : "password"}
                            value={apiKey}
                            readOnly
                            className="pr-10 font-mono text-sm"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0 h-full"
                            onClick={() => setShowApiKey(!showApiKey)}
                          >
                            {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                        <Button variant="outline" onClick={handleCopyApiKey}>
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        This key is used for API authentication
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-destructive/50">
                  <CardHeader>
                    <CardTitle className="text-base text-destructive flex items-center gap-2">
                      <Trash2 className="w-4 h-4" />
                      Danger Zone
                    </CardTitle>
                    <CardDescription>Irreversible actions for this integration</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Disconnect Integration</p>
                        <p className="text-sm text-muted-foreground">
                          Remove this integration and all synced data
                        </p>
                      </div>
                      <Button variant="destructive" onClick={handleDisconnect}>
                        Disconnect
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </div>
          </Tabs>
        )}

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {connector.connected && (
            <Button onClick={handleSync} disabled={isSyncing}>
              {isSyncing ? "Syncing..." : "Save Changes"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
