import React, { useEffect, useMemo, useState } from "react";
import { createApiClient } from "../../lib/api.js";
import { useAuth } from "../../state/auth.jsx";
import { Card, Stat, Badge, Button } from "../../components/ui.jsx";
import { Link } from "react-router-dom";

export default function UserDashboard() {
  const { token } = useAuth();
  const api = useMemo(() => createApiClient(token), [token]);
  const [summary, setSummary] = useState({ total: 0, pending: 0, completed: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      const [s, mine] = await Promise.all([
        api.get("/api/requests/mine/summary"),
        api.get("/api/requests/mine"),
      ]);
      if (!mounted) return;
      setSummary(s.data);
      setRecent(mine.data.slice(0, 6));
      setLoading(false);
    }
    load().catch(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, [api]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Stat label="Total requests" value={summary.total} tone="slate" />
        <Stat label="Pending / In Progress" value={summary.pending} tone="amber" />
        <Stat label="Completed" value={summary.completed} tone="emerald" />
      </div>

      <Card
        title="Recent requests"
        right={
          <Link to="/user/raise">
            <Button variant="primary">Raise new</Button>
          </Link>
        }
      >
        {loading ? (
          <div className="text-sm text-slate-600">Loading...</div>
        ) : recent.length === 0 ? (
          <div className="text-sm text-slate-600">
            No requests yet.{" "}
            <Link className="font-semibold text-slate-900 underline" to="/user/raise">
              Raise one
            </Link>
            .
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Request ID</th>
                  <th className="py-2 pr-3">Asset No</th>
                  <th className="py-2 pr-3">Issue</th>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((r) => (
                  <tr key={r._id} className="text-slate-700">
                    <td className="py-3 pr-3 font-semibold text-slate-900">{r.request_id}</td>
                    <td className="py-3 pr-3">{r.asset_no}</td>
                    <td className="py-3 pr-3">{r.issue_type}</td>
                    <td className="py-3 pr-3">{new Date(r.created_at).toLocaleString()}</td>
                    <td className="py-3 pr-3">
                      <Badge status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

