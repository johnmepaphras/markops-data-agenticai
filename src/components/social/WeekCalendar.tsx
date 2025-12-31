import { useMemo } from "react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { PLATFORM_CONFIG, type SocialPost, type SocialPlatform } from "@/lib/social-data";

interface WeekCalendarProps {
  weekDates: Date[];
  posts: SocialPost[];
  selectedPlatforms: SocialPlatform[];
  onPostClick: (post: SocialPost) => void;
}

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 6 AM to 10 PM

function formatHour(hour: number): string {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  if (hour < 12) return `${hour} AM`;
  return `${hour - 12} PM`;
}

export function WeekCalendar({
  weekDates,
  posts,
  selectedPlatforms,
  onPostClick,
}: WeekCalendarProps) {
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const postsByDateHour = useMemo(() => {
    const result = new Map<string, SocialPost[]>();
    
    posts.forEach((post) => {
      if (selectedPlatforms.length > 0 && !selectedPlatforms.includes(post.platform)) {
        return;
      }
      
      const hour = parseInt(post.scheduledTime.split(":")[0]);
      const key = `${post.scheduledDate}-${hour}`;
      
      if (!result.has(key)) {
        result.set(key, []);
      }
      result.get(key)!.push(post);
    });
    
    return result;
  }, [posts, selectedPlatforms]);

  return (
    <div className="flex-1 border rounded-lg overflow-hidden">
      <ScrollArea className="h-[600px]">
        <div className="min-w-[800px]">
          {/* Header */}
          <div className="grid grid-cols-8 sticky top-0 bg-card z-10 border-b">
            <div className="p-2 text-xs font-medium text-muted-foreground border-r" />
            {weekDates.map((date) => {
              const dateStr = date.toISOString().split("T")[0];
              const isToday = dateStr === todayStr;
              const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
              const dayNum = date.getDate();
              
              return (
                <div
                  key={dateStr}
                  className={cn(
                    "p-2 text-center border-r last:border-r-0",
                    isToday && "bg-primary/5"
                  )}
                >
                  <div className="text-xs text-muted-foreground">{dayName}</div>
                  <div className={cn(
                    "text-lg font-semibold",
                    isToday && "text-primary"
                  )}>
                    {dayNum}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Time Grid */}
          {HOURS.map((hour) => (
            <div key={hour} className="grid grid-cols-8 border-b last:border-b-0">
              {/* Time label */}
              <div className="p-2 text-xs text-muted-foreground border-r flex items-start justify-end">
                {formatHour(hour)}
              </div>
              
              {/* Day cells */}
              {weekDates.map((date) => {
                const dateStr = date.toISOString().split("T")[0];
                const key = `${dateStr}-${hour}`;
                const cellPosts = postsByDateHour.get(key) || [];
                const isToday = dateStr === todayStr;
                
                return (
                  <div
                    key={key}
                    className={cn(
                      "p-1 min-h-[60px] border-r last:border-r-0",
                      isToday && "bg-primary/5"
                    )}
                  >
                    <div className="space-y-1">
                      {cellPosts.map((post) => {
                        const config = PLATFORM_CONFIG[post.platform];
                        return (
                          <button
                            key={post.id}
                            onClick={() => onPostClick(post)}
                            className={cn(
                              "w-full text-left p-1.5 rounded text-xs transition-all",
                              "hover:opacity-80 hover:shadow-sm",
                              config.bgColor,
                              "border-l-2",
                              post.platform === "linkedin" && "border-l-[hsl(201,100%,35%)]",
                              post.platform === "instagram" && "border-l-pink-500",
                              post.platform === "facebook" && "border-l-[hsl(214,89%,52%)]",
                              post.platform === "twitter" && "border-l-[hsl(203,89%,53%)]"
                            )}
                          >
                            <div className="flex items-center gap-1 mb-0.5">
                              <span>{config.icon}</span>
                              <span className={cn(
                                "w-1.5 h-1.5 rounded-full",
                                post.status === "posted" && "bg-success",
                                post.status === "scheduled" && "bg-info",
                                post.status === "missed" && "bg-destructive"
                              )} />
                            </div>
                            <p className="truncate text-foreground/80">
                              {post.content.slice(0, 30)}...
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
