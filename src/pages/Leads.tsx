import { useState, useMemo, useCallback } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { KanbanBoard } from "@/components/leads/KanbanBoard";
import { LeadsTable } from "@/components/leads/LeadsTable";
import { TableToolbar } from "@/components/leads/TableToolbar";
import { SavedViewSelector } from "@/components/leads/SavedViewSelector";
import { FiltersSidebar } from "@/components/leads/FiltersSidebar";
import { LeadModals } from "@/components/leads/LeadModals";
import { BulkActionsBar } from "@/components/leads/BulkActionsBar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Filter,
  Plus,
  LayoutGrid,
  List,
  Upload,
  Download,
  ChevronDown,
  Users,
  TrendingUp,
  DollarSign,
  Target,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  mockLeadsData,
  getStageCounts,
  type Lead,
  type LeadStage,
  type LeadFilters,
} from "@/lib/leads-data";
import {
  DEFAULT_CONFIG,
  DEFAULT_SAVED_VIEWS,
  type TableConfig,
  type SavedView,
} from "@/lib/table-config";

const teamMembers = ["Sarah Chen", "Mike Johnson", "Emily Davis", "Alex Thompson", "Jordan Lee"];

const defaultFilters: LeadFilters = {
  owner: "all",
  source: "all",
  scoreRange: "all",
  dateRange: "all",
  tags: [],
};

export default function Leads() {
  const { toast } = useToast();
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [leads, setLeads] = useState<Lead[]>(mockLeadsData);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<LeadFilters>(defaultFilters);
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());
  const [modalState, setModalState] = useState<{
    lead: Lead | null;
    type: "call" | "email" | "view" | null;
  }>({ lead: null, type: null });

  // Table state
  const [tableConfig, setTableConfig] = useState<TableConfig>(DEFAULT_CONFIG);
  const [savedViews, setSavedViews] = useState<SavedView[]>(DEFAULT_SAVED_VIEWS);
  const [currentViewId, setCurrentViewId] = useState("all-leads");

  // Filter leads based on search and filters
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (
          !lead.name.toLowerCase().includes(query) &&
          !lead.company.toLowerCase().includes(query) &&
          !lead.email.toLowerCase().includes(query)
        ) {
          return false;
        }
      }

      // Source filter
      if (filters.source !== "all" && lead.source !== filters.source) {
        return false;
      }

      // Score range filter
      if (filters.scoreRange !== "all") {
        switch (filters.scoreRange) {
          case "hot":
            if (lead.score < 80) return false;
            break;
          case "warm":
            if (lead.score < 50 || lead.score >= 80) return false;
            break;
          case "cold":
            if (lead.score < 20 || lead.score >= 50) return false;
            break;
          case "unqualified":
            if (lead.score >= 20) return false;
            break;
        }
      }

      // Owner filter
      if (filters.owner !== "all") {
        if (filters.owner === "unassigned" && lead.assignedTo !== null) return false;
        if (filters.owner !== "unassigned" && filters.owner !== "me" && filters.owner !== "myTeam") {
          if (lead.assignedTo !== filters.owner) return false;
        }
      }

      // Tags filter
      if (filters.tags.length > 0) {
        if (!filters.tags.some((tag) => lead.tags.includes(tag))) return false;
      }

      return true;
    });
  }, [leads, searchQuery, filters]);

  const stageCounts = useMemo(() => getStageCounts(filteredLeads), [filteredLeads]);

  const totalPipelineValue = useMemo(
    () => filteredLeads.reduce((acc, lead) => acc + lead.value, 0),
    [filteredLeads]
  );

  const handleLeadsChange = useCallback((newLeads: Lead[]) => {
    setLeads(newLeads);
  }, []);

  const handleSelectLead = useCallback((id: string) => {
    setSelectedLeads((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleSelectAll = useCallback((ids: string[]) => {
    if (ids.length === 0) {
      setSelectedLeads(new Set());
    } else {
      setSelectedLeads(new Set(ids));
    }
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedLeads(new Set());
  }, []);

  const handleBulkAssign = useCallback(
    (assignee: string) => {
      setLeads((prev) =>
        prev.map((lead) =>
          selectedLeads.has(lead.id)
            ? { ...lead, assignedTo: assignee || null }
            : lead
        )
      );
      toast({
        title: "Leads Assigned",
        description: `${selectedLeads.size} leads assigned to ${assignee || "no one"}`,
      });
      handleClearSelection();
    },
    [selectedLeads, toast, handleClearSelection]
  );

  const handleBulkChangeStage = useCallback(
    (stage: LeadStage) => {
      setLeads((prev) =>
        prev.map((lead) =>
          selectedLeads.has(lead.id)
            ? { ...lead, stage, movedToStageAt: new Date().toISOString(), timeInStage: "Just now" }
            : lead
        )
      );
      toast({
        title: "Leads Moved",
        description: `${selectedLeads.size} leads moved to ${stage}`,
      });
      handleClearSelection();
    },
    [selectedLeads, toast, handleClearSelection]
  );

  const handleBulkAddTag = useCallback(
    (tag: string) => {
      setLeads((prev) =>
        prev.map((lead) =>
          selectedLeads.has(lead.id) && !lead.tags.includes(tag)
            ? { ...lead, tags: [...lead.tags, tag] }
            : lead
        )
      );
      toast({
        title: "Tag Added",
        description: `Tag "${tag}" added to ${selectedLeads.size} leads`,
      });
      handleClearSelection();
    },
    [selectedLeads, toast, handleClearSelection]
  );

  const handleBulkExport = useCallback(() => {
    toast({
      title: "Export Started",
      description: `Exporting ${selectedLeads.size} leads...`,
    });
    handleClearSelection();
  }, [selectedLeads, toast, handleClearSelection]);

  const handleBulkDelete = useCallback(() => {
    setLeads((prev) => prev.filter((lead) => !selectedLeads.has(lead.id)));
    toast({
      title: "Leads Deleted",
      description: `${selectedLeads.size} leads deleted`,
    });
    handleClearSelection();
  }, [selectedLeads, toast, handleClearSelection]);

  const handleModalAction = useCallback(
    (lead: Lead, type: string) => {
      toast({
        title: type === "call" ? "Call Logged" : type === "email" ? "Email Sent" : "Action Completed",
        description: `Action for ${lead.name} completed successfully`,
      });
    },
    [toast]
  );

  const handleChangeStage = useCallback(
    (lead: Lead, stage: LeadStage) => {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === lead.id
            ? { ...l, stage, movedToStageAt: new Date().toISOString(), timeInStage: "Just now" }
            : l
        )
      );
      toast({
        title: "Stage Updated",
        description: `${lead.name} moved to ${stage}`,
      });
    },
    [toast]
  );

  const handleAssignLead = useCallback(
    (lead: Lead, assignee: string) => {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === lead.id ? { ...l, assignedTo: assignee || null } : l
        )
      );
      toast({
        title: "Lead Reassigned",
        description: `${lead.name} assigned to ${assignee || "no one"}`,
      });
    },
    [toast]
  );

  const handleDeleteLead = useCallback(
    (lead: Lead) => {
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
      toast({
        title: "Lead Deleted",
        description: `${lead.name} has been deleted`,
      });
    },
    [toast]
  );

  const handleExport = useCallback(
    (type: string) => {
      toast({
        title: "Export Started",
        description: `Exporting leads as ${type}...`,
      });
    },
    [toast]
  );

  const handleViewChange = useCallback((savedView: SavedView) => {
    setCurrentViewId(savedView.id);
    setTableConfig(savedView.config);
  }, []);

  const handleSaveView = useCallback(
    (name: string, config: TableConfig) => {
      const newView: SavedView = {
        id: `view-${Date.now()}`,
        name,
        config,
      };
      setSavedViews((prev) => [...prev, newView]);
      setCurrentViewId(newView.id);
      toast({
        title: "View Saved",
        description: `"${name}" has been saved`,
      });
    },
    [toast]
  );

  const handleDeleteView = useCallback(
    (id: string) => {
      setSavedViews((prev) => prev.filter((v) => v.id !== id));
      setCurrentViewId("all-leads");
      setTableConfig(DEFAULT_CONFIG);
      toast({
        title: "View Deleted",
        description: "The view has been deleted",
      });
    },
    [toast]
  );

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader
        title="Lead Management"
        subtitle="Track and manage leads with AI-powered scoring"
      />

      <div className="flex-1 p-6 space-y-6 overflow-hidden">
        {/* Page Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* View Toggle */}
            <div className="flex items-center rounded-lg border border-border p-1">
              <Button
                variant={view === "kanban" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("kanban")}
                className="gap-1"
              >
                <LayoutGrid className="w-4 h-4" />
                Kanban
              </Button>
              <Button
                variant={view === "table" ? "default" : "ghost"}
                size="sm"
                onClick={() => setView("table")}
                className="gap-1"
              >
                <List className="w-4 h-4" />
                Table
              </Button>
            </div>

            {/* Saved Views (Table only) */}
            {view === "table" && (
              <SavedViewSelector
                views={savedViews}
                currentViewId={currentViewId}
                currentConfig={tableConfig}
                onViewChange={handleViewChange}
                onSaveView={handleSaveView}
                onDeleteView={handleDeleteView}
              />
            )}

            {/* Filters Button */}
            <Button variant="outline" onClick={() => setShowFilters(true)}>
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {(filters.source !== "all" ||
                filters.scoreRange !== "all" ||
                filters.owner !== "all" ||
                filters.tags.length > 0) && (
                <Badge variant="default" className="ml-2 text-xs">
                  Active
                </Badge>
              )}
            </Button>
          </div>

          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-[250px]"
              />
            </div>

            {/* Table Toolbar (Table only) */}
            {view === "table" && (
              <TableToolbar
                config={tableConfig}
                onConfigChange={setTableConfig}
                selectedCount={selectedLeads.size}
                totalCount={filteredLeads.length}
                onExport={handleExport}
              />
            )}

            {/* Import (Kanban only) */}
            {view === "kanban" && (
              <>
                <Button variant="outline">
                  <Upload className="w-4 h-4 mr-2" />
                  Import
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Export
                      <ChevronDown className="w-4 h-4 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>Export as CSV</DropdownMenuItem>
                    <DropdownMenuItem>Export as Excel</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}

            {/* Add Lead */}
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Lead
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card variant="metric">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums">{filteredLeads.length}</p>
                  <p className="text-xs text-muted-foreground">Total Leads</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card variant="metric">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-destructive/10">
                  <TrendingUp className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums">{stageCounts.hot}</p>
                  <p className="text-xs text-muted-foreground">Hot Leads</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card variant="metric">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-success/10">
                  <Target className="w-5 h-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums">{stageCounts.opportunity}</p>
                  <p className="text-xs text-muted-foreground">Opportunities</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card variant="metric">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-warning/10">
                  <DollarSign className="w-5 h-5 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums">
                    ${(totalPipelineValue / 1000).toFixed(0)}k
                  </p>
                  <p className="text-xs text-muted-foreground">Pipeline Value</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search Results Count */}
        {searchQuery && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>
              Found <strong className="text-foreground">{filteredLeads.length}</strong> leads
              matching "{searchQuery}"
            </span>
            <Button variant="ghost" size="sm" onClick={() => setSearchQuery("")}>
              Clear
            </Button>
          </div>
        )}

        {/* Kanban Board */}
        {view === "kanban" && (
          <div className="flex-1 overflow-hidden">
            <KanbanBoard
              leads={filteredLeads}
              onLeadsChange={(newLeads) => {
                const leadMap = new Map(newLeads.map((l) => [l.id, l]));
                setLeads((prev) => prev.map((l) => leadMap.get(l.id) || l));
              }}
              selectedLeads={selectedLeads}
              onSelectLead={handleSelectLead}
              onCallLead={(lead) => setModalState({ lead, type: "call" })}
              onEmailLead={(lead) => setModalState({ lead, type: "email" })}
              onViewLead={(lead) => setModalState({ lead, type: "view" })}
              onAddLead={() =>
                toast({
                  title: "Add Lead",
                  description: "Lead creation form would open here",
                })
              }
            />
          </div>
        )}

        {/* Table View */}
        {view === "table" && (
          <LeadsTable
            leads={filteredLeads}
            config={tableConfig}
            onConfigChange={setTableConfig}
            selectedLeads={selectedLeads}
            onSelectLead={handleSelectLead}
            onSelectAll={handleSelectAll}
            onViewLead={(lead) => setModalState({ lead, type: "view" })}
            onEditLead={(lead) =>
              toast({ title: "Edit Lead", description: `Editing ${lead.name}` })
            }
            onCallLead={(lead) => setModalState({ lead, type: "call" })}
            onEmailLead={(lead) => setModalState({ lead, type: "email" })}
            onChangeStage={handleChangeStage}
            onAssignLead={handleAssignLead}
            onDeleteLead={handleDeleteLead}
            teamMembers={teamMembers}
          />
        )}
      </div>

      {/* Filters Sidebar */}
      <FiltersSidebar
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onFiltersChange={setFilters}
        onClear={() => setFilters(defaultFilters)}
        teamMembers={teamMembers}
      />

      {/* Bulk Actions Bar */}
      <BulkActionsBar
        selectedCount={selectedLeads.size}
        onClear={handleClearSelection}
        onAssign={handleBulkAssign}
        onChangeStage={handleBulkChangeStage}
        onAddTag={handleBulkAddTag}
        onExport={handleBulkExport}
        onDelete={handleBulkDelete}
        teamMembers={teamMembers}
      />

      {/* Lead Modals */}
      <LeadModals
        lead={modalState.lead}
        modalType={modalState.type}
        onClose={() => setModalState({ lead: null, type: null })}
        onAction={handleModalAction}
      />

      {/* Overlay for filters */}
      {showFilters && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          onClick={() => setShowFilters(false)}
        />
      )}
    </div>
  );
}
