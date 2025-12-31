import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Settings,
  Download,
  Trash2,
  Bug,
  Gauge,
  Terminal,
  Keyboard,
  RotateCcw,
  AlertTriangle,
  Command,
} from "lucide-react";
import { toast } from "sonner";

export function AdvancedSettings() {
  const [debugMode, setDebugMode] = useState(false);
  const [performanceMetrics, setPerformanceMetrics] = useState(false);
  const [logApiCalls, setLogApiCalls] = useState(false);
  const [keyboardShortcuts, setKeyboardShortcuts] = useState(true);
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [downloadingData, setDownloadingData] = useState(false);

  const handleDownloadData = async () => {
    setDownloadingData(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setDownloadingData(false);
    toast.success("Data export started. You'll receive an email when it's ready.");
  };

  const handleResetSettings = () => {
    toast.success("Settings reset to defaults");
  };

  const handleDeleteAccount = () => {
    setDeleteAccountOpen(false);
    toast.success("Account deletion requested. You'll receive a confirmation email.");
  };

  const shortcuts = [
    { keys: ['⌘', 'K'], description: 'Open command palette' },
    { keys: ['⌘', 'S'], description: 'Save current changes' },
    { keys: ['⌘', '/'], description: 'Toggle sidebar' },
    { keys: ['⌘', 'B'], description: 'Go to Budget Tracker' },
    { keys: ['⌘', 'L'], description: 'Go to Leads' },
    { keys: ['⌘', 'D'], description: 'Go to Dashboard' },
    { keys: ['⌘', 'R'], description: 'Go to Reports' },
    { keys: ['⌘', '.'], description: 'Open Settings' },
    { keys: ['Esc'], description: 'Close modal/dialog' },
    { keys: ['?'], description: 'Show keyboard shortcuts' },
  ];

  return (
    <div className="space-y-6">
      {/* Data & Privacy */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Data & Privacy
          </CardTitle>
          <CardDescription>Manage your data and account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <p className="font-medium">Download My Data</p>
              <p className="text-sm text-muted-foreground">
                Export all your data in CSV/JSON format
              </p>
            </div>
            <Button variant="outline" onClick={handleDownloadData} disabled={downloadingData}>
              <Download className="w-4 h-4 mr-2" />
              {downloadingData ? "Preparing..." : "Download"}
            </Button>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-destructive/20 p-4 bg-destructive/5">
            <div>
              <p className="font-medium text-destructive">Delete Account</p>
              <p className="text-sm text-muted-foreground">
                Permanently delete your account and all data
              </p>
            </div>
            <Button variant="destructive" onClick={() => setDeleteAccountOpen(true)}>
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Debug Mode */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bug className="w-5 h-5" />
            Debug Mode
          </CardTitle>
          <CardDescription>Tools for troubleshooting issues</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <Bug className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Enable Debug Mode</p>
                <p className="text-sm text-muted-foreground">
                  Show additional debugging information
                </p>
              </div>
            </div>
            <Switch checked={debugMode} onCheckedChange={setDebugMode} />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <Gauge className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Show Performance Metrics</p>
                <p className="text-sm text-muted-foreground">
                  Display render times and memory usage
                </p>
              </div>
            </div>
            <Switch checked={performanceMetrics} onCheckedChange={setPerformanceMetrics} />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <Terminal className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Log API Calls to Console</p>
                <p className="text-sm text-muted-foreground">
                  Log all API requests and responses
                </p>
              </div>
            </div>
            <Switch checked={logApiCalls} onCheckedChange={setLogApiCalls} />
          </div>
        </CardContent>
      </Card>

      {/* Keyboard Shortcuts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Keyboard className="w-5 h-5" />
            Keyboard Shortcuts
          </CardTitle>
          <CardDescription>Customize your keyboard shortcuts</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <p className="font-medium">Enable Keyboard Shortcuts</p>
              <p className="text-sm text-muted-foreground">
                Use keyboard shortcuts throughout the app
              </p>
            </div>
            <Switch checked={keyboardShortcuts} onCheckedChange={setKeyboardShortcuts} />
          </div>

          <Button variant="outline" onClick={() => setShortcutsOpen(true)}>
            <Command className="w-4 h-4 mr-2" />
            View All Shortcuts
          </Button>
        </CardContent>
      </Card>

      {/* Reset Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5" />
            Reset Settings
          </CardTitle>
          <CardDescription>Restore all settings to their defaults</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={handleResetSettings}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset to Defaults
          </Button>
        </CardContent>
      </Card>

      {/* Delete Account Dialog */}
      <AlertDialog open={deleteAccountOpen} onOpenChange={setDeleteAccountOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              Delete Account
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your account and remove all
              your data from our servers. You will lose access to:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>All campaigns and their data</li>
                <li>Lead information and history</li>
                <li>Reports and analytics</li>
                <li>Team access and configurations</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAccount}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Yes, Delete My Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Shortcuts Modal */}
      <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Keyboard Shortcuts</DialogTitle>
            <DialogDescription>
              Quick actions to navigate the app faster
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4">
            {shortcuts.map((shortcut, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between py-2 border-b border-border last:border-0"
              >
                <span className="text-sm text-muted-foreground">{shortcut.description}</span>
                <div className="flex items-center gap-1">
                  {shortcut.keys.map((key, keyIdx) => (
                    <kbd
                      key={keyIdx}
                      className="px-2 py-1 text-xs font-mono bg-muted rounded border border-border"
                    >
                      {key}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
