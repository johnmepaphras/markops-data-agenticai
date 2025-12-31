import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Eye, BarChart3, MessageSquare, Heart, Share2, Eye as ViewIcon } from "lucide-react";
import { PLATFORM_CONFIG, type SocialPost, type SocialPlatform } from "@/lib/social-data";

interface ListViewProps {
  posts: SocialPost[];
  selectedPlatforms: SocialPlatform[];
  statusFilter: string;
  onPostClick: (post: SocialPost) => void;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, "0")} ${ampm}`;
}

const STATUS_CONFIG = {
  posted: { label: "Posted", variant: "success" as const, emoji: "✅" },
  scheduled: { label: "Scheduled", variant: "info" as const, emoji: "⏰" },
  missed: { label: "Missed", variant: "destructive" as const, emoji: "❌" },
  failed: { label: "Failed", variant: "destructive" as const, emoji: "⚠️" },
  draft: { label: "Draft", variant: "secondary" as const, emoji: "📝" },
};

export function ListView({
  posts,
  selectedPlatforms,
  statusFilter,
  onPostClick,
}: ListViewProps) {
  // Filter posts
  const filteredPosts = posts.filter((post) => {
    if (selectedPlatforms.length > 0 && !selectedPlatforms.includes(post.platform)) {
      return false;
    }
    if (statusFilter !== "all" && post.status !== statusFilter) {
      return false;
    }
    return true;
  });

  // Group by date
  const groupedPosts = filteredPosts.reduce((acc, post) => {
    if (!acc[post.scheduledDate]) {
      acc[post.scheduledDate] = [];
    }
    acc[post.scheduledDate].push(post);
    return acc;
  }, {} as Record<string, SocialPost[]>);

  // Sort dates
  const sortedDates = Object.keys(groupedPosts).sort((a, b) => a.localeCompare(b));

  return (
    <ScrollArea className="flex-1 h-[600px]">
      <div className="space-y-6 pr-4">
        {sortedDates.map((date) => (
          <div key={date}>
            {/* Date Header */}
            <div className="sticky top-0 bg-background/95 backdrop-blur-sm z-10 py-2 mb-2">
              <h3 className="font-semibold text-sm text-foreground">{formatDate(date)}</h3>
              <p className="text-xs text-muted-foreground">
                {groupedPosts[date].length} post{groupedPosts[date].length !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Posts for this date */}
            <div className="space-y-2">
              {groupedPosts[date]
                .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime))
                .map((post) => {
                  const config = PLATFORM_CONFIG[post.platform];
                  const statusConfig = STATUS_CONFIG[post.status];

                  return (
                    <Card
                      key={post.id}
                      variant="metric"
                      className="p-4 cursor-pointer hover:shadow-md transition-all"
                      onClick={() => onPostClick(post)}
                    >
                      <div className="flex items-start gap-4">
                        {/* Platform & Time */}
                        <div className="text-center min-w-[60px]">
                          <span className="text-2xl">{config.icon}</span>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatTime(post.scheduledTime)}
                          </p>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant={statusConfig.variant} className="text-xs">
                              {statusConfig.emoji} {statusConfig.label}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {post.contentType}
                            </Badge>
                            {post.campaign && (
                              <Badge variant="secondary" className="text-xs">
                                {post.campaign}
                              </Badge>
                            )}
                          </div>

                          <p className="text-sm text-foreground line-clamp-2 mb-2">
                            {post.content}
                          </p>

                          {/* Engagement Stats (if posted) */}
                          {post.status === "posted" && post.engagement && (
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Heart className="w-3 h-3" />
                                {post.engagement.likes.toLocaleString()}
                              </span>
                              <span className="flex items-center gap-1">
                                <MessageSquare className="w-3 h-3" />
                                {post.engagement.comments.toLocaleString()}
                              </span>
                              <span className="flex items-center gap-1">
                                <Share2 className="w-3 h-3" />
                                {post.engagement.shares.toLocaleString()}
                              </span>
                              <span className="flex items-center gap-1">
                                <ViewIcon className="w-3 h-3" />
                                {post.engagement.views.toLocaleString()}
                              </span>
                            </div>
                          )}

                          {/* Posted Time */}
                          {post.status === "posted" && post.actualPostedTime && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Posted at {formatTime(post.actualPostedTime)}
                            </p>
                          )}

                          {/* Missed Reason */}
                          {(post.status === "missed" || post.status === "failed") && post.missedReason && (
                            <p className="text-xs text-destructive mt-1">
                              Reason: {post.missedReason}
                            </p>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye className="w-4 h-4" />
                          </Button>
                          {post.status === "posted" && (
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <BarChart3 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
            </div>
          </div>
        ))}

        {sortedDates.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No posts match your filters
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
