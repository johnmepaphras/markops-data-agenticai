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
import type { CampaignBudget } from "@/lib/budget-data";

interface IncreaseBudgetModalProps {
  campaign: CampaignBudget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (campaignId: string, newBudget: number) => void;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function IncreaseBudgetModal({
  campaign,
  open,
  onOpenChange,
  onSubmit,
}: IncreaseBudgetModalProps) {
  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  if (!campaign) return null;
  
  const newBudget = campaign.budget + (parseFloat(amount) || 0);
  const newUtilization = (campaign.spent / newBudget) * 100;
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;
    
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    onSubmit(campaign.id, newBudget);
    setAmount("");
    setIsSubmitting(false);
    onOpenChange(false);
  };
  
  const presetAmounts = [500, 1000, 2000, 5000];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Increase Budget</DialogTitle>
          <DialogDescription>
            Add additional budget to {campaign.name}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Current Status */}
          <div className="p-3 rounded-lg bg-secondary/50 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Current Budget:</span>
              <span className="font-medium">{formatCurrency(campaign.budget)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Spent:</span>
              <span className="font-medium">{formatCurrency(campaign.spent)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Utilization:</span>
              <Badge variant={campaign.utilization > 100 ? "destructive" : campaign.utilization > 85 ? "warning" : "success"}>
                {campaign.utilization.toFixed(0)}%
              </Badge>
            </div>
          </div>
          
          {/* Amount Input */}
          <div className="space-y-2">
            <Label htmlFor="amount">Additional Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1"
              step="100"
            />
          </div>
          
          {/* Quick Presets */}
          <div className="flex flex-wrap gap-2">
            {presetAmounts.map((preset) => (
              <Button
                key={preset}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAmount(preset.toString())}
              >
                +{formatCurrency(preset)}
              </Button>
            ))}
          </div>
          
          {/* New Values Preview */}
          {amount && parseFloat(amount) > 0 && (
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 space-y-2">
              <p className="text-sm font-medium text-primary">After Increase:</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">New Budget:</span>
                <span className="font-semibold text-foreground">{formatCurrency(newBudget)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">New Utilization:</span>
                <Badge variant={newUtilization > 85 ? "warning" : "success"}>
                  {newUtilization.toFixed(0)}%
                </Badge>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!amount || parseFloat(amount) <= 0 || isSubmitting}>
              {isSubmitting ? "Updating..." : "Increase Budget"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
