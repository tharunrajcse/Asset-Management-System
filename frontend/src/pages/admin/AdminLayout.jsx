import React from "react";
import LayoutShell from "../../components/LayoutShell.jsx";

export default function AdminLayout() {
  return (
    <LayoutShell
      title="Admin Dashboard"
      nav={[
        { to: ".", label: "Dashboard" },
        { to: "requests", label: "All Requests" },
        { to: "assets", label: "Asset lookup" },
        { to: "reports", label: "Reports" }
      ]}
    />
  );
}

