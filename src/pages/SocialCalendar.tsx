import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Image,
  Video,
  Link as LinkIcon,
  FileText,
} from "lucide-react";
import { mockSocialPosts, mockMetrics } from "@/lib/mock-data";

export default function SocialCalendar() {
  const getPostTypeIcon = (type: string) => {
    switch (type) {
      case "image": return <Image className="w-4 h-4" />;
      case "video": return <Video className="w-4 h-4" />;
      case "link": return <LinkIcon className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "published": return <Badge variant="success"><CheckCircle2 className="w-3 h-3 mr-1" />Published</Badge>;
      case "scheduled": return <Badge variant="info"><Clock className="w-3 h-3 mr-1" />Scheduled</Badge>;
      case "missed": return <Badge variant="destructive"><AlertTriangle className="w-3 h-3 mr-1" />Missed</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const currentDate = new Date();
  const currentMonth = currentDate.toLocaleString("default", { month: "long", year: "numeric" });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Social Calendar</h1>
          <p className="text-muted-foreground">Plan and track social media posts with compliance monitoring</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Schedule Post
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card variant="metric">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{mockMetrics.postsScheduled}</p>
                <p className="text-xs text-muted-foreground">Scheduled</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card variant="metric">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{mockSocialPosts.filter(p => p.status === "published").length}</p>
                <p className="text-xs text-muted-foreground">Published</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card variant="metric">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-destructive/10">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{mockMetrics.postsMissed}</p>
                <p className="text-xs text-muted-foreground">Missed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card variant="metric">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-info/10">
                <Clock className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-2xl font-bold">98%</p>
                <p className="text-xs text-muted-foreground">Compliance</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Calendar Header */}
      <Card variant="glass">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            {currentMonth}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm">Today</Button>
            <Button variant="outline" size="icon">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => (
              <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
                {day}
              </div>
            ))}
            {/* Calendar days placeholder */}
            {Array.from({ length: 35 }, (_, i) => {
              const day = i - 2; // Offset for month start
              const isToday = day === currentDate.getDate();
              const isCurrentMonth = day > 0 && day <= 31;
              
              return (
                <div
                  key={i}
                  className={`min-h-24 p-2 border border-border/50 rounded-lg ${
                    isToday ? "bg-primary/10 border-primary/30" : "bg-card/30"
                  } ${!isCurrentMonth ? "opacity-30" : ""}`}
                >
                  {isCurrentMonth && (
                    <>
                      <span className={`text-sm ${isToday ? "font-bold text-primary" : "text-muted-foreground"}`}>
                        {day}
                      </span>
                      {/* Show posts for certain days */}
                      {day === currentDate.getDate() && (
                        <div className="mt-1 space-y-1">
                          <div className="text-xs p-1 rounded bg-platform-meta/20 text-platform-meta truncate">
                            Launch post
                          </div>
                        </div>
                      )}
                      {day === currentDate.getDate() + 1 && (
                        <div className="mt-1 space-y-1">
                          <div className="text-xs p-1 rounded bg-platform-linkedin/20 text-platform-linkedin truncate">
                            Hiring post
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Posts */}
      <Card variant="glass">
        <CardHeader>
          <CardTitle>Upcoming & Recent Posts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockSocialPosts.map((post) => (
              <div
                key={post.id}
                className="flex items-start gap-4 p-4 rounded-lg border border-border bg-card/50 hover:bg-card transition-colors"
              >
                <div className="p-2 rounded-lg bg-secondary">
                  {getPostTypeIcon(post.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={post.platform}>{post.platform}</Badge>
                    {getStatusBadge(post.status)}
                  </div>
                  <p className="text-sm text-foreground line-clamp-2">{post.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {post.scheduledFor.toLocaleString()}
                  </p>
                </div>
                <Button variant="ghost" size="sm">Edit</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
