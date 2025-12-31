import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { PLATFORM_CONFIG, type SocialPost, type DayPosts, type SocialPlatform } from "@/lib/social-data";

interface MonthCalendarProps {
  year: number;
  month: number;
  postsByDate: Map<string, DayPosts>;
  selectedPlatforms: SocialPlatform[];
  onDayClick: (date: string) => void;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function MonthCalendar({
  year,
  month,
  postsByDate,
  selectedPlatforms,
  onDayClick,
}: MonthCalendarProps) {
  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startingDayOfWeek = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = lastDay.getDate();
    
    const days: { date: Date | null; dayOfMonth: number }[] = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push({ date: null, dayOfMonth: 0 });
    }
    
    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ date: new Date(year, month, i), dayOfMonth: i });
    }
    
    // Add empty cells to complete the last week
    while (days.length % 7 !== 0) {
      days.push({ date: null, dayOfMonth: 0 });
    }
    
    return days;
  }, [year, month]);

  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  return (
    <div className="flex-1">
      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-2">
        {WEEKDAYS.map((day, i) => (
          <div
            key={day}
            className={cn(
              "text-center text-xs font-medium text-muted-foreground py-2",
              (i === 5 || i === 6) && "text-muted-foreground/60"
            )}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, index) => {
          if (!day.date) {
            return <div key={index} className="aspect-square" />;
          }

          const dateStr = day.date.toISOString().split("T")[0];
          const dayData = postsByDate.get(dateStr);
          const isToday = dateStr === todayStr;
          const isPast = day.date < today && dateStr !== todayStr;
          const isWeekend = day.date.getDay() === 0 || day.date.getDay() === 6;

          // Filter posts by selected platforms
          const filteredPosts = dayData?.posts.filter(
            (p) => selectedPlatforms.length === 0 || selectedPlatforms.includes(p.platform)
          ) || [];

          const posted = filteredPosts.filter((p) => p.status === "posted").length;
          const scheduled = filteredPosts.filter((p) => p.status === "scheduled").length;
          const missed = filteredPosts.filter((p) => p.status === "missed" || p.status === "failed").length;

          // Get unique platforms
          const platforms = [...new Set(filteredPosts.map((p) => p.platform))];

          return (
            <button
              key={index}
              onClick={() => onDayClick(dateStr)}
              className={cn(
                "aspect-square p-1.5 rounded-lg border transition-all text-left group",
                "hover:shadow-md hover:-translate-y-0.5 hover:border-primary/50",
                isToday && "ring-2 ring-primary border-primary",
                isPast && "opacity-70",
                isWeekend && "bg-muted/30",
                !isToday && !isWeekend && "bg-card border-border"
              )}
            >
              {/* Date number */}
              <div className={cn(
                "text-sm font-medium mb-1",
                isToday && "text-primary"
              )}>
                {day.dayOfMonth}
              </div>

              {/* Platform icons */}
              {platforms.length > 0 && (
                <div className="flex flex-wrap gap-0.5 mb-1">
                  {platforms.slice(0, 4).map((platform) => (
                    <span key={platform} className="text-xs">
                      {PLATFORM_CONFIG[platform].icon}
                    </span>
                  ))}
                </div>
              )}

              {/* Status counts */}
              {filteredPosts.length > 0 && (
                <div className="flex flex-wrap gap-1 text-[10px]">
                  {posted > 0 && (
                    <span className="flex items-center gap-0.5 text-success">
                      ✓ {posted}
                    </span>
                  )}
                  {scheduled > 0 && (
                    <span className="flex items-center gap-0.5 text-info">
                      ⏰ {scheduled}
                    </span>
                  )}
                  {missed > 0 && (
                    <span className="flex items-center gap-0.5 text-destructive">
                      ! {missed}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
