import { useState, useMemo } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { ComplianceCard } from "@/components/social/ComplianceCard";
import { MonthCalendar } from "@/components/social/MonthCalendar";
import { WeekCalendar } from "@/components/social/WeekCalendar";
import { ListView } from "@/components/social/ListView";
import { DayDetailModal } from "@/components/social/DayDetailModal";
import { SchedulePostModal, type SchedulePostData } from "@/components/social/SchedulePostModal";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Plus, Calendar, List } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  mockSocialPosts,
  getPostsForMonth,
  getWeekDates,
  calculateComplianceStats,
  PLATFORM_CONFIG,
  type SocialPost,
  type SocialPlatform,
} from "@/lib/social-data";

type CalendarView = "month" | "week" | "list";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function SocialCalendar() {
  const { toast } = useToast();
  const today = new Date();
  
  const [view, setView] = useState<CalendarView>("month");
  const [currentDate, setCurrentDate] = useState(today);
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [posts, setPosts] = useState<SocialPost[]>(mockSocialPosts);
  
  const [selectedDayDate, setSelectedDayDate] = useState<string | null>(null);
  const [showDayModal, setShowDayModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const postsByDate = useMemo(
    () => getPostsForMonth(posts, currentYear, currentMonth),
    [posts, currentYear, currentMonth]
  );

  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate]);

  const monthStats = useMemo(() => {
    const startOfMonth = new Date(currentYear, currentMonth, 1);
    const endOfMonth = new Date(currentYear, currentMonth + 1, 0);
    return calculateComplianceStats(posts, startOfMonth, endOfMonth);
  }, [posts, currentYear, currentMonth]);

  const weekStats = useMemo(() => {
    const startOfWeek = weekDates[0];
    const endOfWeek = weekDates[6];
    return { ...calculateComplianceStats(posts, startOfWeek, endOfWeek), period: "week" as const };
  }, [posts, weekDates]);

  const togglePlatform = (platform: SocialPlatform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const handlePrevious = () => {
    const newDate = new Date(currentDate);
    if (view === "month") newDate.setMonth(newDate.getMonth() - 1);
    else if (view === "week") newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (view === "month") newDate.setMonth(newDate.getMonth() + 1);
    else if (view === "week") newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const handleDayClick = (date: string) => {
    setSelectedDayDate(date);
    setShowDayModal(true);
  };

  const handlePostClick = (post: SocialPost) => {
    toast({ title: "Post Details", description: `Viewing ${PLATFORM_CONFIG[post.platform].label} post` });
  };

  const handleSchedulePost = (data: SchedulePostData) => {
    const newPosts: SocialPost[] = data.platforms.map((platform, index) => ({
      id: `post-new-${Date.now()}-${index}`,
      platform,
      content: data.content,
      scheduledDate: data.scheduledDate.toISOString().split("T")[0],
      scheduledTime: data.scheduledTime,
      status: "scheduled" as const,
      contentType: platform === "twitter" ? "tweet" as const : "feed" as const,
      tags: data.tags,
      campaign: data.campaign,
    }));
    setPosts((prev) => [...prev, ...newPosts]);
    toast({ title: "Post Scheduled", description: `Scheduled ${data.platforms.length} post(s)` });
  };

  const getDateLabel = () => {
    if (view === "month") return `${MONTHS[currentMonth]} ${currentYear}`;
    if (view === "week") {
      const start = weekDates[0], end = weekDates[6];
      return start.getMonth() === end.getMonth()
        ? `${MONTHS[start.getMonth()]} ${start.getDate()} - ${end.getDate()}, ${start.getFullYear()}`
        : `${MONTHS[start.getMonth()]} ${start.getDate()} - ${MONTHS[end.getMonth()]} ${end.getDate()}`;
    }
    return "";
  };

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader title="Social Media Calendar" subtitle="Schedule posts and track compliance across platforms" />

      <div className="flex-1 p-6 space-y-6 overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-border p-1">
              <Button variant={view === "month" ? "default" : "ghost"} size="sm" onClick={() => setView("month")}>
                <Calendar className="w-4 h-4 mr-1" />Month
              </Button>
              <Button variant={view === "week" ? "default" : "ghost"} size="sm" onClick={() => setView("week")}>Week</Button>
              <Button variant={view === "list" ? "default" : "ghost"} size="sm" onClick={() => setView("list")}>
                <List className="w-4 h-4 mr-1" />List
              </Button>
            </div>

            {view !== "list" && (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={handlePrevious}><ChevronLeft className="w-4 h-4" /></Button>
                <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>Today</Button>
                <span className="min-w-[200px] text-center font-medium">{getDateLabel()}</span>
                <Button variant="outline" size="icon" onClick={handleNext}><ChevronRight className="w-4 h-4" /></Button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {(Object.keys(PLATFORM_CONFIG) as SocialPlatform[]).map((platform) => (
                <Button key={platform} variant={selectedPlatforms.includes(platform) ? "default" : "outline"} size="sm" className="px-2" onClick={() => togglePlatform(platform)}>
                  {PLATFORM_CONFIG[platform].icon}
                </Button>
              ))}
            </div>
            {view === "list" && (
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="posted">Posted</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="missed">Missed</SelectItem>
                </SelectContent>
              </Select>
            )}
            <Button onClick={() => setShowScheduleModal(true)}><Plus className="w-4 h-4 mr-2" />Schedule Post</Button>
          </div>
        </div>

        <div className="flex gap-6 flex-1 overflow-hidden">
          <div className="flex-1 overflow-hidden">
            {view === "month" && <MonthCalendar year={currentYear} month={currentMonth} postsByDate={postsByDate} selectedPlatforms={selectedPlatforms} onDayClick={handleDayClick} />}
            {view === "week" && <WeekCalendar weekDates={weekDates} posts={posts} selectedPlatforms={selectedPlatforms} onPostClick={handlePostClick} />}
            {view === "list" && <ListView posts={posts} selectedPlatforms={selectedPlatforms} statusFilter={statusFilter} onPostClick={handlePostClick} />}
          </div>
          {view === "month" && <ComplianceCard monthStats={monthStats} weekStats={weekStats} />}
        </div>
      </div>

      <DayDetailModal date={selectedDayDate} posts={posts} open={showDayModal} onOpenChange={setShowDayModal} onPostClick={handlePostClick} />
      <SchedulePostModal open={showScheduleModal} onOpenChange={setShowScheduleModal} onSchedule={handleSchedulePost} />
    </div>
  );
}
