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
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState } from "react";
import {
  Download,
  ChevronDown,
  FileSpreadsheet,
  FileText,
  Settings2,
  Check,
} from "lucide-react";
import type { TableConfig } from "@/lib/table-config";
import { DEFAULT_COLUMNS } from "@/lib/table-config";

interface TableToolbarProps {
  config: TableConfig;
  onConfigChange: (config: TableConfig) => void;
  selectedCount: number;
  totalCount: number;
  onExport: (type: "csv" | "excel" | "selected" | "all" | "custom") => void;
}

export function TableToolbar({
  config,
  onConfigChange,
  selectedCount,
  totalCount,
  onExport,
}: TableToolbarProps) {
  const [showColumnManager, setShowColumnManager] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [exportColumns, setExportColumns] = useState<string[]>(
    DEFAULT_COLUMNS.filter((c) => c.id !== "select" && c.id !== "actions").map((c) => c.id)
  );

  const toggleColumn = (columnId: string) => {
    if (config.visibleColumns.includes(columnId)) {
      onConfigChange({
        ...config,
        visibleColumns: config.visibleColumns.filter((c) => c !== columnId),
      });
    } else {
      onConfigChange({
        ...config,
        visibleColumns: [...config.visibleColumns, columnId],
      });
    }
  };

  const toggleExportColumn = (columnId: string) => {
    if (exportColumns.includes(columnId)) {
      setExportColumns(exportColumns.filter((c) => c !== columnId));
    } else {
      setExportColumns([...exportColumns, columnId]);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Column Manager */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Settings2 className="w-4 h-4 mr-2" />
            Columns
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <div className="p-2">
            <p className="text-xs font-medium text-muted-foreground mb-2">
              Show/Hide Columns
            </p>
          </div>
          <ScrollArea className="h-[300px]">
            {DEFAULT_COLUMNS.filter(
              (c) => c.id !== "select" && c.id !== "actions"
            ).map((column) => (
              <DropdownMenuItem
                key={column.id}
                onClick={() => toggleColumn(column.id)}
                className="flex items-center gap-2"
              >
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center ${
                    config.visibleColumns.includes(column.id)
                      ? "bg-primary border-primary"
                      : "border-border"
                  }`}
                >
                  {config.visibleColumns.includes(column.id) && (
                    <Check className="w-3 h-3 text-primary-foreground" />
                  )}
                </div>
                {column.label}
              </DropdownMenuItem>
            ))}
          </ScrollArea>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Export */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
            <ChevronDown className="w-4 h-4 ml-2" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => onExport("csv")}>
            <FileText className="w-4 h-4 mr-2" />
            Export Current View (CSV)
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onExport("all")}>
            <FileText className="w-4 h-4 mr-2" />
            Export All Leads (CSV)
          </DropdownMenuItem>
          {selectedCount > 0 && (
            <DropdownMenuItem onClick={() => onExport("selected")}>
              <FileText className="w-4 h-4 mr-2" />
              Export Selected ({selectedCount})
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => onExport("excel")}>
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            Export to Excel
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setShowExportDialog(true)}>
            <Settings2 className="w-4 h-4 mr-2" />
            Advanced Export...
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Advanced Export Dialog */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Advanced Export</DialogTitle>
            <DialogDescription>
              Choose which columns to include in your export
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>File Name</Label>
              <Input defaultValue="leads-export" />
            </div>

            <div className="space-y-2">
              <Label>Columns to Export</Label>
              <ScrollArea className="h-[200px] border rounded-lg p-3">
                <div className="space-y-2">
                  {DEFAULT_COLUMNS.filter(
                    (c) => c.id !== "select" && c.id !== "actions"
                  ).map((column) => (
                    <div key={column.id} className="flex items-center gap-2">
                      <Checkbox
                        id={`export-${column.id}`}
                        checked={exportColumns.includes(column.id)}
                        onCheckedChange={() => toggleExportColumn(column.id)}
                      />
                      <label
                        htmlFor={`export-${column.id}`}
                        className="text-sm cursor-pointer"
                      >
                        {column.label}
                      </label>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setExportColumns(
                    DEFAULT_COLUMNS.filter(
                      (c) => c.id !== "select" && c.id !== "actions"
                    ).map((c) => c.id)
                  )
                }
              >
                Select All
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setExportColumns([])}
              >
                Clear All
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExportDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                onExport("custom");
                setShowExportDialog(false);
              }}
            >
              Export
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
