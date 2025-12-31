import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Plug,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  Plus,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  Send,
} from "lucide-react";
import { Integration } from "@/lib/settings-data";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface IntegrationsSettingsProps {
  integrations: Integration[];
  onConnect: (id: string) => void;
  onDisconnect: (id: string) => void;
  onReconnect: (id: string) => void;
}

export function IntegrationsSettings({
  integrations,
  onConnect,
  onDisconnect,
  onReconnect,
}: IntegrationsSettingsProps) {
  const [showApiKey, setShowApiKey] = useState(false);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [addIntegrationOpen, setAddIntegrationOpen] = useState(false);

  const apiKey = 'mk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxx';
  const webhookSecret = 'whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxx';
  const webhookUrl = 'https://app.markops.ai/webhooks/your-workspace-id';

  const getStatusIcon = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return <CheckCircle2 className="w-4 h-4 text-success" />;
      case 'disconnected':
        return <XCircle className="w-4 h-4 text-muted-foreground" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-destructive" />;
    }
  };

  const getStatusBadge = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return <Badge variant="success">Connected</Badge>;
      case 'disconnected':
        return <Badge variant="secondary">Not Connected</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
    }
  };

  const getPlatformIcon = (icon: string) => {
    const colors: Record<string, string> = {
      meta: 'bg-[hsl(214,89%,52%)]',
      google: 'bg-[hsl(142,70%,45%)]',
      linkedin: 'bg-[hsl(201,100%,35%)]',
      hubspot: 'bg-[hsl(16,100%,50%)]',
      salesforce: 'bg-[hsl(206,100%,40%)]',
      slack: 'bg-[hsl(340,70%,50%)]',
    };
    return (
      <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm", colors[icon] || 'bg-primary')}>
        {icon.charAt(0).toUpperCase()}
      </div>
    );
  };

  const handleCopyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    toast.success("API key copied to clipboard");
  };

  const handleCopyWebhookUrl = () => {
    navigator.clipboard.writeText(webhookUrl);
    toast.success("Webhook URL copied to clipboard");
  };

  const handleTestWebhook = async () => {
    setTestingWebhook(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setTestingWebhook(false);
    toast.success("Webhook test sent successfully");
  };

  const handleRegenerateApiKey = () => {
    toast.success("API key regenerated");
  };

  return (
    <div className="space-y-6">
      {/* Connected Platforms */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Plug className="w-5 h-5" />
              Connected Platforms
            </CardTitle>
            <CardDescription>Manage your advertising and marketing platform connections</CardDescription>
          </div>
          <Button onClick={() => setAddIntegrationOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Integration
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {integrations.map((integration) => (
              <div
                key={integration.id}
                className="flex items-center justify-between p-4 rounded-lg border"
              >
                <div className="flex items-center gap-4">
                  {getPlatformIcon(integration.icon)}
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{integration.name}</h4>
                      {getStatusBadge(integration.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">{integration.description}</p>
                    {integration.status === 'connected' && (
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span>Account: {integration.account}</span>
                        <span>•</span>
                        <span>Last sync: {integration.lastSync}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {integration.status === 'connected' ? (
                    <>
                      <Button variant="outline" size="sm" onClick={() => onReconnect(integration.id)}>
                        <RefreshCw className="w-4 h-4 mr-1" />
                        Reconnect
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => onDisconnect(integration.id)}>
                        Disconnect
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" onClick={() => onConnect(integration.id)}>
                      Connect
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* API Access */}
      <Card>
        <CardHeader>
          <CardTitle>API Access</CardTitle>
          <CardDescription>
            Access the Markops API for custom integrations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* API Key */}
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
              <Button variant="outline" onClick={handleRegenerateApiKey}>
                Regenerate
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Keep this key secret. Regenerating will invalidate the current key.
            </p>
          </div>

          {/* API Documentation Link */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <p className="font-medium">API Documentation</p>
              <p className="text-sm text-muted-foreground">
                Learn how to integrate with the Markops API
              </p>
            </div>
            <Button variant="outline">
              <ExternalLink className="w-4 h-4 mr-2" />
              View Docs
            </Button>
          </div>

          {/* Webhook URL */}
          <div className="space-y-2">
            <Label>Webhook URL</Label>
            <div className="flex gap-2">
              <Input value={webhookUrl} readOnly className="font-mono text-sm" />
              <Button variant="outline" onClick={handleCopyWebhookUrl}>
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Webhook Secret */}
          <div className="space-y-2">
            <Label>Webhook Secret</Label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Input
                  type={showWebhookSecret ? "text" : "password"}
                  value={webhookSecret}
                  readOnly
                  className="pr-10 font-mono text-sm"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full"
                  onClick={() => setShowWebhookSecret(!showWebhookSecret)}
                >
                  {showWebhookSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
              <Button variant="outline" onClick={() => toast.success("Webhook secret regenerated")}>
                Regenerate
              </Button>
            </div>
          </div>

          {/* Test Webhook */}
          <Button variant="outline" onClick={handleTestWebhook} disabled={testingWebhook}>
            <Send className="w-4 h-4 mr-2" />
            {testingWebhook ? "Sending..." : "Test Webhook"}
          </Button>
        </CardContent>
      </Card>

      {/* Add Integration Modal */}
      <Dialog open={addIntegrationOpen} onOpenChange={setAddIntegrationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Integration</DialogTitle>
            <DialogDescription>
              Choose a platform to connect
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-4">
            {integrations.filter(i => i.status === 'disconnected').map((integration) => (
              <button
                key={integration.id}
                className="flex items-center gap-3 p-4 rounded-lg border hover:border-primary hover:bg-primary/5 transition-colors text-left"
                onClick={() => {
                  onConnect(integration.id);
                  setAddIntegrationOpen(false);
                }}
              >
                {getPlatformIcon(integration.icon)}
                <div>
                  <p className="font-medium">{integration.name}</p>
                  <p className="text-xs text-muted-foreground">{integration.description}</p>
                </div>
              </button>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddIntegrationOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
