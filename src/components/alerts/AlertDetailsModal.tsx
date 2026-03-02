import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    AlertTriangle,
    AlertCircle,
    Info,
    Clock,
    Check,
    X,
    TrendingUp,
    ArrowRight,
    ChevronRight,
    Activity
} from "lucide-react";
import { Alert } from "@/lib/alerts-data";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface AlertDetailsModalProps {
    alert: Alert | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onAcknowledge: (id: string) => void;
    onDismiss: (id: string) => void;
}

export function AlertDetailsModal({
    alert,
    open,
    onOpenChange,
    onAcknowledge,
    onDismiss
}: AlertDetailsModalProps) {
    if (!alert) return null;

    const getSeverityIcon = () => {
        switch (alert.severity) {
            case 'critical': return <AlertTriangle className="w-6 h-6 text-destructive" />;
            case 'warning': return <AlertCircle className="w-6 h-6 text-warning" />;
            default: return <Info className="w-6 h-6 text-info" />;
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <div className="flex items-center gap-3 mb-2">
                        {getSeverityIcon()}
                        <Badge
                            variant={alert.severity === 'critical' ? 'critical' : alert.severity === 'warning' ? 'warning' : 'info'}
                        >
                            {alert.severity.toUpperCase()}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                            {format(new Date(alert.createdAt), "MMM d, yyyy HH:mm")}
                        </span>
                    </div>
                    <DialogTitle className="text-xl font-bold">{alert.title}</DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    <div className="space-y-2">
                        <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Analysis Description</h4>
                        <p className="text-base text-foreground bg-muted/30 p-4 rounded-xl border border-border/50 leading-relaxed">
                            {alert.description}
                        </p>
                    </div>

                    {alert.metric && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-muted/50 p-4 rounded-xl border border-border/50">
                                <span className="text-[10px] text-muted-foreground uppercase font-bold block mb-1">Target Metric</span>
                                <span className="text-lg font-bold capitalize">{alert.metric.replace(/_/g, ' ')}</span>
                            </div>
                            <div className="bg-muted/50 p-4 rounded-xl border border-border/50">
                                <span className="text-[10px] text-muted-foreground uppercase font-bold block mb-1">Current Value</span>
                                <span className="text-lg font-bold text-primary">
                                    {typeof alert.currentValue === 'number'
                                        ? alert.currentValue.toLocaleString()
                                        : alert.currentValue}
                                </span>
                            </div>
                            {alert.previousValue !== undefined && alert.previousValue !== null && (
                                <div className="bg-muted/50 p-4 rounded-xl border border-border/50">
                                    <span className="text-[10px] text-muted-foreground uppercase font-bold block mb-1">Previous Value</span>
                                    <span className="text-lg font-bold text-muted-foreground">
                                        {typeof alert.previousValue === 'number'
                                            ? alert.previousValue.toLocaleString()
                                            : alert.previousValue}
                                    </span>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                <Activity className="w-4 h-4" />
                                Context Information
                            </h4>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between py-1 border-b border-border/50">
                                    <span className="text-muted-foreground">Campaign ID</span>
                                    <span className="font-mono text-xs">{alert.campaignId || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-border/50">
                                    <span className="text-muted-foreground">Profile ID</span>
                                    <span className="font-mono text-xs truncate max-w-[150px]">{alert.profileId || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-border/50">
                                    <span className="text-muted-foreground">Current Status</span>
                                    <Badge variant="outline" className="capitalize">
                                        {alert.status}
                                    </Badge>
                                </div>
                                {alert.category && (
                                    <div className="flex justify-between py-1 border-b border-border/50">
                                        <span className="text-muted-foreground">Category</span>
                                        <span className="capitalize">{alert.category}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {alert.recommendations && alert.recommendations.length > 0 && (
                            <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                    <TrendingUp className="w-4 h-4" />
                                    AI Recommendations
                                </h4>
                                <div className="space-y-2">
                                    {alert.recommendations.map((rec, i) => (
                                        <div key={i} className="flex gap-2 text-sm bg-primary/5 p-2 rounded-lg border border-primary/10">
                                            <ChevronRight className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                            <span>{rec}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                    <Button variant="outline" onClick={() => onDismiss(alert.id)}>
                        <X className="w-4 h-4 mr-2" />
                        Dismiss Alert
                    </Button>
                    {alert.status === 'open' && (
                        <Button onClick={() => onAcknowledge(alert.id)}>
                            <Check className="w-4 h-4 mr-2" />
                            Acknowledge
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
