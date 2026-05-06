import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createApiClient } from "../../lib/api.js";
import { useAuth } from "../../state/auth.jsx";
import { Button, Card, Input, Select, Textarea } from "../../components/ui.jsx";

const ASSET_TYPES = ["Laptop", "CPU", "Server", "Monitor", "Switch", "LAN", "Ports"];

const COMPLEX_ASSETS = new Set(["Laptop", "CPU", "Server"]);

const COMPONENTS_BY_ASSET_TYPE = {
  Laptop: ["RAM", "SSD", "Battery", "NIC Card"],
  CPU: ["RAM", "Motherboard", "SMPS", "HDD"],
  Server: ["Storage", "Network Card", "Power Unit"],
};

const ISSUE_TYPES = ["Not Working", "Power Issue", "Connectivity Issue", "Physical Damage"];

export default function RaiseRequest() {
  const { token, user } = useAuth();
  const api = useMemo(() => createApiClient(token), [token]);
  const nav = useNavigate();

  const [department, setDepartment] = useState(user?.department || "");
  const [assetNo, setAssetNo] = useState("");
  const [assetType, setAssetType] = useState(ASSET_TYPES[0]);
  const [component, setComponent] = useState("");
  const [holderName, setHolderName] = useState(user?.name || "");
  const [issueType, setIssueType] = useState(ISSUE_TYPES[0]);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isComplexAsset = COMPLEX_ASSETS.has(assetType);
  const componentOptions = isComplexAsset ? COMPONENTS_BY_ASSET_TYPE[assetType] ?? [] : [];

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await api.post("/api/requests", {
        department,
        asset_no: assetNo,
        asset_type: assetType,
        component: isComplexAsset ? component : undefined,
        holder_name: holderName,
        issue_type: issueType,
        description,
      });
      setSuccess(`Request submitted: ${res.data.request_id} (Status: Pending)`);
      setAssetNo("");
      setComponent("");
      setDescription("");
      setTimeout(() => nav("/user/requests"), 700);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to submit request");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card title="Raise request">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input label="Department" value={department} onChange={(e) => setDepartment(e.target.value)} />
          <Input label="Asset Number" value={assetNo} onChange={(e) => setAssetNo(e.target.value)} placeholder="PC204" />
          <Select
            label="Asset Type"
            value={assetType}
            onChange={(e) => {
              const next = e.target.value;
              setAssetType(next);
              if (COMPLEX_ASSETS.has(next)) {
                const opts = COMPONENTS_BY_ASSET_TYPE[next] ?? [];
                setComponent(opts[0] ?? "");
              } else {
                setComponent("");
              }
            }}
          >
            {ASSET_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
          <Input label="Asset Holder Name" value={holderName} onChange={(e) => setHolderName(e.target.value)} />
          {isComplexAsset ? (
            <Select label="Component" value={component} onChange={(e) => setComponent(e.target.value)} required>
              {componentOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          ) : null}
          <Select label="Issue Type" value={issueType} onChange={(e) => setIssueType(e.target.value)}>
            {ISSUE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </div>
        <Textarea
          label="Problem Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Explain the issue (optional)"
        />
        {error ? <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
        {success ? <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{success}</div> : null}
        <div className="flex items-center justify-end gap-2">
          <Button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit request"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

