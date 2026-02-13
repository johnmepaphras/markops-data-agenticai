import api from "./api";
import { tokenStorage } from "./token";

export const AnalyticsService = {
  uploadFile(
    file: File,
    onProgress?: (percent: number) => void
  ) {
    const formData = new FormData();
    formData.append("file", file);

    return api.post(
      "/analytics/upload",
      formData,
      {
        headers: {
          Authorization: `Bearer ${tokenStorage.getAccessToken()}`,
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (event) => {
          if (!event.total) return;
          const percent = Math.round((event.loaded * 100) / event.total);
          onProgress?.(percent);
        },
      }
    );
  },

  getReports() {
    return api.get("/analytics/reports");
  },

getReportById(id: number) {
  return api.get(`/analytics/reports/${id}`, {
    responseType: "blob",   
  });
},


  computeMetrics(payload: {
    source_type: "file";
    source_id?: number;
    metrics: string[];
    filters?: {
      start_date: string;
      end_date: string;
    };
  }) {
    return api.post("/analytics/compute", payload);
  },

  deleteReport(id: number) {
  return api.delete(`/analytics/reports/${id}`);
},


  getComputedData(analyticsRequestId: string) {
    return api.get(`/analytics/data/${analyticsRequestId}`);
  },
};
