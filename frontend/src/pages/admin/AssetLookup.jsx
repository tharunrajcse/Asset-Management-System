import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import { useAuth } from "../../state/auth.jsx";
import { createApiClient } from "../../lib/api.js";
import { Badge, Button, Card, Input } from "../../components/ui.jsx";

function formatDt(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return String(iso);
  }
}

function buildAssetPdf(detail) {
  const doc = new jsPDF();
  const margin = 14;
  let y = 18;

  const addParagraph = (text, fontSize = 10, gap = 6) => {
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(String(text), 182);
    for (const line of lines) {
      if (y > 278) {
        doc.addPage();
        y = 18;
      }
      doc.text(line, margin, y);
      y += gap;
    }
  };

  doc.setFontSize(16);
  doc.text("Asset detail report", margin, y);
  y += 12;

  addParagraph(`Asset number: ${detail.asset_no}`, 12, 7);
  addParagraph(`Current holder: ${detail.current_holder_name}`, 11);
  addParagraph(`Last update (latest activity): ${formatDt(detail.last_updated_at)}`, 11);
  y += 4;
  addParagraph("Configuration (from latest request)", 12, 7);
  addParagraph(
    `Type: ${detail.configuration.asset_type}   Component: ${detail.configuration.component}   Department: ${detail.configuration.department}`,
    10
  );
  y += 6;
  addParagraph(`Total requests linked: ${detail.total_requests}`, 11);
  y += 6;

  addParagraph("Request history (newest first)", 12, 8);
  detail.history.forEach((h, i) => {
    addParagraph(
      `${i + 1}. ${h.request_id} — ${h.status} — ${h.issue_type} — Holder: ${h.holder_name}`,
      9,
      5
    );
    addParagraph(`    Raised: ${formatDt(h.created_at)}   Updated: ${formatDt(h.updated_at)}`, 9, 5);
    if (h.remarks) addParagraph(`    Remarks: ${h.remarks}`, 9, 5);
    if (h.description) addParagraph(`    Description: ${h.description}`, 9, 5);
    y += 3;
  });

  const safeName = detail.asset_no.replace(/[^\w.-]+/g, "_").slice(0, 80) || "asset";
  doc.save(`asset-${safeName}.pdf`);
}

export default function AssetLookup() {
  const { token } = useAuth();
  const api = useMemo(() => createApiClient(token), [token]);

  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const wrapRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 320);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (debounced.length === 0) {
      setSuggestions([]);
      setSuggestLoading(false);
      return;
    }

    let cancelled = false;
    setSuggestLoading(true);

    (async () => {
      try {
        const res = await api.get("/api/admin/assets/search", { params: { q: debounced } });
        if (!cancelled) setSuggestions(Array.isArray(res.data) ? res.data : []);
      } catch {
        if (!cancelled) setSuggestions([]);
      } finally {
        if (!cancelled) setSuggestLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [debounced, api]);

  useEffect(() => {
    function onDocMouseDown(e) {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, []);

  const loadDetail = useCallback(
    async (assetNo) => {
      setDetail(null);
      setDetailError("");
      setDetailLoading(true);
      setMenuOpen(false);
      try {
        const res = await api.get("/api/admin/assets/detail", { params: { asset_no: assetNo } });
        setDetail(res.data);
      } catch (e) {
        const msg = e?.response?.data?.message || "Could not load asset detail.";
        setDetailError(msg);
      } finally {
        setDetailLoading(false);
      }
    },
    [api]
  );

  return (
    <div className="space-y-6">
      <Card title="Asset lookup" right={<div className="text-xs text-slate-500">Admin · search by asset number</div>}>
        <div ref={wrapRef} className="relative max-w-xl space-y-3">
          <Input
            label="Asset number"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setMenuOpen(true);
            }}
            onFocus={() => setMenuOpen(true)}
            placeholder="Start typing to see matching assets…"
            autoComplete="off"
          />

          {menuOpen && debounced.length > 0 ? (
            <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-72 overflow-auto rounded-xl border border-slate-200 bg-white shadow-lg">
              {suggestLoading ? (
                <div className="px-3 py-3 text-sm text-slate-600">Searching…</div>
              ) : suggestions.length === 0 ? (
                <div className="px-3 py-3 text-sm text-slate-600">No assets match that text.</div>
              ) : (
                suggestions.map((row) => (
                  <button
                    key={row.asset_no}
                    type="button"
                    className="block w-full border-b border-slate-100 px-3 py-3 text-left text-sm text-slate-800 hover:bg-slate-50 last:border-b-0"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setQuery(row.asset_no);
                      loadDetail(row.asset_no);
                    }}
                  >
                    <div className="font-semibold text-slate-900">{row.asset_no}</div>
                    <div className="mt-1 text-xs text-slate-600">
                      Holder: <span className="font-medium text-slate-800">{row.current_holder_name}</span>
                      {" · "}
                      Last update: {formatDt(row.last_updated_at)}
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      {row.configuration.asset_type}
                      {row.configuration.component ? ` · ${row.configuration.component}` : ""}
                      {row.configuration.department ? ` · ${row.configuration.department}` : ""}
                    </div>
                  </button>
                ))
              )}
            </div>
          ) : null}

          <div className="text-xs text-slate-500">
            Matches come from raised requests. Current holder and configuration reflect the most recently updated request for that asset.
          </div>
        </div>
      </Card>

      {detailLoading ? (
        <Card title="Asset detail">
          <div className="text-sm text-slate-600">Loading…</div>
        </Card>
      ) : null}

      {detailError ? (
        <Card title="Asset detail">
          <div className="text-sm text-red-700">{detailError}</div>
        </Card>
      ) : null}

      {detail && !detailLoading ? (
        <Card
          title={`Asset: ${detail.asset_no}`}
          right={
            <Button type="button" onClick={() => buildAssetPdf(detail)}>
              Download PDF
            </Button>
          }
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs font-medium text-slate-500">Current holder</div>
                <div className="mt-1 font-semibold text-slate-900">{detail.current_holder_name}</div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">Last update on asset (latest activity)</div>
                <div className="mt-1 text-slate-800">{formatDt(detail.last_updated_at)}</div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">Configuration (latest request)</div>
                <ul className="mt-1 list-inside list-disc text-slate-800">
                  <li>Type: {detail.configuration.asset_type}</li>
                  <li>Component: {detail.configuration.component}</li>
                  <li>Department: {detail.configuration.department}</li>
                </ul>
              </div>
              <div className="text-xs text-slate-500">Total linked requests: {detail.total_requests}</div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase text-slate-500">Request history</div>
              <div className="max-h-[420px] space-y-3 overflow-auto pr-1">
                {detail.history.map((h) => (
                  <div key={h.request_id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">{h.request_id}</span>
                      <Badge status={h.status} />
                    </div>
                    <div className="mt-2 text-xs text-slate-600">
                      {h.issue_type} · Holder: {h.holder_name}
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      Raised {formatDt(h.created_at)} · Updated {formatDt(h.updated_at)}
                    </div>
                    {h.remarks ? <div className="mt-2 text-xs text-slate-700">Remarks: {h.remarks}</div> : null}
                    {h.description ? <div className="mt-1 text-xs text-slate-700">{h.description}</div> : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
