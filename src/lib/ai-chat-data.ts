// AI Chat Types and Mock Response Logic

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  richContent?: RichContent;
  feedback?: "positive" | "negative";
  attachments?: UploadedFile[];
}

export interface ReportItem {
  id: number;
  filename: string;
  uploaded_at: string;
  report_type: string;
  row_data: {
    blob_url: string;
    size: number;
  };
}

export interface RichContent {
  text?: string;
  metrics?: MetricData[];
  chartData?: ChartDataPoint[];
  actions?: ActionButton[];
  comparison?: ComparisonData;
  recommendations?: string[];
  table?: TableData;
  fullReport?: FullReportData;
  campaigns?: CampaignDetails[];
}

export interface FullReportData {
  summary: {
    period: string;
    totalSpend: string;
    totalImpressions: string;
    totalConversions: string;
    roas: string;
    totalClicks?: string;
    avgCTR?: string;
    avgCPA?: string;
  };
  performanceByWeek: {
    week: string;
    spend: number;
    conversions: number;
    cpa: number;
  }[];
  channelBreakdown: {
    name: string;
    value: number;
    color: string;
  }[];
  topPerformers: {
    campaign: string;
    spend: string;
    conversions: number;
    cpa: string;
    roas: string;
  }[];
}


export interface CampaignDetails {
  name: string;
  status: 'Active' | 'Paused';
  platform: string;
  budget: string;
  spent: string;
  impressions: string;
  clicks: string;
  ctr: string;
  conversions: number;
  cpa: string;
  roas: string;
  trend: 'up' | 'down' | 'neutral';
}



export interface MetricData {
  label: string;
  value: string | number;
  change?: number;
  trend?: 'up' | 'down' | 'neutral';
}

export interface ChartDataPoint {
  name: string;
  value: number;
  previous?: number;
}

export interface ActionButton {
  label: string;
  action: string;
  variant?: 'default' | 'outline' | 'secondary';
}

export interface ComparisonData {
  items: {
    name: string;
    metrics: Record<string, number | string>;
  }[];
}

export interface TableData {
  headers: string[];
  rows: (string | number)[][];
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

// Query intent detection
export type QueryIntent = 
  | 'performance' 
  | 'comparison' 
  | 'budget' 
  | 'leads' 
  | 'recommendation' 
  | 'report' 
  | 'alert' 
  | 'social' 
  | 'general'
  | 'file_upload';

export function detectIntent(query: string): QueryIntent {
  const lowerQuery = query.toLowerCase();
  
  // Check for file upload analysis
  if (lowerQuery.includes('file_upload_analysis') || lowerQuery.includes('uploaded') && (lowerQuery.includes('report') || lowerQuery.includes('file'))) {
    return 'file_upload';
  }
  
  if (lowerQuery.includes('compare') || lowerQuery.includes('vs') || lowerQuery.includes('versus')) {
    return 'comparison';
  }
  if (lowerQuery.includes('budget') || lowerQuery.includes('spend') || lowerQuery.includes('cost') || lowerQuery.includes('pacing')) {
    return 'budget';
  }
  if (lowerQuery.includes('lead') || lowerQuery.includes('hot') || lowerQuery.includes('warm') || lowerQuery.includes('cold')) {
    return 'leads';
  }
  if (lowerQuery.includes('recommend') || lowerQuery.includes('should') || lowerQuery.includes('suggest') || lowerQuery.includes('what should')) {
    return 'recommendation';
  }
  if (lowerQuery.includes('report') || lowerQuery.includes('generate') || lowerQuery.includes('summary')) {
    return 'report';
  }
  if (lowerQuery.includes('alert') || lowerQuery.includes('notify') || lowerQuery.includes('remind')) {
    return 'alert';
  }
  if (lowerQuery.includes('social') || lowerQuery.includes('post') || lowerQuery.includes('compliance') || lowerQuery.includes('calendar')) {
    return 'social';
  }
  if (lowerQuery.includes('perform') || lowerQuery.includes('how') || lowerQuery.includes('metric') || lowerQuery.includes('cpl') || lowerQuery.includes('roas')) {
    return 'performance';
  }
  
  return 'general';
}

export function detectPlatform(query: string): string | null {
  const lowerQuery = query.toLowerCase();
  if (lowerQuery.includes('linkedin')) return 'linkedin';
  if (lowerQuery.includes('meta') || lowerQuery.includes('facebook') || lowerQuery.includes('instagram')) return 'meta';
  if (lowerQuery.includes('google')) return 'google';
  if (lowerQuery.includes('twitter') || lowerQuery.includes('x ')) return 'twitter';
  return null;
}

export function detectTimeframe(query: string): string {
  const lowerQuery = query.toLowerCase();
  if (lowerQuery.includes('today')) return 'today';
  if (lowerQuery.includes('yesterday')) return 'yesterday';
  if (lowerQuery.includes('this week') || lowerQuery.includes('week')) return 'week';
  if (lowerQuery.includes('this month') || lowerQuery.includes('month')) return 'month';
  if (lowerQuery.includes('this quarter') || lowerQuery.includes('quarter')) return 'quarter';
  if (lowerQuery.includes('this year') || lowerQuery.includes('year')) return 'year';
  return 'week'; // default
}

// Mock response generators
const mockResponses: Record<QueryIntent, (query: string) => RichContent> = {
  performance: (query) => {
    const platform = detectPlatform(query) || 'all platforms';
    const timeframe = detectTimeframe(query);
    
    return {
      text: `Here's the performance summary for ${platform} this ${timeframe}:`,
      metrics: [
        { label: 'Total Leads', value: 142, change: 18, trend: 'up' },
        { label: 'Avg CPL', value: '$42.50', change: -12, trend: 'down' },
        { label: 'Total Spend', value: '$6,035', change: 5, trend: 'up' },
        { label: 'ROAS', value: '3.8x', change: 8, trend: 'up' },
      ],
      chartData: [
        { name: 'Mon', value: 18, previous: 15 },
        { name: 'Tue', value: 25, previous: 20 },
        { name: 'Wed', value: 22, previous: 18 },
        { name: 'Thu', value: 28, previous: 24 },
        { name: 'Fri', value: 24, previous: 22 },
        { name: 'Sat', value: 12, previous: 10 },
        { name: 'Sun', value: 13, previous: 11 },
      ],
      recommendations: [
        'Tuesday and Thursday show highest conversion rates',
        'Video ads outperforming static images by 2.3x',
        'Consider increasing budget for top-performing ad sets',
      ],
      actions: [
        { label: 'Generate Report', action: 'generate-report', variant: 'default' },
        { label: 'View Campaigns', action: 'view-campaigns', variant: 'outline' },
        { label: 'Compare Platforms', action: 'compare', variant: 'outline' },
      ],
    };
  },
  
  comparison: (query) => {
    const platform = detectPlatform(query);
    
    return {
      text: 'Here\'s a comparison of your advertising platforms:',
      comparison: {
        items: [
          {
            name: 'Meta',
            metrics: { leads: 85, cpl: '$38.50', roas: '4.2x', spend: '$3,272', ctr: '1.8%' },
          },
          {
            name: 'Google',
            metrics: { leads: 42, cpl: '$52.30', roas: '3.1x', spend: '$2,196', ctr: '2.4%' },
          },
          {
            name: 'LinkedIn',
            metrics: { leads: 28, cpl: '$68.75', roas: '2.8x', spend: '$1,925', ctr: '0.9%' },
          },
        ],
      },
      recommendations: [
        'Meta delivers the best cost per lead at $38.50',
        'Google has the highest CTR but lower conversion rates',
        'LinkedIn leads tend to have higher quality scores (avg 78 vs 62)',
      ],
      actions: [
        { label: 'Adjust Budgets', action: 'adjust-budget', variant: 'default' },
        { label: 'View Details', action: 'view-details', variant: 'outline' },
      ],
    };
  },
  
  budget: (query) => {
    return {
      text: 'Here\'s your current budget status:',
      metrics: [
        { label: 'Total Budget', value: '$25,000', trend: 'neutral' },
        { label: 'Spent to Date', value: '$18,750', change: 75, trend: 'neutral' },
        { label: 'Remaining', value: '$6,250', trend: 'neutral' },
        { label: 'Daily Avg', value: '$625', change: -5, trend: 'down' },
      ],
      chartData: [
        { name: 'Week 1', value: 4500, previous: 4166 },
        { name: 'Week 2', value: 4800, previous: 4166 },
        { name: 'Week 3', value: 5200, previous: 4166 },
        { name: 'Week 4', value: 4250, previous: 4166 },
      ],
      recommendations: [
        'Pacing is slightly ahead of schedule (75% spent with 70% of month elapsed)',
        'Meta campaign "Q4 Holiday" is at 92% budget - consider increase',
        'Google Search has 35% budget remaining - may underspend',
      ],
      actions: [
        { label: 'Increase Budget', action: 'increase-budget', variant: 'default' },
        { label: 'Redistribute', action: 'redistribute', variant: 'outline' },
        { label: 'Set Alert', action: 'set-alert', variant: 'outline' },
      ],
    };
  },
  
  leads: (query) => {
    const timeframe = detectTimeframe(query);
    
    return {
      text: `Here's your lead pipeline for this ${timeframe}:`,
      metrics: [
        { label: 'New Leads', value: 47, change: 23, trend: 'up' },
        { label: 'Hot Leads', value: 18, change: 12, trend: 'up' },
        { label: 'Warm Leads', value: 67, change: 8, trend: 'up' },
        { label: 'Converted', value: 12, change: 50, trend: 'up' },
      ],
      table: {
        headers: ['Name', 'Company', 'Score', 'Stage', 'Source'],
        rows: [
          ['Sarah Johnson', 'TechCorp', 92, 'Hot', 'Meta'],
          ['Michael Chen', 'DataFlow Inc', 87, 'Hot', 'Google'],
          ['Emily Davis', 'Growth Labs', 84, 'Hot', 'LinkedIn'],
          ['James Wilson', 'Scale.io', 81, 'Hot', 'Meta'],
          ['Lisa Anderson', 'CloudFirst', 79, 'Warm', 'Website'],
        ],
      },
      recommendations: [
        '5 hot leads haven\'t been contacted in 24+ hours',
        'Meta is generating 60% of your hot leads',
        'Average lead score improved by 8 points this week',
      ],
      actions: [
        { label: 'View All Leads', action: 'view-leads', variant: 'default' },
        { label: 'Export List', action: 'export-leads', variant: 'outline' },
        { label: 'Assign Leads', action: 'assign-leads', variant: 'outline' },
      ],
    };
  },
  
  recommendation: (query) => {
    return {
      text: 'Based on your current data, here are my recommendations:',
      recommendations: [
        '**Increase Meta budget by 20%** - Your Q4 Holiday campaign has the best ROAS (4.2x) and is running out of budget',
        '**Pause Google Display campaign** - CTR is 0.3% (below 0.5% threshold) and CPL is $85 (2x target)',
        '**Focus on Tuesday-Thursday scheduling** - These days show 35% higher conversion rates',
        '**Test more video creatives** - Video ads are outperforming static by 2.3x on Meta',
        '**Follow up on 5 hot leads** - Sarah Johnson, Michael Chen, and 3 others haven\'t been contacted in 24+ hours',
      ],
      actions: [
        { label: 'Apply Changes', action: 'apply-recommendations', variant: 'default' },
        { label: 'Schedule Review', action: 'schedule-review', variant: 'outline' },
        { label: 'Generate Report', action: 'generate-report', variant: 'outline' },
      ],
    };
  },
  
  report: (query) => {
    return {
      text: 'I can generate several reports for you. Which would you like?',
      table: {
        headers: ['Report Type', 'Description', 'Last Generated'],
        rows: [
          ['Executive Summary', 'High-level KPIs for leadership', '3 days ago'],
          ['Campaign Deep Dive', 'Detailed campaign performance', '1 week ago'],
          ['Lead Generation', 'Lead quality and pipeline analysis', 'Yesterday'],
          ['Budget Analysis', 'Spend tracking and forecasts', '2 days ago'],
          ['Competitive Analysis', 'Market position and trends', '2 weeks ago'],
        ],
      },
      actions: [
        { label: 'Generate Executive Summary', action: 'generate-exec-report', variant: 'default' },
        { label: 'Custom Report', action: 'custom-report', variant: 'outline' },
        { label: 'Schedule Reports', action: 'schedule-reports', variant: 'outline' },
      ],
    };
  },
  
  alert: (query) => {
    return {
      text: 'I can set up alerts for you. Here are your current active alerts and suggestions:',
      table: {
        headers: ['Alert', 'Condition', 'Status'],
        rows: [
          ['Budget Warning', 'Any campaign > 80% budget', '✅ Active'],
          ['Performance Drop', 'ROAS drops below 2.0x', '✅ Active'],
          ['Hot Lead', 'New lead score > 80', '✅ Active'],
          ['Missed Post', 'Social post not published', '⏸️ Paused'],
        ],
      },
      recommendations: [
        'Set alert for CPL increase above $60',
        'Add notification for uncontacted hot leads after 12 hours',
        'Enable daily budget pacing alerts',
      ],
      actions: [
        { label: 'Create New Alert', action: 'create-alert', variant: 'default' },
        { label: 'Manage Alerts', action: 'manage-alerts', variant: 'outline' },
      ],
    };
  },
  
  social: (query) => {
    return {
      text: 'Here\'s your social media status for this week:',
      metrics: [
        { label: 'Posts Scheduled', value: 28, trend: 'neutral' },
        { label: 'Posts Published', value: 24, change: 86, trend: 'up' },
        { label: 'Compliance Rate', value: '92%', change: 4, trend: 'up' },
        { label: 'Engagement Rate', value: '4.2%', change: 12, trend: 'up' },
      ],
      table: {
        headers: ['Platform', 'Scheduled', 'Posted', 'Missed', 'Compliance'],
        rows: [
          ['LinkedIn', 8, 8, 0, '100%'],
          ['Instagram', 10, 9, 1, '90%'],
          ['Facebook', 6, 5, 1, '83%'],
          ['Twitter', 4, 2, 2, '50%'],
        ],
      },
      recommendations: [
        'Twitter has lowest compliance - check account connection',
        '2 posts missed due to approval delays',
        'Best performing post: LinkedIn case study (450 engagements)',
      ],
      actions: [
        { label: 'View Calendar', action: 'view-calendar', variant: 'default' },
        { label: 'Schedule Post', action: 'schedule-post', variant: 'outline' },
        { label: 'Fix Issues', action: 'fix-social-issues', variant: 'outline' },
      ],
    };
  },
  
  file_upload: (query) => {
    return {
      text: `I've analyzed your uploaded marketing report. Here's what I found:`,
      metrics: [
        { label: 'Total Impressions', value: '1.2M', change: 24, trend: 'up' },
        { label: 'Total Clicks', value: '48,350', change: 18, trend: 'up' },
        { label: 'Avg. CTR', value: '4.03%', change: 12, trend: 'up' },
        { label: 'Conversions', value: '2,847', change: 32, trend: 'up' },
        { label: 'Total Spend', value: '$45,280', change: 8, trend: 'up' },
        { label: 'CPA', value: '$15.90', change: -15, trend: 'down' },
      ],
      chartData: [
        { name: 'Week 1', value: 580, previous: 420 },
        { name: 'Week 2', value: 720, previous: 510 },
        { name: 'Week 3', value: 890, previous: 580 },
        { name: 'Week 4', value: 657, previous: 490 },
      ],
      table: {
        headers: ['Campaign', 'Impressions', 'Clicks', 'CTR', 'Conversions', 'CPA'],
        rows: [
          ['Brand Awareness Q4', '425,000', '18,275', '4.30%', '1,024', '$12.80'],
          ['Lead Gen - Enterprise', '312,500', '12,500', '4.00%', '847', '$14.20'],
          ['Retargeting - Cart Abandon', '187,000', '9,350', '5.00%', '523', '$11.50'],
          ['Product Launch - Beta', '275,500', '8,225', '2.99%', '453', '$24.30'],
        ],
      },
      recommendations: [
        '**Top Performer**: "Retargeting - Cart Abandon" has the best CTR at 5.00% and lowest CPA',
        '**Optimization Needed**: "Product Launch - Beta" has lower CTR (2.99%) - consider refreshing creatives',
        '**Budget Opportunity**: Brand Awareness is delivering strong results - consider increasing budget by 20%',
        '**Trend Alert**: Overall conversions up 32% vs previous period - excellent growth trajectory',
      ],
      actions: [
        { label: 'Generate Full Report', action: 'generate-report', variant: 'default' },
        { label: 'View Campaign Details', action: 'view-campaigns', variant: 'outline' },
        { label: 'Adjust Budgets', action: 'adjust-budget', variant: 'outline' },
      ],
    };
  },

  general: (query) => {
    return {
      text: `I can help you with many things! Here's an overview of your marketing performance:`,
      metrics: [
        { label: 'Active Campaigns', value: 12, trend: 'neutral' },
        { label: 'Total Leads (MTD)', value: 342, change: 17, trend: 'up' },
        { label: 'Avg ROAS', value: '3.4x', change: 8, trend: 'up' },
        { label: 'Budget Utilization', value: '75%', trend: 'neutral' },
      ],
      recommendations: [
        'Try asking about specific campaigns or platforms',
        'Ask for comparisons between different channels',
        'Request recommendations for optimization',
        'Generate reports for stakeholders',
      ],
      actions: [
        { label: 'View Dashboard', action: 'view-dashboard', variant: 'default' },
        { label: 'Get Recommendations', action: 'get-recommendations', variant: 'outline' },
      ],
    };
  },
};

export function generateMockResponse(query: string): RichContent {
  const intent = detectIntent(query);
  return mockResponses[intent](query);
}

export function generateMessageId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function generateConversationId(): string {
  return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Suggested queries
export const suggestedQueries = [
  { icon: 'TrendingUp', text: 'How is my budget pacing this month?' },
  { icon: 'Users', text: 'Show me hot leads from this week' },
  { icon: 'BarChart', text: 'Which campaigns have the lowest CPL?' },
  { icon: 'Bell', text: 'Alert me when any campaign reaches 80% budget' },
  { icon: 'FileText', text: 'Generate a weekly report for the CMO' },
  { icon: 'DollarSign', text: "What's our total spend across all platforms?" },
  { icon: 'Zap', text: 'Compare Meta vs Google performance' },
  { icon: 'Calendar', text: 'How is my social media compliance?' },
];

// Local storage helpers
const CONVERSATIONS_KEY = 'ai_chat_conversations';
const ACTIVE_CONVERSATION_KEY = 'ai_chat_active_conversation';

export function saveConversations(conversations: Conversation[]): void {
  localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
}

export function loadConversations(): Conversation[] {
  const stored = localStorage.getItem(CONVERSATIONS_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function saveActiveConversationId(id: string): void {
  localStorage.setItem(ACTIVE_CONVERSATION_KEY, id);
}

export function loadActiveConversationId(): string | null {
  return localStorage.getItem(ACTIVE_CONVERSATION_KEY);
}

export function groupConversationsByDate(conversations: Conversation[]): Record<string, Conversation[]> {
  const groups: Record<string, Conversation[]> = {
    'Today': [],
    'Yesterday': [],
    'Last 7 Days': [],
    'Last 30 Days': [],
    'Older': [],
  };
  
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  conversations.forEach(conv => {
    const convDate = new Date(conv.updatedAt);
    
    if (convDate >= today) {
      groups['Today'].push(conv);
    } else if (convDate >= yesterday) {
      groups['Yesterday'].push(conv);
    } else if (convDate >= lastWeek) {
      groups['Last 7 Days'].push(conv);
    } else if (convDate >= lastMonth) {
      groups['Last 30 Days'].push(conv);
    } else {
      groups['Older'].push(conv);
    }
  });
  
  return groups;
}
