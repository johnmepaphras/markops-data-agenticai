import { useState, useEffect } from "react";
import { DashboardService } from "@/services/dashboard.service";
import { useNavigate } from "react-router-dom";


const todayString = () => new Date().toISOString().split("T")[0];

export function CampaignTable({ campaigns = [], isLoading }: any) {
  const [tableData, setTableData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [startDate, setStartDate] = useState(todayString());
  const [endDate, setEndDate] = useState(todayString());
  const navigate = useNavigate();


  const loadCampaigns = async (withDate = false) => {
    try {
      setLoading(true);

      const params: any = {
        sort_by: "spend",
        order: "desc",
      };

      if (withDate) {
        params.start_date = startDate;
        params.end_date = endDate;
      }

      const res = await DashboardService.getCampaigns(params);
      setTableData(res.data || []);
    } catch (err) {
      console.log("campaign load error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns(false);
  }, []);

  return (
    <div className="space-y-4">
      {/* TABLE FILTER */}
      <div className="flex items-end gap-3">
        <div>
          <label className="text-sm">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border rounded px-3 py-2"
          />
        </div>

        <div>
          <label className="text-sm">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border rounded px-3 py-2"
          />
        </div>

        <button
          onClick={() => loadCampaigns(true)}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition"
        >
          Apply
        </button>
      </div>

      {/* TABLE */}
      <div className="border rounded-lg overflow-hidden">
        {(loading || isLoading) ? (
          <div className="p-6">Loading campaigns...</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">Campaign</th>
                <th className="text-left p-3">Start</th>
                <th className="text-left p-3">End</th>
                <th className="text-left p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {tableData.map((c: any) => (
                <tr key={c.campaign_id} className="border-b">
                  <td className="p-3">{c.campaign_name}</td>
                  <td className="p-3">{c.filters?.start_date || "-"}</td>
                  <td className="p-3">{c.filters?.end_date || "-"}</td>
                  <td className="p-3">
                    <button
                      className="px-3 py-1 rounded-md bg-primary text-primary-foreground text-sm hover:opacity-90"
                      onClick={() => {
                        const start = c.filters?.start_date || startDate;
                        const end = c.filters?.end_date || endDate;
                        navigate(
                          `/campaigns/${c.campaign_id}/${start}/${end}`
                        );
                      }}
                    >
                      View
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
