import api from "./api";

export const DashboardService = {
  getDashboard(params: {
    source_type: string;
    start_date: string;
    end_date: string;
  }) {
    return api.get("/analytics/dashboard", { params });
  },

  getCampaignFilters() {
    return api.get("/analytics/filters");
  },

  getCampaigns(params: {
    start_date: string;
    end_date: string;
    source_type?: string;
    sort_by?: string;
    order?: string;
  }) {
    return api.get("/analytics/campaigns", { params });
  },

  getCampaignDetails(
    campaign_id: string,
    start_date: string,
    end_date: string,
    comparison?: string
  ) {
    const params: any = {};
    if (comparison && comparison !== "none") params.comparison = comparison;
    
    return api.get(
      `/analytics/campaign/${campaign_id}/${start_date}/${end_date}`,
      { params }
    );
  },

  getProfiles() {
    return api.get("/auth/profiles");
  },

  getDashboardByProfile(params: {
    profile_id: string;
    source_type: string;
    start_date: string;
    end_date: string;
    comparison?: string;
  }) {
    const cleanedParams: any = { ...params };
    if (cleanedParams.comparison === "none") {
      delete cleanedParams.comparison;
    }
    return api.get("/analytics/dashboard-profile", { params: cleanedParams });
  },

};
