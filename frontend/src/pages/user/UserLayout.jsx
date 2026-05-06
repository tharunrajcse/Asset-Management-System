import React from "react";
import LayoutShell from "../../components/LayoutShell.jsx";

export default function UserLayout() {
  return (
    <LayoutShell
      title="User Dashboard"
      nav={[
        { to: ".", label: "Dashboard" },
        { to: "raise", label: "Raise Request" },
        { to: "requests", label: "My Requests" }
      ]}
    />
  );
}

