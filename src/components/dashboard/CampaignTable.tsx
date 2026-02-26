import { useState, useEffect } from "react";
import { DashboardService } from "@/services/dashboard.service";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

interface CampaignTableProps {
  campaigns: any[];
  isLoading: boolean;
  sortBy?: string;
  sortOrder?: string;
  onSort?: (column: string) => void;
}

export function CampaignTable({
  campaigns = [],
  isLoading,
  sortBy,
  sortOrder,
  onSort
}: CampaignTableProps) {
  const navigate = useNavigate();

  const SortIcon = ({ column }: { column: string }) => {
    if (sortBy !== column) return <ArrowUpDown className="ml-2 h-4 w-4 text-muted-foreground/50" />;
    return sortOrder === "asc" ? (
      <ArrowUp className="ml-2 h-4 w-4 text-primary" />
    ) : (
      <ArrowDown className="ml-2 h-4 w-4 text-primary" />
    );
  };

  const HeaderCell = ({
    label,
    column,
    align = "left",
    sortable = true
  }: {
    label: string;
    column: string;
    align?: "left" | "right";
    sortable?: boolean;
  }) => (
    <th
      className={`p-4 font-medium text-muted-foreground ${align === "right" ? "text-right" : "text-left"} ${sortable ? "cursor-pointer hover:text-foreground transition-colors group" : ""}`}
      onClick={() => sortable && onSort?.(column)}
    >
      <div className={`flex items-center ${align === "right" ? "justify-end" : "justify-start"}`}>
        {label}
        {sortable && <SortIcon column={column} />}
      </div>
    </th>
  );

  return (
    <div className="space-y-4">
      <div className="border rounded-lg overflow-hidden bg-card shadow-sm">
        {isLoading ? (
          /* Skeleton rows matching the table shape */
          <div className="divide-y">
            <div className="flex gap-4 px-4 py-3 bg-muted/50">
              {[80, 200, 80, 80, 80, 80, 100].map((w, i) => (
                <div key={i} style={{ minWidth: w }} className="flex-1">
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
            {Array.from({ length: 5 }).map((_, ri) => (
              <div key={ri} className="flex gap-4 px-4 py-4 items-center">
                {[80, 200, 80, 80, 80, 80, 100].map((w, ci) => (
                  <div key={ci} style={{ minWidth: w }} className="flex-1">
                    <Skeleton className={`h-${ci === 1 ? 5 : 4} w-full`} style={{ height: ci === 1 ? 20 : 16 }} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : campaigns.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-muted-foreground">No campaigns found for the selected filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[1000px]">
              <thead>
                <tr className="border-b bg-muted/30">
                  <HeaderCell label="Platform" column="platform" sortable={false} />
                  <HeaderCell label="Campaign Name" column="campaign_name" />
                  <HeaderCell label="Status" column="status" />
                  <HeaderCell label="Spend" column="spend" align="right" />
                  <HeaderCell label="Leads" column="leads" align="right" />
                  <HeaderCell label="CPL" column="cpl" align="right" />
                  <HeaderCell label="CTR" column="ctr" align="right" />
                  <HeaderCell label="Conv. Rate" column="conversion_rate" align="right" />
                  <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c: any) => {
                  const platform = c.source_type || "other";
                  const isMeta = platform.includes("facebook");
                  const isGoogle = platform.includes("google");
                  const isLinkedIn = platform.includes("linkedin");

                  return (
                    <tr key={c.campaign_id} className="border-b hover:bg-muted/30 transition-colors group">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {isMeta && <span className="w-2 h-2 rounded-full bg-[#00bcd4]" />}
                          {isGoogle && <span className="w-2 h-2 rounded-full bg-[#4caf50]" />}
                          {isLinkedIn && <span className="w-2 h-2 rounded-full bg-[#2196f3]" />}
                          <span className="capitalize text-xs font-medium px-2 py-0.5 rounded bg-muted">
                            {platform.replace(/_ads|_analytics/g, "")}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 font-semibold truncate max-w-[200px] text-foreground/90">{c.campaign_name}</td>
                      <td className="p-4">
                        <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                          Active
                        </span>
                      </td>
                      <td className="p-4 text-right tabular-nums">
                        ${typeof c.spend === 'number' ? c.spend.toLocaleString() : "0"}
                      </td>
                      <td className="p-4 text-right tabular-nums">
                        {c.leads?.toLocaleString() || "0"}
                      </td>
                      <td className="p-4 text-right font-bold text-primary tabular-nums">
                        ${typeof c.cpl === 'number' ? c.cpl.toFixed(2) : "0.00"}
                      </td>
                      <td className="p-4 text-right tabular-nums">
                        {typeof c.ctr === 'number' ? c.ctr.toFixed(2) : (c.metrics?.ctr ? c.metrics.ctr.toFixed(2) : "0.00")}%
                      </td>
                      <td className="p-4 text-right tabular-nums">
                        {typeof c.conversion_rate === 'number' ? c.conversion_rate.toFixed(2) : (c.metrics?.conversion_rate ? c.metrics.conversion_rate.toFixed(2) : "0.00")}%
                      </td>
                      <td className="p-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 px-3 text-xs border-primary/20 hover:bg-primary hover:text-primary-foreground transition-all"
                          onClick={() => {
                            const today = new Date();
                            const thirtyDaysAgo = new Date();
                            thirtyDaysAgo.setDate(today.getDate() - 30);
                            const startStr = thirtyDaysAgo.toISOString().split("T")[0];
                            const endStr = today.toISOString().split("T")[0];

                            navigate(`/campaigns/${c.campaign_id}/${startStr}/${endStr}`);
                          }}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
