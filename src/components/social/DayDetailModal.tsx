import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  CheckCircle,
  AlertCircle,
  Clock,
  Eye,
  BarChart3,
  Calendar,
  RefreshCw,
  Heart,
  MessageSquare,
  Share2,
  Eye as ViewIcon,
} from "lucide-react";
import { PLATFORM_CONFIG, type SocialPost, getPostsByDate } from "@/lib/social-data";

interface DayDetailModalProps {
  date: string | null;
  posts: SocialPost[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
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

const STATUS_ICON = {
  posted: <CheckCircle className="w-4 h-4 text-success" />,
  scheduled: <Clock className="w-4 h-4 text-info" />,
  missed: <AlertCircle className="w-4 h-4 text-destructive" />,
  failed: <AlertCircle className="w-4 h-4 text-destructive" />,
  draft: <Clock className="w-4 h-4 text-muted-foreground" />,
};

export function DayDetailModal({
  date,
  posts,
  open,
  onOpenChange,
  onPostClick,
}: DayDetailModalProps) {
  if (!date) return null;

  const dayPosts = getPostsByDate(posts, date);
  const posted = dayPosts.filter((p) => p.status === "posted").length;
  const scheduled = dayPosts.filter((p) => p.status === "scheduled").length;
  const missed = dayPosts.filter((p) => p.status === "missed" || p.status === "failed").length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{formatDate(date)}</DialogTitle>
        </DialogHeader>

        {/* Summary */}
        <div className="flex items-center gap-6 py-3 px-4 bg-secondary/50 rounded-lg">
          <div className="text-sm">
            <span className="font-medium">Planned Posts:</span> {dayPosts.length}
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1 text-success">
              <CheckCircle className="w-4 h-4" /> Posted: {posted}
            </span>
            <span className="flex items-center gap-1 text-info">
              <Clock className="w-4 h-4" /> Scheduled: {scheduled}
            </span>
            {missed > 0 && (
              <span className="flex items-center gap-1 text-destructive">
                <AlertCircle className="w-4 h-4" /> Missed: {missed}
              </span>
            )}
          </div>
        </div>

        {/* Posts List */}
        <ScrollArea className="max-h-[400px]">
          <div className="space-y-4 pr-4">
            {dayPosts.map((post) => {
              const config = PLATFORM_CONFIG[post.platform];
              
              return (
                <div
                  key={post.id}
                  className={cn(
                    "p-4 rounded-lg border transition-all",
                    post.status === "missed" || post.status === "failed"
                      ? "border-destructive/50 bg-destructive/5"
                      : "border-border bg-card"
                  )}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{config.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{config.label}</span>
                          <Badge variant="outline" className="text-xs">
                            {post.contentType}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatTime(post.scheduledTime)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {STATUS_ICON[post.status]}
                      <span className={cn(
                        "text-sm font-medium capitalize",
                        post.status === "posted" && "text-success",
                        post.status === "scheduled" && "text-info",
                        (post.status === "missed" || post.status === "failed") && "text-destructive"
                      )}>
                        {post.status}
                      </span>
                    </div>
                  </div>

                  {/* Content Preview */}
                  <p className="text-sm text-foreground mb-3 line-clamp-2">
                    {post.content}
                  </p>

                  {/* Posted Details */}
                  {post.status === "posted" && (
                    <>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                        <CheckCircle className="w-3 h-3 text-success" />
                        Posted at {formatTime(post.actualPostedTime || post.scheduledTime)}
                      </div>
                      
                      {post.engagement && (
                        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3" />
                            {post.engagement.likes.toLocaleString()} likes
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageSquare className="w-3 h-3" />
                            {post.engagement.comments.toLocaleString()} comments
                          </span>
                          <span className="flex items-center gap-1">
                            <Share2 className="w-3 h-3" />
                            {post.engagement.shares.toLocaleString()} shares
                          </span>
                          <span className="flex items-center gap-1">
                            <ViewIcon className="w-3 h-3" />
                            {post.engagement.views.toLocaleString()} views
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Missed Details */}
                  {(post.status === "missed" || post.status === "failed") && (
                    <div className="p-2 bg-destructive/10 rounded text-xs text-destructive mb-3">
                      <span className="font-medium">Reason:</span> {post.missedReason}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => onPostClick(post)}
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      View Post
                    </Button>
                    {post.status === "posted" && (
                      <Button variant="outline" size="sm" className="text-xs">
                        <BarChart3 className="w-3 h-3 mr-1" />
                        View Analytics
                      </Button>
                    )}
                    {(post.status === "missed" || post.status === "failed") && (
                      <>
                        <Button variant="outline" size="sm" className="text-xs">
                          <Calendar className="w-3 h-3 mr-1" />
                          Reschedule
                        </Button>
                        <Button variant="outline" size="sm" className="text-xs">
                          <RefreshCw className="w-3 h-3 mr-1" />
                          Mark as Posted
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {dayPosts.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No posts scheduled for this day
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
