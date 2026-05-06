import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../state/auth.jsx";
import { createApiClient } from "../../lib/api.js";
import { Button, Card } from "../../components/ui.jsx";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function Reports() {
  const { token } = useAuth();
  const api = useMemo(() => createApiClient(token), [token]);

  const [dept, setDept] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      const [charts, monthlyRes] = await Promise.all([
        api.get("/api/reports/admin/charts"),
        api.get("/api/reports/admin/monthly"),
      ]);
      if (!mounted) return;
      setDept(charts.data.byDepartment);
      setMonthly(
        monthlyRes.data.map((x) => ({
          label: `${x.year}-${String(x.month).padStart(2, "0")}`,
          count: x.count,
          completed: x.completed,
        }))
      );
      setLoading(false);
    }
    load().catch(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, [api]);

  async function exportExcel() {
    const res = await api.get("/api/reports/admin/export.xlsx", { responseType: "blob" });
    const url = window.URL.createObjectURL(res.data);
    const a = document.createElement("a");
    a.href = url;
    a.download = `asset-requests.xlsx`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <Card
        title="Excel export"
        right={
          <Button onClick={exportExcel} variant="primary">
            Export all requests
          </Button>
        }
      >
        <div className="text-sm text-slate-600">
          Exports: Request ID, Department, Asset No, Holder, Issue, Date, Status, Remarks.
        </div>
      </Card>

      {loading ? (
        <div className="text-sm text-slate-600">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card title="Department-wise request count">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dept} margin={{ left: 8, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="department" tick={{ fontSize: 11 }} interval={0} angle={-10} height={50} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" name="Requests" fill="#0f172a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Monthly request summary">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthly} margin={{ left: 8, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="count" name="Total" stroke="#0f172a" strokeWidth={2} />
                  <Line type="monotone" dataKey="completed" name="Completed" stroke="#059669" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

