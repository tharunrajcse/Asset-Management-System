import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage.jsx";
import { RequireAuth } from "./components/RequireAuth.jsx";
import UserLayout from "./pages/user/UserLayout.jsx";
import UserDashboard from "./pages/user/UserDashboard.jsx";
import RaiseRequest from "./pages/user/RaiseRequest.jsx";
import MyRequests from "./pages/user/MyRequests.jsx";
import AdminLayout from "./pages/admin/AdminLayout.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AllRequests from "./pages/admin/AllRequests.jsx";
import Reports from "./pages/admin/Reports.jsx";
import AssetLookup from "./pages/admin/AssetLookup.jsx";
import { useAuth } from "./state/auth.jsx";

export default function App() {
  const { user, isAuthed } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          isAuthed ? (
            <Navigate to={user?.role === "admin" ? "/admin" : "/user"} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/user"
        element={
          <RequireAuth role="user">
            <UserLayout />
          </RequireAuth>
        }
      >
        <Route index element={<UserDashboard />} />
        <Route path="raise" element={<RaiseRequest />} />
        <Route path="requests" element={<MyRequests />} />
      </Route>

      <Route
        path="/admin"
        element={
          <RequireAuth role="admin">
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="requests" element={<AllRequests />} />
        <Route path="assets" element={<AssetLookup />} />
        <Route path="reports" element={<Reports />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

