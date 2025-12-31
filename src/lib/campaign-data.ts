// Campaign Summary Types and Mock Data

export interface CampaignSummary {
  totalSpend: number;
  totalBudget: number;
  budgetUtilization: number;
  totalLeads: number;
  avgCPL: number;
  targetCPL: number;
  roas: number;
  periodChange: {
    spend: number;
    leads: number;
    cpl: number;
    roas: number;
  };
  sparklineData: {
    spend: number[];
    leads: number[];
    cpl: number[];
    roas: number[];
  };
}

export type DateRange = "today" | "7days" | "30days" | "custom";
export type Platform = "all" | "meta" | "google" | "linkedin";

// Mock data for different date ranges
export const mockCampaignData: Record<DateRange, CampaignSummary> = {
  today: {
    totalSpend: 1420,
    totalBudget: 1667,
    budgetUtilization: 85,
    totalLeads: 42,
    avgCPL: 34,
    targetCPL: 45,
    roas: 3.1,
    periodChange: {
      spend: 8,
      leads: 12,
      cpl: -15,
      roas: 0.3,
    },
    sparklineData: {
      spend: [1200, 1350, 1280, 1400, 1320, 1380, 1420],
      leads: [35, 38, 42, 40, 45, 39, 42],
      cpl: [38, 36, 35, 37, 34, 36, 34],
      roas: [2.8, 2.9, 3.0, 2.9, 3.1, 3.0, 3.1],
    },
  },
  "7days": {
    totalSpend: 42560,
    totalBudget: 50000,
    budgetUtilization: 85,
    totalLeads: 1240,
    avgCPL: 43,
    targetCPL: 45,
    roas: 2.8,
    periodChange: {
      spend: 12,
      leads: 8,
      cpl: -8,
      roas: 0.4,
    },
    sparklineData: {
      spend: [5200, 5800, 6100, 5900, 6300, 6500, 6760],
      leads: [160, 175, 180, 172, 185, 190, 178],
      cpl: [48, 46, 45, 44, 43, 42, 43],
      roas: [2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.8],
    },
  },
  "30days": {
    totalSpend: 156780,
    totalBudget: 200000,
    budgetUtilization: 78,
    totalLeads: 4250,
    avgCPL: 37,
    targetCPL: 45,
    roas: 3.2,
    periodChange: {
      spend: 15,
      leads: 22,
      cpl: -18,
      roas: 0.6,
    },
    sparklineData: {
      spend: [4800, 5100, 5400, 5200, 5600, 5800, 5880],
      leads: [580, 620, 640, 610, 680, 700, 720],
      cpl: [42, 40, 39, 38, 37, 36, 37],
      roas: [2.6, 2.8, 3.0, 3.1, 3.2, 3.3, 3.2],
    },
  },
  custom: {
    totalSpend: 89450,
    totalBudget: 120000,
    budgetUtilization: 75,
    totalLeads: 2180,
    avgCPL: 41,
    targetCPL: 45,
    roas: 2.9,
    periodChange: {
      spend: 10,
      leads: 15,
      cpl: -12,
      roas: 0.5,
    },
    sparklineData: {
      spend: [12000, 12500, 13200, 12800, 13500, 12900, 12550],
      leads: [280, 310, 325, 305, 340, 320, 300],
      cpl: [45, 43, 42, 41, 40, 41, 41],
      roas: [2.5, 2.7, 2.8, 2.9, 3.0, 2.9, 2.9],
    },
  },
};

// Platform-specific modifiers
export const platformModifiers: Record<Platform, { spend: number; leads: number; cpl: number; roas: number }> = {
  all: { spend: 1, leads: 1, cpl: 1, roas: 1 },
  meta: { spend: 0.45, leads: 0.52, cpl: 0.87, roas: 1.15 },
  google: { spend: 0.35, leads: 0.30, cpl: 1.17, roas: 0.95 },
  linkedin: { spend: 0.20, leads: 0.18, cpl: 1.11, roas: 0.85 },
};

export function getCampaignData(dateRange: DateRange, platform: Platform): CampaignSummary {
  const baseData = mockCampaignData[dateRange];
  const modifier = platformModifiers[platform];
  
  return {
    ...baseData,
    totalSpend: Math.round(baseData.totalSpend * modifier.spend),
    totalBudget: Math.round(baseData.totalBudget * modifier.spend),
    totalLeads: Math.round(baseData.totalLeads * modifier.leads),
    avgCPL: Math.round(baseData.avgCPL * modifier.cpl),
    roas: Number((baseData.roas * modifier.roas).toFixed(1)),
    sparklineData: {
      spend: baseData.sparklineData.spend.map(v => Math.round(v * modifier.spend)),
      leads: baseData.sparklineData.leads.map(v => Math.round(v * modifier.leads)),
      cpl: baseData.sparklineData.cpl.map(v => Math.round(v * modifier.cpl)),
      roas: baseData.sparklineData.roas.map(v => Number((v * modifier.roas).toFixed(1))),
    },
  };
}
