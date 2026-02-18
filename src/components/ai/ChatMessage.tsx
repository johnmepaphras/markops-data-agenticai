import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { FileText, X, Trash2 } from "lucide-react";
import { AnalyticsService } from "@/services/analytics.service";
import { mapAnalyticsToRichContent } from "@/lib/analytics-mapper";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";


interface ChatMessageProps {
  message: any;
  onAction?: (action: string, payload?: any) => void;
  onFeedback?: (id: string, feedback: "up" | "down") => void;
  isStreaming?: boolean;
}

export function ChatMessage({
  message,
  onAction,
}: ChatMessageProps) {
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [metrics, setMetrics] = useState<string[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isComputing, setIsComputing] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [reports, setReports] = useState<any[]>(message.attachments?.reports || []);
  const [computedMetrics, setComputedMetrics] = useState<any[]>([]);
    const [analyticsData, setAnalyticsData] = useState<any>(null);


  console.log("CHAT MESSAGE DATA:", message);


  if (!message) return null;

  useEffect(() => {
    if (message.attachments?.reports) {
      setReports(message.attachments.reports);
    }
  }, [message.attachments?.reports]);
   useEffect(() => {
    const saved = localStorage.getItem("computed-analytics");
    if (saved) setAnalyticsData(JSON.parse(saved));
  }, []);


  const handleReportClick = (report: any) => {
    setSelectedReport(report);
    setShowPopup(true);
  };

  const handleCompute = async () => {
    if (!selectedReport || metrics.length === 0 || !startDate || !endDate)
      return;

    try {
      setIsComputing(true);
      setShowPopup(false);
      const reportId = selectedReport.id;
      await AnalyticsService.getReportById(reportId);
      const computeRes = await AnalyticsService.computeMetrics({
        source_type: "file",
        source_id: reportId,
        metrics,
        filters: {
          start_date: startDate,
          end_date: endDate,
        },
      });

      const requestId = computeRes.data.analytics_request_id;
      for (let i = 0; i < 20; i++) {
        await new Promise((r) => setTimeout(r, 3000));

        const res = await AnalyticsService.getComputedData(requestId);
if (res.data.status === "COMPLETED") {
console.log("dgdg",res.data)
          setAnalyticsData(res.data);

          localStorage.setItem(
            "computed-analytics",
            JSON.stringify(res.data)
          );

          onAction?.("metrics-computed", res.data);

          break;
        }
      }

      setSelectedReport(null);

    } catch (err) {
      console.error(err);
    } finally {
      setIsComputing(false);
    }
  };

  if (!message) return null;

  /* ---------------- Graphs ---------------- */

  const histogramGraph = analyticsData?.graphs?.find(g => g.type === "histogram");
  const lineGraph = analyticsData?.graphs?.find(g => g.type === "line");

  const histogramData =
    histogramGraph?.data?.bins?.map((bin: number, i: number) => ({
      bin: bin.toFixed(1),
      count: histogramGraph.data.counts[i]
    })) || [];

  const lineData =
    lineGraph?.data?.x?.map((date: string, i: number) => ({
      date,
      value: lineGraph.data.y[i]
    })) || [];
  const handleDownload = async (id: number, filename: string) => {
    try {
      const response = await AnalyticsService.getReportById(id);

      const blob = new Blob([response.data]);

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename || "report");
      link.style.display = "none";

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };



  const handleDelete = async (id: number) => {
    try {
      await AnalyticsService.deleteReport(id);

      setReports((prevReports) =>
        prevReports.filter((report) => report.id !== id)
      );

      onAction?.("report-deleted", { id });
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  return (
    <div className="flex gap-3">
      {/* Avatar */}
      <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white">
        AI
      </div>

      {/* Message Body */}
      <div className="flex-1 space-y-3">
        {message.content && (
          <div className="p-4 rounded-xl bg-muted">
            {message.content}
          </div>

        )}


        {/* REPORT LIST MESSAGE */}
        {message.attachments?.type === "reports" &&
          reports.length > 0 && (
            <div className="space-y-2">
              {reports.map((report: any) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted"
                >
                  <div
                    onClick={() => handleReportClick(report)}
                    className="flex items-center gap-2 cursor-pointer flex-1"
                  >
                    <FileText className="w-4 h-4 text-primary" />
                    <span className="text-sm">{report.filename}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownload(report.id, report.filename);
                      }}
                      className="text-xs text-primary underline"
                    >
                      Download
                    </button>

                    {/* <Trash2
                      className="w-4 h-4 text-red-500 cursor-pointer hover:text-red-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(report.id);
                      }}
                    /> */}
                  </div>
                </div>
              ))}
            </div>
          )}

     {analyticsData?.metrics?.length > 0 && (
          <div className="border rounded-xl bg-white overflow-hidden">
            <div className="bg-gray-100 px-4 py-2 font-semibold">
              Computed Metrics
            </div>

            <table className="w-full text-sm">
              <tbody>
                {analyticsData.metrics.map((m: any) => (
                  <tr key={m.name} className="border-b last:border-0">
                    <td className="px-4 py-2 capitalize">
                      {m.name.replaceAll("_", " ")}
                    </td>
                    <td className="px-4 py-2 text-right font-semibold">
                      {Number(m.value).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ---------------- GRAPHS ---------------- */}
        {analyticsData?.graphs?.length > 0 && (
          <div className="grid grid-cols-2 gap-4">

            {/* HISTOGRAM */}
            <div className="border rounded-xl p-3">
              <div className="text-sm font-semibold mb-2">Histogram</div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={histogramData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="bin" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* LINE CHART */}
            <div className="border rounded-xl p-3">
              <div className="text-sm font-semibold mb-2">Trend</div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

          </div>
        )}
      </div>

      {/* COMPUTE POPUP */}
      {showPopup && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-5 w-[420px] space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">Compute Metrics</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowPopup(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <select
              multiple
              className="w-full border p-2 text-sm"
              onChange={(e) =>
                setMetrics(
                  Array.from(e.target.selectedOptions).map((o) => o.value)
                )
              }
            >
              <option value="roas">ROAS</option>
              <option value="conversion_rate">Conversion Rate</option>
              <option value="cac">CAC</option>
              <option value="cpm">CPM</option>
              <option value="aov">AOV</option>
              <option value="ctr">CTR</option>
              <option value="cpc">CPC</option>

            </select>

            <div className="flex gap-2">
              <input
                type="date"
                className="border p-2 w-full"
                onChange={(e) => setStartDate(e.target.value)}
              />
              <input
                type="date"
                className="border p-2 w-full"
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            <Button onClick={handleCompute} disabled={isComputing}>
              {isComputing ? "Computing..." : "Compute Metrics"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
