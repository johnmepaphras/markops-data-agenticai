import { useState, useEffect } from "react";
import { DashboardService } from "@/services/dashboard.service";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";


const todayString = () => new Date().toISOString().split("T")[0];

export function CampaignTable({ campaigns = [], isLoading }: { campaigns: any[], isLoading: boolean }) {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <div className="border rounded-lg overflow-hidden bg-card">
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="text-muted-foreground">Loading campaigns...</p>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-muted-foreground">No campaigns found for the selected filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[1000px]">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium text-muted-foreground">Platform</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Campaign Name</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Spend</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Leads</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">CPL</th>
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
                    <tr key={c.campaign_id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {isMeta && <span className="w-2 h-2 rounded-full bg-[#00bcd4]" />}
                          {isGoogle && <span className="w-2 h-2 rounded-full bg-[#4caf50]" />}
                          {isLinkedIn && <span className="w-2 h-2 rounded-full bg-[#2196f3]" />}
                          <span className="capitalize">{platform.replace(/_ads|_analytics/g, "")}</span>
                        </div>
                      </td>
                      <td className="p-4 font-medium truncate max-w-[200px]">{c.campaign_name}</td>
                      <td className="p-4">
                        <span className="px-2 py-1 rounded-full text-xs bg-success/10 text-success border border-success/20">
                          Active
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        ${typeof c.spend === 'number' ? c.spend.toLocaleString() : "0"}
                      </td>
                      <td className="p-4 text-right">
                        {c.leads?.toLocaleString() || "0"}
                      </td>
                      <td className="p-4 text-right font-medium text-primary">
                        ${typeof c.cpl === 'number' ? c.cpl.toFixed(2) : "0.00"}
                      </td>
                      <td className="p-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-3 text-xs"
                          onClick={() => {
                            const today = new Date();
                            const thirtyDaysAgo = new Date();
                            thirtyDaysAgo.setDate(today.getDate() - 30);
                            const startStr = thirtyDaysAgo.toISOString().split("T")[0];
                            const endStr = today.toISOString().split("T")[0];

                            navigate(`/campaigns/${c.campaign_id}/${startStr}/${endStr}`);
                          }}
                        >
                          View Details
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
