import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../state/auth.jsx";
import { createApiClient } from "../../lib/api.js";
import { Card, Stat } from "../../components/ui.jsx";
import { Bar, BarChart, CartesianGrid, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function AdminDashboard() {
  const { token } = useAuth();
  const api = useMemo(() => createApiClient(token), [token]);

  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      const [s, c] = await Promise.all([
        api.get("/api/reports/admin/summary"),
        api.get("/api/reports/admin/charts"),
      ]);
      if (!mounted) return;
      setSummary(s.data);
      setCharts(c.data);
      setLoading(false);
    }
    load().catch(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, [api]);

  const statusPie = charts
    ? [
        { name: "Pending / In Progress", value: charts.status.pending },
        { name: "Completed", value: charts.status.completed },
      ]
    : [];

  return (
    <div className="space-y-6">
      {loading || !summary ? (
        <div className="text-sm text-slate-600">Loading...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Stat label="Total requests" value={summary.total} />
            <Stat label="Pending / In Progress" value={summary.pending} tone="amber" />
            <Stat label="Completed" value={summary.completed} tone="emerald" />
            <Stat label="Departments" value={summary.departments} tone="sky" />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card title="Department-wise issues">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts?.byDepartment ?? []} margin={{ left: 8, right: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="department" tick={{ fontSize: 11 }} interval={0} angle={-10} height={50} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" name="Issues" fill="#0f172a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card title="Pending vs Completed">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip />
                    <Legend />
                    <Pie data={statusPie} dataKey="value" nameKey="name" outerRadius={90} fill="#0f172a" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

