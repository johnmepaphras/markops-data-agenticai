import { 
  TrendingUp, 
  Users, 
  BarChart3, 
  Bell, 
  FileText, 
  DollarSign, 
  Zap, 
  Calendar,
  LucideIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  TrendingUp,
  Users,
  BarChart: BarChart3,
  Bell,
  FileText,
  DollarSign,
  Zap,
  Calendar,
};

interface SuggestedQueriesProps {
  queries: { icon: string; text: string }[];
  onSelect: (query: string) => void;
}

export function SuggestedQueries({ queries, onSelect }: SuggestedQueriesProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-6">
      <div className="p-4 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 mb-6">
        <Sparkles className="w-10 h-10 text-primary" />
      </div>
      
      <h2 className="text-2xl font-semibold text-foreground mb-2">
        How can I help you today?
      </h2>
      <p className="text-muted-foreground max-w-md mb-8">
        Ask me anything about your campaigns, budgets, leads, or performance metrics.
        I can analyze data, generate reports, and provide recommendations.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
        {queries.map((query, idx) => {
          const Icon = iconMap[query.icon] || Sparkles;
          
          return (
            <Button
              key={idx}
              variant="outline"
              className="justify-start h-auto py-3 px-4 text-left hover:bg-primary/5 hover:border-primary/30 transition-all"
              onClick={() => onSelect(query.text)}
            >
              <Icon className="w-4 h-4 mr-3 shrink-0 text-primary" />
              <span className="text-sm">{query.text}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
