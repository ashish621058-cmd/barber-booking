// components/DatePicker.jsx
import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function toDateString(d) {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Minimal, dependency-free month-grid date picker.
 * `isDisabled(dateStr)` lets the parent grey out closed days / holidays / past dates.
 */
export default function DatePicker({ value, onChange, minDate, maxDate, isDisabled }) {
  const initial = value ? new Date(value) : new Date();
  const [viewDate, setViewDate] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const min = minDate ? new Date(minDate) : null;
  const max = maxDate ? new Date(maxDate) : null;

  const canGoPrev = !min || new Date(year, month, 0) >= min;
  const canGoNext = !max || new Date(year, month + 1, 1) <= max;

  return (
    <div className="rounded-lg border border-line bg-panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          className="focus-ring rounded p-1.5 text-clay hover:bg-white/5 disabled:opacity-30"
          aria-label="Previous month"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="font-display text-lg uppercase tracking-wide text-cream">
          {MONTHS[month]} {year}
        </span>
        <button
          type="button"
          disabled={!canGoNext}
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          className="focus-ring rounded p-1.5 text-clay hover:bg-white/5 disabled:opacity-30"
          aria-label="Next month"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-2 grid grid-cols-7 text-center text-xs text-clay/70">
        {WEEKDAYS.map((w, i) => (
          <span key={i}>{w}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((date, i) => {
          if (!date) return <span key={i} />;
          const dateStr = toDateString(date);
          const outOfRange = (min && date < min) || (max && date > max);
          const disabled = outOfRange || (isDisabled && isDisabled(dateStr));
          const isSelected = value === dateStr;

          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onChange(dateStr)}
              className={`focus-ring aspect-square rounded-md text-sm transition ${
                isSelected
                  ? "bg-brass font-semibold text-ink"
                  : disabled
                  ? "cursor-not-allowed text-clay/30"
                  : "text-cream hover:bg-brass/15"
              }`}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
