// Alerts Data Types and Mock Data

export interface AlertAction {
  label: string;
  type: 'navigate' | 'execute' | 'modal';
  target: string;
  primary?: boolean;
}

export interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  category: 'budget' | 'campaign' | 'lead' | 'social' | 'system' | 'performance';
  title: string;
  description: string;
  impactLevel: 'high' | 'medium' | 'low';
  recommendations: string[];
  quickActions: AlertAction[];
  createdAt: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  assignedTo?: string;
  status: 'open' | 'acknowledged' | 'resolved' | 'dismissed';
  metadata: Record<string, any>;
  metric?: string;
  currentValue?: number | string;
  previousValue?: number | string;
  changePercentage?: number | string;
  campaignId?: string;
  profileId?: string;
}

export interface AlertRule {
  id: string;
  name: string;
  enabled: boolean;
  category: string;
  trigger: {
    entity: string;
    metric: string;
    operator: string;
    value: any;
  };
  conditions: { entity: string; metric: string; operator: string; value: any }[];
  severity: 'critical' | 'warning' | 'info';
  notifications: {
    inApp: boolean;
    email: boolean;
    slack: boolean;
    sms: boolean;
  };
  notificationTargets: {
    emails?: string[];
    slackChannels?: string[];
    phoneNumbers?: string[];
  };
}

// Mock Alerts Data
export const mockAlertsData: Alert[] = [
  {
    id: 'alert-1',
    severity: 'critical',
    category: 'budget',
    title: 'Campaign Budget Exceeded',
    description: "Campaign 'Q4_Meta_Retargeting' has exceeded budget by $850 ($10,850 / $10,000). Campaign has been auto-paused to prevent further spend.",
    impactLevel: 'high',
    recommendations: [
      'Increase budget by $2,000 to resume campaign',
      'Reallocate from underperforming Google campaign',
      'Review daily spend limits to prevent future overages'
    ],
    quickActions: [
      { label: 'View Campaign', type: 'navigate', target: '/budget' },
      { label: 'Increase Budget', type: 'modal', target: 'increase-budget', primary: true }
    ],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: 'open',
    metadata: { campaign: 'Q4_Meta_Retargeting', platform: 'meta', overspend: 850 }
  },
  {
    id: 'alert-2',
    severity: 'critical',
    category: 'lead',
    title: '10 Hot Leads Not Contacted',
    description: '10 high-scoring leads (score > 85) have not been contacted within the 1-hour SLA. Potential revenue at risk: $45,000.',
    impactLevel: 'high',
    recommendations: [
      'Prioritize immediate outreach to top 3 leads',
      'Assign overflow leads to backup sales team',
      'Review lead routing automation rules'
    ],
    quickActions: [
      { label: 'View Leads', type: 'navigate', target: '/leads', primary: true },
      { label: 'Assign Team', type: 'modal', target: 'assign-leads' }
    ],
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    status: 'open',
    metadata: { leadCount: 10, potentialRevenue: 45000 }
  },
  {
    id: 'alert-3',
    severity: 'warning',
    category: 'campaign',
    title: 'CTR Dropped 35% on LinkedIn Campaign',
    description: "LinkedIn 'B2B Decision Makers' campaign CTR dropped from 2.1% to 1.4% over the past 3 days. Creative fatigue likely.",
    impactLevel: 'medium',
    recommendations: [
      'Refresh ad creative with new variations',
      'A/B test new headlines targeting pain points',
      'Consider audience expansion to reduce frequency'
    ],
    quickActions: [
      { label: 'View Campaign', type: 'navigate', target: '/dashboard' },
      { label: 'Refresh Creative', type: 'modal', target: 'refresh-creative' }
    ],
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    status: 'open',
    metadata: { campaign: 'B2B Decision Makers', platform: 'linkedin', ctrDrop: 35 }
  },
  {
    id: 'alert-4',
    severity: 'warning',
    category: 'budget',
    title: 'Campaign at 90% Budget',
    description: "Google 'Brand Search' campaign is at 90% budget utilization with 12 days remaining in the month.",
    impactLevel: 'medium',
    recommendations: [
      'Reduce daily spend cap by 20%',
      'Pause low-performing keywords',
      'Request additional budget allocation'
    ],
    quickActions: [
      { label: 'View Budget', type: 'navigate', target: '/budget' },
      { label: 'Adjust Pacing', type: 'modal', target: 'adjust-pacing' }
    ],
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    status: 'acknowledged',
    acknowledgedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    metadata: { campaign: 'Brand Search', platform: 'google', utilization: 90 }
  },
  {
    id: 'alert-5',
    severity: 'warning',
    category: 'social',
    title: 'Post Scheduled in 1 Hour - Not Approved',
    description: "LinkedIn post 'Q4 Product Announcement' scheduled for 2:00 PM is still pending approval.",
    impactLevel: 'medium',
    recommendations: [
      'Review and approve post immediately',
      'Contact content manager for approval',
      'Reschedule if approval cannot be obtained in time'
    ],
    quickActions: [
      { label: 'Approve Post', type: 'navigate', target: '/social-calendar', primary: true },
      { label: 'Reschedule', type: 'modal', target: 'reschedule-post' }
    ],
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    status: 'open',
    metadata: { postTitle: 'Q4 Product Announcement', platform: 'linkedin' }
  },
  {
    id: 'alert-6',
    severity: 'warning',
    category: 'campaign',
    title: 'CPL 25% Above Target',
    description: "Meta 'Lookalike Audiences' campaign CPL is $52 vs target of $42. Performance declining over past week.",
    impactLevel: 'medium',
    recommendations: [
      'Review audience targeting settings',
      'Test new creative variations',
      'Consider pausing lowest performing ad sets'
    ],
    quickActions: [
      { label: 'View Campaign', type: 'navigate', target: '/dashboard' },
      { label: 'Optimize', type: 'modal', target: 'optimize-campaign' }
    ],
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    status: 'open',
    metadata: { campaign: 'Lookalike Audiences', platform: 'meta', cpl: 52, target: 42 }
  },
  {
    id: 'alert-7',
    severity: 'warning',
    category: 'lead',
    title: '5 Leads Stuck in Warm Stage',
    description: '5 leads have been in the "warm" stage for over 7 days without progression. Follow-up may be needed.',
    impactLevel: 'medium',
    recommendations: [
      'Schedule follow-up calls for each lead',
      'Send personalized email sequences',
      'Review lead qualification criteria'
    ],
    quickActions: [
      { label: 'View Leads', type: 'navigate', target: '/leads' },
      { label: 'Schedule Follow-ups', type: 'modal', target: 'schedule-followups' }
    ],
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    status: 'open',
    metadata: { leadCount: 5, daysStuck: 7 }
  },
  {
    id: 'alert-8',
    severity: 'info',
    category: 'campaign',
    title: 'ROAS Improved to 3.5x',
    description: "LinkedIn 'Enterprise Targeting' campaign ROAS improved from 2.8x to 3.5x this week. Consider scaling.",
    impactLevel: 'low',
    recommendations: [
      'Increase budget allocation by 25%',
      'Expand to similar audience segments',
      'Document winning creative elements'
    ],
    quickActions: [
      { label: 'Scale Campaign', type: 'modal', target: 'scale-campaign', primary: true },
      { label: 'View Details', type: 'navigate', target: '/dashboard' }
    ],
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    status: 'open',
    metadata: { campaign: 'Enterprise Targeting', platform: 'linkedin', roas: 3.5 }
  },
  {
    id: 'alert-9',
    severity: 'info',
    category: 'lead',
    title: 'High-Value Lead Submitted',
    description: 'New lead from TechCorp (Fortune 500) submitted via LinkedIn campaign. Estimated deal value: $125,000.',
    impactLevel: 'medium',
    recommendations: [
      'Prioritize immediate outreach',
      'Assign to senior sales representative',
      'Prepare enterprise-specific materials'
    ],
    quickActions: [
      { label: 'View Lead', type: 'navigate', target: '/leads', primary: true },
      { label: 'Assign Rep', type: 'modal', target: 'assign-rep' }
    ],
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    status: 'open',
    metadata: { company: 'TechCorp', dealValue: 125000, source: 'linkedin' }
  },
  {
    id: 'alert-10',
    severity: 'info',
    category: 'social',
    title: 'LinkedIn Post Published Successfully',
    description: "'Thought Leadership Series #4' post published and receiving strong engagement (45 likes, 12 comments in first hour).",
    impactLevel: 'low',
    recommendations: [
      'Monitor engagement and respond to comments',
      'Consider boosting the post',
      'Share with internal teams'
    ],
    quickActions: [
      { label: 'View Post', type: 'navigate', target: '/social-calendar' },
      { label: 'Boost Post', type: 'modal', target: 'boost-post' }
    ],
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    status: 'acknowledged',
    acknowledgedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    metadata: { postTitle: 'Thought Leadership Series #4', likes: 45, comments: 12 }
  },
  {
    id: 'alert-11',
    severity: 'info',
    category: 'system',
    title: 'Monthly Report Generated',
    description: 'November 2024 Marketing Performance Report has been generated and is ready for download.',
    impactLevel: 'low',
    recommendations: [
      'Review report before sharing',
      'Schedule team review meeting',
      'Share with stakeholders'
    ],
    quickActions: [
      { label: 'Download Report', type: 'navigate', target: '/reports', primary: true },
      { label: 'Share', type: 'modal', target: 'share-report' }
    ],
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    status: 'resolved',
    resolvedAt: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
    metadata: { reportName: 'November 2024 Marketing Performance' }
  },
  {
    id: 'alert-12',
    severity: 'critical',
    category: 'system',
    title: 'Meta Ads Connection Expired',
    description: 'Meta Ads API connection has expired. Data sync is paused until reauthentication.',
    impactLevel: 'high',
    recommendations: [
      'Reauthenticate Meta Ads connection immediately',
      'Check for any missed data during disconnection',
      'Review API token expiration settings'
    ],
    quickActions: [
      { label: 'Reconnect', type: 'modal', target: 'reconnect-meta', primary: true },
      { label: 'View Settings', type: 'navigate', target: '/settings' }
    ],
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    status: 'open',
    metadata: { platform: 'meta', lastSync: '2 hours ago' }
  },
  {
    id: 'alert-13',
    severity: 'info',
    category: 'budget',
    title: 'Campaign Underpacing',
    description: "TikTok 'Gen Z Awareness' campaign is underpacing and will under-spend by approximately $2,500 this month.",
    impactLevel: 'low',
    recommendations: [
      'Increase bid caps to improve delivery',
      'Expand audience targeting',
      'Reallocate budget to higher-performing channels'
    ],
    quickActions: [
      { label: 'Adjust Settings', type: 'navigate', target: '/budget' },
      { label: 'Reallocate', type: 'modal', target: 'reallocate-budget' }
    ],
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    status: 'open',
    metadata: { campaign: 'Gen Z Awareness', platform: 'tiktok', underspend: 2500 }
  },
  {
    id: 'alert-14',
    severity: 'warning',
    category: 'social',
    title: '3 Posts Missed Today',
    description: '3 scheduled posts for Twitter were not published due to content approval delays.',
    impactLevel: 'medium',
    recommendations: [
      'Reschedule missed posts for tomorrow',
      'Review content approval workflow',
      'Set up approval reminders'
    ],
    quickActions: [
      { label: 'Reschedule', type: 'navigate', target: '/social-calendar', primary: true },
      { label: 'View Details', type: 'modal', target: 'view-missed-posts' }
    ],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: 'open',
    metadata: { platform: 'twitter', missedCount: 3 }
  },
  {
    id: 'alert-15',
    severity: 'info',
    category: 'campaign',
    title: 'Video Ads Outperforming Static',
    description: 'Video ads are outperforming static images by 2.3x across all Meta campaigns. Consider shifting creative mix.',
    impactLevel: 'low',
    recommendations: [
      'Increase video ad budget allocation',
      'Create more video variations',
      'Analyze top-performing video elements'
    ],
    quickActions: [
      { label: 'View Analysis', type: 'navigate', target: '/dashboard' },
      { label: 'Adjust Mix', type: 'modal', target: 'adjust-creative-mix' }
    ],
    createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    status: 'acknowledged',
    acknowledgedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    metadata: { platform: 'meta', performanceMultiplier: 2.3 }
  }
];

// Mock Alert Rules
export const mockAlertRules: AlertRule[] = [
  {
    id: 'rule-1',
    name: 'Campaign Budget Threshold',
    enabled: true,
    category: 'budget',
    trigger: {
      entity: 'campaign',
      metric: 'budget_utilization',
      operator: 'greater_than',
      value: 80
    },
    conditions: [],
    severity: 'warning',
    notifications: { inApp: true, email: true, slack: true, sms: false },
    notificationTargets: {
      emails: ['marketing@company.com'],
      slackChannels: ['#marketing-alerts']
    }
  },
  {
    id: 'rule-2',
    name: 'Critical Budget Exceeded',
    enabled: true,
    category: 'budget',
    trigger: {
      entity: 'campaign',
      metric: 'budget_utilization',
      operator: 'greater_than',
      value: 100
    },
    conditions: [],
    severity: 'critical',
    notifications: { inApp: true, email: true, slack: true, sms: true },
    notificationTargets: {
      emails: ['marketing@company.com', 'cmo@company.com'],
      slackChannels: ['#marketing-alerts', '#leadership'],
      phoneNumbers: ['+1234567890']
    }
  },
  {
    id: 'rule-3',
    name: 'High CPL Alert',
    enabled: true,
    category: 'campaign',
    trigger: {
      entity: 'campaign',
      metric: 'cpl',
      operator: 'greater_than',
      value: 50
    },
    conditions: [{ entity: 'campaign', metric: 'status', operator: 'equals', value: 'active' }],
    severity: 'warning',
    notifications: { inApp: true, email: true, slack: false, sms: false },
    notificationTargets: { emails: ['marketing@company.com'] }
  },
  {
    id: 'rule-4',
    name: 'Hot Lead SLA',
    enabled: true,
    category: 'lead',
    trigger: {
      entity: 'lead',
      metric: 'response_time',
      operator: 'greater_than',
      value: 60
    },
    conditions: [{ entity: 'lead', metric: 'score', operator: 'greater_than', value: 80 }],
    severity: 'critical',
    notifications: { inApp: true, email: true, slack: true, sms: true },
    notificationTargets: {
      emails: ['sales@company.com'],
      slackChannels: ['#sales-alerts'],
      phoneNumbers: ['+1234567890']
    }
  },
  {
    id: 'rule-5',
    name: 'Social Post Not Approved',
    enabled: true,
    category: 'social',
    trigger: {
      entity: 'social_post',
      metric: 'time_until_scheduled',
      operator: 'less_than',
      value: 60
    },
    conditions: [{ entity: 'social_post', metric: 'status', operator: 'equals', value: 'pending' }],
    severity: 'warning',
    notifications: { inApp: true, email: true, slack: true, sms: false },
    notificationTargets: {
      emails: ['social@company.com'],
      slackChannels: ['#social-team']
    }
  },
  {
    id: 'rule-6',
    name: 'CTR Drop Alert',
    enabled: true,
    category: 'campaign',
    trigger: {
      entity: 'campaign',
      metric: 'ctr_change',
      operator: 'less_than',
      value: -25
    },
    conditions: [],
    severity: 'warning',
    notifications: { inApp: true, email: true, slack: false, sms: false },
    notificationTargets: { emails: ['marketing@company.com'] }
  },
  {
    id: 'rule-7',
    name: 'System Connection Lost',
    enabled: true,
    category: 'system',
    trigger: {
      entity: 'integration',
      metric: 'connection_status',
      operator: 'equals',
      value: 'disconnected'
    },
    conditions: [],
    severity: 'critical',
    notifications: { inApp: true, email: true, slack: true, sms: false },
    notificationTargets: {
      emails: ['admin@company.com'],
      slackChannels: ['#ops-alerts']
    }
  }
];

// Helper functions
export const getAlertStats = (alerts: Alert[]) => {
  const critical = alerts.filter(a => a.severity === 'critical' && a.status === 'open').length;
  const warning = alerts.filter(a => a.severity === 'warning' && a.status === 'open').length;
  const info = alerts.filter(a => a.severity === 'info' && a.status === 'open').length;
  const avgResponseTime = 18; // Mock: 18 minutes average

  return { critical, warning, info, avgResponseTime };
};

export const getCategoryIcon = (category: string) => {
  const icons: Record<string, string> = {
    budget: 'DollarSign',
    campaign: 'TrendingUp',
    lead: 'Users',
    social: 'Share2',
    system: 'Settings'
  };
  return icons[category] || 'Bell';
};

export const getSeverityColor = (severity: string) => {
  const colors: Record<string, string> = {
    critical: 'text-destructive bg-destructive/10 border-destructive/20',
    warning: 'text-warning bg-warning/10 border-warning/20',
    info: 'text-info bg-info/10 border-info/20'
  };
  return colors[severity] || '';
};
