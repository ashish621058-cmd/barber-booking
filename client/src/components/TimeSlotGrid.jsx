// components/TimeSlotGrid.jsx
import React from "react";

function formatTime(time24) {
  const [h, m] = time24.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m.toString().padStart(2, "0")} ${period}`;
}

export default function TimeSlotGrid({ slots, value, onChange, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-11 animate-pulse rounded-md bg-panel" />
        ))}
      </div>
    );
  }

  if (!slots || slots.length === 0) {
    return (
      <p className="rounded-md border border-line bg-panel p-4 text-center text-sm text-clay">
        No slots to show. The shop may be closed this day — pick another date.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
      {slots.map((slot) => (
        <button
          key={slot.time}
          type="button"
          disabled={!slot.available}
          onClick={() => onChange(slot.time)}
          className={`focus-ring rounded-md border px-3 py-2.5 text-sm font-medium transition ${
            value === slot.time
              ? "border-brass bg-brass text-ink"
              : slot.available
              ? "border-line bg-panel text-cream hover:border-brass/50"
              : "cursor-not-allowed border-line/50 bg-panel/50 text-clay/30 line-through"
          }`}
        >
          {formatTime(slot.time)}
        </button>
      ))}
    </div>
  );
}
