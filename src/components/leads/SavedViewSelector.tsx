import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { ChevronDown, Plus, Save, Check, Share2, Trash2 } from "lucide-react";
import type { SavedView, TableConfig } from "@/lib/table-config";

interface SavedViewSelectorProps {
  views: SavedView[];
  currentViewId: string;
  currentConfig: TableConfig;
  onViewChange: (view: SavedView) => void;
  onSaveView: (name: string, config: TableConfig) => void;
  onDeleteView: (id: string) => void;
}

export function SavedViewSelector({
  views,
  currentViewId,
  currentConfig,
  onViewChange,
  onSaveView,
  onDeleteView,
}: SavedViewSelectorProps) {
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [newViewName, setNewViewName] = useState("");

  const currentView = views.find((v) => v.id === currentViewId);

  const handleSave = () => {
    if (newViewName.trim()) {
      onSaveView(newViewName.trim(), currentConfig);
      setNewViewName("");
      setShowSaveDialog(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="min-w-[160px] justify-between">
              <div className="flex items-center gap-2">
                <span>{currentView?.name || "All Leads"}</span>
                {currentView?.isDefault && (
                  <Badge variant="secondary" className="text-xs">
                    Default
                  </Badge>
                )}
              </div>
              <ChevronDown className="w-4 h-4 ml-2" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[220px]">
            {views.map((view) => (
              <DropdownMenuItem
                key={view.id}
                onClick={() => onViewChange(view)}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  {currentViewId === view.id && (
                    <Check className="w-4 h-4 text-primary" />
                  )}
                  <span className={currentViewId !== view.id ? "ml-6" : ""}>
                    {view.name}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {view.isShared && <Share2 className="w-3 h-3 text-muted-foreground" />}
                  {view.isDefault && (
                    <Badge variant="secondary" className="text-xs">
                      Default
                    </Badge>
                  )}
                </div>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setShowSaveDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Save Current View
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {currentView && !currentView.isDefault && (
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => onDeleteView(currentView.id)}
          >
            <Trash2 className="w-4 h-4 text-muted-foreground" />
          </Button>
        )}
      </div>

      {/* Save View Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Save View</DialogTitle>
            <DialogDescription>
              Save your current filters, sorting, and column configuration as a reusable view.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="view-name">View Name</Label>
              <Input
                id="view-name"
                placeholder="e.g., My Hot Leads"
                value={newViewName}
                onChange={(e) => setNewViewName(e.target.value)}
              />
            </div>

            <div className="p-3 rounded-lg bg-secondary/50 text-sm space-y-1">
              <p className="font-medium">This view will save:</p>
              <ul className="text-muted-foreground space-y-0.5">
                <li>• Current column visibility and order</li>
                <li>• Active filters</li>
                <li>• Sort order</li>
                <li>• Page size preference</li>
              </ul>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!newViewName.trim()}>
              <Save className="w-4 h-4 mr-2" />
              Save View
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
