import { AnalyticsService } from "@/services/analytics.service";

const analyzeUploadedFile = async () => {
  const reports = await AnalyticsService.getReports();
  const latestReport = reports.data.at(-1);

  const reportDetail = await AnalyticsService.getReportById(latestReport.id);

  const computeRes = await AnalyticsService.computeMetrics({
    source_type: "file",
    metrics: ["ctr", "cpc"],
    filters: {
      start_date: "2024-01-01",
      end_date: "2024-01-31",
    },
  });

  const requestId = computeRes.data.request_id;

  let result;
  for (let i = 0; i < 10; i++) {
    await new Promise(r => setTimeout(r, 2000));
    const res = await AnalyticsService.getComputedData(requestId);
    if (res.data.status === "completed") {
      result = res.data;
      break;
    }
  }

  return result;
};
