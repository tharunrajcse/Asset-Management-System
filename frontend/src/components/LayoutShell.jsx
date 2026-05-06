import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../state/auth.jsx";

function NavItem({ to, label }) {
  return (
    <NavLink
      to={to}
      end={to === "."}
      className={({ isActive }) =>
        `rounded-xl px-3 py-2 text-sm font-semibold transition ${
          isActive ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
        }`
      }
    >
      {label}
    </NavLink>
  );
}

export default function LayoutShell({ title, nav }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto grid max-w-6xl grid-cols-12 gap-6 px-4 py-6">
        <aside className="col-span-12 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-slate-900">Asset Issue Tracker</div>
              <div className="text-xs text-slate-500">{user?.role === "admin" ? "Admin" : "User"}</div>
            </div>
            <button
              onClick={logout}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Logout
            </button>
          </div>

          <div className="mt-4 rounded-xl bg-slate-50 p-3">
            <div className="text-xs font-medium text-slate-500">Signed in</div>
            <div className="mt-1 text-sm font-semibold text-slate-900">{user?.name}</div>
            <div className="text-xs text-slate-600">{user?.email}</div>
            {user?.department ? <div className="mt-1 text-xs text-slate-600">{user.department}</div> : null}
          </div>

          <nav className="mt-4 flex flex-col gap-1">
            {nav.map((n) => (
              <NavItem key={n.to} to={n.to} label={n.label} />
            ))}
          </nav>
        </aside>

        <main className="col-span-12 md:col-span-9">
          <div className="mb-4">
            <div className="text-xs font-medium text-slate-500">{title}</div>
            <div className="text-xl font-bold text-slate-900">{title}</div>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

