import { 
  Sunrise, 
  BarChart3, 
  Calendar, 
  TrendingUp, 
  Target, 
  DollarSign, 
  Users,
  Settings,
  Eye,
  Zap,
  Clock,
  LucideIcon
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ReportTemplate } from "@/lib/reports-data";

const iconMap: Record<string, LucideIcon> = {
  Sunrise,
  BarChart3,
  Calendar,
  TrendingUp,
  Target,
  DollarSign,
  Users,
};

const formatLabels: Record<string, string> = {
  pdf: 'PDF',
  pptx: 'PowerPoint',
  xlsx: 'Excel',
  email: 'Email',
};

const frequencyLabels: Record<string, string> = {
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
  'on-demand': 'On-demand',
};

interface ReportTemplateCardProps {
  template: ReportTemplate;
  onPreview: () => void;
  onGenerate: () => void;
  onSchedule: () => void;
}

export function ReportTemplateCard({ 
  template, 
  onPreview, 
  onGenerate, 
  onSchedule 
}: ReportTemplateCardProps) {
  const Icon = iconMap[template.icon] || BarChart3;

  return (
    <Card className="group hover:border-primary/30 hover:shadow-lg transition-all duration-200">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
            <Icon className="w-6 h-6 text-primary" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-foreground">{template.name}</h3>
              <Badge variant="secondary" className="shrink-0 text-xs">
                {template.estimatedPages} {template.estimatedPages === 1 ? 'page' : 'pages'}
              </Badge>
            </div>
            
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {template.description}
            </p>

            <div className="mt-3 space-y-2">
              <div className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Includes:</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {template.includes.slice(0, 4).map((item, idx) => (
                  <Badge key={idx} variant="outline" className="text-[10px] font-normal">
                    {item}
                  </Badge>
                ))}
                {template.includes.length > 4 && (
                  <Badge variant="outline" className="text-[10px] font-normal">
                    +{template.includes.length - 4} more
                  </Badge>
                )}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
              <span>
                <strong>Format:</strong> {formatLabels[template.defaultFormat]}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                ~{template.estimatedGenerationTime}s
              </span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              <strong>Frequency:</strong> {frequencyLabels[template.defaultFrequency]}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
          <Button variant="ghost" size="sm" onClick={onPreview}>
            <Eye className="w-4 h-4 mr-1" />
            Preview
          </Button>
          <Button variant="default" size="sm" onClick={onGenerate} className="flex-1">
            <Zap className="w-4 h-4 mr-1" />
            Generate Now
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onSchedule}>
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
