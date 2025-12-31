import { useState, useMemo, useEffect } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { BudgetSummaryCards } from "@/components/budget/BudgetSummaryCards";
import { BurnDownChart } from "@/components/budget/BurnDownChart";
import { BudgetAlerts } from "@/components/budget/BudgetAlerts";
import { CampaignBudgetCard } from "@/components/budget/CampaignBudgetCard";
import { IncreaseBudgetModal } from "@/components/budget/IncreaseBudgetModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, Search, RefreshCw, LayoutGrid } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  mockBudgetSummary,
  mockCampaignBudgets,
  mockBudgetAlerts,
  type CampaignBudget,
} from "@/lib/budget-data";

type SortOption = "utilization" | "spent" | "daysRemaining" | "name";

export default function BudgetTracker() {
  const { toast } = useToast();
  const [campaigns, setCampaigns] = useState(mockCampaignBudgets);
  const [activeAlertFilter, setActiveAlertFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("utilization");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignBudget | null>(null);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  
  // Simulated real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setCampaigns(prev => prev.map(campaign => ({
        ...campaign,
        spent: campaign.spent + Math.random() * 10,
        utilization: ((campaign.spent + Math.random() * 10) / campaign.budget) * 100,
      })));
    }, 30000); // Update every 30 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  // Filter and sort campaigns
  const filteredCampaigns = useMemo(() => {
    let result = [...campaigns];
    
    // Apply alert filter
    if (activeAlertFilter) {
      const alert = mockBudgetAlerts.find(a => a.id === activeAlertFilter);
      if (alert) {
        result = result.filter(c => alert.campaignIds.includes(c.id));
      }
    }
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        c => c.name.toLowerCase().includes(query) || c.platform.toLowerCase().includes(query)
      );
    }
    
    // Apply sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case "utilization":
          return b.utilization - a.utilization;
        case "spent":
          return b.spent - a.spent;
        case "daysRemaining":
          return a.daysRemaining - b.daysRemaining;
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });
    
    return result;
  }, [campaigns, activeAlertFilter, searchQuery, sortBy]);
  
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsRefreshing(false);
    toast({
      title: "Data Refreshed",
      description: "Budget data has been updated.",
    });
  };
  
  const handleExport = () => {
    toast({
      title: "Export Started",
      description: "Your budget report is being generated...",
    });
  };
  
  const handleCampaignClick = (campaign: CampaignBudget) => {
    toast({
      title: campaign.name,
      description: `Viewing details for ${campaign.platform} campaign`,
    });
  };
  
  const handleIncreaseBudget = (campaign: CampaignBudget) => {
    setSelectedCampaign(campaign);
    setShowBudgetModal(true);
  };
  
  const handleBudgetSubmit = (campaignId: string, newBudget: number) => {
    setCampaigns(prev => prev.map(c => 
      c.id === campaignId 
        ? { 
            ...c, 
            budget: newBudget, 
            utilization: (c.spent / newBudget) * 100,
            pacing: (c.spent / newBudget) * 100 < 85 ? "on-track" : c.pacing,
            alertLevel: (c.spent / newBudget) * 100 < 80 ? "none" : c.alertLevel,
          } 
        : c
    ));
    
    toast({
      title: "Budget Updated",
      description: `Budget has been increased to $${newBudget.toLocaleString()}`,
    });
  };

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader
        title="Budget Tracker"
        subtitle="Monitor spend across all campaigns with proactive alerts"
      />

      <div className="flex-1 p-6 space-y-6 overflow-auto">
        {/* Summary Cards */}
        <BudgetSummaryCards data={mockBudgetSummary} />
        
        {/* Burn-Down Chart */}
        <BurnDownChart data={mockBudgetSummary} />
        
        {/* Alerts Section */}
        <BudgetAlerts
          alerts={mockBudgetAlerts}
          activeFilter={activeAlertFilter}
          onFilterClick={setActiveAlertFilter}
        />
        
        {/* Campaign Cards Section */}
        <Card variant="glass">
          <CardHeader className="pb-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <CardTitle className="flex items-center gap-2">
                <LayoutGrid className="w-5 h-5 text-primary" />
                Campaign Budgets
                <span className="text-sm font-normal text-muted-foreground">
                  ({filteredCampaigns.length} campaigns)
                </span>
              </CardTitle>
              
              <div className="flex flex-wrap items-center gap-3">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search campaigns..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 w-[200px]"
                  />
                </div>
                
                {/* Sort */}
                <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="utilization">Utilization</SelectItem>
                    <SelectItem value="spent">Amount Spent</SelectItem>
                    <SelectItem value="daysRemaining">Days Remaining</SelectItem>
                    <SelectItem value="name">Name</SelectItem>
                  </SelectContent>
                </Select>
                
                {/* Actions */}
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                >
                  <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
                </Button>
                
                <Button variant="outline" onClick={handleExport}>
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredCampaigns.map((campaign) => (
                <CampaignBudgetCard
                  key={campaign.id}
                  campaign={campaign}
                  onClick={() => handleCampaignClick(campaign)}
                  onIncreaseBudget={() => handleIncreaseBudget(campaign)}
                />
              ))}
            </div>
            
            {filteredCampaigns.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No campaigns match your filters.</p>
                <Button
                  variant="link"
                  onClick={() => {
                    setActiveAlertFilter(null);
                    setSearchQuery("");
                  }}
                >
                  Clear filters
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* Increase Budget Modal */}
      <IncreaseBudgetModal
        campaign={selectedCampaign}
        open={showBudgetModal}
        onOpenChange={setShowBudgetModal}
        onSubmit={handleBudgetSubmit}
      />
    </div>
  );
}
