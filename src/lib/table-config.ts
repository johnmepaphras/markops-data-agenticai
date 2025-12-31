// Table configuration types

export interface TableColumn {
  id: string;
  label: string;
  width: number;
  minWidth?: number;
  sortable?: boolean;
  filterable?: boolean;
  visible?: boolean;
  sticky?: boolean;
  render?: (value: unknown, row: unknown) => React.ReactNode;
}

export interface TableSort {
  column: string;
  direction: "asc" | "desc";
}

export interface TableFilter {
  column: string;
  operator: "equals" | "contains" | "greater_than" | "less_than" | "between" | "in";
  value: unknown;
  logic?: "and" | "or";
}

export interface TableConfig {
  visibleColumns: string[];
  columnOrder: string[];
  columnWidths: Record<string, number>;
  sortBy: TableSort[];
  filters: TableFilter[];
  groupBy?: string;
  pageSize: number;
  currentPage: number;
}

export interface SavedView {
  id: string;
  name: string;
  config: TableConfig;
  isDefault?: boolean;
  isShared?: boolean;
}

export const DEFAULT_COLUMNS: TableColumn[] = [
  { id: "select", label: "", width: 40, sortable: false, filterable: false, sticky: true },
  { id: "score", label: "Score", width: 80, sortable: true, filterable: true },
  { id: "name", label: "Name", width: 180, sortable: true, filterable: true, sticky: true },
  { id: "company", label: "Company", width: 160, sortable: true, filterable: true },
  { id: "title", label: "Title", width: 150, sortable: true, filterable: true },
  { id: "stage", label: "Stage", width: 120, sortable: true, filterable: true },
  { id: "source", label: "Source", width: 130, sortable: true, filterable: true },
  { id: "assignedTo", label: "Assigned To", width: 140, sortable: true, filterable: true },
  { id: "createdAt", label: "Created", width: 110, sortable: true, filterable: true },
  { id: "timeInStage", label: "Time in Stage", width: 120, sortable: true, filterable: false },
  { id: "recentActivity", label: "Last Activity", width: 180, sortable: false, filterable: false },
  { id: "actions", label: "", width: 60, sortable: false, filterable: false },
];

export const DEFAULT_CONFIG: TableConfig = {
  visibleColumns: DEFAULT_COLUMNS.map((c) => c.id),
  columnOrder: DEFAULT_COLUMNS.map((c) => c.id),
  columnWidths: DEFAULT_COLUMNS.reduce((acc, c) => ({ ...acc, [c.id]: c.width }), {}),
  sortBy: [{ column: "score", direction: "desc" }],
  filters: [],
  pageSize: 25,
  currentPage: 1,
};

export const DEFAULT_SAVED_VIEWS: SavedView[] = [
  {
    id: "all-leads",
    name: "All Leads",
    config: DEFAULT_CONFIG,
    isDefault: true,
  },
  {
    id: "my-leads",
    name: "My Leads",
    config: {
      ...DEFAULT_CONFIG,
      filters: [{ column: "assignedTo", operator: "equals", value: "Sarah Chen" }],
    },
  },
  {
    id: "hot-leads",
    name: "Hot Leads",
    config: {
      ...DEFAULT_CONFIG,
      filters: [{ column: "score", operator: "greater_than", value: 80 }],
    },
  },
  {
    id: "needs-followup",
    name: "Needs Follow-up",
    config: {
      ...DEFAULT_CONFIG,
      filters: [
        { column: "stage", operator: "in", value: ["warm", "hot"] },
        { column: "assignedTo", operator: "equals", value: null, logic: "and" },
      ],
    },
  },
];

export const PAGE_SIZE_OPTIONS = [25, 50, 100, 200];

export const GROUP_BY_OPTIONS = [
  { value: "", label: "No Grouping" },
  { value: "stage", label: "Stage" },
  { value: "source", label: "Source" },
  { value: "assignedTo", label: "Assigned To" },
];
