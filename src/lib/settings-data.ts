// Settings Data Types and Mock Data

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  title?: string;
  phone?: string;
  timezone: string;
  language: string;
  department?: string;
  team?: string;
  managerId?: string;
}

export interface AppPreferences {
  theme: 'light' | 'dark' | 'auto';
  defaultHomepage: string;
  defaultDateRange: string;
  compactMode: boolean;
  currency: string;
  dateFormat: string;
  numberFormat: string;
  timezoneDisplay: 'local' | 'utc';
}

export interface NotificationPreferences {
  inApp: Record<string, { critical: boolean; warning: boolean; info: boolean; sound: boolean }>;
  email: {
    enabled: boolean;
    address: string;
    dailyDigest: boolean;
    dailyDigestTime: string;
    weeklyDigest: boolean;
    weeklyDigestDay: string;
    weeklyDigestTime: string;
    instantCritical: boolean;
  };
  slack: {
    connected: boolean;
    channel: string;
    alertTypes: string[];
    mentionMe: boolean;
  };
  push: {
    enabled: boolean;
    alertTypes: string[];
  };
  quietHours: {
    enabled: boolean;
    from: string;
    to: string;
    exceptCritical: boolean;
  };
}

export interface Integration {
  id: string;
  name: string;
  icon: string;
  status: 'connected' | 'disconnected' | 'error';
  account?: string;
  lastSync?: string;
  description: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'manager' | 'member' | 'viewer';
  lastActive: string;
  campaigns: string[];
}

export interface Session {
  id: string;
  device: string;
  browser: string;
  location: string;
  ip: string;
  lastActive: string;
  current: boolean;
}

export interface LoginHistory {
  id: string;
  date: string;
  ip: string;
  location: string;
  device: string;
  success: boolean;
}

// Mock Data
export const mockUserProfile: UserProfile = {
  id: 'user-1',
  name: 'Sarah Johnson',
  email: 'sarah.johnson@company.com',
  avatar: '',
  title: 'Marketing Director',
  phone: '+1 (555) 123-4567',
  timezone: 'America/New_York',
  language: 'en',
  department: 'Marketing',
  team: 'Performance Marketing',
  managerId: 'user-2',
};

export const mockAppPreferences: AppPreferences = {
  theme: 'dark',
  defaultHomepage: '/dashboard',
  defaultDateRange: 'last_30_days',
  compactMode: false,
  currency: 'USD',
  dateFormat: 'MM/DD/YYYY',
  numberFormat: 'en-US',
  timezoneDisplay: 'local',
};

export const mockNotificationPreferences: NotificationPreferences = {
  inApp: {
    budget: { critical: true, warning: true, info: true, sound: true },
    campaign: { critical: true, warning: true, info: false, sound: false },
    lead: { critical: true, warning: true, info: true, sound: true },
    social: { critical: true, warning: false, info: false, sound: false },
    system: { critical: true, warning: true, info: false, sound: false },
  },
  email: {
    enabled: true,
    address: 'sarah.johnson@company.com',
    dailyDigest: true,
    dailyDigestTime: '08:00',
    weeklyDigest: true,
    weeklyDigestDay: 'monday',
    weeklyDigestTime: '09:00',
    instantCritical: true,
  },
  slack: {
    connected: true,
    channel: '#marketing-alerts',
    alertTypes: ['critical', 'warning'],
    mentionMe: true,
  },
  push: {
    enabled: true,
    alertTypes: ['critical'],
  },
  quietHours: {
    enabled: true,
    from: '22:00',
    to: '07:00',
    exceptCritical: true,
  },
};

export const mockIntegrations: Integration[] = [
  {
    id: 'int-1',
    name: 'Meta Ads',
    icon: 'meta',
    status: 'connected',
    account: 'marketing@company.com',
    lastSync: '5 minutes ago',
    description: 'Facebook & Instagram advertising',
  },
  {
    id: 'int-2',
    name: 'Google Ads',
    icon: 'google',
    status: 'connected',
    account: 'ads@company.com',
    lastSync: '10 minutes ago',
    description: 'Search, Display & YouTube advertising',
  },
  {
    id: 'int-3',
    name: 'LinkedIn Campaign Manager',
    icon: 'linkedin',
    status: 'connected',
    account: 'marketing@company.com',
    lastSync: '15 minutes ago',
    description: 'B2B advertising on LinkedIn',
  },
  {
    id: 'int-4',
    name: 'HubSpot',
    icon: 'hubspot',
    status: 'disconnected',
    description: 'CRM and marketing automation',
  },
  {
    id: 'int-5',
    name: 'Salesforce',
    icon: 'salesforce',
    status: 'disconnected',
    description: 'CRM and sales management',
  },
  {
    id: 'int-6',
    name: 'Slack',
    icon: 'slack',
    status: 'connected',
    account: 'company.slack.com',
    lastSync: '1 minute ago',
    description: 'Team communication and alerts',
  },
];

export const mockTeamMembers: TeamMember[] = [
  {
    id: 'user-1',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@company.com',
    role: 'admin',
    lastActive: '2 minutes ago',
    campaigns: ['all'],
  },
  {
    id: 'user-2',
    name: 'Michael Chen',
    email: 'michael.chen@company.com',
    role: 'manager',
    lastActive: '1 hour ago',
    campaigns: ['Q4_Meta_Retargeting', 'Brand_Search'],
  },
  {
    id: 'user-3',
    name: 'Emily Davis',
    email: 'emily.davis@company.com',
    role: 'member',
    lastActive: '3 hours ago',
    campaigns: ['LinkedIn_B2B', 'TikTok_Awareness'],
  },
  {
    id: 'user-4',
    name: 'James Wilson',
    email: 'james.wilson@company.com',
    role: 'viewer',
    lastActive: '1 day ago',
    campaigns: ['all'],
  },
];

export const mockSessions: Session[] = [
  {
    id: 'sess-1',
    device: 'MacBook Pro',
    browser: 'Chrome 120',
    location: 'New York, NY',
    ip: '192.168.1.xxx',
    lastActive: 'Now',
    current: true,
  },
  {
    id: 'sess-2',
    device: 'iPhone 15 Pro',
    browser: 'Safari Mobile',
    location: 'New York, NY',
    ip: '192.168.1.xxx',
    lastActive: '2 hours ago',
    current: false,
  },
  {
    id: 'sess-3',
    device: 'Windows Desktop',
    browser: 'Edge 119',
    location: 'Chicago, IL',
    ip: '10.0.0.xxx',
    lastActive: '1 day ago',
    current: false,
  },
];

export const mockLoginHistory: LoginHistory[] = [
  { id: 'log-1', date: '2024-12-30 14:32:00', ip: '192.168.1.xxx', location: 'New York, NY', device: 'Chrome on MacBook', success: true },
  { id: 'log-2', date: '2024-12-30 09:15:00', ip: '192.168.1.xxx', location: 'New York, NY', device: 'Safari on iPhone', success: true },
  { id: 'log-3', date: '2024-12-29 18:45:00', ip: '10.0.0.xxx', location: 'Chicago, IL', device: 'Edge on Windows', success: true },
  { id: 'log-4', date: '2024-12-29 10:20:00', ip: '192.168.1.xxx', location: 'New York, NY', device: 'Chrome on MacBook', success: true },
  { id: 'log-5', date: '2024-12-28 16:00:00', ip: '172.16.0.xxx', location: 'Unknown', device: 'Firefox on Linux', success: false },
];

// Helper constants
export const timezones = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'London (GMT)' },
  { value: 'Europe/Paris', label: 'Paris (CET)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { value: 'Australia/Sydney', label: 'Sydney (AEST)' },
];

export const languages = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
  { value: 'pt', label: 'Português' },
  { value: 'ja', label: '日本語' },
];

export const currencies = [
  { value: 'USD', label: 'USD ($)', symbol: '$' },
  { value: 'EUR', label: 'EUR (€)', symbol: '€' },
  { value: 'GBP', label: 'GBP (£)', symbol: '£' },
  { value: 'CAD', label: 'CAD ($)', symbol: '$' },
  { value: 'AUD', label: 'AUD ($)', symbol: '$' },
  { value: 'JPY', label: 'JPY (¥)', symbol: '¥' },
];

export const dateFormats = [
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (12/31/2024)' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (31/12/2024)' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (2024-12-31)' },
  { value: 'DD MMM YYYY', label: 'DD MMM YYYY (31 Dec 2024)' },
];

export const departments = [
  'Marketing',
  'Sales',
  'Operations',
  'Product',
  'Engineering',
  'Customer Success',
  'Finance',
  'HR',
];

export const teams = [
  'Performance Marketing',
  'Brand Marketing',
  'Social Media',
  'Content',
  'SEO',
  'Demand Gen',
  'Analytics',
];
