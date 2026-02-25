// Reports Types and Mock Data

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  includes: string[];
  defaultFormat: 'pdf' | 'pptx' | 'xlsx' | 'email';
  defaultFrequency: 'daily' | 'weekly' | 'monthly' | 'on-demand';
  estimatedPages: number;
  estimatedGenerationTime: number; // seconds
}

export interface GeneratedReport {
  id: string;
  templateId: string;
  name: string;
  generatedAt: string;
  generatedBy: string;
  format: string;
  fileUrl: string;
  fileSize: number;
}

export interface ScheduledReport {
  id: string;
  templateId: string;
  name: string;
  frequency: string;
  nextRun: string;
  recipients: string[];
  format: string;
  status: 'active' | 'paused';
}

export interface GenerateReportOptions {
  templateId: string;
  dateRange: { start: Date; end: Date };
  sections: string[];
  format: 'pdf' | 'pptx' | 'xlsx' | 'email';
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
    icon: 'Sunrise',
    defaultFormat: 'email',
    defaultFrequency: 'daily',
    estimatedPages: 1,
    estimatedGenerationTime: 5,
  },
  {
    id: 'weekly-summary',
    name: 'Weekly Marketing Summary',
    description: 'Comprehensive week-over-week trends, campaign spotlights, budget utilization, and priorities for the upcoming week.',
    includes: ['Week-over-week trends', 'Campaign spotlight', 'Budget utilization', 'Lead generation', 'Social compliance', 'Next week priorities'],
    icon: 'BarChart3',
    defaultFormat: 'pdf',
    defaultFrequency: 'weekly',
    estimatedPages: 4,
    estimatedGenerationTime: 8,
  },
  {
    id: 'monthly-dashboard',
    name: 'Monthly Dashboard Report',
    description: 'Full month analysis with channel breakdown, funnel analysis, budget reconciliation, and strategic recommendations.',
    includes: ['Month-over-month comparison', 'Channel performance breakdown', 'Lead funnel analysis', 'Budget vs actual', 'Social compliance summary', 'Key insights & recommendations'],
    icon: 'Calendar',
    defaultFormat: 'pdf',
    defaultFrequency: 'monthly',
    estimatedPages: 9,
    estimatedGenerationTime: 12,
  },
  {
    id: 'executive-summary',
    name: 'Executive Summary',
    description: 'High-level KPIs with traffic light indicators, top wins and concerns, and strategic recommendations for leadership.',
    includes: ['High-level KPIs', 'Traffic light indicators', 'Top 3 wins & concerns', 'Strategic recommendations', 'Budget forecast'],
    icon: 'TrendingUp',
    defaultFormat: 'pptx',
    defaultFrequency: 'on-demand',
    estimatedPages: 1,
    estimatedGenerationTime: 4,
  },
  {
    id: 'campaign-postmortem',
    name: 'Campaign Post-Mortem',
    description: 'Detailed campaign analysis including objectives vs results, creative performance, and lessons learned.',
    includes: ['Objectives vs results', 'Performance by ad set/creative', 'Audience insights', 'What worked & didnt', 'Lessons learned'],
    icon: 'Target',
    defaultFormat: 'pptx',
    defaultFrequency: 'on-demand',
    estimatedPages: 6,
    estimatedGenerationTime: 10,
  },
  {
    id: 'budget-utilization',
    name: 'Budget Utilization Report',
    description: 'Spend tracking with pacing analysis, over/under performers, and month-end forecasting.',
    includes: ['Spend vs allocation', 'Pacing analysis', 'Over/under performers', 'Month-end forecast'],
    icon: 'DollarSign',
    defaultFormat: 'xlsx',
    defaultFrequency: 'weekly',
    estimatedPages: 3,
    estimatedGenerationTime: 6,
  },
  {
    id: 'lead-generation',
    name: 'Lead Generation Report',
    description: 'Lead volume trends, source breakdown, qualification rates, and conversion funnel analysis.',
    includes: ['Lead volume trends', 'Source breakdown', 'Qualification rates', 'Velocity metrics', 'Conversion funnel'],
    icon: 'Users',
    defaultFormat: 'pdf',
    defaultFrequency: 'weekly',
    estimatedPages: 4,
    estimatedGenerationTime: 7,
  },
];

export const mockRecentReports: GeneratedReport[] = [
  {
    id: 'rpt-001',
    name: 'Weekly Performance Summary - Dec 8-14',
    templateId: 'weekly-summary',
    generatedAt: '2024-12-15T09:00:00Z',
    generatedBy: 'Sarah Chen',
    format: 'PDF',
    fileUrl: '/reports/rpt-001.pdf',
    fileSize: 2457600,
  },
  {
    id: 'rpt-002',
    name: 'Executive Summary - December',
    templateId: 'executive-summary',
    generatedAt: '2024-12-14T14:30:00Z',
    generatedBy: 'Michael Johnson',
    format: 'PPTX',
    fileUrl: '/reports/rpt-002.pptx',
    fileSize: 1887436,
  },
  {
    id: 'rpt-003',
    name: 'Q4 Holiday Campaign Post-Mortem',
    templateId: 'campaign-postmortem',
    generatedAt: '2024-12-13T11:15:00Z',
    generatedBy: 'Emily Davis',
    format: 'PDF',
    fileUrl: '/reports/rpt-003.pdf',
    fileSize: 3250585,
  },
  {
    id: 'rpt-004',
    name: 'Lead Generation Report - Week 50',
    templateId: 'lead-generation',
    generatedAt: '2024-12-12T08:00:00Z',
    generatedBy: 'Sarah Chen',
    format: 'XLSX',
    fileUrl: '/reports/rpt-004.xlsx',
    fileSize: 1258291,
  },
  {
    id: 'rpt-005',
    name: 'Budget Utilization - December',
    templateId: 'budget-utilization',
    generatedAt: '2024-12-11T16:45:00Z',
    generatedBy: 'Michael Johnson',
    format: 'PDF',
    fileUrl: '/reports/rpt-005.pdf',
    fileSize: 943718,
  },
  {
    id: 'rpt-006',
    name: 'Daily Brief - Dec 10',
    templateId: 'daily-brief',
    generatedAt: '2024-12-10T07:00:00Z',
    generatedBy: 'Auto-generated',
    format: 'HTML',
    fileUrl: '/reports/rpt-006.html',
    fileSize: 314572,
  },
];

export const mockScheduledReports: ScheduledReport[] = [
  {
    id: 'sch-001',
    name: 'Weekly Performance Summary',
    templateId: 'weekly-summary',
    frequency: 'weekly',
    nextRun: '2024-12-16T09:00:00Z',
    recipients: ['cmo@company.com', 'marketing-team@company.com'],
    format: 'PDF',
    status: 'active',
  },
  {
    id: 'sch-002',
    name: 'Daily Performance Brief',
    templateId: 'daily-brief',
    frequency: 'daily',
    nextRun: '2024-12-15T07:00:00Z',
    recipients: ['marketing-team@company.com'],
    format: 'HTML',
    status: 'active',
  },
  {
    id: 'sch-003',
    name: 'Monthly Executive Summary',
    templateId: 'executive-summary',
    frequency: 'monthly',
    nextRun: '2025-01-01T09:00:00Z',
    recipients: ['ceo@company.com', 'cmo@company.com', 'board@company.com'],
    format: 'PPTX',
    status: 'active',
  },
  {
    id: 'sch-004',
    name: 'Budget Utilization Weekly',
    templateId: 'budget-utilization',
    frequency: 'weekly',
    nextRun: '2024-12-16T06:00:00Z',
    recipients: ['finance@company.com', 'marketing-lead@company.com'],
    format: 'PDF',
    status: 'paused',
  },
];

// Helper to get template name from ID
export function getTemplateName(templateId: string): string {
  const template = reportTemplates.find(t => t.id === templateId);
  return template?.name || 'Unknown Template';
}

// Helper to format file size
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Report content generation (mock)
export interface ReportContent {
  title: string;
  subtitle: string;
  dateRange: string;
  sections: ReportSection[];
}

export interface ReportSection {
  title: string;
  type: 'summary' | 'metrics' | 'chart' | 'table' | 'recommendations' | 'image';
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
          text: 'The marketing performance for this period shows significant growth in lead conversion across all tracked Google Analytics campaigns. We observed a 15% increase in total leads with a corresponding 4% decrease in average CPL. Digital transformation initiatives initiated last month are beginning to reflect in the efficiency metrics.',
        },
      },
      {
        title: 'Campaign Visuals',
        type: 'image',
        content: {
          url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=800&auto=format&fit=crop',
          caption: 'Performance Dashboard Visualization - Distribution of leads by acquisition channel (Google Ads vs Search Okhla).',
        },
      },
      {
        title: 'Key Metrics Breakdown',
        type: 'metrics',
        content: {
          metrics: [
            { label: 'Total Leads', value: 245, change: 15.2, trend: 'up' },
            { label: 'Avg CPL', value: '$38.40', change: -4.1, trend: 'down' },
            { label: 'Conversion Rate', value: '4.2%', change: 0.5, trend: 'up' },
            { label: 'Total Spend', value: '$9,408', change: 8.3, trend: 'up' },
          ],
        },
      },
      {
        title: 'Leads by Source Breakdown',
        type: 'chart',
        content: {
          data: [
            { name: 'Direct', value: 85, fill: 'hsl(var(--primary))' },
            { name: 'Organic Search', value: 120, fill: 'hsl(var(--info))' },
            { name: 'Paid Ads', value: 145, fill: 'hsl(var(--success))' },
            { name: 'Social', value: 65, fill: 'hsl(var(--warning))' },
            { name: 'Referral', value: 32, fill: 'hsl(var(--destructive))' },
          ],
        },
      },
      {
        title: 'Okhla Performance Table',
        type: 'table',
        content: {
          headers: ['Campaign Date', 'Impressions', 'Clicks', 'Leads', 'CPL'],
          rows: [
            ['2026-02-15', '45,200', '1,240', '42', '$32.10'],
            ['2026-02-16', '48,150', '1,310', '45', '$31.80'],
            ['2026-02-17', '42,900', '1,180', '38', '$34.20'],
            ['2026-02-18', '51,400', '1,450', '52', '$29.50'],
            ['2026-02-19', '49,800', '1,380', '48', '$30.40'],
          ],
        },
      },
      {
        title: 'Strategic Recommendations',
        type: 'recommendations',
        content: {
          items: [
            'Increase daily budget for Okhla April 2023 campaign as it maintains the lowest CPL in the region.',
            'Review creative assets for Udhyog Vihar MOS Leads; conversion rates dropped slightly on Feb 17th.',
            'Optimize search terms for Okhla search campaigns to reduce non-converting traffic volume.',
            'Implement A/B testing for landing pages on Paid Search to further improve conversion rates.',
          ],
        },
      },
    ],
  };
}
