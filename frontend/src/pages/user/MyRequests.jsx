import React, { useEffect, useMemo, useState } from "react";
import { createApiClient } from "../../lib/api.js";
import { useAuth } from "../../state/auth.jsx";
import { Badge, Card } from "../../components/ui.jsx";

export default function MyRequests() {
  const { token } = useAuth();
  const api = useMemo(() => createApiClient(token), [token]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api
      .get("/api/requests/mine")
      .then((res) => {
        if (mounted) setItems(res.data);
      })
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [api]);

  return (
    <Card title="My requests">
      {loading ? (
        <div className="text-sm text-slate-600">Loading...</div>
      ) : items.length === 0 ? (
        <div className="text-sm text-slate-600">No requests submitted yet.</div>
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
                <th className="py-2 pr-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((r) => (
                <tr key={r._id} className="text-slate-700">
                  <td className="py-3 pr-3 font-semibold text-slate-900">{r.request_id}</td>
                  <td className="py-3 pr-3">{r.asset_no}</td>
                  <td className="py-3 pr-3">{r.issue_type}</td>
                  <td className="py-3 pr-3">{new Date(r.created_at).toLocaleString()}</td>
                  <td className="py-3 pr-3">
                    <Badge status={r.status} />
                  </td>
                  <td className="py-3 pr-3">{r.remarks || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

