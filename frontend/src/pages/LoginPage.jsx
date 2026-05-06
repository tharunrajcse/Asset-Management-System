import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Input } from "../components/ui.jsx";
import { useAuth } from "../state/auth.jsx";
import { createApiClient } from "../lib/api.js";

export default function LoginPage() {
  const { setAuth, isAuthed, user } = useAuth();
  const nav = useNavigate();
  const api = useMemo(() => createApiClient(null), []);

  const [email, setEmail] = useState("admin@demo.com");
  const [password, setPassword] = useState("Admin@123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  React.useEffect(() => {
    if (isAuthed) nav(user?.role === "admin" ? "/admin" : "/user", { replace: true });
  }, [isAuthed, nav, user]);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/api/auth/login", { email, password });
      setAuth(res.data);
      nav(res.data.user.role === "admin" ? "/admin" : "/user", { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-4">
        <div className="grid w-full grid-cols-1 gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="text-sm font-semibold text-slate-500">Welcome</div>
            <div className="mt-1 text-3xl font-bold text-slate-900">Asset Issue Tracker</div>
            <div className="mt-2 text-sm text-slate-600">
              Raise asset issues from your department and track resolution. Admins can manage requests, update status,
              view charts, and export reports.
            </div>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <Input
                label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
              />
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              {error ? <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
              <Button disabled={loading} type="submit" className="w-full">
                {loading ? "Signing in..." : "Sign in"}
              </Button>
            </form>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
              <div className="font-semibold">Demo accounts</div>
              <div className="mt-2 grid grid-cols-1 gap-2 text-xs md:grid-cols-2">
                <div className="rounded-xl bg-white p-3">
                  <div className="font-semibold">Admin</div>
                  <div className="mt-1 text-slate-600">admin@demo.com</div>
                  <div className="text-slate-600">Admin@123</div>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <div className="font-semibold">User</div>
                  <div className="mt-1 text-slate-600">user@demo.com</div>
                  <div className="text-slate-600">User@123</div>
                </div>
              </div>
            </div>
          </div>

          <div className="hidden md:block">
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="text-sm font-semibold text-slate-500">What you can do</div>
              <div className="mt-4 grid grid-cols-1 gap-4">
                <Feature title="Raise issues fast" body="Fill a short form: department, asset no, holder, issue type." />
                <Feature title="Track status" body="Pending → In Progress → Completed with admin remarks." />
                <Feature title="Admin analytics" body="Department-wise counts and pending vs completed charts." />
                <Feature title="Export to Excel" body="One click export for reports and sharing." />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Feature({ title, body }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-5">
      <div className="text-sm font-bold text-slate-900">{title}</div>
      <div className="mt-1 text-sm text-slate-600">{body}</div>
    </div>
  );
}

