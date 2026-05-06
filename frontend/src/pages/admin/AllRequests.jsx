import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../state/auth.jsx";
import { createApiClient } from "../../lib/api.js";
import { Badge, Button, Card, Input, Select, Textarea } from "../../components/ui.jsx";

const STATUS = ["Pending", "In Progress", "Completed"];

export default function AllRequests() {
  const { token } = useAuth();
  const api = useMemo(() => createApiClient(token), [token]);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const res = await api.get("/api/requests");
      setItems(res.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh().catch(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = items.filter((r) => {
    const q = filter.trim().toLowerCase();
    if (!q) return true;
    return (
      r.request_id?.toLowerCase().includes(q) ||
      r.department?.toLowerCase().includes(q) ||
      r.asset_no?.toLowerCase().includes(q) ||
      r.holder_name?.toLowerCase().includes(q) ||
      r.issue_type?.toLowerCase().includes(q) ||
      r.status?.toLowerCase().includes(q)
    );
  });

  async function saveEdit() {
    if (!editing) return;
    setSaving(true);
    try {
      await api.patch(`/api/requests/${editing._id}`, { status: editing.status, remarks: editing.remarks });
      setEditing(null);
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card
        title="Request management"
        right={
          <div className="flex items-center gap-2">
            <Input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search (dept / asset / status / id)"
            />
            <Button variant="secondary" onClick={refresh} disabled={loading}>
              Refresh
            </Button>
          </div>
        }
      >
        {loading ? (
          <div className="text-sm text-slate-600">Loading...</div>
        ) : visible.length === 0 ? (
          <div className="text-sm text-slate-600">No requests found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Request ID</th>
                  <th className="py-2 pr-3">Department</th>
                  <th className="py-2 pr-3">Asset No</th>
                  <th className="py-2 pr-3">Holder Name</th>
                  <th className="py-2 pr-3">Issue</th>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((r) => (
                  <tr key={r._id} className="text-slate-700">
                    <td className="py-3 pr-3 font-semibold text-slate-900">{r.request_id}</td>
                    <td className="py-3 pr-3">{r.department}</td>
                    <td className="py-3 pr-3">{r.asset_no}</td>
                    <td className="py-3 pr-3">{r.holder_name}</td>
                    <td className="py-3 pr-3">{r.issue_type}</td>
                    <td className="py-3 pr-3">{new Date(r.created_at).toLocaleString()}</td>
                    <td className="py-3 pr-3">
                      <Badge status={r.status} />
                    </td>
                    <td className="py-3 pr-3">
                      <Button variant="secondary" onClick={() => setEditing({ _id: r._id, status: r.status, remarks: r.remarks || "" })}>
                        Update
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {editing ? (
        <Card
          title={`Update: ${items.find((x) => x._id === editing._id)?.request_id ?? ""}`}
          right={
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setEditing(null)} disabled={saving}>
                Cancel
              </Button>
              <Button onClick={saveEdit} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Select value={editing.status} onChange={(e) => setEditing((s) => ({ ...s, status: e.target.value }))} label="Status">
              {STATUS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
            <div className="md:col-span-2">
              <Textarea
                label="Remarks"
                value={editing.remarks}
                onChange={(e) => setEditing((s) => ({ ...s, remarks: e.target.value }))}
                placeholder="Add remarks (optional)"
              />
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}

