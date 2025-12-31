// Reports Types and Mock Data

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  includes: string[];
  formats: string[];
  frequency: string;
  icon: string;
  pages: string;
  type: 'daily' | 'weekly' | 'monthly' | 'executive' | 'campaign' | 'budget' | 'leads';
}

export interface GeneratedReport {
  id: string;
  name: string;
  templateId: string;
  templateName: string;
  generatedAt: string;
  generatedBy: string;
  format: 'PDF' | 'PPTX' | 'XLSX' | 'HTML';
  size: string;
  dateRange: { start: string; end: string };
}

export interface ScheduledReport {
  id: string;
  name: string;
  templateId: string;
  templateName: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'custom';
  cronExpression?: string;
  nextRun: string;
  recipients: string[];
  slackChannel?: string;
  format: 'PDF' | 'PPTX' | 'HTML';
  status: 'active' | 'paused';
  createdBy: string;
}

export interface GenerateReportOptions {
  templateId: string;
  dateRange: { start: Date; end: Date };
  sections: string[];
  format: 'PDF' | 'PPTX' | 'HTML';
  delivery: {
    download: boolean;
    email: boolean;
    emailAddresses: string[];
    slack: boolean;
    slackChannel?: string;
  };
}

export const reportTemplates: ReportTemplate[] = [
  {
    id: 'daily-brief',
    name: 'Daily Performance Brief',
    description: "Yesterday's key metrics, top performers, budget alerts, and quick wins in a concise one-page format.",
    includes: ['Campaign performance', 'Top 3 performers', 'Budget alerts', 'Quick wins & issues'],
    formats: ['PDF', 'Email (HTML)'],
    frequency: 'Every morning at 7 AM',
    icon: 'Sunrise',
    pages: '1 page',
    type: 'daily',
  },
  {
    id: 'weekly-summary',
    name: 'Weekly Marketing Summary',
    description: 'Comprehensive week-over-week trends, campaign spotlights, budget utilization, and priorities for the upcoming week.',
    includes: ['Week-over-week trends', 'Campaign spotlight', 'Budget utilization', 'Lead generation', 'Social compliance', 'Next week priorities'],
    formats: ['PDF', 'PowerPoint', 'Google Slides'],
    frequency: 'Monday 9 AM',
    icon: 'BarChart3',
    pages: '3-5 pages',
    type: 'weekly',
  },
  {
    id: 'monthly-dashboard',
    name: 'Monthly Dashboard Report',
    description: 'Full month analysis with channel breakdown, funnel analysis, budget reconciliation, and strategic recommendations.',
    includes: ['Month-over-month comparison', 'Channel performance breakdown', 'Lead funnel analysis', 'Budget vs actual', 'Social compliance summary', 'Key insights & recommendations'],
    formats: ['PDF', 'PowerPoint'],
    frequency: '1st of month, 9 AM',
    icon: 'Calendar',
    pages: '8-10 pages',
    type: 'monthly',
  },
  {
    id: 'executive-summary',
    name: 'Executive Summary',
    description: 'High-level KPIs with traffic light indicators, top wins and concerns, and strategic recommendations for leadership.',
    includes: ['High-level KPIs', 'Traffic light indicators', 'Top 3 wins & concerns', 'Strategic recommendations', 'Budget forecast'],
    formats: ['PDF', 'PowerPoint slide'],
    frequency: 'Monthly or on-demand',
    icon: 'TrendingUp',
    pages: '1 page',
    type: 'executive',
  },
  {
    id: 'campaign-postmortem',
    name: 'Campaign Post-Mortem',
    description: 'Detailed campaign analysis including objectives vs results, creative performance, and lessons learned.',
    includes: ['Objectives vs results', 'Performance by ad set/creative', 'Audience insights', 'What worked & didnt', 'Lessons learned'],
    formats: ['PDF', 'PowerPoint'],
    frequency: 'When campaign ends',
    icon: 'Target',
    pages: '5-7 pages',
    type: 'campaign',
  },
  {
    id: 'budget-utilization',
    name: 'Budget Utilization Report',
    description: 'Spend tracking with pacing analysis, over/under performers, and month-end forecasting.',
    includes: ['Spend vs allocation', 'Pacing analysis', 'Over/under performers', 'Month-end forecast'],
    formats: ['PDF', 'Excel'],
    frequency: 'Daily or weekly',
    icon: 'DollarSign',
    pages: '2-4 pages',
    type: 'budget',
  },
  {
    id: 'lead-generation',
    name: 'Lead Generation Report',
    description: 'Lead volume trends, source breakdown, qualification rates, and conversion funnel analysis.',
    includes: ['Lead volume trends', 'Source breakdown', 'Qualification rates', 'Velocity metrics', 'Conversion funnel'],
    formats: ['PDF', 'Excel'],
    frequency: 'Weekly',
    icon: 'Users',
    pages: '3-5 pages',
    type: 'leads',
  },
];

export const mockRecentReports: GeneratedReport[] = [
  {
    id: 'rpt-001',
    name: 'Weekly Performance Summary - Dec 8-14',
    templateId: 'weekly-summary',
    templateName: 'Weekly Marketing Summary',
    generatedAt: '2024-12-15T09:00:00Z',
    generatedBy: 'Sarah Chen',
    format: 'PDF',
    size: '2.4 MB',
    dateRange: { start: '2024-12-08', end: '2024-12-14' },
  },
  {
    id: 'rpt-002',
    name: 'Executive Summary - December',
    templateId: 'executive-summary',
    templateName: 'Executive Summary',
    generatedAt: '2024-12-14T14:30:00Z',
    generatedBy: 'Michael Johnson',
    format: 'PPTX',
    size: '1.8 MB',
    dateRange: { start: '2024-12-01', end: '2024-12-14' },
  },
  {
    id: 'rpt-003',
    name: 'Q4 Holiday Campaign Post-Mortem',
    templateId: 'campaign-postmortem',
    templateName: 'Campaign Post-Mortem',
    generatedAt: '2024-12-13T11:15:00Z',
    generatedBy: 'Emily Davis',
    format: 'PDF',
    size: '3.1 MB',
    dateRange: { start: '2024-11-15', end: '2024-12-10' },
  },
  {
    id: 'rpt-004',
    name: 'Lead Generation Report - Week 50',
    templateId: 'lead-generation',
    templateName: 'Lead Generation Report',
    generatedAt: '2024-12-12T08:00:00Z',
    generatedBy: 'Sarah Chen',
    format: 'XLSX',
    size: '1.2 MB',
    dateRange: { start: '2024-12-02', end: '2024-12-08' },
  },
  {
    id: 'rpt-005',
    name: 'Budget Utilization - December',
    templateId: 'budget-utilization',
    templateName: 'Budget Utilization Report',
    generatedAt: '2024-12-11T16:45:00Z',
    generatedBy: 'Michael Johnson',
    format: 'PDF',
    size: '0.9 MB',
    dateRange: { start: '2024-12-01', end: '2024-12-10' },
  },
  {
    id: 'rpt-006',
    name: 'Daily Brief - Dec 10',
    templateId: 'daily-brief',
    templateName: 'Daily Performance Brief',
    generatedAt: '2024-12-10T07:00:00Z',
    generatedBy: 'Auto-generated',
    format: 'HTML',
    size: '0.3 MB',
    dateRange: { start: '2024-12-09', end: '2024-12-09' },
  },
];

export const mockScheduledReports: ScheduledReport[] = [
  {
    id: 'sch-001',
    name: 'Weekly Performance Summary',
    templateId: 'weekly-summary',
    templateName: 'Weekly Marketing Summary',
    frequency: 'weekly',
    nextRun: '2024-12-16T09:00:00Z',
    recipients: ['cmo@company.com', 'marketing-team@company.com'],
    slackChannel: '#marketing-reports',
    format: 'PDF',
    status: 'active',
    createdBy: 'Sarah Chen',
  },
  {
    id: 'sch-002',
    name: 'Daily Performance Brief',
    templateId: 'daily-brief',
    templateName: 'Daily Performance Brief',
    frequency: 'daily',
    nextRun: '2024-12-15T07:00:00Z',
    recipients: ['marketing-team@company.com'],
    format: 'HTML',
    status: 'active',
    createdBy: 'Sarah Chen',
  },
  {
    id: 'sch-003',
    name: 'Monthly Executive Summary',
    templateId: 'executive-summary',
    templateName: 'Executive Summary',
    frequency: 'monthly',
    nextRun: '2025-01-01T09:00:00Z',
    recipients: ['ceo@company.com', 'cmo@company.com', 'board@company.com'],
    format: 'PPTX',
    status: 'active',
    createdBy: 'Michael Johnson',
  },
  {
    id: 'sch-004',
    name: 'Budget Utilization Weekly',
    templateId: 'budget-utilization',
    templateName: 'Budget Utilization Report',
    frequency: 'weekly',
    nextRun: '2024-12-16T06:00:00Z',
    recipients: ['finance@company.com', 'marketing-lead@company.com'],
    format: 'PDF',
    status: 'paused',
    createdBy: 'Emily Davis',
  },
];

// Report content generation (mock)
export interface ReportContent {
  title: string;
  subtitle: string;
  dateRange: string;
  sections: ReportSection[];
}

export interface ReportSection {
  title: string;
  type: 'summary' | 'metrics' | 'chart' | 'table' | 'recommendations';
  content: any;
}

export function generateMockReportContent(templateId: string, dateRange: { start: string; end: string }): ReportContent {
  const template = reportTemplates.find(t => t.id === templateId);
  
  return {
    title: template?.name || 'Marketing Report',
    subtitle: `${dateRange.start} - ${dateRange.end}`,
    dateRange: `${dateRange.start} - ${dateRange.end}`,
    sections: [
      {
        title: 'Executive Summary',
        type: 'summary',
        content: {
          text: 'Strong week with 156 leads generated (+12% WoW) at $42 avg CPL (-8% improvement). LinkedIn continues as top performer with 52 leads at $38 CPL. One Google campaign requires attention due to 15% budget overspend.',
        },
      },
      {
        title: 'Key Metrics',
        type: 'metrics',
        content: {
          metrics: [
            { label: 'Total Leads', value: 156, change: 12, trend: 'up' },
            { label: 'Avg CPL', value: '$42', change: -8, trend: 'down' },
            { label: 'Total Spend', value: '$6,552', change: 5, trend: 'up' },
            { label: 'ROAS', value: '3.8x', change: 15, trend: 'up' },
          ],
        },
      },
      {
        title: 'Leads by Channel',
        type: 'chart',
        content: {
          data: [
            { name: 'Meta', value: 65, fill: 'hsl(var(--primary))' },
            { name: 'Google', value: 42, fill: 'hsl(var(--info))' },
            { name: 'LinkedIn', value: 52, fill: 'hsl(var(--success))' },
            { name: 'Website', value: 18, fill: 'hsl(var(--warning))' },
          ],
        },
      },
      {
        title: 'Top Performing Campaigns',
        type: 'table',
        content: {
          headers: ['Campaign', 'Platform', 'Leads', 'CPL', 'ROAS'],
          rows: [
            ['Q4 Holiday Promo', 'Meta', 28, '$35', '4.2x'],
            ['Decision Makers', 'LinkedIn', 22, '$38', '3.8x'],
            ['Search Brand', 'Google', 18, '$42', '3.5x'],
            ['Retargeting', 'Meta', 15, '$28', '5.1x'],
            ['Industry Vertical', 'LinkedIn', 12, '$45', '3.2x'],
          ],
        },
      },
      {
        title: 'Recommendations',
        type: 'recommendations',
        content: {
          items: [
            'Reallocate $1,500 from Google Display to LinkedIn - 40% better CPL',
            'Refresh TikTok creative - engagement down 40% week-over-week',
            'Scale Meta video campaign - outperforming static by 2.3x',
            'Follow up on 5 hot leads that haven\'t been contacted in 24+ hours',
            'Consider increasing Q4 Holiday campaign budget before it runs out',
          ],
        },
      },
    ],
  };
}
