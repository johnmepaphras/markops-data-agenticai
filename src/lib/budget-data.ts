// Budget Tracker Types and Mock Data

export interface BudgetSummary {
  totalBudget: number;
  spentMTD: number;
  budgetUtilization: number;
  forecast: number;
  daysElapsed: number;
  totalDays: number;
  dailySpend: number[];
  expectedSpend: number[];
  forecastSpend: number[];
}

export interface CampaignBudget {
  id: string;
  name: string;
  platform: "meta" | "google" | "linkedin";
  budget: number;
  spent: number;
  utilization: number;
  daysRemaining: number;
  pacing: "on-track" | "overpacing" | "underpacing" | "exceeded";
  alertLevel: "none" | "info" | "warning" | "critical";
  dailyAverage: number;
  projectedSpend: number;
}

export interface BudgetAlert {
  id: string;
  level: "critical" | "warning" | "info";
  message: string;
  campaignCount: number;
  campaignIds: string[];
}

// Generate realistic daily spend data with variance
function generateDailySpend(daysElapsed: number, totalSpent: number): number[] {
  const dailySpend: number[] = [];
  let remaining = totalSpent;
  
  for (let i = 0; i < daysElapsed; i++) {
    const isWeekend = (i + 1) % 7 === 0 || (i + 2) % 7 === 0;
    const baseDaily = totalSpent / daysElapsed;
    const variance = (Math.random() - 0.5) * baseDaily * 0.4;
    const weekendMultiplier = isWeekend ? 0.7 : 1.15;
    
    if (i === daysElapsed - 1) {
      dailySpend.push(remaining);
    } else {
      const daily = Math.max(baseDaily * weekendMultiplier + variance, baseDaily * 0.5);
      dailySpend.push(Math.round(daily));
      remaining -= Math.round(daily);
    }
  }
  
  return dailySpend;
}

// Calculate cumulative spend
function calculateCumulative(dailySpend: number[]): number[] {
  let cumulative = 0;
  return dailySpend.map(daily => {
    cumulative += daily;
    return Math.round(cumulative);
  });
}

// Generate expected spend (linear pacing)
function generateExpectedSpend(totalBudget: number, totalDays: number): number[] {
  const daily = totalBudget / totalDays;
  return Array.from({ length: totalDays }, (_, i) => Math.round(daily * (i + 1)));
}

// Generate forecast based on recent velocity
function generateForecast(
  actualSpend: number[],
  daysElapsed: number,
  totalDays: number
): number[] {
  const last7Days = actualSpend.slice(-7);
  const recentAverage = last7Days.reduce((a, b) => a + b, 0) / last7Days.length;
  const currentTotal = actualSpend[actualSpend.length - 1];
  
  const forecast: number[] = [...actualSpend];
  
  for (let i = daysElapsed; i < totalDays; i++) {
    const projectedDaily = recentAverage * (0.95 + Math.random() * 0.1);
    const lastValue = forecast[forecast.length - 1];
    forecast.push(Math.round(lastValue + projectedDaily));
  }
  
  return forecast;
}

// Mock budget summary data
const DAYS_ELAPSED = 23;
const TOTAL_DAYS = 30;
const TOTAL_BUDGET = 50000;
const SPENT_MTD = 42560;

const dailySpendRaw = generateDailySpend(DAYS_ELAPSED, SPENT_MTD);
const actualCumulative = calculateCumulative(dailySpendRaw);
const expectedCumulative = generateExpectedSpend(TOTAL_BUDGET, TOTAL_DAYS);
const forecastCumulative = generateForecast(actualCumulative, DAYS_ELAPSED, TOTAL_DAYS);

export const mockBudgetSummary: BudgetSummary = {
  totalBudget: TOTAL_BUDGET,
  spentMTD: SPENT_MTD,
  budgetUtilization: (SPENT_MTD / TOTAL_BUDGET) * 100,
  forecast: forecastCumulative[forecastCumulative.length - 1],
  daysElapsed: DAYS_ELAPSED,
  totalDays: TOTAL_DAYS,
  dailySpend: actualCumulative,
  expectedSpend: expectedCumulative,
  forecastSpend: forecastCumulative,
};

// Generate campaign budget data
export const mockCampaignBudgets: CampaignBudget[] = [
  {
    id: "camp-1",
    name: "Brand Awareness Q4",
    platform: "meta",
    budget: 8000,
    spent: 8420,
    utilization: 105.25,
    daysRemaining: 7,
    pacing: "exceeded",
    alertLevel: "critical",
    dailyAverage: 366,
    projectedSpend: 8420,
  },
  {
    id: "camp-2",
    name: "Lead Gen - Enterprise",
    platform: "linkedin",
    budget: 6000,
    spent: 6180,
    utilization: 103,
    daysRemaining: 7,
    pacing: "exceeded",
    alertLevel: "critical",
    dailyAverage: 269,
    projectedSpend: 6180,
  },
  {
    id: "camp-3",
    name: "Holiday Sale Campaign",
    platform: "google",
    budget: 5000,
    spent: 4650,
    utilization: 93,
    daysRemaining: 7,
    pacing: "overpacing",
    alertLevel: "warning",
    dailyAverage: 202,
    projectedSpend: 5264,
  },
  {
    id: "camp-4",
    name: "Retargeting - Website Visitors",
    platform: "meta",
    budget: 4500,
    spent: 4050,
    utilization: 90,
    daysRemaining: 7,
    pacing: "overpacing",
    alertLevel: "warning",
    dailyAverage: 176,
    projectedSpend: 4782,
  },
  {
    id: "camp-5",
    name: "Product Launch - Smart Home",
    platform: "google",
    budget: 5500,
    spent: 4785,
    utilization: 87,
    daysRemaining: 7,
    pacing: "overpacing",
    alertLevel: "warning",
    dailyAverage: 208,
    projectedSpend: 5741,
  },
  {
    id: "camp-6",
    name: "B2B Content Promotion",
    platform: "linkedin",
    budget: 4000,
    spent: 3280,
    utilization: 82,
    daysRemaining: 7,
    pacing: "on-track",
    alertLevel: "none",
    dailyAverage: 143,
    projectedSpend: 4281,
  },
  {
    id: "camp-7",
    name: "App Install Campaign",
    platform: "meta",
    budget: 3500,
    spent: 2835,
    utilization: 81,
    daysRemaining: 7,
    pacing: "on-track",
    alertLevel: "none",
    dailyAverage: 123,
    projectedSpend: 3696,
  },
  {
    id: "camp-8",
    name: "Search - Brand Terms",
    platform: "google",
    budget: 2500,
    spent: 1925,
    utilization: 77,
    daysRemaining: 7,
    pacing: "on-track",
    alertLevel: "none",
    dailyAverage: 84,
    projectedSpend: 2513,
  },
  {
    id: "camp-9",
    name: "Video Awareness",
    platform: "meta",
    budget: 3000,
    spent: 2220,
    utilization: 74,
    daysRemaining: 7,
    pacing: "on-track",
    alertLevel: "none",
    dailyAverage: 97,
    projectedSpend: 2899,
  },
  {
    id: "camp-10",
    name: "Webinar Registration",
    platform: "linkedin",
    budget: 2000,
    spent: 1420,
    utilization: 71,
    daysRemaining: 7,
    pacing: "on-track",
    alertLevel: "none",
    dailyAverage: 62,
    projectedSpend: 1854,
  },
  {
    id: "camp-11",
    name: "Shopping - Electronics",
    platform: "google",
    budget: 4000,
    spent: 2680,
    utilization: 67,
    daysRemaining: 7,
    pacing: "underpacing",
    alertLevel: "info",
    dailyAverage: 117,
    projectedSpend: 3499,
  },
  {
    id: "camp-12",
    name: "Newsletter Acquisition",
    platform: "meta",
    budget: 1500,
    spent: 945,
    utilization: 63,
    daysRemaining: 7,
    pacing: "underpacing",
    alertLevel: "info",
    dailyAverage: 41,
    projectedSpend: 1232,
  },
  {
    id: "camp-13",
    name: "Competitive Conquest",
    platform: "google",
    budget: 3000,
    spent: 1710,
    utilization: 57,
    daysRemaining: 7,
    pacing: "underpacing",
    alertLevel: "info",
    dailyAverage: 74,
    projectedSpend: 2228,
  },
  {
    id: "camp-14",
    name: "Influencer Collab Boost",
    platform: "meta",
    budget: 2000,
    spent: 1520,
    utilization: 76,
    daysRemaining: 7,
    pacing: "on-track",
    alertLevel: "none",
    dailyAverage: 66,
    projectedSpend: 1982,
  },
  {
    id: "camp-15",
    name: "Demo Request - SaaS",
    platform: "linkedin",
    budget: 1500,
    spent: 940,
    utilization: 63,
    daysRemaining: 7,
    pacing: "underpacing",
    alertLevel: "info",
    dailyAverage: 41,
    projectedSpend: 1227,
  },
];

// Generate alerts from campaign data
export function generateBudgetAlerts(): BudgetAlert[] {
  const critical = mockCampaignBudgets.filter(c => c.alertLevel === "critical");
  const warning = mockCampaignBudgets.filter(c => c.alertLevel === "warning");
  const info = mockCampaignBudgets.filter(c => c.alertLevel === "info");
  
  const alerts: BudgetAlert[] = [];
  
  if (critical.length > 0) {
    alerts.push({
      id: "alert-critical",
      level: "critical",
      message: `${critical.length} campaign${critical.length > 1 ? "s" : ""} exceeded budget`,
      campaignCount: critical.length,
      campaignIds: critical.map(c => c.id),
    });
  }
  
  if (warning.length > 0) {
    alerts.push({
      id: "alert-warning",
      level: "warning",
      message: `${warning.length} campaign${warning.length > 1 ? "s" : ""} at 85%+ utilization`,
      campaignCount: warning.length,
      campaignIds: warning.map(c => c.id),
    });
  }
  
  if (info.length > 0) {
    alerts.push({
      id: "alert-info",
      level: "info",
      message: `${info.length} campaign${info.length > 1 ? "s" : ""} underpacing`,
      campaignCount: info.length,
      campaignIds: info.map(c => c.id),
    });
  }
  
  return alerts;
}

export const mockBudgetAlerts = generateBudgetAlerts();
