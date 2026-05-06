import React from "react";

export function Card({ title, children, right }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      {(title || right) && (
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="text-sm font-semibold text-slate-900">{title}</div>
          {right}
        </div>
      )}
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

export function Stat({ label, value, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-50 text-slate-700",
    amber: "bg-amber-50 text-amber-800",
    emerald: "bg-emerald-50 text-emerald-800",
    sky: "bg-sky-50 text-sky-800",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-2 flex items-baseline gap-2">
        <div className="text-2xl font-semibold text-slate-900">{value}</div>
        <div className={`rounded-full px-2 py-0.5 text-xs ${tones[tone] ?? tones.slate}`}>
          Live
        </div>
      </div>
    </div>
  );
}

export function Button({ children, variant = "primary", ...props }) {
  const styles =
    variant === "primary"
      ? "bg-slate-900 text-white hover:bg-slate-800"
      : variant === "ghost"
      ? "bg-transparent text-slate-700 hover:bg-slate-100"
      : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200";
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition ${styles} ${
        props.disabled ? "opacity-60" : ""
      } ${props.className ?? ""}`}
    >
      {children}
    </button>
  );
}

export function Input({ label, ...props }) {
  return (
    <label className="block">
      {label && <div className="mb-1 text-xs font-medium text-slate-600">{label}</div>}
      <input
        {...props}
        className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-slate-200 focus:ring-4 ${
          props.className ?? ""
        }`}
      />
    </label>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <label className="block">
      {label && <div className="mb-1 text-xs font-medium text-slate-600">{label}</div>}
      <select
        {...props}
        className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-slate-200 focus:ring-4 ${
          props.className ?? ""
        }`}
      >
        {children}
      </select>
    </label>
  );
}

export function Textarea({ label, ...props }) {
  return (
    <label className="block">
      {label && <div className="mb-1 text-xs font-medium text-slate-600">{label}</div>}
      <textarea
        {...props}
        className={`min-h-[96px] w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-slate-200 focus:ring-4 ${
          props.className ?? ""
        }`}
      />
    </label>
  );
}

export function Badge({ status }) {
  const map = {
    Pending: "bg-amber-50 text-amber-800 border-amber-200",
    "In Progress": "bg-sky-50 text-sky-800 border-sky-200",
    Completed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  };
  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${map[status]}`}>
      {status}
    </span>
  );
}

