// components/StatusBadge.jsx
import React from "react";

const STYLES = {
  confirmed: "bg-brass/15 text-brass border-brass/40",
  completed: "bg-emerald-500/15 text-emerald-400 border-emerald-500/40",
  cancelled: "bg-maroon/20 text-red-300 border-maroon/50",
  blocked: "bg-clay/15 text-clay border-clay/40",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
        STYLES[status] || STYLES.blocked
      }`}
    >
      {status}
    </span>
  );
}
