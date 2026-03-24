import { useState, useRef, useEffect } from "react";
import { format, subDays, subMonths, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addDays, startOfYear, endOfYear, subYears } from "date-fns";
import { Calendar as CalendarIcon, ChevronRight, X } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface DateRangeValue {
    from: Date;
    to: Date;
    label?: string;
}

interface Preset {
    id: string;
    label: string;
    hasArrow?: boolean;
    getRange?: () => DateRangeValue;
}

const PRESETS: Preset[] = [
    { id: "custom", label: "Custom" },
    { id: "today", label: "Today", getRange: () => { const d = new Date(); return { from: d, to: d, label: "Today" }; } },
    { id: "yesterday", label: "Yesterday", getRange: () => { const d = subDays(new Date(), 1); return { from: d, to: d, label: "Yesterday" }; } },
    { id: "thisweek", label: "This week (Sun – Today)", hasArrow: true, getRange: () => ({ from: startOfWeek(new Date()), to: new Date(), label: "This week" }) },
    { id: "last7", label: "Last 7 days", getRange: () => ({ from: subDays(new Date(), 7), to: subDays(new Date(), 1), label: "Last 7 days" }) },
    { id: "lastweek", label: "Last week (Sun – Sat)", hasArrow: true, getRange: () => { const now = new Date(); const start = startOfWeek(subDays(now, 7)); return { from: start, to: endOfWeek(start), label: "Last week" }; } },
    { id: "last14", label: "Last 14 days", getRange: () => ({ from: subDays(new Date(), 14), to: subDays(new Date(), 1), label: "Last 14 days" }) },
    { id: "thismonth", label: "This month", getRange: () => ({ from: startOfMonth(new Date()), to: new Date(), label: "This month" }) },
    { id: "last30", label: "Last 30 days", getRange: () => ({ from: subDays(new Date(), 30), to: subDays(new Date(), 1), label: "Last 30 days" }) },
    { id: "lastmonth", label: "Last month", getRange: () => { const start = startOfMonth(subMonths(new Date(), 1)); return { from: start, to: endOfMonth(start), label: "Last month" }; } },
    { id: "thisyear", label: "This year", getRange: () => ({ from: startOfYear(new Date()), to: new Date(), label: "This year" }) },
    { id: "lastyear", label: "Last year", getRange: () => { const start = startOfYear(subYears(new Date(), 1)); return { from: start, to: endOfYear(start), label: "Last year" }; } },
    { id: "alltime", label: "All time", getRange: () => ({ from: new Date("2020-01-01"), to: new Date(), label: "All time" }) },
    
    // Comparison Presets
    { id: "today_vs_yesterday", label: "Today v/s Yesterday", getRange: () => ({ from: new Date(), to: new Date(), label: "Today v/s Yesterday" }) },
    { id: "last7_vs_prev7", label: "Last 7 days v/s Previous 7 days", getRange: () => ({ from: subDays(new Date(), 7), to: subDays(new Date(), 1), label: "Last 7 days v/s Previous 7 days" }) },
    { id: "last14_vs_prev14", label: "Last 14 days v/s Previous 14 days", getRange: () => ({ from: subDays(new Date(), 14), to: subDays(new Date(), 1), label: "Last 14 days v/s Previous 14 days" }) },
    { id: "thismonth_vs_lastmonth", label: "This month v/s Last month", getRange: () => ({ from: startOfMonth(new Date()), to: new Date(), label: "This month v/s Last month" }) },
    { id: "thisyear_vs_lastyear", label: "This year v/s Last year", getRange: () => ({ from: startOfYear(new Date()), to: new Date(), label: "This year v/s Last year" }) },
];

interface DateRangePickerProps {
    value: DateRangeValue;
    onChange: (range: DateRangeValue, comparison?: string) => void;
    className?: string;
    align?: "left" | "right";
    disabled?: boolean;
    comparison?: string;
    showComparison?: boolean;
    onlyComparison?: boolean;
}

export function DateRangePicker({ value, onChange, className, align = "left", disabled, comparison, showComparison = true, onlyComparison = false }: DateRangePickerProps) {
    const [open, setOpen] = useState(false);
    const [activePreset, setActivePreset] = useState<string>("custom");
    const [tempRange, setTempRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
        from: value.from,
        to: value.to,
    });
    const [nDays, setNDays] = useState("30");
    const containerRef = useRef<HTMLDivElement>(null);

    const [isMobile, setIsMobile] = useState(typeof window !== "undefined" ? window.innerWidth < 640 : false);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 640);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Close on outside click
    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    const handleApply = (rangeToApply?: { from: Date | undefined; to: Date | undefined }, presetId?: string) => {
        const from = rangeToApply?.from || tempRange.from;
        const to = rangeToApply?.to || tempRange.to;

        if (from && to) {
            const currentPresetId = presetId || activePreset;
            const preset = PRESETS.find(p => p.id === currentPresetId);
            
            let comparisonMode = "none";
            if (currentPresetId === "today_vs_yesterday") comparisonMode = "today";
            else if (currentPresetId === "last7_vs_prev7") comparisonMode = "7days";
            else if (currentPresetId === "last14_vs_prev14") comparisonMode = "14days";
            else if (currentPresetId === "thismonth_vs_lastmonth") comparisonMode = "month";
            else if (currentPresetId === "thisyear_vs_lastyear") comparisonMode = "year";

            onChange({ from, to, label: preset?.id !== "custom" ? preset?.label : undefined }, comparisonMode);
            setOpen(false);
        }
    };

    const handlePresetClick = (preset: Preset) => {
        setActivePreset(preset.id);
        if (preset.id === "custom") {
            setTempRange({ from: value.from, to: value.to });
        } else if (preset.getRange) {
            const r = preset.getRange();
            setTempRange({ from: r.from, to: r.to });
        }
    };

    const triggerLabel = value.label || `${format(value.from, "M/d/yyyy")} – ${format(value.to, "MMM d, yyyy")}`;

    return (
        <div ref={containerRef} className={cn("relative", className)}>
            {/* Trigger button */}
            <button
                onClick={() => !disabled && setOpen(o => !o)}
                disabled={disabled}
                className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg border bg-card hover:bg-accent text-sm font-medium transition-colors",
                    disabled && "opacity-50 cursor-not-allowed bg-muted"
                )}
            >
                <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                <span>{triggerLabel}</span>
            </button>

            {/* Dropdown panel */}
            {open && (
                <div className={cn(
                    "absolute top-full mt-1 z-[100] bg-card border rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150 flex flex-col max-h-[90vh]",
                    align === "left" ? "left-0" : "right-0"
                )}>
                    <div className="flex flex-col sm:flex-row overflow-hidden">
                        {/* Left: Presets list */}
                        <div className="w-40 border-r flex flex-col bg-muted/5 sm:max-h-[500px] overflow-hidden">
                            <div className="px-4 pt-3 pb-2 border-b">
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Date range presets</span>
                            </div>
                            <div className="flex-1 overflow-y-auto py-1 custom-scrollbar">
                                {PRESETS.filter(p => {
                                    if (onlyComparison) return p.id.includes("_vs_");
                                    if (!showComparison) return !p.id.includes("_vs_");
                                    return true;
                                }).map((p, idx, filtered) => {
                                    const isComparison = p.id.includes("_vs_");
                                    return (
                                        <button
                                            key={p.id}
                                            onClick={() => handlePresetClick(p)}
                                            className={cn(
                                                "flex items-center justify-between w-full px-4 py-2 text-sm text-left transition-colors relative",
                                                activePreset === p.id
                                                    ? "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 font-bold"
                                                    : "hover:bg-muted text-foreground",
                                                isComparison && !onlyComparison && "mt-1 border-t pt-3"
                                            )}
                                        >
                                            <div className="flex flex-col">
                                                {isComparison && !onlyComparison && idx === filtered.findIndex(item => item.id.includes("_vs_")) && (
                                                    <span className="text-[10px] font-bold text-blue-600 mb-1">COMPARISON</span>
                                                )}
                                                <span>{p.label}</span>
                                            </div>
                                            {p.hasArrow && <ChevronRight className="w-3.5 h-3.5 opacity-50" />}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* N days up to today - Hide if onlyComparison */}
                            {!onlyComparison && (
                                <div className="mt-auto border-t px-3 py-2 flex items-center gap-2 bg-muted/20">
                                    <Input
                                        value={nDays}
                                        onChange={e => setNDays(e.target.value)}
                                        className="h-6 w-12 text-[10px] text-center bg-background p-0"
                                    />
                                    <span className="text-[10px] text-muted-foreground leading-tight">days up to today</span>
                                </div>
                            )}
                        </div>

                        {/* Right: Date inputs + Calendar */}
                        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
                            <div className="flex flex-col max-h-full overflow-hidden">
                                {/* Date input row */}
                                <div className="flex items-center gap-2 px-4 py-2 border-b bg-muted/5">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
                                            Start date*
                                        </label>
                                        <div className="border rounded-md px-2 py-1 text-xs font-semibold bg-background min-w-[90px] shadow-sm">
                                            {tempRange.from ? format(tempRange.from, "M/d/yyyy") : "—"}
                                        </div>
                                    </div>
                                    <span className="text-muted-foreground mt-5">—</span>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
                                            End date*
                                        </label>
                                        <div className="border rounded-md px-2 py-1 text-xs font-semibold bg-background min-w-[90px] shadow-sm">
                                            {tempRange.to ? format(tempRange.to, "M/d/yyyy") : "—"}
                                        </div>
                                    </div>
                                </div>

                                {/* Calendar Area - Scrollable */}
                                <div className="flex-1 overflow-y-auto px-4 py-4 custom-scrollbar bg-background">
                                    <Calendar
                                        mode="range"
                                        selected={{ from: tempRange.from, to: tempRange.to }}
                                        onSelect={(range) => {
                                            setTempRange({ from: range?.from, to: range?.to });
                                            setActivePreset("custom");
                                        }}
                                        numberOfMonths={1}
                                        className="text-sm scale-90 origin-top"
                                    />
                                </div>

                                {/* Actions - Floating/Sticky at bottom of the panel */}
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 px-4 py-3 border-t bg-card/95 backdrop-blur-sm shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
                                    <Button
                                        size="sm"
                                        onClick={() => handleApply()}
                                        disabled={!tempRange.from || !tempRange.to}
                                        className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-lg active:scale-95 transition-all px-6 font-bold w-full sm:w-auto"
                                    >
                                        Apply
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setOpen(false)}
                                        className="font-semibold w-full sm:w-auto"
                                    >
                                        Cancel
                                    </Button>



                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
