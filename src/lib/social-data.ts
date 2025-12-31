// Social Media Calendar Types and Mock Data

export type SocialPlatform = "linkedin" | "instagram" | "facebook" | "twitter";
export type PostStatus = "draft" | "scheduled" | "posted" | "missed" | "failed";
export type ContentType = "feed" | "story" | "reel" | "tweet";

export interface SocialPost {
  id: string;
  platform: SocialPlatform;
  content: string;
  scheduledDate: string;
  scheduledTime: string;
  actualPostedDate?: string;
  actualPostedTime?: string;
  status: PostStatus;
  contentType: ContentType;
  mediaUrls?: string[];
  tags: string[];
  campaign?: string;
  approvedBy?: string;
  engagement?: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
  };
  missedReason?: string;
}

export interface ComplianceStats {
  period: "week" | "month";
  totalPlanned: number;
  totalPosted: number;
  totalMissed: number;
  complianceRate: number;
  byPlatform: Record<string, { planned: number; posted: number; rate: number }>;
}

export interface DayPosts {
  date: string;
  posts: SocialPost[];
  posted: number;
  scheduled: number;
  missed: number;
}

export const PLATFORM_CONFIG: Record<SocialPlatform, { label: string; icon: string; color: string; bgColor: string }> = {
  linkedin: { label: "LinkedIn", icon: "💼", color: "bg-[hsl(201,100%,35%)]", bgColor: "bg-[hsl(201,100%,35%)]/10" },
  instagram: { label: "Instagram", icon: "📷", color: "bg-gradient-to-br from-purple-500 to-pink-500", bgColor: "bg-pink-500/10" },
  facebook: { label: "Facebook", icon: "📘", color: "bg-[hsl(214,89%,52%)]", bgColor: "bg-[hsl(214,89%,52%)]/10" },
  twitter: { label: "Twitter/X", icon: "🐦", color: "bg-[hsl(203,89%,53%)]", bgColor: "bg-[hsl(203,89%,53%)]/10" },
};

const contentTemplates = [
  "🚀 Exciting news! We're launching our new marketing analytics feature today. #MarketingTech #Analytics",
  "📊 Did you know? Companies using AI-powered analytics see 40% better ROI. Here's how we help...",
  "🎯 Case Study: How TechCorp increased leads by 300% using our platform. Read more →",
  "💡 Pro tip: Schedule your posts during peak engagement hours for maximum reach.",
  "🎉 We're thrilled to announce our partnership with @IndustryLeader! Big things coming...",
  "📈 Q4 Marketing Trends Report is here! Download your free copy now.",
  "🤝 Thank you to everyone who joined our webinar yesterday! Recording available now.",
  "⚡ New feature alert: Real-time budget tracking with predictive analytics.",
  "🏆 We've been named a top marketing platform by @TechReview! Thank you for your support.",
  "📣 Last chance to register for our upcoming masterclass on AI in marketing.",
];

const campaigns = ["Q4 Brand Awareness", "Holiday Sale", "Product Launch", "Customer Stories", "Industry Insights"];
const tags = ["marketing", "analytics", "AI", "growth", "tips", "casestudy", "announcement"];
const approvers = ["Sarah Chen", "Mike Johnson", "Emily Davis"];
const missedReasons = [
  "Account connection expired",
  "Content pending approval",
  "API rate limit exceeded",
  "Media upload failed",
  "Scheduled time conflict",
];

function randomFromArray<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateEngagement(): { likes: number; comments: number; shares: number; views: number } {
  const baseViews = Math.floor(Math.random() * 5000) + 500;
  return {
    views: baseViews,
    likes: Math.floor(baseViews * (Math.random() * 0.1 + 0.02)),
    comments: Math.floor(baseViews * (Math.random() * 0.02 + 0.005)),
    shares: Math.floor(baseViews * (Math.random() * 0.03 + 0.01)),
  };
}

function generateTimeSlot(): string {
  const hours = [9, 10, 11, 12, 14, 15, 16, 17, 18];
  const hour = randomFromArray(hours);
  const minutes = Math.random() > 0.5 ? "00" : "30";
  return `${hour.toString().padStart(2, "0")}:${minutes}`;
}

export function generateMockPosts(): SocialPost[] {
  const posts: SocialPost[] = [];
  const today = new Date();
  const platforms: SocialPlatform[] = ["linkedin", "instagram", "facebook", "twitter"];
  
  // Generate posts for 90 days (-30 to +60)
  for (let dayOffset = -30; dayOffset <= 60; dayOffset++) {
    const date = new Date(today);
    date.setDate(date.getDate() + dayOffset);
    const dateStr = date.toISOString().split("T")[0];
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const isPast = dayOffset < 0;
    const isToday = dayOffset === 0;
    
    // Generate 1-4 posts per day (fewer on weekends)
    const postsPerDay = isWeekend ? Math.floor(Math.random() * 2) + 1 : Math.floor(Math.random() * 3) + 2;
    
    for (let i = 0; i < postsPerDay; i++) {
      const platform = randomFromArray(platforms);
      const scheduledTime = generateTimeSlot();
      let status: PostStatus;
      let actualPostedDate: string | undefined;
      let actualPostedTime: string | undefined;
      let engagement: SocialPost["engagement"] | undefined;
      let missedReason: string | undefined;
      
      if (isPast || isToday) {
        // 90% posted, 8% missed, 2% failed
        const rand = Math.random();
        if (rand < 0.90) {
          status = "posted";
          actualPostedDate = dateStr;
          // Posted within 5 minutes of scheduled time
          const [h, m] = scheduledTime.split(":").map(Number);
          const actualMinutes = m + Math.floor(Math.random() * 5);
          actualPostedTime = `${h.toString().padStart(2, "0")}:${actualMinutes.toString().padStart(2, "0")}`;
          engagement = generateEngagement();
        } else if (rand < 0.98) {
          status = "missed";
          missedReason = randomFromArray(missedReasons);
        } else {
          status = "failed";
          missedReason = "Technical error";
        }
      } else {
        // Future posts
        status = Math.random() > 0.1 ? "scheduled" : "draft";
      }
      
      const contentType: ContentType = platform === "twitter" ? "tweet" : 
        platform === "instagram" && Math.random() > 0.6 ? (Math.random() > 0.5 ? "story" : "reel") : "feed";
      
      posts.push({
        id: `post-${dateStr}-${i}`,
        platform,
        content: randomFromArray(contentTemplates),
        scheduledDate: dateStr,
        scheduledTime,
        actualPostedDate,
        actualPostedTime,
        status,
        contentType,
        tags: tags.filter(() => Math.random() > 0.7),
        campaign: Math.random() > 0.3 ? randomFromArray(campaigns) : undefined,
        approvedBy: status !== "draft" ? randomFromArray(approvers) : undefined,
        engagement,
        missedReason,
      });
    }
  }
  
  return posts;
}

export const mockSocialPosts = generateMockPosts();

export function getPostsByDate(posts: SocialPost[], date: string): SocialPost[] {
  return posts.filter((p) => p.scheduledDate === date).sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
}

export function getPostsForMonth(posts: SocialPost[], year: number, month: number): Map<string, DayPosts> {
  const result = new Map<string, DayPosts>();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${(month + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
    const dayPosts = posts.filter((p) => p.scheduledDate === dateStr);
    
    result.set(dateStr, {
      date: dateStr,
      posts: dayPosts,
      posted: dayPosts.filter((p) => p.status === "posted").length,
      scheduled: dayPosts.filter((p) => p.status === "scheduled").length,
      missed: dayPosts.filter((p) => p.status === "missed" || p.status === "failed").length,
    });
  }
  
  return result;
}

export function calculateComplianceStats(posts: SocialPost[], startDate: Date, endDate: Date): ComplianceStats {
  const filtered = posts.filter((p) => {
    const date = new Date(p.scheduledDate);
    return date >= startDate && date <= endDate && p.status !== "draft";
  });
  
  const totalPlanned = filtered.length;
  const totalPosted = filtered.filter((p) => p.status === "posted").length;
  const totalMissed = filtered.filter((p) => p.status === "missed" || p.status === "failed").length;
  
  const byPlatform: ComplianceStats["byPlatform"] = {};
  const platforms: SocialPlatform[] = ["linkedin", "instagram", "facebook", "twitter"];
  
  for (const platform of platforms) {
    const platformPosts = filtered.filter((p) => p.platform === platform);
    const planned = platformPosts.length;
    const posted = platformPosts.filter((p) => p.status === "posted").length;
    byPlatform[platform] = {
      planned,
      posted,
      rate: planned > 0 ? Math.round((posted / planned) * 100) : 100,
    };
  }
  
  return {
    period: "month",
    totalPlanned,
    totalPosted,
    totalMissed,
    complianceRate: totalPlanned > 0 ? Math.round((totalPosted / totalPlanned) * 100) : 100,
    byPlatform,
  };
}

export function getWeekDates(date: Date): Date[] {
  const result: Date[] = [];
  const startOfWeek = new Date(date);
  const day = startOfWeek.getDay();
  const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
  startOfWeek.setDate(diff);
  
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(d.getDate() + i);
    result.push(d);
  }
  
  return result;
}
