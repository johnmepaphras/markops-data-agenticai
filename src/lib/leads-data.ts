// Lead Management Types and Mock Data

export type LeadStage = "new" | "cold" | "warm" | "hot" | "opportunity" | "won";
export type LeadSource = "meta" | "google" | "linkedin" | "website" | "manual";
export type ActivityType = "page_visit" | "email_opened" | "form_submitted" | "call" | "meeting";

export interface Activity {
  type: ActivityType;
  description: string;
  timestamp: string;
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  title: string;
  email: string;
  phone: string;
  score: number;
  stage: LeadStage;
  source: LeadSource;
  assignedTo: string | null;
  createdAt: string;
  movedToStageAt: string;
  timeInStage: string;
  recentActivity: string;
  activities: Activity[];
  tags: string[];
  value: number;
}

export interface LeadFilters {
  owner: string;
  source: LeadSource | "all";
  scoreRange: "all" | "hot" | "warm" | "cold" | "unqualified";
  dateRange: "all" | "today" | "week" | "month" | "custom";
  tags: string[];
}

export const STAGE_CONFIG: Record<LeadStage, { label: string; color: string; bgColor: string }> = {
  new: { label: "New", color: "bg-muted-foreground", bgColor: "bg-muted/30" },
  cold: { label: "Cold", color: "bg-info", bgColor: "bg-info/10" },
  warm: { label: "Warm", color: "bg-warning", bgColor: "bg-warning/10" },
  hot: { label: "Hot", color: "bg-destructive", bgColor: "bg-destructive/10" },
  opportunity: { label: "Opportunity", color: "bg-[hsl(262,83%,58%)]", bgColor: "bg-[hsl(262,83%,58%)]/10" },
  won: { label: "Won", color: "bg-success", bgColor: "bg-success/10" },
};

export const STAGE_ORDER: LeadStage[] = ["new", "cold", "warm", "hot", "opportunity", "won"];

const firstNames = [
  "John", "Sarah", "Michael", "Emily", "David", "Jessica", "Chris", "Amanda", "James", "Ashley",
  "Robert", "Jennifer", "William", "Elizabeth", "Daniel", "Megan", "Matthew", "Lauren", "Andrew", "Nicole",
  "Joshua", "Stephanie", "Ryan", "Rachel", "Brandon", "Samantha", "Kevin", "Katherine", "Brian", "Rebecca"
];

const lastNames = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
  "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin"
];

const companies = [
  "TechCorp Solutions", "Innovate Labs", "Global Systems Inc", "DataDriven Co", "CloudFirst Technologies",
  "Enterprise Software Ltd", "Digital Dynamics", "NextGen Platforms", "Smart Solutions Group", "Apex Industries",
  "Quantum Enterprises", "FutureScale Inc", "Precision Analytics", "Velocity Partners", "Summit Technologies",
  "CoreLogic Systems", "Synergy Digital", "Peak Performance Co", "Frontier Innovations", "Catalyst Group"
];

const titles = [
  "VP Marketing", "Marketing Director", "CMO", "Head of Digital", "Marketing Manager",
  "Growth Lead", "Demand Gen Manager", "Brand Director", "Content Director", "Performance Marketing Lead",
  "Digital Marketing Manager", "Marketing Operations", "Campaign Manager", "Acquisition Lead", "Head of Growth"
];

const activities: Activity[][] = [
  [
    { type: "page_visit", description: "Visited pricing page 3 times", timestamp: "2 hours ago" },
    { type: "email_opened", description: "Opened product demo email", timestamp: "1 day ago" },
  ],
  [
    { type: "form_submitted", description: "Downloaded ROI calculator", timestamp: "3 hours ago" },
    { type: "page_visit", description: "Viewed case studies", timestamp: "1 day ago" },
  ],
  [
    { type: "meeting", description: "Attended product webinar", timestamp: "2 days ago" },
    { type: "email_opened", description: "Opened follow-up email", timestamp: "1 day ago" },
  ],
  [
    { type: "call", description: "Initial discovery call completed", timestamp: "1 day ago" },
    { type: "page_visit", description: "Viewed integration docs", timestamp: "3 hours ago" },
  ],
  [
    { type: "page_visit", description: "Browsed feature comparison", timestamp: "5 hours ago" },
  ],
];

const recentActivities = [
  "Visited pricing 3x today",
  "Downloaded whitepaper",
  "Opened demo request email",
  "Viewed case studies page",
  "Attended live webinar",
  "Requested product demo",
  "Clicked pricing CTA",
  "Filled contact form",
  "Watched product video",
  "Browsed integrations page",
];

const tags = ["enterprise", "high-value", "urgent", "follow-up", "decision-maker", "technical", "budget-approved", "competitor"];

const teamMembers = ["Sarah Chen", "Mike Johnson", "Emily Davis", "Alex Thompson", "Jordan Lee", null];

const sources: LeadSource[] = ["meta", "google", "linkedin", "website", "manual"];

function randomFromArray<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateTimeInStage(): string {
  const hours = Math.floor(Math.random() * 72);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""}`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""}`;
}

function generatePhone(): string {
  return `+1 (${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`;
}

function getStageFromScore(score: number): LeadStage {
  if (score >= 80) return Math.random() > 0.3 ? "hot" : "opportunity";
  if (score >= 50) return "warm";
  if (score >= 20) return "cold";
  return "new";
}

// Generate 170 leads with realistic distribution
export function generateMockLeads(): Lead[] {
  const leads: Lead[] = [];
  
  // Target distribution: new: 23, cold: 45, warm: 67, hot: 18, opportunity: 12, won: 5
  const stageDistribution: Record<LeadStage, number> = {
    new: 23,
    cold: 45,
    warm: 67,
    hot: 18,
    opportunity: 12,
    won: 5,
  };
  
  let id = 1;
  
  for (const [stage, count] of Object.entries(stageDistribution)) {
    for (let i = 0; i < count; i++) {
      const firstName = randomFromArray(firstNames);
      const lastName = randomFromArray(lastNames);
      const name = `${firstName} ${lastName}`;
      const company = randomFromArray(companies);
      
      // Score ranges based on stage
      let scoreMin = 0, scoreMax = 100;
      switch (stage as LeadStage) {
        case "new": scoreMin = 0; scoreMax = 30; break;
        case "cold": scoreMin = 15; scoreMax = 45; break;
        case "warm": scoreMin = 40; scoreMax = 75; break;
        case "hot": scoreMin = 70; scoreMax = 95; break;
        case "opportunity": scoreMin = 75; scoreMax = 100; break;
        case "won": scoreMin = 85; scoreMax = 100; break;
      }
      
      const score = Math.floor(Math.random() * (scoreMax - scoreMin + 1)) + scoreMin;
      const leadTags = tags.filter(() => Math.random() > 0.7);
      
      leads.push({
        id: `lead-${id++}`,
        name,
        company,
        title: randomFromArray(titles),
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.toLowerCase().replace(/\s+/g, "")}.com`,
        phone: generatePhone(),
        score,
        stage: stage as LeadStage,
        source: randomFromArray(sources),
        assignedTo: randomFromArray(teamMembers),
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        movedToStageAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        timeInStage: generateTimeInStage(),
        recentActivity: randomFromArray(recentActivities),
        activities: randomFromArray(activities),
        tags: leadTags,
        value: Math.floor(Math.random() * 50000) + 5000,
      });
    }
  }
  
  return leads;
}

export const mockLeadsData = generateMockLeads();

// Group leads by stage
export function getLeadsByStage(leads: Lead[]): Record<LeadStage, Lead[]> {
  const grouped: Record<LeadStage, Lead[]> = {
    new: [],
    cold: [],
    warm: [],
    hot: [],
    opportunity: [],
    won: [],
  };
  
  leads.forEach(lead => {
    grouped[lead.stage].push(lead);
  });
  
  return grouped;
}

// Get stage counts
export function getStageCounts(leads: Lead[]): Record<LeadStage, number> {
  const counts: Record<LeadStage, number> = {
    new: 0,
    cold: 0,
    warm: 0,
    hot: 0,
    opportunity: 0,
    won: 0,
  };
  
  leads.forEach(lead => {
    counts[lead.stage]++;
  });
  
  return counts;
}
